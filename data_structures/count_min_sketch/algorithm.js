// Count-Min Sketch: približno brojanje u stalnoj memoriji. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 14, ...o });
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const times = (n) => `${n} ${plural(n, "put", "puta", "puta")}`;

  // ---------- ista heš funkcija kao u Rustu ----------
  const M64 = (1n << 64n) - 1n, WIDTH = 8, ROWS = 3;
  const bytes = (s) => [...s].flatMap((c) => { const p = c.codePointAt(0); return p < 128 ? [p] : [0xc0 | (p >> 6), 0x80 | (p & 63)]; });
  const hash = (w) => { let h = 0xcbf29ce484222325n; for (const b of bytes(w)) h = ((h ^ BigInt(b)) * 0x100000001b3n) & M64; return h ^ (h >> 32n); };
  const places = (w) => { const h = hash(w); return Array.from({ length: ROWS }, (_, row) => { const salt = (BigInt(row + 1) * 0x9e3779b97f4a7c15n) & M64, m = ((h ^ salt) * 0xd6e8feb86659fd93n) & M64; return Number((m ^ (m >> 32n)) & BigInt(WIDTH - 1)); }); };

  // ---------- operacije ----------
  const answer = (got) => got.map(([w, n]) => `${w}: ${n}`).join(", ");
  const real = (ops, w) => ops.reduce((s, o) => s + (o.word === w ? o.by : 0), 0);
  const expected = ({ ops, ask }) => answer(ask.map((w) => [w, real(ops, w)]));
  const distinct = (ops) => [...new Set(ops.map((o) => o.word))];
  const opText = (o) => `${o.by < 0 ? "−" : "+"} ${o.word}`;

  // ---------- crtež: levo brojači, desno pravi brojevi ----------
  const GX = 82, CW = 54, GY = 84, RH = 60, TX = 556, H = 316;
  const drawGrid = (rows = ROWS) => (f, { ops }) => {
    const m = [strong("note", 16, 28, f.note), label("tt", TX, 28, "stvarno, radi poređenja")];
    if (f.word) m.push(mark.cell("word", 330, 8, 184, 32, f.word, { size: 16, state: f.wordState ?? "active" }));
    for (let r = 0; r < rows; r++) {
      m.push(label(`r${r}`, 16, GY + r * RH + 24, `red ${r}`));
      for (let c = 0; c < WIDTH; c++) m.push(mark.cell(`c${r}_${c}`, GX + c * CW, GY + r * RH, CW - 6, 36, String(f.grid[r][c]), { size: 16, state: f.look?.[`${r}_${c}`] ?? (f.grid[r][c] ? "seen" : "idle") }));
    }
    for (let c = 0; c < WIDTH; c++) m.push(label(`i${c}`, GX + c * CW + 24, 72, String(c), { anchor: "middle", size: 12 }));
    const list = distinct(ops);
    list.forEach((w, i) => m.push(mark.text(`t${i}`, TX, 56 + i * 24, `${w}: ${real(ops.slice(0, f.done), w)}`, { size: 14, cls: f.word === w ? "strong" : "", state: f.word === w ? "active" : undefined })));
    m.push(strong("calc", 16, GY + rows * RH + 24, f.calc ?? " "), label("out", 16, H - 8, f.got.length ? `odgovori: ${answer(f.got)}` : "odgovora još nema"));
    return m;
  };
  const empty = (rows = ROWS) => Array.from({ length: rows }, () => Array(WIDTH).fill(0));
  const mates = (ops, w, row) => distinct(ops).filter((o) => o !== w && places(o)[row] === places(w)[row]);

  // ---------- Zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", name: "Zadatak", title: "Izbroj sve, a ne pamti šta si brojao", height: H,
    lead: "Reči stižu bez kraja, a neke se i povlače. Za svaku reč može da se pita koliko puta je viđena. Memorija mora da bude ista posle hiljadu i posle milijardu reči.",
    article: [
      ["Šta se traži", `
        <p>Tok događaja, na primer porudžbine po proizvodu ili zahtevi po adresi. Svaki događaj je reč, a znak minus ispred nje povlači jedno ranije dodavanje: otkazana porudžbina, ili događaj koji je ispao iz poslednjeg sata. U svakom trenutku se pita koliko puta je data reč viđena.</p>
        <p>Dozvoljena je greška, ali <b>samo naviše</b>, i samo mala prema ukupnom broju događaja. Broj koji je manji od stvarnog nije dozvoljen: ako se ograničava ko šalje previše zahteva, takav ne sme da prođe neprimećen.</p>`],
      ["Zašto tačan broj košta", `
        <p>Da bi se znalo čiji je brojač, uz njega mora da stoji i reč. Tabela zato raste sa brojem <b>različitih</b> reči, a njih je najčešće mnogo više nego čestih: većina adresa, pretraga ili proizvoda pojavi se jednom ili dvaput. Najveći deo memorije odlazi na reči koje nikog ne zanimaju.</p>`],
      ["Ključno zapažanje", `
        <p>Ako se reči ne pamte, nego heš svakoj odredi jedan od nekoliko brojača, neke će brojač deliti. Brojač je tada zbir svih svojih reči. Pošto su svi ti brojevi nula ili više, zbir <b>nikad nije manji</b> od broja jedne reči. Greška postoji, ali se zna u kom smeru ide.</p>
        <p>To je ista zamena kao kod ${page("data_structures/bloom_filter", "Bloom filtera")}, samo što umesto bita stoji broj: tamo je pitanje „da li“, a ovde „koliko puta“.</p>`],
    ],
    frames(input) {
      const { ops, ask } = input, f = [], grid = empty(1), words = distinct(ops), got = [];
      const push = (o) => f.push({ grid: grid.map((r) => [...r]), done: ops.length, got: [], ...o });
      push({ done: 0, note: "jedan red od osam brojača", say: "Prvi pokušaj: osam brojača, i heš koji svakoj reči uvek da isti od njih. Same reči se ne pamte nigde." });
      ops.forEach((o) => { grid[0][places(o.word)[0]] += o.by; });
      const shared = words.filter((w) => mates(ops, w, 0).length && real(ops, w) >= 0);
      push({ note: `posle svih događaja: ${ops.length}`, say: `Svih ${ops.length} događaja je prošlo. Različitih reči je bilo ${words.length}, a brojača je i dalje osam. Da ih je bilo milion, brojača bi opet bilo osam.` });
      push({ note: "gde koja reč broji", look: Object.fromEntries(words.map((w) => [`0_${places(w)[0]}`, mates(ops, w, 0).length ? "compare" : "found"])), calc: shared.length ? `dele brojač: ${shared.join(", ")}` : "nijedna reč ne deli brojač", say: shared.length ? "Brojač koji ima samo jednu reč je tačan. Istaknuti drugačije su zajednički: u njima je zbir, i iz samog broja se ne vidi koliko je čije." : "Ovde slučajno svaka reč ima svoj brojač. Sa devet različitih reči to više ne bi bilo moguće." });
      ask.slice(0, 3).forEach((w) => {
        const at = places(w)[0], n = grid[0][at], r = real(ops, w); got.push([w, n]);
        push({ note: "pitanje:", word: w, look: { [`0_${at}`]: n === r ? "found" : "compare" }, got: [...got], calc: n === r ? `${n}, tačno` : `${n}, a stvarno ${r}`, say: n === 0 ? `Reč ${w} ima brojač ${at}, i u njemu je 0. Ovo je jedini odgovor koji je siguran: i jedno njeno pojavljivanje bi se videlo.` : n === r ? `Reč ${w} ima brojač ${at}, i u njemu je ${n}. Tačno je, ali se to iz broja ne može znati.` : `Reč ${w} ima brojač ${at}, i u njemu je ${n}. Stvarni broj je ${r}; ostalo su dodale druge reči: ${mates(ops, w, 0).join(", ")}. Broj je prevelik, a premali <b>ne može</b> da bude.` });
      });
      push({ note: "tačni odgovori", got: ask.map((w) => [w, real(ops, w)]), answer: expected(input), say: `Tačno je: ${expected(input)}. Višak u jednom redu zavisi od toga sa kim se deli brojač, a to je slučaj. Sledeće scene pokazuju koliko košta da greške nema, i kako se loša sreća ublaži sa još nekoliko redova.` });
      return f;
    },
    draw: drawGrid(1),
  };

  // ---------- 1. tačno ----------
  const exact = {
    id: "tacno", tab: "1. HashMap", name: "HashMap", file: "exact", title: "Uz svaki brojač stoji i njegova reč", height: 300,
    time: "O(dužina reči)", space: "O(sve različite reči)",
    lead: "<code>HashMap&lt;String, u64&gt;</code> je ono što bi se napisalo prvo, i uvek je tačno. Memorija raste sa svakom novom rečju.",
    pro: "Tačan broj, spisak svih reči i brisanje onih koje padnu na nulu", con: "Pamti svaku reč, pa i onu koja se pojavila samo jednom",
    article: [
      ["Ideja", `<p>Reč je ključ, a vrednost brojač. Kad reč nije viđena, broj je nula, pa ${code("count")} vraća ${code("unwrap_or(0)")}. Kako je sama tabela napravljena, opisuje ${page("data_structures/hash_map", "Hash map")}.</p>`],
      ["Koliko zauzima", `<p>Po različitoj reči: 24 bajta za opis ${code("String")}-a, 8 za brojač, jedan za oznaku u tabeli, i sama slova na heap-u. Tabela je uz to uvek delom prazna. Izmerena ukupna memorija je u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Kad je baš ovo pravo", `<p>Kad broj različitih reči ima poznatu, razumnu granicu: države, vrste grešaka, proizvodi jedne radnje. Kad se brojevi naplaćuju ili prijavljuju, jer tada približno nije dovoljno. I kad treba i spisak reči, a ne samo odgovor za datu.</p>`],
      ["Detalj u Rustu", `<p>${code("entry(word.to_string()).or_insert(0)")} je kraće, ali pravi nov ${code("String")} i za reč koja već postoji. Zato ${code("add")} prvo proba ${code("get_mut")} sa pozajmljenim ${code("&str")}, a kopiju pravi samo za novu reč.</p>`],
      ["Zamka: neko drugi bira reči", `<p>Ako reči dolaze spolja, na primer adrese zahteva, neko može da šalje sve nove i nove. Tabela raste dok ima memorije. Skica u sledećoj sceni od istog napada dobije samo veću grešku.</p>`],
    ],
    frames({ ops, ask }) {
      const f = [], list = [], got = [], letters = () => list.reduce((s, x) => s + bytes(x.w).length, 0);
      const push = (o) => f.push({ list: list.map((x) => ({ ...x })), got: [...got], size: letters(), ...o });
      push({ note: "tabela je prazna", hl: ["counts: HashMap<String, u64>,"], say: "Za svaku reč će se pamtiti i ona sama i njen broj." });
      ops.forEach((o, i) => {
        const x = list.find((q) => q.w === o.word), note = `${i + 1} od ${ops.length}: ${opText(o)}`;
        if (!x) { list.push({ w: o.word, n: 1 }); return push({ note, look: { [o.word]: "active" }, hl: ["self.counts.insert(word.to_string(), 1);"], say: `Reč ${o.word} je nova. Kopira se u tabelu, sa brojem 1. Slova u memoriji sada ima ${letters()} B.` }); }
        x.n += o.by;
        if (x.n) return push({ note, look: { [o.word]: "active" }, hl: [o.by > 0 ? "*count += 1;" : "*count -= 1;"], say: `Reč ${o.word} već postoji, pa se samo menja broj: ${x.n}. Memorija ostaje ista.` });
        list.splice(list.indexOf(x), 1);
        push({ note, hl: ["*count -= 1;", "self.counts.remove(word);"], say: `Broj za ${o.word} je pao na nulu, pa reč izlazi iz tabele.` });
      });
      ask.forEach((w, i) => { const x = list.find((q) => q.w === w); got.push([w, x?.n ?? 0]); push({ note: `pitanje ${i + 1} od ${ask.length}: ${w}`, look: x ? { [w]: "found" } : {}, hl: ["self.counts.get(word).copied().unwrap_or(0)"], say: x ? `Reč ${w} je nađena poređenjem slova, i njen broj je ${x.n}.` : `Reči ${w} nema u tabeli, pa je odgovor 0. I to je sigurno.` }); });
      push({ note: "kraj", answer: answer(got), hl: ["pub fn count(&self, word: &str) -> u64 {"], say: `Svi odgovori su tačni. U tabeli je reči: ${list.length}, sa ukupno ${letters()} B slova, i svaka nova reč bi dodala još.` });
      return f;
    },
    draw(f) {
      const m = [strong("note", 16, 28, f.note)];
      f.list.forEach((x, i) => { const cx = 16 + (i % 4) * 184, y = 52 + Math.floor(i / 4) * 62; m.push(mark.cell(`w_${x.w}`, cx, y, 124, 40, x.w, { size: 15, state: f.look?.[x.w] ?? "idle" }), mark.cell(`n_${x.w}`, cx + 126, y, 44, 40, String(x.n), { size: 17, state: f.look?.[x.w] ?? "idle" })); });
      m.push(label("size", 16, 252, `različitih reči: ${f.list.length} · slova u memoriji: ${f.size} B`), label("out", 16, 288, f.got.length ? `odgovori: ${answer(f.got)}` : "odgovora još nema"));
      return m;
    },
  };

  // ---------- zajedničko za obe skice ----------
  const HS = { new: "counts: vec![0; width * rows],", places: "let salt = (row as u64 + 1)", add: "self.counts[at] += 1;", remove: "self.counts[at] -= 1;", count: "let mine = self.places(word).map(|at| self.counts[at]);", min: "mine.min().unwrap_or(0)" };
  const HC = { new: "counts: vec![0; width * rows],", est: "let new = self.count(word) + 1;", add: "self.counts[at] = self.counts[at].max(new);", remove: "self.counts[at] = self.counts[at].saturating_sub(1);", count: "let mine = self.places(word).map(|at| self.counts[at]);", min: "mine.min().unwrap_or(0)" };
  const spots = (at, look) => Object.fromEntries(at.map((c, r) => [`${r}_${c}`, typeof look === "function" ? look(r) : look]));
  const ask3 = ({ ops, ask }, grid, push, got, H1) => ask.forEach((w, i) => {
    const at = places(w), values = at.map((c, r) => grid[r][c]), n = Math.min(...values), r0 = real(ops, w); got.push([w, n]);
    const others = [...new Set(at.flatMap((_, r) => mates(ops, w, r)))], twin = others.find((o) => String(places(o)) === String(at));
    push({ note: `pitanje ${i + 1} od ${ask.length}:`, word: w, look: spots(at, (r) => (values[r] === n ? (n === r0 ? "found" : "compare") : "active")), calc: `najmanji od ${values.join(", ")} je ${n}${n === r0 ? "" : `, a stvarno ${r0}`}`, hl: [H1.count, H1.min],
      say: n === r0 ? `Brojači za ${w} su ${values.join(", ")}, a uzima se najmanji: <b>${n}</b>. ${n === 0 && H1 === HS ? "Nula u bilo kom redu je dokaz da te reči nema." : values.some((v) => v > n) ? "Veće su uvećale druge reči, a bar jedan red je ostao čist." : "Svi redovi se slažu."}`
        : n > r0 ? `Brojači za ${w} su ${values.join(", ")}, pa je odgovor <b>${n}</b>, a tačno je ${r0}. U svakom redu brojač deli sa nekom drugom rečju (${others.join(", ")}), pa nijedan red nije čist.${twin ? ` Reč ${twin} ima čak sva tri ista mesta, i od nje ne može da se razlikuje.` : ""} ${H1 === HS ? "Višak je moguć, a manjak nije." : "Višak ostaje i ovde."}`
          : `Brojači za ${w} su ${values.join(", ")}, pa je odgovor <b>${n}</b>, a tačno je <b>${r0}</b>. Manje od stvarnog! Povlačenje druge reči smanjilo je brojač koji ona nije ni podigla.` });
  });

  // ---------- 2. sketch ----------
  const sketch = {
    id: "skica", tab: "2. Count-Min Sketch", name: "Count-Min Sketch", file: "sketch", title: "Više redova, svaki sa svojim rasporedom, i najmanji broj", height: H, best: true,
    time: "O(dužina reči + broj redova)", space: "O(1)",
    lead: "Reč u svakom redu ima po jedan brojač, a redovi je raspoređuju različito. Dodaje se u sve, a pri pitanju se uzima najmanji: onaj koji su druge reči najmanje uvećale.",
    pro: "Stalna memorija, ma koliko različitih reči bilo; dodavanje može da se povuče, a dve skice da se saberu", con: "Retke reči dobijaju prevelik broj, i ne zna se koje; reči ne mogu da se nabroje",
    article: [
      ["Ideja", `<p>U jednom redu je dovoljan jedan loš sused da odgovor bude pogrešan. Zato redova ima nekoliko, i u svakom je raspored drugačiji. Dve reči koje dele brojač u jednom redu u drugom najčešće ne dele. Za pogrešan odgovor nekoliko redova mora da ima lošu sreću <b>istovremeno</b>. Otuda i ime: broj (count), pa najmanji (min).</p>`],
      ["Zašto nikad nije premalo", `<p>Dodavanje reči poveća svih njenih d brojača za jedan, a povlačenje ih sve smanji za jedan. Brojač je zato u svakom trenutku tačan zbir brojeva svih reči koje u njega idu. Nijedna reč nema manje od nula, pa je zbir bar koliki i broj tražene reči. Važi za svaki red, dakle i za najmanji. Test ${code("never_below_the_truth")} to proverava na 6.000 reči, za tri veličine.</p>
        <p>Uslov je da se povlači samo ono što je ranije dodato. Ako neko povuče reč koja nije ni stigla, njen broj je negativan i obećanje pada.</p>`],
      ["Koliko je najviše previše", `<p>Neka je ukupno N dodavanja, a red ima w brojača. Tuđa dodavanja se po redu rasporede otprilike ravnomerno, pa ih na dati brojač u proseku padne najviše <b>N / w</b>.</p>
        <p>Višak nikad nije negativan. Zato ne može da bude e puta veći od proseka češće nego u jednom od e slučajeva: inače bi i sam prosek bio veći. (To je nejednakost Markova.) Dakle, šansa da jedan red ima višak bar <b>e · N / w</b> je najviše 1/e, oko 37 %.</p>
        <p>Najmanji od d redova je toliko pogrešan samo ako su <b>svi</b>, a to se dešava najviše u e<sup>−d</sup> slučajeva: sa pet redova 0,7 %. Test ${code("error_bound")} meri udeo takvih reči za jedan do pet redova, i kad su sve reči jednako česte i kad je nekoliko njih mnogo češće. Udeo ni jednom nije preko granice.</p>`],
      ["Kako se bira veličina", `<p>Širina određuje koliko je greška velika, a broj redova koliko je retka. Za višak do 0,1 % svih dodavanja treba w = e / 0,001, dakle 2.719, zaokruženo na 4.096. Da se to premaši najviše u 1 % pitanja, treba d = ln 100, dakle 5 redova. To je 20.480 brojača, 160 KB, za bilo koji broj reči. ${code("with_error")} radi baš ovaj račun.</p>`],
      ["Čemu ne može da se veruje", `<p>Granica je prema <b>svim</b> dodavanjima, a ne prema broju te reči. Posle milion dodavanja, 0,1 % je hiljadu. Za reč viđenu 200.000 puta to nije ništa, a za reč viđenu tri puta odgovor može da bude i nekoliko stotina. Skica je zato dobra za česte reči, a za retke kaže samo „nije česta“. Jedini siguran odgovor je nula: ako je neki brojač prazan, te reči nema.</p>`],
      ["Detalji u Rustu", `<ul><li>Svi redovi su u jednom ${concept("vec", "<code>Vec</code>")}, jedan za drugim: jedno zauzimanje memorije, umesto ${code("Vec<Vec<u64>>")}.</li>
        <li>Reč se hešira samo jednom. Svaki red isti broj pomeša sa svojim, pa množi. Širina je stepen dvojke, pa je mesto ${code("& (width - 1)")} umesto ostatka pri deljenju.</li>
        <li>${code("+ use<>")} kaže da iterator iz ${code("places")} ne zadržava ni ${code("&self")} ni ${code("&str")}. Bez toga se u izdanju 2024 petlja u ${code("add")} ne prevodi: ${code("error[E0502]: cannot borrow `self.counts` as mutable because it is also borrowed as immutable")}. Izdanje 2021 bi ga prihvatilo i bez toga.</li></ul>`],
    ],
    frames(input) {
      const { ops } = input, grid = empty(), f = [], got = []; let done = 0, plain = 0;
      const push = (o) => f.push({ grid: grid.map((r) => [...r]), done, got: [...got], ...o });
      push({ note: `brojača: ${ROWS} × ${WIDTH}`, hl: [HS.new], say: `Tri reda po osam brojača, svi na nuli. Više ih neće biti. Desno su stvarni brojevi, samo radi poređenja; skica ih ne zna.` });
      ops.forEach((o, i) => {
        const at = places(o.word), before = at.map((c, r) => grid[r][c]), again = ops.slice(0, i).some((q) => q.word === o.word), hit = before.some((v) => v > 0);
        at.forEach((c, r) => { grid[r][c] += o.by; }); done = i + 1;
        const say = o.by < 0 ? `Povlači se jedno dodavanje reči ${o.word}: ista tri mesta, ${at.join(", ")}, sada manje za jedan. Sve je kao da tog dodavanja nije ni bilo.` : again ? `Reč ${o.word} uvek ide na ista mesta, ${at.join(", ")}. Svuda je jedan više.` : `Reč ${o.word} ima mesta ${at.join(", ")}, po jedno u svakom redu. ${hit && plain++ === 0 ? "Neki od tih brojača već nisu nula: tu je ranije brojala druga reč. Samo se dodaje, ne pita se čiji su." : "Svaki se poveća za jedan, a sama reč se ne pamti."}`;
        push({ note: `${i + 1} od ${ops.length}, ${o.by < 0 ? "povlači se:" : "dodaje se:"}`, word: o.word, look: spots(at, "active"), hl: o.by < 0 ? [HS.remove] : again ? [HS.add] : [HS.places, HS.add], say });
      });
      ask3(input, grid, push, got, HS);
      const over = got.filter(([w, n]) => n > real(ops, w)).map(([w]) => w);
      push({ note: "kraj", answer: answer(got), hl: ["pub fn count(&self, word: &str) -> u64 {"], say: `${over.length ? `Prevelik broj je dobila reč: ${over.join(", ")}. ` : "Ovde su svi odgovori tačni, ali se to iz same skice ne vidi. "}Nijedan nije premali. Skica je namerno sićušna, da bi se greška videla; prava ima hiljade brojača u redu.` });
      return f;
    },
    draw: drawGrid(),
  };

  // ---------- 3. oprezno ----------
  const conservative = {
    id: "oprezno", tab: "3. Oprezno dodavanje", name: "Oprezno dodavanje", file: "conservative", title: "Podigni samo ono što bi inače bilo premalo", height: H,
    time: "O(dužina reči + broj redova)", space: "O(1)",
    lead: "Ista tabela, a drugačije dodavanje: prvo se pogleda koliko reč najviše može da ima, pa se dižu samo brojači koji su ispod toga. Greška je manja, ali se dodavanje više ne može povući.",
    pro: "Nikad veći višak nego kod obične skice, a najčešće osetno manji", con: "Posle povlačenja odgovor ume da bude <b>premali</b>; dodavanje prvo čita, pa piše",
    article: [
      ["Ideja", `<p>Pre dodavanja skica kaže da je reč viđena najviše m puta. Posle njega je viđena najviše m + 1 puta. Brojač koji je već veći od toga ne mora da raste, jer je i ovako dovoljno velik. Podižu se samo oni ispod m + 1, i to tačno do m + 1. Na engleskom se zove <i>conservative update</i>.</p>`],
      ["Zašto i dalje nije premalo", `<p>Bez povlačenja važi: svaki brojač je bar koliki i broj svake reči koja u njega ide. Dodavanje jedne reči njenim brojačima obezbedi bar m + 1, a m je bilo bar pravi broj. Drugim rečima brojači mogu samo da porastu. Test ${code("never_below_the_truth")} proverava i da rezultat nikad nije veći nego kod obične skice.</p>`],
      ["Šta se izgubilo", `<p>Brojač više nije <b>zbir</b> svojih reči, nego nešto između najveće i zbira. Zato iz njega ne može ništa da se oduzme: ne zna se da li ga je baš ta reč podigla. Na početnom primeru povlačenje reči orah smanji brojač koji ona pri dodavanju nije ni dirala, i mango padne na 3 umesto 4.</p>`],
      ["A spajanje?", `<p>Zbir dve ovakve skice, brojač po brojač, i dalje nikad nije premali: u svakoj je brojač dovoljno velik za svoj deo. Ali zbir može da bude veći nego da je sve brojala jedna skica, pa se deo prednosti izgubi.</p>`],
      ["Kad je baš ovo bolje", `<p>Kad se samo dodaje. Broj pregleda po stranici, broj zahteva od jutros, česte reči u velikom tekstu: ništa se ne povlači, a višak je za istu memoriju manji. Koliko manji, stoji u <a href="#poredjenje">poređenju</a>.</p>`],
    ],
    frames(input) {
      const { ops } = input, grid = empty(), f = [], got = []; let done = 0, kept = 0;
      const push = (o) => f.push({ grid: grid.map((r) => [...r]), done, got: [...got], ...o });
      push({ note: `brojača: ${ROWS} × ${WIDTH}`, hl: [HC.new], say: "Ista tabela i ista mesta kao malopre. Razlikuje se samo dodavanje." });
      ops.forEach((o, i) => {
        const at = places(o.word), before = at.map((c, r) => grid[r][c]), low = Math.min(...before), next = low + 1, still = o.by > 0 ? before.map((v) => v >= next) : before.map(() => false);
        at.forEach((c, r) => { grid[r][c] = o.by > 0 ? Math.max(before[r], next) : Math.max(0, before[r] - 1); }); done = i + 1;
        const n = still.filter(Boolean).length;
        const say = o.by < 0 ? `Povlači se ${o.word}. Svi njeni brojači, ${before.join(", ")}, idu za jedan naniže. Ali ne zna se da li je baš ona podigla svaki od njih.` : `Brojači za ${o.word} su ${before.join(", ")}, dakle do sada je viđena najviše ${times(low)}. Sada je to ${next}. ${n ? `Brojača koji su već bar toliki: ${n}. ${n === 1 ? "On se ne dira" : "Oni se ne diraju"}${kept++ ? "." : `, a kod obične skice bi ${n === 1 ? "porastao" : "porasli"} bez potrebe.`}` : "Svi se podižu."}`;
        push({ note: `${i + 1} od ${ops.length}, ${o.by < 0 ? "povlači se:" : "dodaje se:"}`, word: o.word, look: spots(at, (r) => (still[r] ? "compare" : "active")), calc: o.by > 0 ? `bilo ${before.join(", ")}, najmanji ${low}, pa svi bar ${next}` : `bilo ${before.join(", ")}`, hl: o.by > 0 ? [HC.est, HC.add] : [HC.remove], say });
      });
      ask3(input, grid, push, got, HC);
      const under = got.filter(([w, n]) => n < real(ops, w)).map(([w]) => w), over = got.filter(([w, n]) => n > real(ops, w)).map(([w]) => w);
      push({ note: "kraj", answer: answer(got), hl: ["pub fn count(&self, word: &str) -> u64 {"], say: `${over.length ? `Prevelik broj ima: ${over.join(", ")}. ` : ""}${under.length ? `<b>Premali</b> broj ima: ${under.join(", ")}. To je zadatkom zabranjeno, i razlog je povlačenje.` : ops.some((o) => o.by < 0) ? "Ovog puta povlačenje nije nikoga oštetilo, ali to je sreća, a ne pravilo." : "Ništa nije povučeno, pa nijedan broj nije premali. Na ovakvom toku je ovo bolji izbor od obične skice."}` });
      return f;
    },
    draw: drawGrid(),
  };

  // ---------- poređenje ----------
  const row = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "različitih reči",
    layouts: [["dodavanje", "dodavanje"], ["pitanje", "pitanje"]],
    benchNote: "Vreme za <b>1.000 reči</b>. Obe skice uvek imaju 4 reda po 65.536 brojača, dakle 2 MB, a menja se samo broj različitih reči. Reči imaju od 6 do 16 slova, i neke su mnogo češće od drugih, kao u običnom tekstu. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Memorija je izmerena brojanjem zauzetih bajtova na heap-u. Nanosekunde važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: Count-Min Sketch",
    verdict(bench, num) {
      const r = (x) => num(x < 0.1 ? Math.round(x * 1000) / 1000 : x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), ns = (x) => `${r(x / 1000)} ns`, mem = (b) => (b >= 1e6 ? `${r(b / 1e6)} MB` : `${r(b / 1e3)} KB`);
      const versus = (mine, other) => (other / mine >= 1.15 ? `${r(other / mine)} puta brža` : mine / other >= 1.15 ? `${r(mine / other)} puta sporija` : "otprilike jednako brza");
      const M = 1e6, FILES = [["exact", "HashMap"], ["sketch", "Count-Min Sketch"], ["conservative", "oprezno"]], ad = row(bench.dodavanje, M), qu = row(bench.pitanje, M), big = row(bench.memorija, M), small = bench.memorija.filter((x) => x.exact < x.sketch).map((x) => x.n), s = row(bench.dodavanje, 1000);
      const line = (name, x, show) => `<tr><td>${name}</td>${FILES.map(([k]) => `<td>${show(x[k])}</td>`).join("")}</tr>`;
      const better = bench.visak.map((x) => x.sketch / x.conservative), lo = Math.min(...better), hi = Math.max(...better), worst = Math.max(...bench.visak.map((x) => x.over));
      return `<p>Milion različitih reči:</p><table><thead><tr><th></th>${FILES.map(([, t]) => `<th>${t}</th>`).join("")}</tr></thead><tbody>
        ${line("memorija ukupno", big, mem)}${line("dodavanje jedne reči", ad, ns)}${line("jedno pitanje", qu, ns)}</tbody></table>
        <p>Skica je izabrana jer jedina ispunjava sve iz zadatka: memorija joj je stalna, odgovor nikad nije premali, a dodavanje može da se povuče. Na milion reči troši ${r(big.exact / big.sketch)} puta manje memorije od tabele, a pri dodavanju je od nje ${versus(ad.sketch, ad.exact)}.</p>
        <p>Koliki je višak, posle milion dodavanja sa 100.000 različitih reči, u proseku po reči (4 reda):</p>
        <table><thead><tr><th>brojača u redu</th><th>granica e · N / w</th><th>Count-Min Sketch</th><th>oprezno</th></tr></thead><tbody>
        ${bench.visak.map((x) => `<tr><td>${num(x.n)}</td><td>${r(x.bound)}</td><td>${r(x.sketch)}</td><td>${r(x.conservative)}</td></tr>`).join("")}</tbody></table>
        <p>Granica dozvoljava da je premaši ${r(Math.exp(-4) * 100)} % reči, a izmereno je najviše ${r(worst)} %. Ona važi za svaki tok, pa i najgori, i zato je na običnom toku veoma široka.</p>
        <ul><li><b>Gde izabrano gubi, tačnost:</b> oprezno dodavanje ima u proseku od ${r(lo)} do ${r(hi)} puta manji višak. Ako se ništa nikad ne povlači, uzmi njega.</li>
        <li><b>Gde gubi od tabele, malo reči:</b> ${small.length ? `do ${num(Math.max(...small))} različitih reči tabela troši manje memorije` : "ovde tabela nije manja ni na jednoj veličini"}, a tačna je. Za 1.000 reči zauzima ${mem(row(bench.memorija, 1000).exact)}, dok je skica i tada ${mem(row(bench.memorija, 1000).sketch)}. Pri dodavanju je skica tu od nje ${versus(s.sketch, s.exact)}.</li>
        <li><b>U stvarnom programu:</b> ako tabela staje u memoriju, uzmi tabelu. Skica je za tok čiji se broj različitih reči ne zna ili ne može da se ograniči.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Skica uvek radi isto: jedan heš i četiri brojača. Ako joj vreme ipak raste sa brojem reči, to je zato što se sve više različitih mesta u njena 2 MB zaista koristi, pa manje njih stoji u najbližem kešu. Tabela uz to raste i sama, a za svaku reč čita još i njena slova, koja su negde drugde na heap-u.</p>
        <p>Heš funkcije nisu iste: tabela ima podrazumevanu iz biblioteke, koja se brani od nameštenih ključeva, a skica prost FNV, bajt po bajt. Deo razlike u vremenu je odatle. U memoriji to ne menja ništa.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>pitanje</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>da li je reč već viđena</td><td>${page("data_structures/bloom_filter", "Bloom filter")}</td></tr>
        <tr><td>koliko puta, a reči ima malo ili broj mora da bude tačan</td><td>${code("HashMap")}</td></tr>
        <tr><td>koliko puta, uz povlačenje ili spajanje</td><td>Count-Min Sketch</td></tr>
        <tr><td>koliko puta, samo se dodaje</td><td>oprezno dodavanje</td></tr>
        <tr><td>kojih je deset najčešćih</td><td>skica uz ${page("data_structures/binary_heap", "heap")} od deset reči; slika u tabu „Dublje“</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>HashMap</th><th>Count-Min Sketch</th><th>oprezno</th></tr></thead><tbody>
        <tr><td>milijardu novih reči</td><td>memorija raste</td><td colspan="2">memorija ista, raste višak</td></tr>
        <tr><td>spoji brojeve sa pet servera</td><td>saberi reč po reč</td><td>saberi brojač po brojač; isto kao da je sve na jednom</td><td>može, ali višak je veći nego na jednom</td></tr>
        <tr><td>samo poslednjih sat vremena</td><td>povuci stare</td><td>skica po minutu; stara se oduzme od zbira</td><td>skica po minutu, i sabiranje svih pri pitanju</td></tr>
        <tr><td>nabroji sve reči</td><td>da</td><td colspan="2">ne može, reči nisu sačuvane</td></tr>
        <tr><td>dvaput manji višak</td><td>već ga nema</td><td colspan="2">dvaput šira tabela, i brojanje iz početka</td></tr></tbody></table>`],
      ["Gde se koristi", `
        <p>Redis je nudi kao gotov tip, sa naredbama ${code("CMS.INITBYPROB")}, ${code("CMS.INCRBY")}, ${code("CMS.QUERY")} i ${code("CMS.MERGE")}; prva prima baš grešku i verovatnoću, kao ${code("with_error")} ovde. Standardna biblioteka Rusta je nema.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Samo najčešće (Space-Saving, Misra-Gries).</b> Čuva stalan broj reči sa brojačima, a kad stigne nova, izbaci onu sa najmanjim brojem. Za pitanje „koje su najčešće“ je često bolji izbor, jer reči i pamti. Ne trpi povlačenje. Nije mereno ovde.</li>
        <li><b>Count sketch.</b> Svaka reč svoje brojače nekad povećava, a nekad smanjuje, i uzima se srednja vrednost redova. Greška ide na obe strane, pa ne ispunjava uslov zadatka.</li>
        <li><b>Manji brojači.</b> ${code("u32")} bi prepolovio memoriju, ali posle četiri milijarde kreće iz početka, i odgovor postane premali. Sa ${code("u64")} o tome ne mora da se misli.</li></ul>`],
    ],
  };

  // ---------- Dublje ----------
  const rowsFig = {
    label: "u koliko slučajeva je višak bar e · N / w, najviše", height: 270,
    frames: () => [
      "Jedan red: najviše 37 % pitanja dobije višak od bar e proseka. To je granica za najgori mogući tok, a ne očekivana vrednost.",
      "Dva reda: oba moraju da promaše istovremeno, pa se množi, 0,37 · 0,37. Ostaje najviše 13,5 %.",
      "Tri reda: najviše 5 %. Memorija je porasla triput, a greška je postala sedam puta ređa.",
      "Pet redova: najviše 0,7 %. Svaki nov red deli sa e. Veličina samog viška se pri tom ne menja; nju određuje širina reda.",
    ].map((say, i) => ({ n: i + 1, say })),
    draw: (f) => [["1 red", 36.8, "36,8 %"], ["2 reda", 13.5, "13,5 %"], ["3 reda", 5, "5 %"], ["5 redova", 0.67, "0,7 %"]].slice(0, f.n).flatMap(([name, v, t], i) => { const w = Math.max(3, v * 13); return [label(`n${i}`, 24, 44 + i * 58, name), mark.cell(`b${i}`, 130, 22 + i * 58, w, 34, "", { state: i === f.n - 1 ? "active" : "idle" }), strong(`v${i}`, 140 + w, 44 + i * 58, t)]; }),
  };
  const A = [3, 0, 2, 5, 0, 1], B = [1, 4, 0, 2, 2, 0];
  const merge = {
    label: "jedan red skice sa dva servera", height: 250,
    frames: () => [
      { n: 1, say: "Server A broji svoje reči. Prikazan je samo jedan red njegove skice." },
      { n: 2, say: "Server B ima skicu iste veličine i iste heš funkcije. Ista reč zato na oba servera ide na isto mesto." },
      { n: 3, say: "Brojač je zbir svojih reči, pa je zbir dva brojača zbir reči sa oba servera. Dobija se <b>baš ona skica</b> koja bi nastala da je sve brojao jedan. Ne šalju se reči, samo brojači." },
      { n: 3, back: true, say: "Isto radi i unazad: od zbira se oduzme skica servera A, i ostane B. Tako se iz poslednjih sat vremena izbacuje najstariji minut, bez spiska reči koje su u njemu bile." },
    ],
    draw(f) {
      const rowOf = (k, name, v, y, state) => [label(`${k}l`, 24, y + 24, name), ...v.map((x, i) => mark.cell(`${k}${i}`, 190 + i * 74, y, 66, 38, String(x), { size: 17, state }))];
      return [...rowOf("a", "server A", A, 20, f.back ? "ghost" : f.n === 1 ? "active" : "idle"), ...(f.n > 1 ? rowOf("b", "server B", B, 82, f.n === 2 ? "active" : f.back ? "found" : "idle") : []), ...(f.n > 2 ? rowOf("s", "zbir", A.map((x, i) => x + B[i]), 158, f.back ? "idle" : "found") : []), strong("t", 24, 234, f.back ? "zbir − A = B" : f.n > 2 ? "A + B" : " ")];
    },
  };
  const TOP = [["mango", 5], ["limun", 4], ["nar", 3]];
  const top = {
    label: "tri najčešće reči, uz skicu koja broji sve", height: 262,
    frames: () => [
      { list: TOP, say: "Sama skica ne ume da kaže koje su reči najčešće, jer ne zna nijednu. Zato se pored nje čuva kratak spisak: ovde samo tri reči, sa procenama." },
      { list: TOP, now: ["orah", 2], say: "Stiže orah. Skica ga prvo broji, pa kaže da ima najviše 2. To je manje od najmanjeg na spisku, 3, pa spisak ostaje isti." },
      { list: TOP, now: ["orah", 4], swap: true, say: "Posle još dva pojavljivanja procena za orah je 4. Sada je veća od najmanje na spisku, a to je nar sa 3." },
      { list: [["mango", 5], ["limun", 4], ["orah", 4]], now: ["orah", 4], done: true, say: "Orah ulazi, nar izlazi. Izgubljena je samo reč, a ne i njen broj: ako se nar vrati, skica i dalje zna njegovu procenu. Najmanji na spisku se nalazi odmah ako je spisak heap." },
    ],
    draw(f) {
      const m = [label("l", 24, 34, "skica: broji svaku reč"), mark.cell("sk", 24, 46, 200, 150, "", { state: "idle" }), label("r", 420, 34, "spisak: samo tri reči")];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) m.push(mark.cell(`g${r}${c}`, 38 + c * 35, 62 + r * 42, 31, 32, "", { state: f.now && (r * 2 + 1) % 5 === c ? "active" : "seen" }));
      f.list.forEach(([w, n], i) => m.push(mark.cell(`w_${w}`, 420, 46 + i * 52, 160, 42, w, { size: 17, state: w === "orah" ? "found" : f.swap && i === 2 ? "compare" : "idle" }), mark.cell(`n_${w}`, 584, 46 + i * 52, 50, 42, String(n), { size: 17, state: w === "orah" ? "found" : f.swap && i === 2 ? "compare" : "idle" })));
      m.push(strong("t", 24, 236, f.now ? `${f.now[0]}: procena ${f.now[1]}, najmanja na spisku ${f.done ? 4 : 3}` : "najmanja procena na spisku: 3"));
      return m;
    },
  };
  const deep = {
    title: "Count-Min Sketch iznutra",
    figures: { "Šta donosi još jedan red": rowsFig, "Zašto dve skice mogu da se saberu": merge, "Koje su reči najčešće": top },
    article: [
      ["Odakle ideja", `<p>Skicu su opisali Graham Cormode i S. Muthukrishnan, u radu objavljenom 2005. godine. Trebalo je pratiti saobraćaj koji prolazi samo jednom i ne staje u memoriju, a dovoljno je bilo naći one koji ga prave najviše. Za takvo pitanje mala greška kod retkih ne smeta.</p>`],
      ["Šta donosi još jedan red", `<p>Širina i broj redova rade različite stvari. Dvaput širi red prepolovi višak. Još jedan red višak ne smanjuje, nego smanji broj reči kojima se dogodi velik. Za datu memoriju se zato obično uzme malo redova, od tri do pet, a ostatak ode u širinu.</p>
        <p>Redovi pomažu samo ako su rasporedi zaista različiti. Kad bi svaki red bio isti raspored pomeren za stalan broj, dve reči koje se sudare u jednom sudarile bi se u svima, i dodatni redovi ne bi vredeli ništa.</p>`],
      ["Zašto dve skice mogu da se saberu", `<p>Obična skica je <b>linearna</b>: brojač zavisi samo od toga koliko je kojih reči dodato, a ne kojim redom. Otuda slede tri stvari odjednom: povlačenje, spajanje i oduzimanje starog dela. Testovi ${code("merge_is_the_same_as_together")} i ${code("removal_is_exact_undo")} porede ceo rezultat, a ne samo jedan broj. Oprezno dodavanje zavisi od redosleda, i zato sve tri gubi u tačnom obliku.</p>`],
      ["Koje su reči najčešće", `<p>To je pitanje zbog kog se skica najčešće i pravi. Reč se posle svakog dodavanja proceni, pa ako ima više od najmanje na spisku, zameni je. Česta reč ne može da bude propuštena zbog premale procene, jer premala ne postoji. Obrnuto može: retka reč sa lošom srećom uđe na spisak umesto prave.</p>`],
      ["Analogija", `<p>Glasanje kuglicama u osam kutija, pri čemu pravilo svakoj stranci da jednu kutiju, i neke je dele. U kutiji je sigurno bar onoliko kuglica koliko je stranka dobila glasova. Ako se isto glasanje ponovi sa drugim pravilom, podela je drugačija. Od nekoliko takvih brojanja veruje se najmanjem.</p>`],
      ["Kako se implementira", `<ol><li>Iz dozvoljene greške izračunaj širinu, e / ε, a iz verovatnoće broj redova, ln(1 / δ).</li><li>Zauzmi jedan niz od w · d brojača, dovoljno širokih da se nikad ne prepune.</li><li>Heširaj reč jednom, i za svaki red je pomešaj drugačije.</li><li>Dodavanje i povlačenje diraju svih d mesta, a pitanje uzima najmanje.</li><li>Uz skicu čuvaj i ukupan broj dodavanja. Bez njega se ne zna koliki je dozvoljen višak.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za:</b> memorija se bira unapred i ne zavisi od podataka, pa ni od nekoga ko namerno šalje nove reči.</li><li><b>Za:</b> može da se deli na niti ili servere, pa sabere.</li><li><b>Protiv:</b> višak se meri prema svim dodavanjima, pa je odgovor za retke reči skoro bez vrednosti.</li><li><b>Protiv:</b> ko zna heš funkciju, može da izabere reči koje idu na iste brojače kao neka tuđa, i tako joj podigne broj. Za podatke spolja treba heš sa tajnim ključem, kao u ${concept("hasher-i-buildhasherdefault", "HashMap-u")}.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><a href="../hyperloglog/index.html"><b>HyperLogLog</b></a>: broji koliko ima <i>različitih</i> reči, a ne koliko se puta koja javila.</li>
          <li><b>${page("data_structures/bloom_filter", "Bloom filter")}</b>: ista zamena, reč za mesta u tabeli, sa jednim bitom umesto brojača. I greška ide u jednom smeru: tamo „ne“ nikad nije pogrešno, a ovde broj nikad nije premali. Tamo nema brisanja, jer se iz bita ne vidi koliko ih ga je postavilo; ovde ima, baš zato što je broj.</li><li><b>${page("data_structures/hash_map", "Hash map")}</b>: šta se dobija kad se reč ipak sačuva. Tamo se sudar rešava, a ovde prihvata.</li><li><b>${page("algorithms/reservoir_sampling", "Reservoir sampling")}</b>: drugi način da se iz toka bez kraja sačuva nešto stalne veličine, nasumičan uzorak.</li><li>Pojmovi: ${concept("hes-tabela", "Heš tabela")}, ${concept("prebrojavanje", "Prebrojavanje")}, ${concept("golubiji-princip", "Dirihleov princip")}.</li></ul>`],
    ],
  };

  const POOL = ["jabuka", "kruška", "šljiva", "višnja", "malina", "mango", "orah", "avokado", "dunja", "kupina", "limun", "nar", "urma", "badem", "kivi", "smokva"];
  LC.start({
    title: "Count-Min Sketch", group: "Hashing", home: "data_structures/index.html", strict: true,
    summary: "Približno brojanje u stalnoj memoriji: nekoliko redova brojača, a od njih se uzima najmanji. Nikad ne kaže premalo.",
    input: {
      fields: [{ id: "ops", label: "redom (- povlači)", size: 58 }, { id: "ask", label: "pitaj", size: 26 }],
      presets: [
        { label: "Višak u jednoj skici, manjak u drugoj", values: { ops: "limun šljiva mango limun mango orah mango šljiva mango limun -orah", ask: "mango limun orah" } },
        { label: "Samo dodavanje: oprezno je tačnije", values: { ops: "urma urma kivi urma smokva kupina šljiva urma", ask: "urma kivi šljiva" } },
        { label: "Jedna reč: nema ko da smeta", values: { ops: "nar nar nar -nar", ask: "nar" } },
        { label: "Pitanje za reč koje nikad nije bilo", values: { ops: "jabuka kruška nar šljiva mango kupina badem", ask: "dunja avokado orah" } },
        { label: "Osam reči na osam brojača", values: { ops: "jabuka kruška malina mango avokado limun nar urma", ask: "limun urma nar jabuka" } },
      ],
      parse(v) {
        const split = (t) => t.trim().toLowerCase().split(/[\s,]+/).filter(Boolean), count = {};
        const good = (w) => { if (!/^[a-zčćžšđ]{1,9}$/.test(w)) throw new Error(`„${w}“: reč ima od 1 do 9 slova, bez cifara.`); return w; };
        const ops = split(v.ops).map((t) => {
          const by = /^[-−]/.test(t) ? -1 : 1, word = good(t.replace(/^[-−+]/, ""));
          count[word] = (count[word] ?? 0) + by;
          if (count[word] < 0) throw new Error(`„${t}“: ne može da se povuče reč koja nije ranije dodata.`);
          return { word, by };
        });
        if (!ops.length || ops.length > 14) throw new Error("Za prikaz treba od 1 do 14 događaja.");
        if (Object.keys(count).length > 8) throw new Error("Za prikaz najviše 8 različitih reči.");
        const ask = [...new Set(split(v.ask).map(good))];
        if (!ask.length || ask.length > 4) throw new Error("Za prikaz treba od 1 do 4 pitanja.");
        return { ops, ask };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), some = Array.from({ length: 1 + below(8) }, () => POOL[below(POOL.length)]), count = {}, ops = [];
        for (let k = 1 + below(14); k > 0; k--) { const word = some[below(some.length)], by = count[word] > 0 && rnd() < 0.25 ? -1 : 1; count[word] = (count[word] ?? 0) + by; ops.push({ word, by }); }
        return { ops, ask: [...new Set(Array.from({ length: 1 + below(4) }, () => (rnd() < 0.7 ? some[below(some.length)] : POOL[below(POOL.length)])))] };
      },
      /** Tabela i zadatak su tačni; skica nikad nije ispod stvarnog, ni iznad ukupnog; oprezna to obećava samo bez povlačenja. */
      valid({ ops, ask }, ans, scene) {
        const got = ans.split(", ").map((p) => p.split(": ")), alive = ops.reduce((s, o) => s + o.by, 0);
        if (got.length !== ask.length) return false;
        return ask.every((w, i) => {
          let n = 0; for (const o of ops) if (o.word === w) n += o.by;
          const mine = Number(got[i][1]);
          if (got[i][0] !== w || !Number.isInteger(mine) || mine < 0) return false;
          if (scene.id === "skica") return mine >= n && mine <= alive;
          if (scene.id === "oprezno") return ops.some((o) => o.by < 0) || (mine >= n && mine <= alive);
          return mine === n;
        });
      },
    },
    scenes: [task, exact, sketch, conservative], compare, deep,
  });
})();
