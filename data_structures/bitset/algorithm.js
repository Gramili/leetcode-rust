// Bitset: skup malih brojeva kao bitovi u nizu u64, naspram HashSet-a, uređenog Vec-a i zbijenih blokova. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 14, ...o });
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;

  // ---------- iste operacije kao u Rustu ----------
  const TOP = 639, MANY = 4;
  const wordOf = (v) => Math.floor(v / 64);
  const wordsOf = (set) => { const w = Array(wordOf(Math.max(...set)) + 1).fill(0n); for (const v of set) w[wordOf(v)] |= 1n << BigInt(v % 64); return w; };
  const placesOf = (w) => Array.from({ length: 64 }, (_, i) => i).filter((i) => (w >> BigInt(i)) & 1n);
  const both = ({ a, b }) => a.filter((v) => b.includes(v));
  const any = ({ a, b }) => [...new Set([...a, ...b])].sort((x, y) => x - y);
  const answerOf = (inter, count) => `oba: ${inter.length ? inter.join(" ") : "nijedan"}; bar jedan: ${count}`;
  const expected = (input) => answerOf(both(input), any(input).length);

  // ---------- crtež ----------
  const X0 = 40, PITCH = 11;
  /** Jedna reč kao 64 polja. Najniži bit je levo, da mesta idu istim redom kao brojevi. */
  const bitsRow = (key, y, w, name, look, h = 20) => [strong(`${key}n`, 8, y + h - 5, name),
    ...Array.from({ length: 64 }, (_, i) => { const on = (w >> BigInt(i)) & 1n; return mark.cell(`${key}${i}`, X0 + i * PITCH, y, 10, h, "", { state: on ? look(i) : "idle" }); })];
  const ticks = (y, w) => [0, 8, 16, 24, 32, 40, 48, 56].map((i) => label(`k${i}`, X0 + i * PITCH, y, String(w * 64 + i), { size: 12 }));
  const LW = 56;
  const listRow = (key, y, list, name, look, h = 36) => [label(`${key}n`, 16, y - 8, name), ...list.map((v, i) => mark.cell(`${key}${v}`, 16 + i * (LW + 5), y, LW, h, String(v), { size: 16, state: look(v, i) }))];
  const BW = 66, BX = 56;
  /** Red kutija, po jedna za svaku reč ili blok. */
  const boxRow = (key, y, n, name, text, look) => [strong(`${key}n`, 8, y + 20, name), ...Array.from({ length: n }, (_, i) => mark.cell(`${key}${i}`, BX + i * (BW + 4), y, BW, 28, text(i), { size: 12, state: look(i) }))];
  const heads = (n) => Array.from({ length: n }, (_, i) => label(`h${i}`, BX + i * (BW + 4) + BW / 2, 30, `${i * 64}–${i * 64 + 63}`, { size: 12, anchor: "middle" }));
  const NA = "A, crveni proizvodi", NB = "B, na stanju";

  // ---------- Zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", name: "Zadatak", title: "Isto pitanje, šezdeset četiri puta zaredom", height: 330,
    lead: "Prodavnica ima proizvode sa rednim brojevima od 0. Jedan filter daje crvene, drugi one na stanju. Koji su u oba, i koliko ih je bar u jednom?",
    article: [
      ["Šta se traži", `
        <p>Dva skupa celih brojeva, A i B. Traže se <b>presek</b>, brojevi koji su u oba, i veličina <b>unije</b>, broj onih koji su bar u jednom. Filteri u prodavnici, dozvole korisnika, stranice na kojima se pojavljuje neka reč: svuda je isto pitanje, a skupovi imaju i po milion članova.</p>
        <p>Bitno je kakvi su brojevi: <b>mali i gusti</b>. To su redni brojevi, dodeljeni od nule, a ne šifre od deset cifara.</p>`],
      ["Šta se plaća bez potrebe", `
        <p>Kad skup čuva same brojeva, svaki član je posebno traženje: izračunaj gde bi mogao da bude, pročitaj to mesto, uporedi. Odgovor na svako pitanje je samo „da“ ili „ne“, jedan bit, a za njega se svaki put čita bar četiri bajta sa drugog mesta u memoriji.</p>`],
      ["Ključno zapažanje", `
        <p>Ako su brojevi mali, broj ne mora ni da se zapiše. Dovoljno je da ima <b>svoje mesto</b>, i da na njemu piše jedan ili nula. Broj se čita iz toga gde bit stoji.</p>
        <p>Posledica je važnija od uštede: isto mesto u oba skupa znači isti broj. Pitanje „da li je u oba“ postaje „da li su oba bita jedan“, a to procesor za 64 mesta uradi jednom naredbom ${code("&")}. Ne traži se ništa, pa nema ni promašaja.</p>`],
      ["Šta je cena", `
        <p>Mesto postoji i za broj koga nema. Skup od tri broja zauzima isto koliko i skup od milion, ako im je najveći broj isti. Poslednji kadrovi pokazuju kad to prestane da bude dobro.</p>`],
    ],
    frames(input) {
      const { a, b } = input, f = [], inter = both(input), w = wordOf(inter[0] ?? a[0]), A = wordsOf(a)[w] ?? 0n, B = wordsOf(b)[w] ?? 0n, top = Math.max(...a, ...b), words = wordOf(top) + 1;
      const push = (o) => f.push({ kind: "list", ...o });
      push({ note: "dva skupa brojeva", calc: `A: ${a.length}, B: ${b.length}`, say: `Crvenih proizvoda je ${a.length}, a na stanju ih je ${b.length}. Brojevi su redni brojevi proizvoda.` });
      push({ asked: 1, note: `pitanje za broj ${a[0]}`, calc: `${a[0]}: ${b.includes(a[0]) ? "da" : "ne"}`, say: `Najprostije: uzmi broj iz A i potraži ga u B. Broj ${a[0]} ${b.includes(a[0]) ? "jeste tamo" : "nije tamo"}. Odgovor je jedan bit, a za njega je trebalo celo traženje.` });
      push({ asked: a.length, note: "po jedno traženje za svaki član skupa A", calc: `traženja: ${a.length}, nađeno: ${inter.length}`, say: `Posle svih članova skupa A, traženja je bilo ${a.length}, a nađeno je ${inter.length}. Za skup od milion članova bilo bi milion odvojenih traženja, i ništa iz jednog ne pomaže sledećem.` });
      const zoom = (o) => f.push({ kind: "bits", w, A, B, ...o });
      zoom({ rows: 1, note: `mesta za brojeve od ${w * 64} do ${w * 64 + 63}`, calc: `članova skupa A na ovom delu: ${placesOf(A).length}`, say: "Drugačije: svaki broj ima svoje mesto, i na njemu je samo oznaka da li je u skupu. Sam broj nigde ne piše, jer ga govori mesto. Ova 64 mesta su 64 bita, dakle jedan <code>u64</code>." });
      zoom({ rows: 2, note: "ista mesta za skup B", calc: `članova skupa B na ovom delu: ${placesOf(B).length}`, say: "Drugi skup ima ista mesta. Broj koji je u oba skupa sada je <b>kolona</b> u kojoj su oba polja obojena. Ništa ne mora da se traži." });
      zoom({ rows: 3, note: "A & B", calc: placesOf(A & B).length ? `u oba: ${placesOf(A & B).map((i) => i + w * 64).join(" ")}` : "na ovom delu nema zajedničkih", say: "Jedna naredba <code>&</code> uporedi svih 64 kolona odjednom. To je 64 odgovora „da li je u oba“, i za brojeve kojih uopšte nema." });
      f.push({ kind: "cost", rows: 2, note: "koliko mesta treba", calc: "", top, words, say: `Mesto mora da postoji za svaki broj do najvećeg. Ovde je najveći ${top}, pa treba ${words * 64} mesta, odnosno ${words * 8} B. Za raspon od milion brojeva to je 125 KB, ma koliko ih bilo u skupu.` });
      f.push({ kind: "cost", rows: 3, note: "koliko mesta treba", calc: "", top, words, answer: expected(input), say: `Ali ako su to šifre do četiri milijarde, isti raspored traži 512 MB, i za skup od dva člana. Koja struktura je prava zavisi od toga koliko je raspon popunjen. Za ova dva skupa odgovor je: ${expected(input)}.` });
      return f;
    },
    draw(f, { a, b }) {
      const m = [strong("note", 16, 24, f.note)];
      if (f.kind === "list") {
        const n = f.asked ?? 0;
        m.push(...listRow("a", 66, a, NA, (v, i) => (i < n ? (b.includes(v) ? "found" : "seen") : "idle")), ...listRow("b", 160, b, NB, (v) => (a.slice(0, n).includes(v) ? "found" : "idle")), strong("calc", 16, 250, f.calc));
      } else if (f.kind === "bits") {
        const { A, B, w } = f, hit = (i) => (f.rows === 3 && ((A & B) >> BigInt(i)) & 1n ? "found" : "active");
        m.push(label("la", 16, 54, NA), ...bitsRow("A", 62, A, "A", hit, 28), ...(f.rows > 1 ? [label("lb", 16, 120, NB), ...bitsRow("B", 128, B, "B", hit, 28)] : []), ...(f.rows > 2 ? [label("lr", 16, 186, "A & B"), ...bitsRow("R", 194, A & B, "&", () => "found", 28)] : []), ...ticks(246, w), strong("calc", 16, 290, f.calc));
      } else {
        const rows = [[`do ${f.top}`, `${f.words * 8} B`, 3, "found"], ["do 1.000.000", "125 KB", 60, "active"], ["do 4.294.967.295", "512 MB", 470, "compare"]].slice(0, f.rows);
        rows.forEach(([t, v, w, state], i) => m.push(label(`cl${i}`, 16, 80 + i * 70, `brojevi ${t}`), mark.cell(`cb${i}`, 210, 58 + i * 70, w, 34, "", { state }), strong(`cv${i}`, 222 + w, 80 + i * 70, v)));
        m.push(label("cn", 16, 290, "dužine traka nisu u srazmeri: poslednja bi bila 4.000 puta duža od srednje"));
      }
      return m;
    },
  };

  // ---------- 1. HashSet ----------
  const hashed = {
    id: "hes", tab: "1. HashSet", name: "HashSet", file: "hashed", title: "Svaki član posebno pita drugi skup", height: 300,
    time: "O(manji skup)", space: "O(n)",
    lead: "Ono što bi se napisalo prvo: <code>intersection</code> i <code>union</code> iz standardne biblioteke. Radi za bilo koje brojeve, ali za svaki plaća celo traženje.",
    pro: "Gotov, i ne zavisi od veličine brojeva; dodavanje i pitanje su u proseku O(1)", con: "Celo traženje za svaki član, a za svaki rezultat i upis u novu tabelu; redosled je proizvoljan",
    article: [
      ["Ideja", `<p>Uzme se manji skup, i za svaki njegov član se pita da li je u većem. Biblioteka to već radi: ${code("intersection")} sam bira manji skup za prolaz. Kako tabela iznutra nalazi član, opisuje ${page("data_structures/hash_map", "Hash map")}.</p>`],
      ["Zašto je sporije nego što izgleda", `<p>Broj traženja je mali, ali svako čita drugo mesto u memoriji. Dok tabela staje u keš, to prolazi neprimetno. Kad ne staje, pitanja sve češće čekaju na memoriju. Uz to se svaki broj hešira funkcijom otpornom na nameštene ključeve, a to ovde ničemu ne služi. Brojke su u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Lenji pogled, pa nov skup", `<p>${code("intersection")} ne pravi skup, nego iterator nad pozajmljenim skupovima. Ako je potreban samo broj zajedničkih, ${code("a.intersection(&b).count()")} ne zauzima ništa. Ovde rezultat treba i za dalje filtriranje, pa se skuplja u nov skup.</p>`],
      ["Kad je baš ovo pravo", `<p>Kad brojevi nisu gusti i ne dolaze uređeni, a skup se često menja: šifre korisnika koji su trenutno prijavljeni, brojevi računa. I kad ključ uopšte nije broj. Bitset tada nije sporiji izbor, nego nemoguć.</p>`],
      ["Zamka: redosled", `<p>Prolaz kroz ${code("HashSet")} daje brojeve proizvoljnim redom, i to drugačijim u svakom pokretanju programa. Ispis zato mora prvo da se sortira. Ostala tri oblika na ovoj stranici daju uređene brojeve bez dodatnog posla.</p>`],
    ],
    frames(input) {
      const { a, b } = input, f = [], out = [], swap = b.length < a.length, small = swap ? b : a, big = swap ? a : b, [ns, nb] = swap ? ["B", "A"] : ["A", "B"];
      const push = (o) => f.push({ out: [...out], swap, ...o });
      push({ at: -1, note: `prolazi se kroz ${ns}, a pita se ${nb}`, hl: ["let both = self.items.intersection(&other.items);"], say: `Skup ${ns} ${small.length === big.length ? "nije veći" : "je manji"}, pa se prolazi kroz njega. Na slici su brojevi uređeni radi čitljivosti; u tabeli je redosled proizvoljan.` });
      small.forEach((v, i) => { const yes = big.includes(v); if (yes) out.push(v); push({ at: i, v, yes, note: `traženje ${i + 1} od ${small.length}`, hl: [yes ? "items: both.copied().collect()," : "let both = self.items.intersection(&other.items);"], say: yes ? `Broj ${v} se hešira, nađe se njegovo mesto u ${nb}, i broj je tamo. Upisuje se u nov skup, a to je još jedno heširanje.` : `Broj ${v} se hešira i traži u ${nb}, ali ga tamo nema. Traženje je plaćeno, a nije dalo ništa.` }); });
      push({ at: small.length, note: "unija: svi iz jednog, pa novi iz drugog", hl: ["let any = self.items.union(&other.items);", "items: any.copied().collect(),"], answer: answerOf([...out].sort((x, y) => x - y), any(input).length), say: `Presek ima ${numbers(out.length)}. Za uniju se svaki broj oba skupa ponovo hešira i upisuje, i dobije se ${numbers(any(input).length)}. Traženja za sam presek je bilo ${small.length}.` });
      return f;
    },
    draw(f, { a, b }) {
      const look = (mine) => (v, i) => (mine ? (i === f.at ? (f.yes ? "found" : "compare") : i < f.at ? "seen" : "idle") : v === f.v && f.yes ? "found" : "idle");
      return [strong("note", 16, 24, f.note), ...listRow("a", 66, a, NA, look(!f.swap)), ...listRow("b", 146, b, NB, look(f.swap)), ...listRow("o", 226, f.out, "u oba", () => "found")];
    },
  };

  // ---------- 2. uređen Vec ----------
  const sorted = {
    id: "uredjen", tab: "2. Uređen Vec", name: "Uređen Vec", file: "sorted", title: "Dva prsta kroz dva uređena spiska", height: 300,
    time: "O(n + m)", space: "O(n)",
    lead: "Brojevi stoje uređeni jedan za drugim. Presek je jedan uporedan prolaz: manji broj nema para, pa se samo preskoči.",
    pro: "Četiri bajta po članu, uređen, i brz kad je skup mali; ne zavisi od raspona", con: "Dodavanje u sredinu pomera ostatak; svaki član se i dalje poredi posebno",
    article: [
      ["Ideja", `<p>Dva ${concept("dva-pokazivaca", "pokazivača")} kreću od početka oba spiska. Ako su brojevi jednaki, nađen je zajednički i oba idu dalje. Ako nisu, dalje ide onaj kod manjeg.</p>`],
      ["Zašto je tačno", `<p>Neka je u A na redu 18, a u B 40. Sve što u B još nije pročitano je 40 ili više, jer je spisak uređen, a sve ranije je već prošlo. Broj 18 zato sigurno nema para i može da se odbaci bez traženja. Svaki korak odbaci bar jedan broj, pa ih je najviše n + m.</p>`],
      ["Unija istim prolazom", `<p>Uzima se manji od dva broja, a kad su jednaki, pomeraju se oba pokazivača, pa se broj upiše samo jednom. Kad se jedan spisak potroši, ostatak drugog ide ceo. To je spajanje iz ${page("algorithms/merge_sort", "Merge sort-a")}, uz izbacivanje duplikata.</p>`],
      ["Kad je bolji od bitseta", `<p>Kad je članova malo prema rasponu. Ovde se plaća po članu, a kod bitseta po 64 mesta, popunjena ili ne. Gde je prelom na ovom računaru, stoji u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Kad je jedan skup mnogo manji", `<p>Za deset brojeva naspram milion, prolaz kroz milion je rasipanje. Tada se za svaki od deset pušta ${concept("binarna-pretraga", "binarna pretraga")} u velikom, ili ${concept("eksponencijalna-pretraga", "eksponencijalna")} od mesta gde se stalo. Ovde to nije urađeno, da bi se videla osnovna ideja.</p>`],
    ],
    frames(input) {
      const { a, b } = input, f = [], out = []; let i = 0, j = 0, step = 0;
      const push = (o) => f.push({ i, j, out: [...out], ...o });
      push({ note: "oba pokazivača su na početku", hl: ["let (mut i, mut j, mut items) = (0, 0, Vec::new());"], say: "Oba spiska su uređena. Porede se samo dva broja na koja pokazivači pokazuju." });
      while (i < a.length && j < b.length) {
        const [x, y] = [a[i], b[j]], first = step++ < 3;
        if (x === y) { out.push(x); push({ now: "=", note: `korak ${step}: ${x} = ${y}`, hl: ["items.push(a[i]);"], say: `Oba pokazuju na ${x}. Broj je u oba skupa, pa ide u rezultat, i oba pokazivača se pomeraju.` }); i++; j++; }
        else if (x < y) { push({ now: "<", note: `korak ${step}: ${x} < ${y}`, hl: ["Ordering::Less => i += 1,"], say: first ? `U A je ${x}, a u B je najmanji preostali ${y}. Broj ${x} zato ne može da se pojavi dalje u B, i preskače se.` : `Broj ${x} iz A nema para, jer je u B ostalo samo ${y} i više.` }); i++; }
        else { push({ now: ">", note: `korak ${step}: ${x} > ${y}`, hl: ["Ordering::Greater => j += 1,"], say: first ? `Sada je manji broj u B: ${y}. U A je ostalo samo ${x} i više, pa ${y} nema para.` : `Broj ${y} iz B nema para, jer je u A ostalo samo ${x} i više.` }); j++; }
      }
      const rest = [...a.slice(i), ...b.slice(j)].length;
      push({ end: true, note: `kraj posle koraka: ${step}`, hl: ["let (mut i, mut j, mut items) = (0, 0, Vec::new());"], answer: answerOf(out, any(input).length), say: `${rest ? `Jedan spisak je potrošen. U drugom je ostalo brojeva: ${rest}, i nijedan više ne može da ima par` : "Oba spiska su potrošena"}. U preseku je ${numbers(out.length)}. Unija je isti takav prolaz, samo što se upisuje i ono što nema para, i ima ih ${any(input).length}.` });
      return f;
    },
    draw(f, { a, b }) {
      const look = (at) => (v, k) => (k < at ? (f.out.includes(v) ? "found" : "seen") : k === at && !f.end ? (f.now === "=" ? "found" : "active") : "idle"), px = (k) => 16 + k * (LW + 5) + LW / 2;
      const m = [strong("note", 16, 24, f.note), ...listRow("a", 66, a, NA, look(f.i)), ...listRow("b", 152, b, NB, look(f.j)), ...listRow("o", 246, f.out, "u oba", () => "found")];
      if (!f.end) m.push(mark.pointer("pi", px(f.i), 105, "", { state: "active" }), mark.pointer("pj", px(f.j), 191, "", { state: "active" }));
      return m;
    },
  };

  // ---------- 3. bitset ----------
  const LEN = 10;
  const bitset = {
    id: "bitset", tab: "3. Bitset", name: "Bitset", file: "bitset", title: "Broj je mesto, a jedna naredba je 64 odgovora", height: 372, best: true,
    time: "O(raspon / 64)", space: "raspon / 8 bajtova",
    lead: "Niz reči od 64 bita. Broj v je bit <code>v % 64</code> u reči <code>v / 64</code>. Presek je <code>&amp;</code>, a unija <code>|</code>, reč po reč, bez ijednog traženja.",
    pro: "Najbrži presek, unija i pitanje kad je raspon popunjen; memorija unapred poznata", con: "Plaća se raspon, a ne broj članova: redak skup troši i vreme i memoriju na nule",
    article: [
      ["Ideja", `<p>${code("v / 64")} kaže u kojoj je reči bit, a ${code("v % 64")} na kom je mestu u njoj. Dodavanje je ${code("|")} sa jednom jedinicom, brisanje ${code("&")} sa svim osim nje, a pitanje pomeranje i jedan bit. To je ${concept("bitmaska", "bitmaska")} produžena na više reči: jedna reč pokriva 64 broja, a niz reči koliko god treba.</p>`],
      ["Zašto je presek baš &amp;", `<p>Isti broj u oba skupa ima istu reč i isto mesto. Bit rezultata je jedan tačno kad su oba bita jedan, a to je definicija preseka. Isto tako je ${code("|")} unija, ${code("a & !b")} razlika, a ${code("a ^ b")} brojevi koji su u tačno jednom skupu. Bitovi se međusobno ne diraju, pa 64 odgovora stižu zajedno.</p>`],
      ["Od bitova nazad do brojeva", `<p>Rezultat je opet bitset, i često više i ne treba: sledeći filter se primeni direktno na njega. Kad brojevi ipak trebaju, ${concept("trailing-zeros-i-count-ones", "<code>trailing_zeros</code>")} kaže gde je najniža jedinica, a ${concept("brisanje-najnizeg-bita", "<code>left &amp;= left - 1</code>")} je ugasi. Petlja se u svakoj reči vrti onoliko puta koliko ima jedinica, a prazna reč košta jedno poređenje. Brojevi pri tom izlaze uređeni, iako ništa nije sortirano.</p>`],
      ["Različite dužine", `<p>Nizovi reči ne moraju biti isto dugi. Kod preseka ${concept("zip", "<code>zip</code>")} stane kod kraćeg, i to je tačno: dalje je jedan skup prazan. Kod unije bi ista petlja <b>izgubila rep</b> dužeg skupa, bez ikakve greške u izvršavanju. Zato ${code("union")} polazi od kopije dužeg. Slika je u tabu „Dublje“, a test ${code("edges")} proba oba redosleda.</p>`],
      ["Koliko zauzima", `<p>Najveći broj podeljen sa 8, u bajtovima. Milion proizvoda je 125 KB po skupu. Uređen ${code("Vec<u32>")} troši 32 bita po članu, pa je bitset manji čim je u skupu više od svakog 32. broja iz raspona.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("1u64 << (value % 64)")}: tip jedinice piše odmah. Gde ga ništa drugo ne određuje, obično ${code("1")} je ${code("i32")}, a pomeraj za 32 ili više tada je u razvojnom režimu panika.</li>
        <li>${code("get")} umesto ${code("[]")}: pitanje za broj van niza vraća „ne“, umesto da program padne.</li>
        <li>${code("count_ones")} na celom nizu daje veličinu skupa. Ona se ne pamti, pa ${code("len()")} nije besplatan kao kod ${code("HashSet")}-a.</li>
        <li>${code("from_values")} prvo nađe najveći broj, da se niz zauzme jednom, umesto da raste usput.</li></ul>`],
    ],
    frames(input) {
      const { a, b } = input, f = [], out = [], A = wordsOf(a), B = wordsOf(b), n = Math.min(A.length, B.length), R = [], big = a.at(-1);
      const push = (o) => f.push({ A, B, R: [...R], out: [...out], ...o });
      push({ w: wordOf(big), zoom: 1, one: big % 64, calc: `${big} / 64 = ${wordOf(big)}, ostatak ${big % 64}`, hl: ["let (word, bit) = (value as usize / 64, 1u64 << (value % 64));"], say: `Skupovi su već upisani: u svakoj kutiji je broj jedinica u toj reči. Broj ${big}, na primer, ide u reč ${wordOf(big)}, na mesto ${big % 64}. Skup A ima reči: ${A.length}, a B: ${B.length}.` });
      for (let w = 0; w < n; w++) {
        const r = A[w] & B[w], c = placesOf(r).length; R.push(r);
        push({ w, zoom: 3, calc: `reč ${w}: zajedničkih ${c}`, hl: ["words: pairs.map(|(a, b)| a & b).collect(),"], say: !A[w] && !B[w] ? `Reč ${w} je prazna u oba skupa. Bitset to ne zna unapred: i ovo je jedno čitanje i jedno <code>&</code>.` : c ? `Reč ${w}: jedno <code>&</code>, i ostaju samo kolone gde su oba bita jedan. Zajedničkih je ${c}, a upoređeno je 64 mesta.` : `Reč ${w}: nijedna kolona nema oba bita, pa je rezultat nula. Trajalo je isto kao i kad ih ima.` });
      }
      const skipped = Math.abs(A.length - B.length);
      R.forEach((r, w) => { let left = r; for (const i of placesOf(r)) { const next = left & (left - 1n); out.push(w * 64 + i); push({ w, zoom: 3, left: next, one: i, calc: `trailing_zeros = ${i}, broj je ${w} · 64 + ${i} = ${w * 64 + i}`, hl: ["out.push(at as u32 * 64 + left.trailing_zeros());", "left &= left - 1;"], say: out.length === 1 ? `Sada nazad do brojeva. Pre prve jedinice u reči ${w} stoji nula: ${i}, pa je to broj ${w * 64 + i}. Jedinica se zatim gasi, i sledeća postaje prva.` : `Sledeća jedinica u reči ${w} je na mestu ${i}: broj ${w * 64 + i}.` }); left = next; } });
      push({ union: true, calc: `presek je stao kod reči ${n}, a unija ide do ${Math.max(A.length, B.length)}`, hl: ["*word |= more;", "ones.sum::<u32>() as usize"], answer: answerOf(out, any(input).length), say: `${out.length ? "" : "U rezultatu nema nijedne jedinice, pa nema ni brojeva. "}Unija je isti prolaz sa <code>|</code>, a <code>count_ones</code> sabere jedinice: ${any(input).length}. ${skipped ? "Reči kojih u kraćem skupu nema prepisuju se iz dužeg." : "Ovde su oba niza iste dužine."} Presek je pročitao ${n} ${plural(n, "par", "para", "parova")} reči, i toliko bi ih bilo i da su sva mesta popunjena.` });
      return f;
    },
    draw(f) {
      const n = Math.max(f.A.length, f.B.length), cnt = (W) => (i) => (i < W.length ? String(placesOf(W[i]).length) : "nema"), look = (W) => (i) => (i >= W.length ? "ghost" : !f.union && i === f.w ? "active" : "idle");
      const U = Array.from({ length: n }, (_, i) => (f.A[i] ?? 0n) | (f.B[i] ?? 0n)), last = f.union ? U : f.R, m = [...heads(n), ...boxRow("A", 40, n, "A", cnt(f.A), look(f.A)), ...boxRow("B", 74, n, "B", cnt(f.B), look(f.B))];
      m.push(strong("rn", 8, 128, f.union ? "A|B" : "A&B"), ...last.map((r, i) => mark.cell(`r${i}`, BX + i * (BW + 4), 108, BW, 28, String(placesOf(r).length), { size: 12, state: f.union || i === f.w ? "found" : r ? "seen" : "idle" })));
      if (f.zoom) {
        const a = f.A[f.w] ?? 0n, b = f.B[f.w] ?? 0n, r = f.left ?? (a & b), dim = f.left != null;
        m.push(label("zt", 8, 166, `reč ${f.w}, bit po bit`), ...bitsRow("za", 176, a, "A", (i) => (f.zoom === 1 && i !== f.one ? "seen" : dim ? "seen" : "active")));
        if (f.zoom === 3) {
          m.push(...bitsRow("zb", 202, b, "B", () => (dim ? "seen" : "active")), ...bitsRow("zr", 228, r, "&", () => "found").filter((x) => !(dim && x.key === `zr${f.one}`)));
          if (dim) m.push(mark.cell(`zr${f.one}`, X0 + f.one * PITCH, 228, 10, 20, "", { state: "compare" }));
        }
        m.push(...ticks(266, f.w));
      }
      m.push(strong("calc", 16, 308, f.calc), label("out", 16, 350, f.out.length ? `u oba: ${f.out.join(" ")}` : "u oba: još nijedan broj nije pročitan"));
      return m;
    },
  };

  // ---------- 4. zbijeni blokovi ----------
  const blocksOf = (set) => { const m = new Map(); for (const v of set) { const k = wordOf(v); m.set(k, [...(m.get(k) ?? []), v % 64]); } return m; };
  const shape = (p) => (p.length > MANY ? "bitovi" : "spisak");
  const chunked = {
    id: "blokovi", tab: "4. Zbijeni blokovi", name: "Zbijeni blokovi", file: "chunked", title: "Prazan deo raspona ne postoji, a redak se piše kao spisak", height: 340,
    time: "O(neprazni blokovi)", space: "O(n), najviše 2 B po članu + blokovi",
    lead: "Raspon se podeli na blokove. Prazan se ne čuva, a svaki drugi bira manji od dva oblika: kratak spisak mesta, ili bitove. To je ideja Roaring bitmapa.",
    pro: "Podnosi i guste i retke delove u istom skupu, do najvećeg <code>u32</code>", con: "Najviše koda, i sporiji od običnog bitseta kad je raspon popunjen",
    article: [
      ["Ideja", `<p>Gornji bitovi broja kažu u kom je bloku, a donji gde je u njemu. Čuvaju se samo neprazni blokovi, uz uređen spisak njihovih rednih brojeva. Presek prvo spoji ta dva spiska, kao kod uređenog ${code("Vec")}-a, pa samo zajedničke blokove gleda iznutra.</p>
        <p>Na slici blok ima 64 broja, da bi stao na ekran. U merenju ima 65.536, isto kao kod Roaring-a. Kod je isti, menja se samo ${code("shift")}: 6 ili 16.</p>`],
      ["Kada spisak, a kada bitovi", `<p>Mesto u bloku staje u ${code("u16")}, dakle 16 bitova po članu. Bitovi koštaju po jedan za svako mesto, bilo ga ili ne bilo. Prelom je zato na <b>šesnaestini bloka</b>: kod 65.536 mesta to je 4.096 članova, i tada oba oblika imaju po 8 KB. Na slici je prelom četiri člana. Test ${code("shape_changes_at_the_limit")} proverava baš tu granicu.</p>`],
      ["Tri vrste preseka", `<ul><li>Dva spiska, ili spisak i bitovi: prolazi se kroz spisak, a pita se drugi blok. Najviše 4.096 pitanja.</li><li>Dvoje bitova: ${code("&")} reč po reč, kao kod bitseta. Rezultat ume da bude redak, pa se oblik bira ponovo.</li><li>Blok koga u drugom skupu nema: preskače se ceo, ma koliko članova imao.</li></ul>`],
      ["Šta je ovde uprošćeno", `<p>Presek dva spiska pita drugi spisak ${concept("binarna-pretraga", "binarnom pretragom")} za svaki član; uporedan prolaz iz scene 2 bi svaki spisak pročitao samo jednom. Unija kratke spiskove uvek prvo pretvori u bitove, pa nazad, i to se u merenju retkih skupova vidi. Prave biblioteke imaju poseban put za svaki par oblika, i još treći oblik, za duge nizove uzastopnih brojeva.</p>`],
      ["Kad je baš ovo pravo", `<p>Kad se gustina ne zna unapred, ili je neravnomerna: spisak dokumenata za svaku reč u pretrazi, gde se česta reč javlja svuda, a retka na tri mesta. Tada se u stvarnom programu uzima gotov paket, ${code("roaring")}, a ne ovaj kod. Paket nije meren ovde.</p>`],
    ],
    frames(input) {
      const { a, b } = input, f = [], A = blocksOf(a), B = blocksOf(b), ka = [...A.keys()], kb = [...B.keys()], R = new Map(), size = (m) => [...m.values()].reduce((s, p) => s + (p.length > MANY ? 8 : 2 * p.length), 0); let i = 0, j = 0;
      const push = (o) => f.push({ A, B, R: new Map(R), ...o });
      const dense = [...A, ...B].find(([, p]) => p.length > MANY);
      push({ calc: `sadržaj: A ${size(A)} B, B ${size(B)} B`, hl: ["for run in sorted.chunk_by(|a, b| a >> shift == b >> shift) {", "let block = if places.len() <= limit(shift) {"], say: `Svaki neprazan blok je izabrao oblik. Do 4 člana je spisak, po dva bajta; ${dense ? `blok ${dense[0]} ih ima ${dense[1].length}, pa je kraći kao 8 bajtova bitova` : "ovde nijedan blok nema više, pa su svi spiskovi"}. Prazni ne postoje.` });
      while (i < ka.length && j < kb.length) {
        const [x, y] = [ka[i], kb[j]];
        if (x !== y) { const mine = x < y, k = mine ? x : y, p = (mine ? A : B).get(k); push({ k, skip: true, calc: `blok ${k} postoji samo u ${mine ? "A" : "B"}`, hl: [mine ? "Ordering::Less => i += 1," : "Ordering::Greater => j += 1,"], say: `Blok ${k} je samo u skupu ${mine ? "A" : "B"}. Preskače se ceo, sa ${p.length === 1 ? "jednim članom" : `svih ${p.length} članova`}, a da se u njega i ne pogleda.` }); if (mine) i++; else j++; continue; }
        const p = A.get(x), q = B.get(x), r = p.filter((v) => q.includes(v)), two = p.length > MANY && q.length > MANY, few = p.length > MANY ? q : p; if (r.length) R.set(x, r); i++; j++;
        push({ k: x, calc: r.length ? `u oba: ${r.map((v) => x * 64 + v).join(" ")}` : `blok ${x}: ništa zajedničko, pa se i ne čuva`, hl: two ? ["let both = a.iter().zip(b).map(|(a, b)| a & b);", "from_words(both.collect(), shift)"] : ["let both = few.iter().copied().filter(|&p| rest.has(p));"], say: two ? `Blok ${x} je u oba skupa bitovi, pa je dovoljno jedno <code>&</code>. Ostalo je ${r.length}, i zato je rezultat ${r.length > MANY ? "opet bitovi" : r.length ? "sada spisak: oblik se bira ponovo" : "prazan"}.` : `Blok ${x} postoji u oba, a bar jedan je spisak. Prolazi se kroz spisak od ${few.length === 1 ? "jednog člana" : `${few.length} člana`}, i svaki se traži u drugom bloku. Nađeno: ${r.length}.` });
      }
      const inter = both(input), blocks = new Set([...ka, ...kb]).size;
      push({ union: true, calc: `blokova u uniji: ${blocks}`, hl: ["out.push(a.min(b), left.union(right, self.shift));"], answer: answerOf([...R].flatMap(([k, p]) => p.map((v) => k * 64 + v)), any(input).length), say: `U preseku je ${numbers(inter.length)}. Unija prolazi kroz sve blokove koje ima bar jedan skup, ${blocks}, i daje ${numbers(any(input).length)}. Da je neki broj bio i oko četiri milijarde, to bi bio samo jedan blok više.` });
      return f;
    },
    draw(f, { a, b }) {
      const n = wordOf(Math.max(...a, ...b)) + 1, text = (M) => (i) => (M.has(i) ? `${shape(M.get(i))} ${M.get(i).length}` : ""), U = blocksOf(any({ a, b }));
      const look = (M) => (i) => (!M.has(i) ? "ghost" : i === f.k ? (f.skip ? "compare" : "active") : f.k > i ? "seen" : "idle"), last = f.union ? U : f.R;
      const m = [...heads(n), ...boxRow("A", 40, n, "A", text(f.A), look(f.A)), ...boxRow("B", 74, n, "B", text(f.B), look(f.B)), strong("rn", 8, 128, f.union ? "A|B" : "A&B"), ...[...last].map(([k, p]) => mark.cell(`r${k}`, BX + k * (BW + 4), 108, BW, 28, `${shape(p)} ${p.length}`, { size: 12, state: "found" }))];
      const inner = (key, y, name, p, hit) => (!p ? [strong(`${key}n`, 8, y + 18, name), label(`${key}e`, X0, y + 18, "ovog bloka nema")] : p.length > MANY ? bitsRow(key, y, p.reduce((w, v) => w | (1n << BigInt(v)), 0n), name, (i) => (hit?.includes(i) ? "found" : "active"), 24)
        : [strong(`${key}n`, 8, y + 18, name), ...p.map((v, i) => mark.cell(`${key}p${v}`, X0 + i * 48, y, 42, 24, String(v), { size: 14, state: hit?.includes(v) ? "found" : "active" }))]);
      if (f.k != null) { const p = f.A.get(f.k), q = f.B.get(f.k), hit = f.skip ? [] : f.R.get(f.k) ?? []; m.push(label("zt", 8, 172, `blok ${f.k}, mesta unutar bloka`), ...inner("za", 184, "A", p, hit), ...inner("zb", 218, "B", q, hit)); if (p?.length > MANY || q?.length > MANY) m.push(...[0, 8, 16, 24, 32, 40, 48, 56].map((i) => label(`k${i}`, X0 + i * PITCH, 262, String(i), { size: 12 }))); }
      m.push(strong("calc", 16, 300, f.calc));
      return m;
    },
  };

  // ---------- poređenje ----------
  const row = (rows, n) => rows.find((r) => r.n === n), FILES = [["hashed", "HashSet"], ["sorted", "Uređen Vec"], ["bitset", "Bitset"], ["chunked", "Blokovi"]];
  const compare = {
    nLabel: "članova u svakom skupu",
    layouts: [["presek", "presek"], ["unija", "unija"], ["pitanje", "1.000 pitanja"], ["prolaz", "prolaz redom"]],
    benchNote: "Dva skupa nasumičnih brojeva iz istog raspona, od 0 do 1.048.575, a menja se broj članova. Presek i unija prave ceo nov skup. Blokovi su od po 65.536 brojeva. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Memorija je izmerena brojanjem zauzetih bajtova na heap-u. Nanosekunde važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: Bitset",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), time = (x) => (x < 1e3 ? `${r(x)} ns` : x < 1e6 ? `${r(x / 1e3)} µs` : `${r(x / 1e6)} ms`), mem = (b) => (b >= 1e6 ? `${r(b / 1e6)} MB` : `${r(b / 1e3)} KB`);
      const N = 100_000, line = (name, x, show) => `<tr><td>${name}</td>${FILES.map(([k]) => `<td>${show(x[k])}</td>`).join("")}</tr>`, head = (t) => `<thead><tr><th>${t}</th>${FILES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead>`;
      const pr = row(bench.presek, N), wins = bench.presek.filter((x) => FILES.every(([k]) => x.bitset <= x[k])).map((x) => x.n), loses = bench.presek.filter((x) => x.sorted < x.bitset).map((x) => x.n), few = row(bench.presek, 100), far = bench.retko.at(-1), farM = bench.retko_memorija.at(-1), walk = row(bench.prolaz, N), low = Math.max(...loses, 0), high = Math.min(...wins);
      return `<p>Sto hiljada članova u rasponu od oko milion, dakle svaki deseti broj:</p><table>${head("")}<tbody>
        ${line("presek", pr, time)}${line("unija", row(bench.unija, N), time)}${line("1.000 pitanja", row(bench.pitanje, N), time)}${line("memorija jednog skupa", row(bench.memorija, N), mem)}</tbody></table>
        <p>Izabran je bitset jer je ovo zadatak za koji je napravljen: redni brojevi od nule, i skupovi koji zauzimaju vidljiv deo raspona. Presek je tu ${r(pr.sorted / pr.bitset)} puta brži nego kod uređenog ${code("Vec")}-a, i ${r(pr.hashed / pr.bitset)} puta brži nego kod ${code("HashSet")}-a, a vreme mu gotovo ne zavisi od broja članova.</p>
        <p>Kad članova ostane hiljadu, a raste samo raspon iz kog su, slika se okrene:</p><table>${head("presek, raspon")}<tbody>
        ${bench.retko.map((x) => line(num(x.n), x, time)).join("")}${line("memorija na najvećem", farM, mem)}</tbody></table>
        <ul><li><b>Gde izabrano gubi, malo članova:</b> ${low ? `do ${num(low)} članova u rasponu od milion presek je brži kod uređenog ${code("Vec")}-a (za 100 članova ${r(few.bitset / few.sorted)} puta), a od ${num(high)} je najbrži bitset. Prelom je dakle negde između, ispod jednog procenta popunjenosti.` : "u ovom merenju nije izgubio ni na jednoj veličini."}</li>
        <li><b>Gde gubi, veliki raspon:</b> hiljadu članova u rasponu od sto miliona daje presek od ${time(far.bitset)}, ${r(far.bitset / far.sorted)} puta sporiji od uređenog ${code("Vec")}-a, i ${mem(farM.bitset)} umesto ${mem(farM.sorted)}.</li>
        <li><b>Gde gubi, prolaz:</b> kad se samo čitaju svi članovi redom, ${code("Vec")} ih ima već ispisane i ${r(walk.bitset / walk.sorted)} puta je brži na 100.000 članova.</li></ul>`;
    },
    article: [
      ["Kako da izabereš", `
        <table><thead><tr><th>kakvi su brojevi</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>do 64 moguća</td><td>jedan ${code("u64")}, kao ${concept("bitmaska", "bitmaska")}</td></tr>
        <tr><td>redni brojevi od nule, skupovi zauzimaju bar procenat raspona</td><td>bitset</td></tr>
        <tr><td>malo članova, skup se jednom napravi, pa se samo čita</td><td>uređen ${code("Vec")}</td></tr>
        <tr><td>veliki raspon, gustina se ne zna ili je neravnomerna</td><td>zbijeni blokovi, paket ${code("roaring")}</td></tr>
        <tr><td>članovi stalno ulaze i izlaze, a preseci su retki</td><td>${code("HashSet")}, ili bitset ako je raspon mali</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>HashSet</th><th>Uređen Vec</th><th>Bitset</th><th>Blokovi</th></tr></thead><tbody>
        <tr><td>još tri filtera</td><td>tri nova preseka, član po član</td><td>tri prolaza</td><td>tri puta ${code("&")} po reči</td><td>tri preseka, sve manje blokova</td></tr>
        <tr><td>„nije crveno“</td><td>prolaz kroz sve proizvode</td><td>prolaz kroz sve proizvode</td><td>${code("a & !b")}; za samo ${code("!b")} mora da se zna raspon</td><td>${code("a & !b")} po bloku</td></tr>
        <tr><td>proizvod se rasproda</td><td>${code("remove")}, O(1)</td><td>pomeranje ostatka</td><td>jedan bit</td><td>izmena jednog bloka</td></tr>
        <tr><td>šifre umesto rednih brojeva</td><td>bez izmene</td><td>bez izmene</td><td>prvo tabela šifra → redni broj</td><td>radi, ali su blokovi skoro prazni</td></tr>
        <tr><td>koliko ih je ispod datog broja</td><td>prolaz kroz sve</td><td>${code("partition_point")}</td><td>${code("count_ones")} do te reči; slika u „Dublje“</td><td>zbir po blokovima</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka nema bitset. ${code("HashSet")} i ${code("BTreeSet")} su skupovi za bilo koji tip, i za svaki član čuvaju ceo ključ. Paket ${code("fixedbitset")} je oblik iz scene 3: niz reči, sa metodama ${code("insert")}, ${code("intersect_with")}, ${code("union_with")} i ${code("ones")}, pri čemu se najveća veličina zadaje unapred. Paket ${code("roaring")} je oblik iz scene 4, za sve brojeve do najvećeg ${code("u32")}. Nijedan od ta dva nije meren ovde.</p>`],
      ["Kako čitati merenje", `
        <p>Vreme preseka kod bitseta je skoro ravna crta, jer se uvek čita istih 16.384 reči. Zato na maloj strani grafika izgleda najgore, a na velikoj najbolje: ostali rastu sa brojem članova, a on ne. Blokovi su između: raspon od milion je samo 16 blokova, i oblik im se promeni kad u bloku bude više od 4.096 članova. Otuda skok pa pad na njihovoj krivoj.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>${code("Vec<bool>")}.</b> Isto mesto za svaki broj, ali ceo bajt umesto bita: osam puta više memorije. Pojedinačan upis je prostiji. Nije mereno ovde.</li>
        <li><b>${code("BTreeSet")}.</b> Uređen kao ${code("Vec")}, a sa brzim dodavanjem. Kako radi iznutra, opisuje ${page("data_structures/b_tree", "B-tree")}. Presek je i tu član po član.</li>
        <li><b>Sabijanje uzastopnih.</b> Za brojeve kao što su „svi od 1.000 do 900.000“ najmanji je zapis početak i dužina. Roaring ga ima kao treći oblik bloka: ${page("data_structures/roaring_bitmap", "Roaring bitmap")}.</li></ul>`],
    ],
  };

  // ---------- Dublje ----------
  const LONG = [2, 0, 3, 1, 4], SHORT = [1, 2];
  const tail = {
    label: "broj jedinica po rečima; drugi skup ima samo dve reči", height: 236,
    frames: () => [
      { n: 0, say: "Prvi skup ima pet reči, a drugi samo dve, jer mu je najveći broj ispod 128. Reči kojih nema znače „prazno“, a ne „nepoznato“." },
      { n: 2, bad: true, say: "Petlja sa <code>zip</code> napravi samo onoliko parova koliko ih ima kraći. Za presek je to tačno. Za uniju su tri reči dužeg skupa nestale, a program nije prijavio ništa." },
      { n: 5, say: "Zato unija prvo kopira <b>duži</b> niz, pa u njega dodaje kraći. Rep je već na svom mestu, i petlja sa <code>zip</code> je opet dovoljna." },
    ],
    draw(f) {
      const cells = (k, y, name, v, state) => [label(`${k}n`, 16, y + 25, name), ...v.map((x, i) => mark.cell(`${k}${i}`, 150 + i * 90, y, 80, 38, String(x), { size: 16, state: state(i) }))];
      return [...cells("a", 24, "duži", LONG, (i) => (f.bad && i >= 2 ? "compare" : "idle")), ...cells("b", 80, "kraći", SHORT, () => "idle"), ...(f.n ? cells("u", 146, "unija", LONG.slice(0, f.n).map((x, i) => x + (SHORT[i] ?? 0)), (i) => (i < 2 ? "found" : "active")) : []), strong("t", 16, 220, f.bad ? "članova u uniji: 5, a treba 13" : f.n ? "članova u uniji: 13" : "nijedan broj nije u oba, pa se jedinice samo saberu")];
    },
  };
  const even = {
    label: "veličina jednog bloka od 65.536 mesta", height: 250,
    frames: () => [[500, "1.000 B", "Pet stotina članova: spisak je 1.000 bajtova, a bitovi uvek 8.192. Spisak je osam puta manji."], [4096, "8.192 B", "Sa 4.096 članova su jednaki: 4.096 · 2 = 8.192. Do ovde se uzima spisak."], [20000, "40.000 B", "Sa 20.000 članova bi spisak imao 40.000 bajtova, a bitovi i dalje 8.192. Zato blok nikad nije veći od 8 KB, a član nikad ne košta više od dva bajta."]].map(([n, t, say]) => ({ n, t, say })),
    draw(f) {
      const w = f.n * 2 / 80, list = f.n <= 4096;
      return [label("n", 16, 30, `članova u bloku: ${f.n.toLocaleString("sr-Latn")}`), label("l1", 16, 82, "spisak"), mark.cell("b1", 90, 60, w, 36, "", { state: list ? "found" : "compare" }), strong("v1", 102 + w, 82, f.t), label("l2", 16, 148, "bitovi"), mark.cell("b2", 90, 126, 8192 / 80, 36, "", { state: list ? "idle" : "found" }), strong("v2", 102 + 8192 / 80, 148, "8.192 B"), strong("t", 16, 220, `uzima se: ${list ? "spisak" : "bitovi"}`)];
    },
  };
  const COUNTS = [7, 1, 0, 1, 0, 1], BEFORE = [0, 7, 8, 8, 9, 9];
  const rank = {
    label: "koliko članova je manje od 200, u skupu 3 5 17 40 41 42 63 64 200 322", height: 256,
    frames: () => [
      { n: 1, say: "Pitanje „koliko članova je manje od 200“ iz samih bitova traži zbir jedinica u svim ranijim rečima. Za veliki skup je to dug prolaz." },
      { n: 2, say: "Zato se uz svaku reč jednom zapiše koliko jedinica ima <b>pre</b> nje. To su prefiksni zbirovi, ali jedan broj na 64 mesta." },
      { n: 3, say: "Broj 200 je u reči 3, na mestu 8. Pre te reči ima 8 jedinica. U samoj reči se maskom zadrži samo ono ispod mesta 8, i prebroji: 0. Odgovor je 8, iz dva čitanja." },
    ],
    draw(f) {
      const cells = (k, y, name, v, state) => [label(`${k}n`, 16, y + 25, name), ...v.map((x, i) => mark.cell(`${k}${i}`, 180 + i * 90, y, 80, 38, String(x), { size: 16, state: state(i) }))];
      return [...COUNTS.map((_, i) => label(`h${i}`, 220 + i * 90, 24, `reč ${i}`, { anchor: "middle" })), ...cells("c", 36, "jedinica u reči", COUNTS, (i) => (f.n === 1 ? (i < 3 ? "active" : i === 3 ? "compare" : "idle") : f.n === 3 && i === 3 ? "active" : "idle")), ...(f.n > 1 ? cells("p", 110, "jedinica pre reči", BEFORE, (i) => (f.n === 3 && i === 3 ? "found" : "idle")) : []), strong("t", 16, 210, f.n === 3 ? "8 + jedinice(reč 3 & maska ispod mesta 8) = 8 + 0 = 8" : f.n === 2 ? "zapisano jednom, uz svaku reč" : "7 + 1 + 0, pa deo reči 3")];
    },
  };
  const deep = {
    title: "Bitset iznutra",
    figures: { "Kad nizovi nisu iste dužine": tail, "Prelom između spiska i bitova": even, "Koliko ih ima pre datog broja": rank },
    article: [
      ["Problem", `<p>Skup obično čuva svoje članove. Kad su članovi mali redni brojevi, najveći deo te memorije je ponavljanje onoga što se već zna: brojevi 40, 41 i 42 se pišu sa po 32 bita, iako ih je malo mogućih. A presek dva takva skupa je dug niz odvojenih traženja, u kom procesor uglavnom čeka memoriju.</p>`],
      ["Rešenje", `<p>Broj se zameni mestom. Skup postaje niz bitova, a operacije nad skupovima postaju operacije nad rečima. Dobitak dolazi sa dve strane: podataka je manje, i čitaju se redom, bez skakanja.</p>`],
      ["Analogija", `<p>Prozivka u razredu. Spisak prisutnih može da bude ispisan imenima, a može i kao kolona kvačica pored dnevnika. Ko je bio i juče i danas vidi se iz dve kolone kvačica jednim pogledom, a iz dva spiska imena tek upoređivanjem. Ali kolona ima red za svakog učenika škole, pa je za troje prisutnih od hiljadu kraći spisak.</p>`],
      ["Kad nizovi nisu iste dužine", `<p>Bitset obično raste sa najvećim članom, pa dva skupa retko imaju isto reči. Pravilo je: što fali, to je nula. Za ${code("&")} nula briše, pa ostatak može da se preskoči. Za ${code("|")} i ${code("^")} nula ne menja ništa, pa ostatak mora da se prepiše. Za ${code("a & !b")} ostaje rep skupa a, a rep skupa b se zanemaruje.</p>`],
      ["Komplement nema kraj", `<p>${code("!b")} pali i bitove iza poslednjeg proizvoda, do kraja reči. Skup „sve što nije crveno“ tada dobije proizvode koji ne postoje. Zato se komplement ne nudi sam: ili se računa kao razlika, ${code("svi & !b")}, ili bitset pamti raspon i posle negacije ugasi višak u poslednjoj reči.</p>`],
      ["Prelom između spiska i bitova", `<p>Zapis sa stalnom cenom i zapis sa cenom po članu uvek imaju tačku u kojoj se menjaju. Kod celog bitseta naspram ${code("Vec<u32>")} to je svaki 32. broj, a unutar bloka, gde mesto staje u ${code("u16")}, svaki 16. Kad se bira po bloku, a ne za ceo skup, neravnomeran skup dobija oba.</p>`],
      ["Koliko ih ima pre datog broja", `<p>To pitanje se zove <i>rank</i>. Uz ${concept("prefiksni-zbirovi", "prefiksne zbirove")} po rečima postaje dva čitanja i jedno brojanje jedinica. Koristi se kad uz svaki član ide i podatak: podaci stoje zbijeno u ${code("Vec")}-u, a rang člana je njegovo mesto u njemu. Tako redak niz ne troši mesto na prazna polja. Ako se skup menja, zbirovi se kvare; tada dolazi ${page("data_structures/fenwick_tree", "Fenwick tree")}.</p>`],
      ["Kako se implementira", `<ol><li>Proveri da su brojevi gusti; ako nisu, prvo im dodeli redne brojeve.</li><li>Niz reči ${code("u64")}, sve nule, do najvećeg broja.</li><li>Dodavanje i pitanje preko ${code("/ 64")} i ${code("% 64")}; prevodilac to za ${code("u32")} i ${code("usize")} pretvara u pomeranje i masku.</li><li>Presek, unija i razlika reč po reč, uz pravilo za rep.</li><li>Prolaz sa ${code("trailing_zeros")} i gašenjem najniže jedinice.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za:</b> 64 odgovora po naredbi, i vreme koje se zna unapred, jer ne zavisi od podataka.</li><li><b>Za:</b> rezultat je istog oblika kao ulaz, pa se filteri nižu.</li><li><b>Protiv:</b> jedan veliki broj proširi ceo skup. Ako brojevi dolaze spolja, neko može jednim zahtevom da izazove zauzimanje stotina megabajta; najveći dozvoljen broj mora da se proveri pre ${code("insert")}.</li><li><b>Protiv:</b> uz broj ne može da stoji ništa. Čim treba i količina, to je mapa ili niz.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><b>${page("data_structures/bloom_filter", "Bloom filter")}</b>: isti niz bitova, ali mesto bira heš, pa radi za bilo koji ključ i ume da pogreši. Ovde mesto bira sam broj, i greške nema.</li><li><b>${page("data_structures/hyperloglog", "HyperLogLog")}</b>: kad se ne pita ko je u skupu, nego samo koliko ih je različitih.</li><li><b>${page("data_structures/hash_map", "Hash map")}</b>: kako radi skup koji ne zavisi od veličine brojeva.</li><li>Pojmovi: ${concept("pakovanje-u-bite", "Bit packing")}, ${concept("direktno-adresiranje", "Direktno adresiranje")}, ${concept("trailing-zeros-i-count-ones", "trailing_zeros and count_ones")}, ${concept("operacije-nad-bitovima", "Operacije nad bitovima")}.</li>
        <li><a href="../../algorithms/sieve/index.html"><b>Sieve of Eratosthenes</b></a>: niz bitova u kome se precrtavaju umnošci, pa ostanu prosti brojevi.</li>
        <li><a href="../roaring_bitmap/index.html"><b>Roaring bitmap</b></a>: raspon podeljen na komade, a svaki komad bira oblik koji je manji.</li>
        <li><a href="../van_emde_boas/index.html"><b>Van Emde Boas tree</b></a>: nivoi bitova iznad reči, za sledećeg člana.</li>
        <li><a href="../wavelet_tree/index.html"><b>Wavelet tree</b></a>: brojanje jedinica pre datog mesta kao osnova za upite nad opsegom.</li><li><a href="../../memory/bit_flags/index.html"><b>Flags in one byte</b></a>: isti postupak za osam oznaka u jednom bajtu, i kada su obična <code>bool</code> polja bolja.</li></ul>`],
    ],
  };

  LC.start({
    title: "Bitset", group: "Ordered sets", home: "data_structures/index.html", strict: true,
    summary: "Skup malih brojeva kao bitovi u nizu u64: presek i unija po 64 broja odjednom, dok je raspon bar malo popunjen.",
    input: {
      fields: [{ id: "a", label: "A, crveni", size: 42 }, { id: "b", label: "B, na stanju", size: 42 }],
      presets: [
        { label: "Gust početak, pa redak rep", values: { a: "3 5 17 40 41 42 63 64 200 322 610", b: "5 17 18 40 42 63 90 200 201 322 330" } },
        { label: "Sve u jednoj reči", values: { a: "0 1 2 3 5 8 13 21 34 55", b: "0 2 4 6 8 10 12 14 34 36" } },
        { label: "Retko: skoro sve reči su prazne", values: { a: "7 300 639", b: "8 301 639" } },
        { label: "Nijedan zajednički, a isti blokovi", values: { a: "0 64 128 192", b: "63 127 191 255" } },
        { label: "Veoma različite dužine", values: { a: "9", b: "9 100 200 300 400 500 600" } },
      ],
      parse(v) {
        const set = (t, name) => {
          const list = t.trim().split(/[\s,]+/).filter(Boolean).map((x) => { if (!/^\d+$/.test(x) || Number(x) > TOP) throw new Error(`„${x}“: za prikaz treba ceo broj od 0 do ${TOP}.`); return Number(x); });
          const out = [...new Set(list)].sort((x, y) => x - y);
          if (!out.length || out.length > 12) throw new Error(`Skup ${name} za prikaz treba da ima od 1 do 12 različitih brojeva.`);
          return out;
        };
        return { a: set(v.a, "A"), b: set(v.b, "B") };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), range = [24, 64, 200, TOP + 1][below(4)];
        const set = () => [...new Set(Array.from({ length: 1 + below(12) }, () => below(range)))].sort((x, y) => x - y);
        return { a: set(), b: set() };
      },
      /** Nezavisno od scena: obeležavanje u običnom nizu. */
      valid({ a, b }, ans) {
        const seen = Array(TOP + 1).fill(0); for (const v of a) seen[v] += 1; for (const v of b) seen[v] += 2;
        const two = seen.flatMap((s, v) => (s === 3 ? [v] : []));
        return ans === `oba: ${two.length ? two.join(" ") : "nijedan"}; bar jedan: ${seen.filter(Boolean).length}`;
      },
    },
    scenes: [task, hashed, sorted, bitset, chunked], compare, deep,
  });
})();
