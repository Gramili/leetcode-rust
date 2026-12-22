// Longest Valid Parentheses: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 44, GAP = 6;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);

  // ---------- zajedničko ----------
  /** Za svaki znak mesto njegovog para, ili -1. */
  const pairsOf = (s) => {
    const pair = Array(s.length).fill(-1), open = [];
    [...s].forEach((c, i) => { if (c === "(") open.push(i); else if (open.length) { const j = open.pop(); pair[i] = j; pair[j] = i; } });
    return pair;
  };
  /** Najduži deo bez znaka bez para: [od, do) ili null. */
  const longest = (s) => {
    const pair = pairsOf(s); let best = null, from = 0;
    for (let i = 0; i <= s.length; i++) if (i === s.length || pair[i] < 0) { if (i > from && (!best || i - from > best[1] - best[0])) best = [from, i]; from = i + 1; }
    return best;
  };

  const counter = (text) => mark.text("count", 24, 32, text, { cls: "label", size: 15 });
  const label = (key, y, text) => mark.text(key, 24, y, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const row = (s, y, state) => (s.length ? [...s].map((c, i) => mark.cell("c" + i, left(i, s.length), y, S, S, c, { sub: i, size: 22, state: state(i, c) })) : [mark.text("none", W / 2, y + 28, "prazan tekst", { anchor: "middle", cls: "label", size: 17 })]);
  const below = (key, i, n, y, state = "active", text = key) => mark.pointer(key, mid(i, n), y, text, { state });
  /** Crta ispod dela [a, b), sa natpisom. */
  const span = (key, a, b, n, y, text, state = "found") => [mark.link("s" + key, left(a, n), y, left(b, n) - GAP, y, { state }), mark.text("t" + key, (left(a, n) + left(b, n) - GAP) / 2, y + 21, text, { anchor: "middle", cls: "label", size: 15 })];
  const within = (r, i) => r && i >= r[0] && i < r[1];
  const finish = (best) => (best ? `Odgovor je ${best[1] - best[0]}: deo od mesta ${best[0]} do mesta ${best[1] - 1}.` : "Nijedan ispravan deo nije nađen, pa je odgovor 0.");
  const size = (r) => (r ? r[1] - r[0] : 0);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 270,
    lead: "Dat je tekst samo od zagrada <code>(</code> i <code>)</code>. Nađi dužinu najdužeg <b>uzastopnog</b> dela u kom se sve zagrade ispravno zatvaraju.",
    frames({ s }) {
      const pair = pairsOf(s), alone = pair.flatMap((p, i) => (p < 0 ? [i] : [])), best = longest(s), f = [];
      f.push({ say: s.length ? `Tekst ima ${s.length} ${plural(s.length, "znak", "znaka", "znakova")}. Ispravan deo je onaj u kom svaka otvorena zagrada ima svoju zatvorenu, i to posle sebe.` : "Tekst je prazan, što zadatak dozvoljava." });
      if (s.length) f.push({ pair, say: `Lukovi spajaju parove: svaka zatvorena zagrada ide uz najbližu slobodnu otvorenu levo od sebe. ${alone.length ? `Bez para ${plural(alone.length, "ostaje mesto", "ostaju mesta", "ostaju mesta")} ${alone.join(", ")}.` : "Ovde svaka ima svoj par."}` });
      if (alone.length && best) f.push({ pair, cut: true, say: "Zagrada bez para ne sme da bude u ispravnom delu. Zato one seku tekst, a između njih su delovi u kojima je sve upareno. Traži se najduži." });
      f.push({ pair, cut: true, best, answer: size(best), say: `${finish(best)}${best && alone.length ? " Upareni znakovi sa drugih strana se ne sabiraju, jer deo mora da bude uzastopan." : ""}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(f.best !== undefined ? `odgovor: ${size(f.best)}` : `znakova: ${n}`)];
      if (f.pair) f.pair.forEach((p, i) => { if (p > i) m.push(mark.arc("p" + i, mid(i, n), mid(p, n), 122, { state: within(f.best, i) ? "found" : "seen" })); });
      m.push(...row(s, 128, (i) => (f.cut && f.pair[i] < 0 ? "compare" : within(f.best, i) ? "found" : f.pair && f.pair[i] >= 0 ? "seen" : "idle")));
      if (f.best) m.push(...span("best", ...f.best, n, 210, `dužina ${size(f.best)}`));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>U zadatku <a href="../leetcode_0020_valid_parentheses/index.html">20. Valid Parentheses</a> se pita da li je <b>ceo</b> tekst ispravan. Ovde skoro nikad nije, pa se traži njegov najduži deo koji jeste. Vraća se samo dužina, ne i sam deo.</p>
        <p>Postoji samo jedna vrsta zagrada. To je važna olakšica: umesto steka sa zagradama dovoljan je broj otvorenih.</p>`],
      ["Kada je deo ispravan", `
        <p>Čitaj ga sleva i broj: otvorena dodaje jedan, zatvorena oduzima jedan. Deo je ispravan ako su ispunjena <b>oba</b> uslova:</p>
        <ul><li>broj nikad ne padne ispod nule, inače je neka zagrada zatvorena pre nego što je otvorena;</li>
        <li>na kraju je tačno nula, inače je neka ostala otvorena.</li></ul>
        <p>Jednak broj otvorenih i zatvorenih nije dovoljan. Tekst <code>)(</code> ima po jednu, a nije ispravan.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Dužina je od 0 do 30.000.</b> Prazan tekst je dozvoljen, i odgovor je tada 0.</li>
        <li><b>Nema drugih znakova.</b> Zato je rezultat uvek paran broj.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Susedni delovi se spajaju.</b> Za <code>()()</code> je odgovor 4, a ne 2.</li>
        <li><b>Višak otvorenih.</b> U <code>()(()</code> jedna otvorena nema para, ali se to vidi tek kad se stigne do kraja. Brojanje samo sleva to propusti.</li>
        <li><b>Sabiranje svih parova.</b> U <code>())()</code> su dva para, ali zagrada bez para stoji između, pa je odgovor 2.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Kreni od svakog mesta posebno", height: 280,
    time: "O(n²)", space: "O(1)",
    lead: "Za svako mesto kao početak broje se otvorene zagrade bez para. Kad broj padne na nulu, nađen je ispravan deo. Kad padne ispod nule, taj početak je završen.",
    pro: "Samo jedan brojač, i definicija se vidi direktno u kodu", con: "Iste znakove čita ponovo za svaki početak",
    why: [["Prednost", "Kratko i bez dodatne memorije."], ["Mana", "Kad ima viška otvorenih, skoro svaki početak se čita do kraja teksta."]],
    frames({ s }) {
      const f = []; let best = null, read = 0;
      const snap = (o) => f.push({ best, read, ...o });
      snap({ hl: ["for start in 0..text.len()"], say: s.length ? "Svako mesto se isprobava kao početak. Od njega se čita udesno i broji koliko je otvorenih zagrada još bez para." : "Tekst nema nijedno mesto, pa petlja ne počinje." });
      for (let start = 0; start < s.length; start++) {
        let depth = 0, ends = [], broken = -1, i = start;
        const trace = [];
        for (; i < s.length; i++) {
          read++; depth += s[i] === "(" ? 1 : -1; trace.push(depth);
          if (depth < 0) { broken = i; break; }
          if (depth === 0) ends.push(i + 1);
        }
        const to = broken >= 0 ? broken + 1 : s.length, end = ends.at(-1), old = size(best);
        if (broken === start) { snap({ start, to, trace, broken, hl: ["if depth < 0 {"], say: `Na mestu ${start} je zatvorena zagrada, pa brojač odmah pada ispod nule. Ispravan deo ne može da počne zatvorenom.` }); continue; }
        if (end && end - start > old) best = [start, end];
        const why = broken >= 0 ? `Zagrada na mestu ${broken} nema para, pa se tu staje: svaki duži deo bi je sadržao.` : "Stiglo se do kraja teksta.";
        snap({ start, to, trace, broken, ends, hl: end ? ["best = best.max(read + 1)"] : ["depth += if c == b'('"], say: end ? `Od mesta ${start} brojač dolazi do nule ${ends.length === 1 ? `na mestu ${end - 1}` : `${ends.length} puta, poslednji put na mestu ${end - 1}`}. Dužina je ${end - start}${end - start > old ? ", i to je najviše do sada" : `, a već postoji ${old}`}. ${why}` : `Od mesta ${start} brojač nijednom ne dolazi do nule, pa odavde ne počinje nijedan ispravan deo. ${why}` });
      }
      snap({ done: true, answer: size(best), hl: ["best as i32"], say: `${finish(best)} Pročitano je ${read} ${plural(read, "znak", "znaka", "znakova")}, iako tekst ima samo ${s.length}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(`pročitano: ${f.read}, najbolje: ${size(f.best)}`)];
      m.push(...row(s, 78, (i) => (f.done ? (within(f.best, i) ? "found" : "dim") : f.start == null ? "idle" : i < f.start || i >= f.to ? "dim" : i === f.broken ? "compare" : f.ends?.length && i < f.ends.at(-1) ? "found" : i === f.start ? "active" : "seen")));
      if (f.trace) { f.trace.forEach((d, q) => m.push(mark.text("d" + (f.start + q), mid(f.start + q, n), 166, d, { anchor: "middle", cls: d === 0 ? "strong" : "label", size: 17 }))); m.push(label("ld", 190, "depth")); m.push(below("start", f.start, n, 196)); }
      if (f.done && f.best) m.push(...span("best", ...f.best, n, 164, `dužina ${size(f.best)}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ispravan deo negde počinje. Isprobaju se svi počeci, a za svaki se jednim čitanjem nađu svi krajevi: to su mesta na kojima je brojač nula. Tako se izbegava treća petlja, koja bi za svaki par početka i kraja deo čitala ispočetka.</p>`],
      ["Zašto se sme stati", `
        <p>Kad brojač padne ispod nule, u delu postoji zatvorena zagrada bez otvorene. Dodavanje znakova desno to ne može da popravi, jer otvorena mora da stoji <b>pre</b> nje. Zato nijedan duži deo od istog početka nije ispravan.</p>
        <p>Obrnuto ne važi: veliki broj otvorenih nije razlog za prekid, jer se sve mogu zatvoriti kasnije.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> U najgorem slučaju svaki početak čita do kraja. Takav je tekst sa viškom otvorenih zagrada, jer brojač retko pada ispod nule. Za 30.000 znakova to je do 450 miliona koraka.</p>
        <p>Na nasumičnom tekstu je mnogo brže, jer se čitanje obično brzo prekine. Zato se merenje ovog rešenja jako razlikuje od rasporeda do rasporeda.</p>
        <p><b>Memorija, O(1).</b> Samo brojač i najbolja dužina.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>s.as_bytes()</code> daje bajtove. Pošto su svi znakovi jednobajtni, mesto bajta je i mesto znaka.</li>
        <li><code>text[start..].iter().enumerate()</code> broji od nule za svaki početak, pa je <code>read + 1</code> odmah dužina dela.</li></ul>`],
      ["Gde je višak posla", `
        <p>Čitanje od sledećeg početka ponavlja skoro sve što je već viđeno. Iz prvog čitanja se zna gde su parovi, ali se to ne pamti.</p>`],
    ],
  };

  // ---------- 2. dinamičko programiranje ----------
  const ending = {
    id: "kraj_na_mestu", tab: "2. Kraj na mestu", name: "Kraj na svakom mestu", file: "ending_here", title: "Koliko je dug ispravan deo koji se završava ovde?", height: 350,
    time: "O(n)", space: "O(n)",
    lead: "Za svako mesto se zapisuje dužina najdužeg ispravnog dela koji se baš tu završava. Za novo mesto su dovoljne dve ranije zapisane dužine.",
    pro: "Jedan prolaz, a uz dužinu se zna i gde svaki ispravan deo počinje", con: "Pamti po jedan broj za svaki znak, iako odgovor traži samo najveći",
    why: [["Prednost", "Svako mesto se reši jednom, iz već poznatih rezultata."], ["Zamka", "Lako se zaboravi deo koji stoji levo od novog para, pa <code>()()</code> da 2."]],
    frames({ s }) {
      const f = [], e = Array(s.length).fill(0);
      const snap = (o) => f.push({ e: [...e], ...o });
      snap({ upto: 0, hl: ["let mut ending = vec![0; text.len()]"], say: s.length ? "U tabeli je za svako mesto po jedan broj, na početku nula. Nula znači da se tu ne završava nijedan ispravan deo. Prvo mesto uvek ostaje nula, jer je za par potrebno dvoje." : "Tekst je prazan, pa je i tabela prazna." });
      for (let i = 1; i < s.length; i++) {
        if (s[i] === "(") { snap({ i, upto: i, hl: ["if text[i] == b'('"], say: `Na mestu ${i} je otvorena zagrada. Ispravan deo ne može njome da se završi, pa ostaje nula.` }); continue; }
        const inside = e[i - 1], open = i - 1 - inside;
        if (open < 0) { snap({ i, upto: i, inside: [0, i], hl: ["let Some(open) = (i - 1).checked_sub(inside) else"], say: `Ispred mesta ${i} je sve do početka teksta već upareno. Za ovu zatvorenu više nema otvorene, pa ostaje nula.` }); continue; }
        if (s[open] !== "(") { snap({ i, upto: i, open, inside: inside ? [open + 1, i] : null, hl: ["if text[open] == b'('"], say: `${inside ? `Ispred je ispravan deo dužine ${inside}, pa bi par morao da bude na mestu ${open}.` : `Ispred nema ispravnog dela, pa bi par morao da bude odmah levo, na mestu ${open}.`} Tamo je zatvorena zagrada, dakle para nema.` }); continue; }
        const before = open > 0 ? e[open - 1] : 0;
        e[i] = before + inside + 2;
        snap({ i, upto: i + 1, open, pair: true, inside: inside ? [open + 1, i] : null, before: before ? [open - before, open] : null, text: `${before} + ${inside} + 2 = ${e[i]}`, hl: ["ending[i] = before + inside + 2"], say: `${inside ? `Preko unutrašnjeg dela dužine ${inside} se stiže do mesta ${open}, i tamo je otvorena zagrada.` : `Odmah levo je otvorena zagrada.`} To je par, dakle plus 2. ${before ? `Levo od njega se već završava ispravan deo dužine ${before}, pa se i on nadovezuje.` : "Levo od njega nema ispravnog dela na koji bi se nadovezao."}` });
      }
      const top = Math.max(0, ...e), at = e.indexOf(top), best = top ? [at + 1 - top, at + 1] : null;
      snap({ upto: s.length, best, at: top ? at : undefined, done: true, answer: top, hl: ["ending.into_iter().max().unwrap_or(0)"], say: top ? `Najveći broj u tabeli je ${top}, na mestu ${at}. Deo se tu završava, a počinje na mestu ${at + 1 - top}.` : "U tabeli su samo nule, ili je prazna, pa je odgovor 0." });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(`najveći do sada: ${Math.max(0, ...f.e)}`)];
      m.push(...row(s, 90, (i) => (f.done ? (within(f.best, i) ? "found" : "dim") : i === f.i ? "active" : i === f.open ? (f.pair ? "found" : "compare") : within(f.inside, i) || within(f.before, i) ? "seen" : "idle")));
      if (f.pair) m.push(mark.arc("pair", mid(f.open, n), mid(f.i, n), 84, { state: "found" }));
      if (f.inside) m.push(...span("in", ...f.inside, n, 168, "inside", "seen"));
      if (f.before) m.push(...span("before", ...f.before, n, 168, "before", "seen"));
      if (n) m.push(label("le", 206, "ending"));
      f.e.forEach((v, i) => m.push(mark.cell("e" + i, left(i, n), 216, S, 40, i < f.upto || i === f.i || f.done ? v : "", { sub: i, size: 19, state: f.done ? (i === f.at ? "found" : "idle") : i === f.i ? (f.pair ? "found" : "active") : (f.before && i === f.before[1] - 1) || (f.inside && i === f.inside[1] - 1) ? "compare" : i < f.upto ? "idle" : "ghost" })));
      return [...m, ...formula(322, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Ovo je <a href="../../concepts/dinamicko-programiranje.html">dinamičko programiranje</a>: odgovor za svako mesto se računa iz odgovora za ranija mesta. Pitanje je namerno uže od zadatka. Ne pita se koji je najduži deo do sada, nego koji se završava <b>tačno ovde</b>, jer se samo takav može produžiti.</p>`],
      ["Kako se nalazi par", `
        <p>Na mestu <code>i</code> je zatvorena zagrada. Ako se neposredno pre nje završava ispravan deo dužine <code>inside</code>, svi njegovi znakovi već imaju par među sobom. Zato par za <code>i</code> može da bude samo znak ispred tog dela, na mestu <code>i − 1 − inside</code>.</p>
        <pre>mesto    0 1 2 3 4 5 6 7
znak     ( ) ( ( ) ( ) )
                       ↑ i = 7, inside = 4, par je na mestu 2
before = 2, jer se na mestu 1 završava ()
ending[7] = 2 + 4 + 2 = 8</pre>`],
      ["Zašto se dodaje i deo levo", `
        <p>Novi par sa svojim sadržajem je ispravan deo. Ako se neposredno pre njega završava još jedan, zajedno su opet ispravni, jer se ispravni delovi smeju nadovezati. Dublje se ne mora gledati: <code>ending[open - 1]</code> je već najduži mogući, pa uključuje i sve pre sebe.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za svako mesto stalan broj koraka, ma koliko delovi bili dugi.</p>
        <p><b>Memorija, O(n).</b> Po 8 bajtova za znak, što je za 30.000 znakova oko 240 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(i - 1).checked_sub(inside)</code> vraća <code>None</code> kad bi rezultat bio manji od nule. Sa običnim oduzimanjem bi <code>usize</code> izazvao prekid programa, jer ne može da bude negativan.</li>
        <li><a href="../../concepts/let-else.html">let … else</a> odmah raspakuje mesto, a kad ga nema, prelazi na sledeći znak.</li>
        <li><code>1..text.len()</code> je za prazan tekst prazan opseg, pa poseban uslov nije potreban. <code>max()</code> tada vraća <code>None</code>, i zato stoji <code>unwrap_or(0)</code>.</li></ul>`],
    ],
  };

  // ---------- 3. stek ----------
  const stack = {
    id: "stek", tab: "3. Stek mesta", name: "Stek mesta", file: "index_stack", title: "Na vrhu steka je mesto pre ispravnog dela", height: 390,
    time: "O(n)", space: "O(n)",
    lead: "Na stek se stavljaju mesta otvorenih zagrada. Ispod njih je uvek granica: poslednja zatvorena bez para. Kad zatvorena skine svoj par, dužina se čita kao razlika do novog vrha.",
    pro: "Ista ideja kao u zadatku 20, sa kratkim kodom", con: "Stek raste sa brojem otvorenih zagrada, do celog teksta",
    why: [["Prednost", "Dužina se dobija jednim oduzimanjem, i susedni delovi se spajaju sami."], ["Zamka", "Bez −1 na dnu deo koji počinje na prvom mestu nema od čega da se oduzme."]],
    frames({ s }) {
      const f = [], st = [-1]; let best = null;
      const snap = (o) => f.push({ st: [...st], best, ...o });
      snap({ hl: ["let mut stack = vec![-1]"], say: "Na steku su mesta, a ne zagrade. Na dnu je granica, poslednje mesto preko kog ispravan deo ne može da pređe. Na početku je to −1, mesto neposredno pre teksta." });
      [...s].forEach((c, i) => {
        if (c === "(") { st.push(i); snap({ i, push: true, hl: ["if c == b'('"], say: `Otvorena zagrada: mesto ${i} ide na stek i čeka svoj par.` }); return; }
        const gone = st.pop();
        if (!st.length) { st.push(i); snap({ i, gone, border: true, hl: ["None => stack.push(i)"], say: `Na steku je bila samo granica ${gone}, dakle nijedna otvorena ne čeka. Zagrada na mestu ${i} nema para, i ona postaje nova granica.` }); return; }
        const top = st.at(-1), len = i - top, better = len > size(best); if (better) best = [top + 1, i + 1];
        snap({ i, gone, range: [top + 1, i + 1], text: `${i} − ${top < 0 ? "(−1)" : top} = ${len}`, hl: ["Some(before) => best = best.max(i - before)"], say: `Zatvorena zagrada skida mesto ${gone}, svoj par. Na vrhu je sada ${top < 0 ? "−1" : top}: ${st.length === 1 ? "granica" : "otvorena koja još čeka"}. Sve posle toga je ispravno, dakle ${len} ${plural(len, "znak", "znaka", "znakova")}${better ? ", najviše do sada" : ""}.` });
      });
      const waiting = st.length - 1;
      snap({ done: true, answer: size(best), hl: ["for (i, c) in (0..).zip(s.bytes())"], say: `${waiting ? `Tekst je pročitan, a ${waiting} ${plural(waiting, "otvorena je ostala", "otvorene su ostale", "otvorenih je ostalo")} bez para. ` : "Tekst je pročitan. "}${finish(best)}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(`najbolje: ${size(f.best)}`)];
      m.push(...row(s, 78, (i) => (f.done ? (within(f.best, i) ? "found" : "dim") : i === f.i ? (f.border ? "compare" : f.push ? "active" : "found") : within(f.range, i) ? "found" : f.st.includes(i) ? "seen" : i < f.i ? "dim" : "idle")));
      if (f.range) m.push(mark.arc("pair", mid(f.gone, n), mid(f.i, n), 72, { state: "found" }), ...span("r", ...f.range, n, 158, `dužina ${size(f.range)}`));
      if (f.done && f.best) m.push(...span("r", ...f.best, n, 158, `dužina ${size(f.best)}`));
      m.push(label("ls", 232, "stack (dno je levo)"));
      f.st.forEach((v, q) => m.push(mark.cell("k" + v, 24 + q * 48, 246, 42, 42, v < 0 ? "−1" : v, { size: 18, state: f.done ? "dim" : q === f.st.length - 1 ? (f.border ? "compare" : "active") : "seen" })));
      return [...m, ...formula(350, f.text)];
    },
    article: [
      ["Ideja", `
        <p>U zadatku 20 stek pamti otvorene zagrade, da bi se proverilo da li se slažu. Ovde je vrsta samo jedna, pa je važnije <b>gde</b> zagrada stoji. Zato se pamte mesta, i iz njih se računa dužina.</p>`],
      ["Šta je uvek na steku", `
        <p>Na dnu je granica, a iznad nje su mesta otvorenih zagrada koje još čekaju. Sva ostala pređena mesta iza granice već imaju par. Iz toga sledi: između dva susedna broja na steku, kao i od vrha do sadašnjeg mesta, sve je upareno.</p>
        <p>Posle skidanja para, novi vrh je poslednje mesto koje <b>nije</b> upareno. Zato je <code>i − vrh</code> dužina najdužeg ispravnog dela koji se završava na mestu <code>i</code>.</p>`],
      ["Zašto se oduzima novi vrh, a ne skinuti", `
        <p>Razlika do skinutog mesta bi dala samo dužinu poslednjeg para sa sadržajem. Za <code>()()</code> bi to bilo 2. Novi vrh je granica −1, pa se dobija 3 − (−1) = 4, dakle oba dela zajedno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svako mesto najviše jednom uđe na stek i jednom siđe sa njega.</p>
        <p><b>Memorija, O(n).</b> Kad su sve zagrade otvorene, na steku su sva mesta.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(0..).zip(s.bytes())</code> broji znakove kao i <code>enumerate</code>, ali mu se tip sam prilagodi. Ovde su mesta <code>i32</code>, jer na dnu steka treba −1.</li>
        <li><code>stack.pop()</code> vraća skinutu vrednost, a ona ovde nije potrebna. Bitno je samo šta je ostalo.</li>
        <li><code>match stack.last()</code> obrađuje oba ishoda: ostao je neko, ili je skinuta sama granica.</li></ul>`],
    ],
  };

  // ---------- 4. dva prolaza ----------
  const scans = {
    id: "dva_prolaza", tab: "4. Dva prolaza", name: "Dva prolaza", file: "two_scans", best: true, technique: ["Counting"], title: "Jedan brojač, prvo sleva, pa zdesna", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Brojač otvorenih pređe tekst sleva. Kad padne na nulu, deo od poslednje granice je ispravan. Ako na kraju ostane višak otvorenih, ostatak se na isti način pređe zdesna.",
    pro: "Pamti samo nekoliko brojeva, a u petlji nema grananja koje procesor mora da pogađa", con: "Da je drugi prolaz uopšte potreban, vidi se tek na primeru sa viškom otvorenih",
    why: [["Prednost", "Ne traži memoriju, ma koliko tekst bio dug."], ["Zamka", "Samo prolaz sleva za <code>(()</code> daje 0, a tačno je 2."]],
    frames({ s }) {
      const f = [], n = s.length; let best = null, start = 0, depth = 0;
      const snap = (o) => f.push({ best, start, depth, dir: "sleva", end: n, ...o });
      snap({ hl: ["scan(s.bytes(), b'(')"], say: n ? "Prvi prolaz ide sleva. Brojač <code>depth</code> kaže koliko je otvorenih zagrada još bez para, a <code>start</code> gde počinje deo koji se meri." : "Tekst je prazan, pa prolaz odmah završava." });
      for (let i = 0; i < n; i++) {
        depth += s[i] === "(" ? 1 : -1;
        if (depth < 0) { depth = 0; start = i + 1; snap({ i, border: i, hl: ["start = if depth < 0 { i + 1 } else { start }"], say: `Zatvorena na mestu ${i} nema para, pa je granica: nijedan ispravan deo ne prelazi preko nje. Brojač se vraća na nulu, a novi deo može da počne od mesta ${i + 1}.` }); continue; }
        if (depth === 0) { const r = [start, i + 1], better = size(r) > size(best); if (better) best = r; snap({ i, range: r, hl: ["let valid = if depth == 0 { i + 1 - start } else { 0 }"], say: `Brojač je na nuli: sve otvorene od mesta ${start} su dobile par. Ispravan deo ima ${size(r)} ${plural(size(r), "znak", "znaka", "znakova")}${better ? ", najviše do sada" : `, a najbolji ostaje ${size(best)}`}.` }); continue; }
        snap({ i, hl: ["depth += if c == open { 1 } else { -1 }"], say: s[i] === "(" ? `Otvorena zagrada, brojač raste na ${depth}.` : `Zatvorena zagrada, brojač pada na ${depth}. ${depth} ${plural(depth, "otvorena još čeka", "otvorene još čekaju", "otvorenih još čeka")}, pa se dužina ne računa.` });
      }
      if (depth === 0) { snap({ done: true, answer: size(best), hl: ["return best as i32"], say: `Brojač je na kraju nula, dakle nema otvorenih bez para. Drugi prolaz nije potreban. ${finish(best)}` }); return f; }
      const from = start, left0 = depth;
      snap({ rest: true, hl: ["let rest = s[start..].bytes().rev()"], say: `Na kraju ${plural(left0, "je ostala", "su ostale", "je ostalo")} ${left0} ${plural(left0, "otvorena", "otvorene", "otvorenih")} bez para. Zbog njih brojač nije stizao do nule, pa je neki ispravan deo možda promakao. Zato se deo od mesta ${from} čita ponovo, ovaj put zdesna.` });
      depth = 0; let end = n;
      const back = (o) => f.push({ best, start: from, depth, dir: "zdesna", end, ...o });
      for (let i = n - 1; i >= from; i--) {
        depth += s[i] === ")" ? 1 : -1;
        if (depth < 0) { depth = 0; end = i; back({ i, border: i, hl: ["start = if depth < 0 { i + 1 } else { start }"], say: `Zdesna su uloge zamenjene: granica je otvorena zagrada bez para, ovde na mestu ${i}. Brojač se vraća na nulu.` }); continue; }
        if (depth === 0) { const r = [i, end], better = size(r) > size(best); if (better) best = r; back({ i, range: r, hl: ["let valid = if depth == 0 { i + 1 - start } else { 0 }"], say: `Brojač je na nuli, pa je deo od mesta ${i} do ${end - 1} ispravan. Dužina je ${size(r)}${better ? ", i to je novo najviše. Prvi prolaz ga nije video" : `, a najbolji ostaje ${size(best)}`}.` }); continue; }
        back({ i, hl: ["depth += if c == open { 1 } else { -1 }"], say: s[i] === ")" ? `Zdesna se broje zatvorene. Brojač raste na ${depth}.` : `Otvorena zagrada je par jednoj od njih, pa brojač pada na ${depth}.` });
      }
      back({ done: true, answer: size(best), hl: ["best.max(scan(rest, b')').0) as i32"], say: `Uzima se bolji od dva prolaza. ${finish(best)}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, right = f.dir === "zdesna", m = [counter(f.done ? `odgovor: ${size(f.best)}` : `prolaz ${f.dir}, depth: ${f.depth}, najbolje: ${size(f.best)}`)];
      m.push(...row(s, 92, (i) => (f.done ? (within(f.best, i) ? "found" : "dim") : i === f.border ? "compare" : within(f.range, i) ? "found" : i === f.i ? "active" : f.rest ? (i >= f.start ? "seen" : "dim") : i < f.start || i >= f.end ? "dim" : right ? (i > f.i ? "seen" : "idle") : i < f.i ? "seen" : "idle")));
      if (f.i != null) m.push(below("i", f.i, n, 162));
      if (!f.done && n) {
        if (right) { const a = f.i == null ? n : f.i; if (f.end > a) m.push(...span("part", a, f.end, n, 214, "deo koji se meri", f.range ? "found" : "seen")); }
        else if (f.rest) m.push(...span("part", f.start, n, n, 214, "čita se ponovo, zdesna", "seen"));
        else if (f.i != null && f.start <= f.i) m.push(...span("part", f.start, f.i + 1, n, 214, "deo koji se meri", f.range ? "found" : "seen"));
      }
      if (f.done && f.best) m.push(...span("best", ...f.best, n, 180, `dužina ${size(f.best)}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Stek iz prethodnog rešenja pamti mesta svih otvorenih zagrada. Ako se odustane od mesta i zadrži samo njihov <b>broj</b>, i dalje se vidi kada su sve zatvorene: kad je broj nula. Tada je ispravno sve od poslednje granice.</p>
        <p>Izgubi se samo jedan slučaj: kad neka otvorena nikad ne dobije par, broj ne stiže do nule, pa se ne vidi ni ispravan deo iza nje. Taj slučaj rešava prolaz u drugom smeru.</p>`],
      ["Zašto su dva prolaza dovoljna", `
        <p>Znakovi bez para seku tekst na ispravne delove. Važno je gde stoje: posle otvorene bez para ne može da dođe zatvorena bez para, jer bi one bile par. Zato su prvo sve zatvorene bez para, pa sve otvorene.</p>
        <pre>ispravno ) ispravno ) ispravno ( ispravno ( ispravno
         granice za prvi prolaz  granice za drugi</pre>
        <ul><li><b>Prolaz sleva</b> tačno meri sve delove pre poslednje zatvorene bez para. Meri i deo iza nje ako posle njega nema otvorenih bez para.</li>
        <li><b>Prolaz zdesna</b> tačno meri sve delove iza te granice, jer su za njega otvorene bez para ono što su zatvorene bile za prvi.</li></ul>
        <p>Zato drugi prolaz ne kreće od celog teksta, nego samo od mesta <code>start</code>. A ako je na kraju broj nula, otvorenih bez para nema i prolaz se preskače.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Najviše dva čitanja. Najgore je kad nema nijedne zatvorene bez para, a ima viška otvorenih: tada se ceo tekst čita dvaput.</p>
        <p><b>Memorija, O(1).</b> Tri broja.</p>`],
      ["Zašto u petlji nema if sa skokom", `
        <p>Kod nasumičnih zagrada procesor ne može da pogodi da li je sledeća otvorena, a svako pogrešno pogađanje košta desetak i više ciklusa. Zato se ovde u svakom krugu računa isto: <code>if</code> samo bira između dve već poznate vrednosti, i prevodilac to može da prevede u naredbu bez skoka.</p>
        <p>Ista ideja sa običnim granama je u probnom merenju na ispravnom tekstu bila sporija od steka. Zato kod izgleda malo drugačije nego što bi se prvo napisalo.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>impl Iterator&lt;Item = u8&gt;</code> prima i bajtove sleva i iste bajtove kroz <a href="../../concepts/rev.html">rev</a>. Ista funkcija zato služi za oba smera, a prevodilac za svaki pravi posebnu, brzu verziju.</li>
        <li><code>open</code> je znak koji uvećava brojač: <code>b'('</code> sleva, <code>b')'</code> zdesna.</li>
        <li><code>s[start..]</code> seče tekst po bajtovima. To je ovde bezbedno, jer su svi znakovi jednobajtni.</li></ul>`],
    ],
  };

  LC.start({
    number: 32, title: "Longest Valid Parentheses", difficulty: "Teško", url: "https://leetcode.com/problems/longest-valid-parentheses/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: proveru zagrada pokriva kartica, a najduži ispravan deo se ne traži",
      summary: "Nađi dužinu najdužeg dela teksta sa ispravno zatvorenim zagradama.",
      topics: ["Strings"],
      techniques: ["Brute force", "Dynamic programming", "Counting"],
      structures: ["Stack", "String", "Vec"],
      rust: ["as_bytes", "let else", "match", "push and pop", "rev", "zip"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 20 }],
      presets: [
        { label: "Višak sa obe strane", values: { s: "())(()()(())" } },
        { label: "LeetCode 1", values: { s: "(()" } },
        { label: "LeetCode 2", values: { s: ")()())" } },
        { label: "LeetCode 3: prazan", values: { s: "" } },
        { label: "Sve ispravno", values: { s: "()((())())" } },
        { label: "Spajanje suseda", values: { s: "()(())()" } },
        { label: "Samo otvorene", values: { s: "(((((" } },
      ],
      parse(v) {
        const s = v.s.replace(/\s+/g, "");
        if (/[^()]/.test(s)) throw new Error("s: dozvoljeni su samo znakovi ( i ).");
        if (s.length > 14) throw new Error("s: za prikaz treba najviše 14 znakova.");
        return { s };
      },
      random(rnd) {
        const n = Math.floor(rnd() * 15), p = 0.35 + rnd() * 0.35;
        return { s: Array.from({ length: n }, () => (rnd() < p ? "(" : ")")).join("") };
      },
      /** Nezavisno od scena: svaki deo se prazni brisanjem susednih parova. */
      valid({ s }, ans) {
        let best = 0;
        for (let a = 0; a < s.length; a++) for (let b = a + 2; b <= s.length; b += 2) {
          let t = s.slice(a, b), old; do { old = t; t = t.replaceAll("()", ""); } while (t !== old);
          if (!t) best = Math.max(best, b - a);
        }
        return ans === best;
      },
    },
    scenes: [task, brute, ending, stack, scans],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["random", "nasumično"], ["valid", "ceo tekst ispravan"], ["open", "višak otvorenih"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst. Kod „višak otvorenih“ su tri petine znakova otvorene zagrade, pa izabrano rešenje skoro ceo tekst čita dvaput.",
      verdictTitle: "Izabrano: dva prolaza",
      verdict(bench, num) {
        const at = (layout) => bench[layout].find((r) => r.n === 10000), us = (layout, f) => num(Math.round(at(layout)[f] / 1000));
        const x = (layout, f) => num(Math.round((at(layout)[f] / at(layout).two_scans) * 10) / 10);
        return `<p>Tri rešenja su linearna, a samo ovo ne traži dodatnu memoriju. Za 10.000 nasumičnih zagrada traje ${us("random", "two_scans")} µs. Kad je ceo tekst ispravan, dovoljan je jedan prolaz, i traje ${us("valid", "two_scans")} µs.</p>
        <ul><li><b>Najteži raspored:</b> sa viškom otvorenih drugi prolaz čita skoro sve ponovo. Tada su tri linearna rešenja blizu: dva prolaza ${us("open", "two_scans")} µs, kraj na svakom mestu ${us("open", "ending_here")} µs, stek ${us("open", "index_stack")} µs. ${at("open").ending_here < at("open").two_scans ? `Tu je tabela brža za ${num(Math.round((1 - at("open").ending_here / at("open").two_scans) * 100))} %, ali za to traži 80 KB memorije.` : "I tu su dva prolaza najbrža."}</li>
        <li><b>Zašto ne stek ili tabela:</b> na nasumičnom tekstu traju ${x("random", "index_stack")} i ${x("random", "ending_here")} puta duže, a kad je tekst ispravan ${x("valid", "index_stack")} i ${x("valid", "ending_here")} puta. Uz to pamte do jedan broj po znaku.</li>
        <li><b>Zašto ne gruba sila:</b> sa viškom otvorenih za 10.000 znakova traje ${num(Math.round(at("open").brute_force / 1e5) / 10)} ms, dakle ${num(Math.round(at("open").brute_force / at("open").two_scans))} puta duže, i razlika raste sa dužinom.</li></ul>`;
      },
      article: [
        ["Isto znanje, sve manje memorije", `
          <p>Sva tri linearna rešenja za svako mesto znaju koliko je dug ispravan deo koji se tu završava. Razlikuju se po tome šta za to čuvaju:</p>
          <ul><li><b>Tabela</b> čuva dužinu za svako pređeno mesto.</li>
          <li><b>Stek</b> čuva samo mesta koja još nemaju par.</li>
          <li><b>Brojač</b> čuva samo koliko ih ima. To je premalo za jedan smer, pa se plaća drugim prolazom.</li></ul>`],
        ["Koliko vredi izbegavanje skokova", `
          <p>Stek i tabela za svaki znak odlučuju kojom granom da krenu, a kod zagrada je to teško pogoditi. Zato im vreme skoro ne zavisi od rasporeda. Brojač u svakom krugu radi isto, pa jedan prolaz traje mnogo kraće, i čak i dva prolaza stižu približno u isto vreme.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Traži se samo dužina:</b> dva prolaza.</li>
          <li><b>Treba i mesto svakog dela:</b> kraj na svakom mestu, jer tabela kaže i gde koji deo počinje.</li>
          <li><b>Znakovi stižu jedan po jedan i ne mogu ponovo da se pročitaju:</b> stek. Dva prolaza tu ne rade.</li>
          <li><b>Ima više vrsta zagrada:</b> stek, jer sam broj ne kaže koja vrsta čeka.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svaki par početka i kraja.</b> Provera svih delova posebno ima tri petlje i O(n³). Gruba sila sa brojačem je ista ideja, samo bez treće petlje.</li>
          <li><b>Obeležavanje uparenih.</b> Stekom se nađu parovi, obeleže se, pa se traži najduži niz obeleženih. To je stek u dva koraka, sa još jednom tabelom.</li>
          <li><b>Dva cela prolaza.</b> Najčešća verzija broji posebno otvorene i zatvorene, i uvek čita ceo tekst u oba smera. Ovde drugi prolaz preskače deo koji je prvi već tačno izmerio.</li></ul>`],
      ],
    },
  });
})();
