// Word Frequency: kadrovi i crtanje. Motor je u shared/lc.js, skripte proverava scripts/dev/shell_check.mjs.
(() => {
  const { mark, esc } = LC;
  const FILE = "words.txt";
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const word = (w) => `<b>${esc(w)}</b>`;
  const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0]));
  /** Oblik imenice uz broj: 1 red, 2 reda, 5 redova. */
  const noun = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const wordsN = (n) => `${n} ${noun(n, "reč", "reči", "reči")}`;
  const rowsN = (n) => `${n} ${noun(n, "red", "reda", "redova")}`;
  /** Prvi put duže objašnjenje, posle kraće. */
  const teller = () => { const told = {}; return (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; }; };

  // ---------- račun ----------
  const split = (line) => line.split(" ").filter(Boolean);
  const wordsOf = (input) => input.lines.flatMap(split);
  /** [reč, broj], redom prvog pojavljivanja. */
  const tally = (words) => { const m = new Map(); for (const w of words) m.set(w, (m.get(w) ?? 0) + 1); return [...m]; };
  const abc = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const ranked = (pairs) => [...pairs].sort((a, b) => b[1] - a[1] || abc(a[0], b[0]));
  const asRows = (pairs) => pairs.map(([w, c]) => `${w} ${c}`);
  /** Kako bi izašlo da se brojevi porede kao tekst: „10“ je tada manje od „2“. */
  const asText = (pairs) => [...pairs].sort((a, b) => abc(String(b[1]), String(a[1])) || abc(a[0], b[0]));
  const textLies = (pairs) => asText(pairs).some((p, i) => p[1] !== ranked(pairs)[i][1]);
  /** Nizovi istih susednih redova, kako ih vidi uniq: { w, from, n }. */
  const runs = (rows) => rows.reduce((r, w, i) => { if (i && rows[i - 1] === w) r.at(-1).n++; else r.push({ w, from: i, n: 1 }); return r; }, []);
  /** Neki redosled koji nije ni abecedni ni po broju; pravi zavisi od vrste awk-a. */
  const shuffled = (pairs) => {
    const h = ([w]) => [...w].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 101, 7), out = [...pairs].sort((a, b) => h(a) - h(b) || abc(a[0], b[0]));
    return out.length > 1 && String(out) === String(ranked(pairs)) ? out.reverse() : out;
  };

  // ---------- raspored ----------
  const T = 34, RH = 22, rowY = (i) => T + 12 + i * RH, midY = (i) => rowY(i) + (RH - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  /** Kolona teksta sa naslovom; prazan red je ∅. */
  const column = (key, x, w, title, rows, look = () => "idle") => [label(`${key}t`, x, T, title),
    ...rows.map((v, i) => mark.cell(`${key}${i}`, x, rowY(i), w, RH - 4, v === "" ? "∅" : v, { size: 13, state: look(i) }))];
  const FW = 180;
  /** Fajl kakav jeste: razmak je tačka, da se vidi koliko ih ima. */
  const source = (input, look) => column("file", 10, FW, "words.txt (· je razmak)", input.lines.map((l) => l.replaceAll(" ", "·")), look);
  /** Polja jednog reda, svako široko koliko reč. */
  const strip = (key, x, y, parts, look, sub) => { let at = x; return parts.map((p, i) => { const w = p === "" ? 18 : Math.max(26, p.length * 8 + 10), m = mark.cell(`${key}${i}`, at, y, w, RH - 2, p === "" ? "∅" : p, { size: 13, state: look(i), ...(sub ? { sub: sub(i) } : {}) }); at += w + 4; return m; }); };
  const EMPTY = [
    { blank: true, say: "U fajlu nema nijedne reči, pa nema ni šta da se broji." },
    { blank: true, out: true, answer: [], say: "Izlaz je prazan: ne ispisuje se nijedan red." },
  ];
  const drawEmpty = (f, input) => [...source(input, () => (f.out ? "dim" : "idle")), ...(f.out ? [label("none", 300, T, "izlaz: 0 redova")] : [])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Skupi iste reči, pa pogledaj koliko ih je", height: 270,
    lead: "Fajl je običan tekst. Treba ispisati <b>svaku različitu reč i koliko se puta javlja</b>, od najčešće ka najređoj, i to komandama iz shell-a.",
    article: [
      ["Zadatak svojim rečima", `
        <p>U fajlu ${code(FILE)} su reči od malih slova engleske abecede, razdvojene jednim ili više razmaka, u jednom ili više redova. Izlaz je po jedan red za svaku različitu reč: reč, razmak, broj. Prvi red ima najveći broj.</p>
        <p>Koliko se sećamo, zadatak garantuje da nema dve jednako česte reči, pa redosled izjednačenih nije ni važan. Ovde se one ređaju po abecedi, da izlaz uvek bude isti.</p>`],
      ["Ključno zapažanje", `
        <p>Iste reči su razbacane po celom fajlu: ${word("the")} u početnom primeru stoji u sva tri reda. Nijedan red sam ne zna odgovor. Zato svako rešenje mora da uradi isto: da sva pojavljivanja jedne reči <b>dovede na jedno mesto</b>. Razlika je samo u tome kako.</p>
        <ul><li>Svaka reč ima svoj brojač, pa se pojavljivanje odmah upiše gde treba. Tako radi ${concept("awk", "awk")}.</li>
        <li>Sve reči se urede, pa iste same stanu jedna do druge. Tako radi ${concept("cevovod", "cevovod")} sa ${code("sort")} i ${code("uniq")}.</li>
        <li>Za svaku reč se ceo fajl pregleda ponovo. To je najskuplje.</li></ul>`],
      ["Šta je uopšte reč", `
        <p>Ako se red iseče na svakom razmaku, između dva uzastopna razmaka ostane prazan komad. Isto važi za razmak na početku reda. Takav komad nije reč, ali izgleda kao red bez teksta, i ume da završi u izlazu kao „reč“ bez slova. Zato početni primer namerno ima i vodeći i dupli razmak.</p>`],
      ["Dva uređivanja, dva pitanja", `
        <p>Uređivanje <i>po reči</i> služi da se iste reči spoje. Uređivanje <i>po broju</i> služi za redosled izlaza. To su odvojeni poslovi, i drugo je potrebno svakom rešenju. Tu broj mora da se poredi kao broj: kao tekst je „10“ ispred „2“, jer se gleda prvi znak.</p>`],
      ["Kako se ovde proverava", `
        <p>Skripte se zaista pokreću (bash, GNU alati i mawk) nad primerima sa stranice i nad slučajnim fajlovima, a izlaz se poredi sa animacijom. Isti ulazi su jednom pušteni i sa alatima iz BusyBox-a, i sa dash-om umesto bash-a. Sa gawk-om i na macOS-u nije provereno, jer ih ovde nema. Tekst zadatka je napisan po sećanju, a na LeetCode nije poslato ništa.</p>`],
    ],
    frames(input) {
      const words = wordsOf(input), pairs = tally(words), gaps = input.lines.reduce((s, l) => s + l.split(" ").filter((p) => !p).length, 0), many = pairs.filter((p) => p[1] > 1);
      if (!words.length) return EMPTY;
      const top = ranked(pairs), where = (w) => input.lines.flatMap((l, i) => (split(l).includes(w) ? [i + 1] : []));
      return [
        { step: 0, say: `Fajl ima ${rowsN(input.lines.length)}. Tačke su razmaci: njih je važno videti, jer odlučuju šta je reč.` },
        { step: 1, say: gaps ? `Prva pomisao je da se red iseče na svakom razmaku. Tada ${noun(gaps, "se dobije", "se dobiju", "se dobije")} i ${gaps} ${noun(gaps, "prazan komad", "prazna komada", "praznih komada")} (∅), zbog razmaka na početku reda i duplih razmaka. To nisu reči i ne smeju da se broje.` : `Red se iseče na razmacima. Ovde je između reči tačno po jedan, pa nema praznih komada.` },
        { step: 2, say: `Sad iste reči idu na istu gomilu. Broj u polju kaže iz kog je reda koja reč stigla. ${many.length ? (() => { const w = ranked(many)[0][0], at = where(w); return at.length > 1 ? `${word(w)} dolazi iz redova ${list(at)}, pa nijedan red sam ne zna odgovor.` : `${word(w)} je ovde cela u jednom redu, ali to ne mora da bude tako.`; })() : "Ovde se nijedna ne ponavlja."}` },
        { step: 3, say: pairs.length > 1 ? `Gomile se poređaju po visini, od najveće. ${top.some((p, i) => i && top[i - 1][1] === p[1]) ? "Jednako visoke idu po abecedi." : ""}` : "Gomila je samo jedna, pa nema šta da se ređa." },
        { step: 4, answer: asRows(top), say: `Za izlaz od svake gomile ostaju samo reč i visina. Od ${wordsN(words.length)} ostalo je ${rowsN(pairs.length)}.` },
      ];
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f, input);
      const m = source(input, () => (f.step === 0 ? "active" : f.step === 1 ? "seen" : "dim"));
      if (f.step === 1) return [...m, label("st", 210, T, "isečeno na svakom razmaku"), ...input.lines.flatMap((l, r) => { const parts = l === "" ? [] : l.split(" "); return strip(`s${r}_`, 210, rowY(r), parts, (i) => (parts[i] ? "active" : "compare")); })];
      if (f.step >= 2) {
        const pairs = tally(wordsOf(input)), order = f.step === 2 ? pairs : ranked(pairs), most = order.map((p) => p[0]);
        m.push(label("gt", 210, T, "gomile (broj u polju je red fajla)"));
        for (const [w, n] of order) {
          const i = most.indexOf(w), from = input.lines.flatMap((l, r) => split(l).filter((x) => x === w).map(() => r + 1));
          m.push(mark.cell(`g${w}`, 210, rowY(i), 62, RH - 4, w, { size: 13, state: f.step === 4 ? "dim" : "idle" }),
            ...from.map((r, k) => mark.cell(`c${w}_${k}`, 280 + k * 24, rowY(i), 21, RH - 4, r, { size: 12, state: f.step === 4 ? "dim" : "active" })));
          if (f.step >= 3) m.push(mark.text(`n${w}`, 284 + n * 24, midY(i) + 5, `${n}×`, { size: 13, cls: "strong" }));
        }
        if (f.step === 4) m.push(...column("out", 664, 86, "izlaz", f.answer, () => "found"));
      }
      return m;
    },
  };

  // ---------- 1. awk ----------
  const counter = {
    id: "awk", tab: "1. awk i brojači", name: "awk i brojači", file: "count_map", best: true, technique: ["awk", "Counting"],
    title: "Svaka reč odmah nađe svoj brojač", height: 372, time: "O(n + d log d)", space: "O(d)",
    lead: "awk čita red, sam ga iseče na polja, i za svako polje poveća brojač pod imenom te reči. Uređuje se tek kratak spisak različitih reči, na samom kraju.",
    pro: "Jedan prolaz kroz fajl; pamte se i uređuju samo različite reči", con: "Svi brojači moraju da stanu u memoriju",
    why: [["Prednost", "Milion reči od kojih je 1.000 različitih: uređuje se 1.000 redova, a ne milion."], ["Mana", "Kad su skoro sve reči različite, niz brojača je velik kao i sam ulaz."]],
    article: [
      ["Ideja", `
        <p>${concept("awk", "awk")} je mali jezik čiji se program izvrši <b>jednom za svaki red</b>. Pre toga awk red sam iseče na polja ${code("$1")}, ${code("$2")}, ..., a njihov broj upiše u ${code("NF")}. Niz ${code("count")} nije niz sa rednim brojevima, nego ${concept("hashmap", "mapa")}: ključ je sama reč. Zato je ${code("count[$i]++")} ceo posao brojanja.</p>
        <p>${code("n")} je u nastavku broj svih reči, a ${code("d")} broj različitih.</p>`],
      ["Zašto je tačno", `
        <p>Svako polje svakog reda se obiđe tačno jednom i poveća tačno jedan brojač, onaj pod svojom reči. Posle poslednjeg reda ${code("count[w]")} je zato broj pojavljivanja reči w. Gde su pojavljivanja bila nije važno, i tu ništa ne mora da bude susedno.</p>
        <p>Brojač ne mora da se priprema. Element koji još ne postoji awk u računu čita kao 0, pa prvi ${code("++")} daje 1.</p>`],
      ["Razmaci nisu problem", `
        <p>Kad se razdvajač ne navede, awk polja deli po <i>nizovima</i> razmaka, tabova i novih redova, a one na početku i kraju reda preskoči. Zato prazna reč ne može da nastane. Čim se napiše ${code("-F'[ ]'")}, razdvajač je tačno jedan razmak, i prazna polja se vraćaju: prvi red početnog primera tada ima četiri polja umesto tri.</p>`],
      ["Redosled niza ne postoji", `
        <p>${code("for (word in count)")} obiđe svaki ključ jednom, ali redom koji zavisi od unutrašnjeg rasporeda. Za početni primer mawk ispiše ${code("is, the, sunny, day")}, a awk iz BusyBox-a ${code("sunny, is, the, day")}. Nijedan nije pogrešan, jer redosled niko nije ni obećao. Zato iza stoji ${code("sort")}, i onda kada izlaz slučajno već izgleda dobro.</p>`],
      ["Šta tačno radi sort -k2,2nr -k1,1", `
        <ul><li>${code("-k2,2")} poredi samo drugo polje, od početka do kraja drugog. Samo ${code("-k2")} bi značilo „od drugog polja do kraja reda“.</li>
        <li>${code("n")} poredi vrednost broja. Bez njega je „2“ ispred „10“ kad se ređa od najvećeg. Primer „Deset puta“ to pokazuje.</li>
        <li>${code("r")} okreće redosled samo za taj ključ.</li>
        <li>${code("-k1,1")} odlučuje tek kad su brojevi jednaki.</li></ul>`],
      ["Složenost", `
        <p>Brojanje je O(n), jer je pristup nizu po ključu u proseku stalan. Uređuje se d redova, O(d log d). U memoriji je d brojača, O(d). Za reči iz stvarnog teksta d je mnogo manje od n. U najgorem slučaju su sve različite, pa je d = n i vreme je O(n log n), kao kod cevovoda.</p>`],
    ],
    frames(input) {
      const words = wordsOf(input), tell = teller();
      if (!words.length) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "for (word in count)" : "count[$i]++"] }));
      const f = [{ count: [], line: -1, hl: ["' words.txt |"], say: `Niz ${code("count")} je prazan. Ono što je u prvim vitičastim zagradama awk izvrši jednom za svaki red fajla.` }], seen = [];
      input.lines.forEach((l, r) => {
        const parts = split(l), odd = l !== parts.join(" ");
        f.push({ count: tally(seen), line: r, i: -1, hl: ["count[$i]++"], say: !parts.length ? `Red ${r + 1} nema nijednu reč: ${code("NF")} je 0, pa se petlja ne izvrši nijednom.` : tell("line", `Red ${r + 1}. Pre programa awk sam iseče red na polja: ${code("NF")} je ${parts.length}, pa postoje ${parts.length > 1 ? `${code("$1")} do ${code(`$${parts.length}`)}` : code("$1")}.`, `Red ${r + 1}: novih polja je ${parts.length}, a brojači ostaju od ranije.`) + (odd ? ` ${tell("odd", "Suvišni razmaci ne prave prazna polja.", "I ovde su suvišni razmaci nestali.")}` : "") });
        parts.forEach((w, i) => {
          seen.push(w);
          const count = tally(seen), c = count.find((p) => p[0] === w)[1];
          f.push({ count, line: r, i, cur: w, hl: ["count[$i]++"], say: c === 1 ? tell("new", `${code("$1")} je ${word(w)}. Pod tim ključem još nema ničega, a to se u računu čita kao 0. Posle ${code("++")} je 1.`, `${word(w)} je nova reč, novi brojač.`) : tell("more", `${word(w)} već ima brojač, i on raste na ${c}. Prethodno pojavljivanje ne mora da bude ni blizu: ključ vodi pravo do brojača.`, `${word(w)}: ${c}.`) });
        });
      });
      const count = tally(words), loose = shuffled(count), sorted = ranked(count), done = { count, line: -2 };
      f.push({ ...done, loose, hl: ["for (word in count)"], say: `Fajl je pročitan, pa se izvršava ${code("END")}: po jedan red za svaki ključ. ${count.length > 1 ? "Redosled ključeva nije zadat. Ovaj na slici je samo primer; svaka vrsta awk-a daje svoj." : "Ključ je ovde samo jedan."}` });
      if (textLies(count)) f.push({ ...done, loose, lie: asRows(asText(count)), hl: ["sort -k2,2nr -k1,1"], say: `Da u ${code("sort")} nema slova ${code("n")}, brojevi bi se poredili kao tekst, znak po znak. Tada je ${word(String(asText(count)[0][1]))} ispred ${word(String(sorted[0][1]))}, jer se prvi znakovi razlikuju. To je pogrešan redosled.` });
      f.push({ ...done, loose, sorted: asRows(sorted), answer: asRows(sorted), hl: ["sort -k2,2nr -k1,1"], say: `${code("sort")} uređuje po drugom polju, kao brojeve, od najvećeg. Do njega ne stižu sve reči (${words.length}), nego samo različite (${count.length}).` });
      return f;
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f, input);
      const m = source(input, (i) => (i === f.line ? "active" : f.line === -2 || i < f.line ? "dim" : "idle")), Y = 146, at = (i) => Y + 12 + i * 24;
      if (f.line >= 0) {
        const parts = split(input.lines[f.line]);
        m.push(label("ft", 210, T, `red ${f.line + 1}: NR = ${f.line + 1}, NF = ${parts.length}`), ...strip("f", 210, rowY(0), parts, (i) => (i === f.i ? "active" : i < f.i ? "seen" : "idle"), (i) => `$${i + 1}`));
      }
      m.push(label("ct", 210, Y, "count[ključ] = broj"));
      f.count.forEach(([w, n], i) => {
        const state = f.loose ? "seen" : w === f.cur ? "found" : "idle";
        m.push(mark.cell(`k${w}`, 210, at(i), 64, 20, w, { size: 13, state }), mark.cell(`v${w}`, 278, at(i), 34, 20, n, { size: 13, state }));
      });
      const out = (key, x, title, rows, state) => [label(`${key}t`, x, Y, title), ...rows.map((v, i) => mark.cell(`${key}${i}`, x, at(i), 86, 20, v, { size: 13, state }))];
      if (f.loose) m.push(...out("l", 370, "iz awk-a", asRows(f.loose), f.sorted ? "dim" : "active"));
      if (f.lie) m.push(...out("x", 530, "sort bez n", f.lie, "compare"));
      if (f.sorted) m.push(...out("o", 530, "posle sort-a", f.sorted, "found"));
      return m;
    },
  };

  // ---------- 2. cevovod ----------
  const pipeline = {
    id: "cevovod", tab: "2. sort i uniq", name: "Cevovod sort i uniq", file: "sort_uniq", technique: ["Pipeline", "Sorting", "Grouping consecutive runs"],
    title: "Šest malih komandi, svaka uradi jednu stvar", height: 376, time: "O(n log n)", space: "O(n)",
    lead: "Tekst prolazi kroz niz komandi. Svaka kolona na slici je ono što izađe iz jedne od njih, i istovremeno ulaz sledeće.",
    pro: "Svaki korak može zasebno da se pogleda, a uređivanje ume da koristi disk kad memorije nema dovoljno", con: "Uređuje svih n reči, iako je različitih možda samo nekoliko",
    why: [["Prednost", "Sklapa se iz glave, deo po deo, i posle svakog dela se vidi međurezultat."], ["Mana", "Milion reči se uređuje i kad je među njima samo 20 različitih."]],
    article: [
      ["Ideja", `
        <p>${code("uniq -c")} ume da broji, ali samo ono što je jedno ispod drugog. Zato se pre njega tekst dovede u oblik koji mu odgovara: jedna reč po redu, pa iste reči zajedno. Posle njega se samo uredi i preokrene izlaz. To je ${concept("cevovod", "cevovod")}: izlaz svake komande ide pravo u sledeću.</p>`],
      ["Šta radi koja komanda", `
        <ol><li>${code("tr -s ' ' '\\n'")} svaki razmak zameni novim redom, a ${code("-s")} zatim uzastopne nove redove sažme u jedan.</li>
        <li>${code("grep .")} propušta samo redove sa bar jednim znakom.</li>
        <li>${code("sort")} iste reči dovede jednu do druge.</li>
        <li>${code("uniq -c")} od svakog niza istih redova napravi jedan, sa brojem ispred.</li>
        <li>${code("sort -k1,1nr -k2,2")} uredi po broju, od najvećeg, pa po reči.</li>
        <li>${code("awk '{ print $2, $1 }'")} zameni mesta, i usput ukloni razmake kojima ${code("uniq")} poravna brojeve.</li></ol>`],
      ["Zašto je tačno", `
        <p>Posle uređivanja između dve iste reči ne može da stoji druga: ona bi morala da bude i posle i pre iste reči. Zato sva pojavljivanja čine jedan neprekidan niz, a ${concept("grupisanje-uzastopnih", "grupisanje uzastopnih")} tada daje tačan broj. Bez uređivanja ista reč može da ima više nizova, i u izlazu bi se pojavila više puta, svaki put sa premalim brojem.</p>`],
      ["Prazna reč", `
        <p>${code("tr -s")} sažima razmake, ali jedan novi red ostavi i na samom početku ako fajl počinje razmakom. Tada je prvi red prazan, i ${code("uniq -c")} bi ga prebrojao kao reč bez slova. ${code("grep .")} ga uklanja. Usred fajla se to ne dešava, jer su i razmak na početku reda i novi red ispred njega sažeti zajedno.</p>`],
      ["Broj i tekst", `
        <p>Bez ${code("n")} rezultat zavisi čak i od jezika sistema. ${code("uniq -c")} brojeve poravna razmacima. Za a deset puta i b dvaput je ovde probano: ${code("sort -k1,1r")} sa ${code("LC_ALL=C")} ispiše prvo 10, jer poredi i te razmake, a sa ${code("en_US.UTF-8")} prvo 2. Skripta koja na jednom računaru „radi“ tako na drugom ne radi. Sa ${code("n")} je redosled svuda isti.</p>`],
      ["Složenost", `
        <p>Uređivanje n reči je O(n log n) i određuje cenu celog niza. Za milion reči to je oko 20 miliona poređenja, bez obzira na to koliko je reči različito. Uređenih n redova negde mora da stoji, O(n); GNU ${code("sort")} višak odlaže u privremene fajlove na disku. Ostale komande drže najviše po jedan red.</p>`],
    ],
    frames(input) {
      const words = wordsOf(input), L = { tr: "tr -s ' ' '\\n'", grep: "grep . |", sort: "  sort |", uniq: "uniq -c |", num: "sort -k1,1nr -k2,2", swap: "awk '{ print $2, $1 }'" };
      if (!words.length) return EMPTY.map((f, i) => ({ ...f, hl: [i ? L.swap : L.tr] }));
      const lead = /^[ \n]/.test(input.file), raw = lead ? ["", ...words] : words, S = [...words].sort(abc), R = runs(S), bad = runs(words), pairs = R.map((r) => [r.w, r.n]), best = ranked(pairs), tell = teller();
      const f = [
        { step: 0, hl: [L.tr], say: `Na početku je samo tekst. ${code("uniq")} i ${code("sort")} rade sa celim redovima, a ovde je u jednom redu više reči. Zato prvo treba jedna reč po redu.` },
        { step: 1, raw, hl: [L.tr], say: `${code("tr")} menja znak za znak: razmak u novi red. ${code("-s")} sažima uzastopne, pa dupli razmak ne ostavlja prazan red.${lead ? " Ali fajl ne počinje slovom, i to ostavi jedan prazan red na vrhu (∅)." : ""}` },
        { step: 2, raw: words, hl: [L.grep], say: lead ? `${code("grep .")} traži bar jedan znak u redu, pa prazan red otpada. Bez toga bi u izlazu bila i „reč“ bez slova, sa brojem 1.` : `${code("grep .")} uklanja prazne redove. Ovde ih nema, jer fajl počinje slovom, pa sve prolazi.` },
      ];
      if (bad.length > R.length) {
        const w = R.find((r) => bad.filter((b) => b.w === r.w).length > 1).w;
        f.push({ step: 3, raw: words, bad, hl: [L.uniq], say: `Šta bi bilo da ${code("uniq -c")} dođe odmah? On poredi red samo sa prethodnim. ${word(w)} bi se pojavila ${bad.filter((b) => b.w === w).length} puta, svaki put sa delom broja. Redova je ${bad.length}, a različitih reči ${R.length}.` });
      }
      f.push({ step: 4, raw: words, S, hl: [L.sort], say: `${code("sort")} uređuje po abecedi. Abeceda sama nije važna: važno je da su iste reči sada jedna do druge. Ovo je najskuplji korak, jer kroz njega prolaze sve reči, ${words.length} ${noun(words.length, "red", "reda", "redova")}.` });
      R.forEach((r, k) => f.push({ step: 5, raw: words, S, R, k, hl: [L.uniq], say: r.n > 1 ? tell("run", `${code("uniq -c")} čita redom. ${r.n} ${noun(r.n, "isti red", "ista reda", "istih redova")} zaredom su jedan red izlaza: broj, pa ${word(r.w)}. Pamti samo prethodni red i dokle je izbrojao.`, `${word(r.w)}: ${r.n} zaredom.`) : tell("one", `${word(r.w)} je sama: sledeći red je već drugačiji, ili ga nema. Broj je 1.`, `${word(r.w)}: 1.`) }));
      const base = { step: 6, raw: words, S, R, k: R.length };
      if (textLies(pairs)) f.push({ ...base, lie: asText(pairs), hl: [L.num], say: `Bez ${code("n")} se porede znakovi, a ne vrednosti, pa je ${word(String(asText(pairs)[0][1]))} ispred ${word(String(best[0][1]))}. Tako je ovde, sa ${code("en_US.UTF-8")}; sa ${code("LC_ALL=C")} odlučuju i razmaci ispred broja.` });
      f.push({ ...base, best, hl: [L.num], say: `Drugo uređivanje ima drugi cilj: redosled izlaza. ${code("n")} poredi vrednost, ${code("r")} stavlja najveću na vrh. Redova je sada ${R.length}, pa je ovo jeftino.` });
      f.push({ ...base, best, out: asRows(best), answer: asRows(best), hl: [L.swap], say: `Ostalo je da se zamene mesta: ${code("uniq")} piše broj pa reč, a traži se reč pa broj.` });
      return f;
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f, input);
      const X = { raw: 206, S: 292, R: 384, best: 496, out: 612 }, W = 72, pair = (w, c) => `${c} ${w}`;
      const m = source(input, () => (f.step === 0 ? "active" : "dim"));
      if (f.raw) m.push(...column("a", X.raw, W, f.step === 1 ? "tr" : "grep .", f.raw, (i) => (f.step === 1 ? (f.raw[i] ? "active" : "compare") : f.step === 2 ? "active" : f.step === 3 ? "idle" : "dim")));
      if (f.bad) m.push(...column("b", X.S, 88, "uniq -c bez sort", f.bad.map((r) => pair(r.w, r.n)), () => "compare"));
      if (f.S) m.push(...column("s", X.S, W, "sort", f.S, (i) => (f.step === 4 ? "active" : f.step > 5 ? "dim" : i >= f.R[f.k].from && i < f.R[f.k].from + f.R[f.k].n ? "active" : i < f.R[f.k].from ? "seen" : "idle")));
      if (f.R) m.push(...column("u", X.R, 88, "uniq -c", f.R.slice(0, f.k + 1).map((r) => pair(r.w, r.n)), (i) => (f.step > 5 ? (f.out ? "dim" : "seen") : i === f.k ? "found" : "seen")));
      if (f.step === 5) { const r = f.R[f.k], y = (midY(r.from) + midY(r.from + r.n - 1)) / 2; m.push(mark.link("to", X.S + W + 2, y, X.R - 3, midY(f.k), { arrow: true, state: "active" })); }
      if (f.lie) m.push(...column("x", X.best, 88, "sort bez n", f.lie.map(([w, c]) => pair(w, c)), () => "compare"));
      if (f.best) m.push(...column("n", X.best, 88, "sort po broju", f.best.map(([w, c]) => pair(w, c)), () => (f.out ? "dim" : "active")));
      if (f.out) m.push(...column("o", X.out, 88, "awk (izlaz)", f.out, () => "found"));
      return m;
    },
  };

  // ---------- 3. grep po reči ----------
  const inWord = (w, words) => words.find((x) => x !== w && x.includes(w));
  const perWord = {
    id: "grep", tab: "3. grep za svaku reč", name: "grep za svaku reč", file: "grep_each", technique: ["Brute force"],
    title: "Za svaku različitu reč ceo fajl ispočetka", height: 262, time: "O(n · d)", space: "O(n)",
    lead: "Prvo se napravi spisak različitih reči, pa se za svaku posebno pita: koliko te ima? Svako pitanje je novo čitanje celog fajla.",
    pro: "Najbliže pitanju kakvo se inače kuca, i dovoljno kad treba broj samo jedne reči", con: "Fajl se čita onoliko puta koliko ima različitih reči",
    why: [["Prednost", "Za jednu jedinu reč ovo je najkraći put: bez petlje, samo <code>tr</code> i <code>grep</code>."], ["Mana", "Za 1.000 različitih reči to je 1.000 čitanja celog fajla i po dva nova procesa za svaku."]],
    article: [
      ["Ideja", `
        <p>Kad treba saznati koliko se puta javlja ${word("the")}, prirodno je napisati ${code("grep")}. Ovo rešenje to pitanje samo ponovi u petlji za svaku različitu reč. ${concept("gruba-sila", "Gruba sila")}: ništa iz prethodnog čitanja se ne pamti, iako je ${code("grep")} usput video i sve ostale reči.</p>`],
      ["Zašto grep -c nad samim fajlom ne valja", `
        <p>${code("grep -c the words.txt")} kaže u koliko <b>redova</b> ima bar jedan pogodak. Red „the sunny the“ se broji jednom, iako je reč u njemu dvaput. Za početni primer je razlika 3 prema 4. Zato ${code("tr")} prvo svaku reč stavi u poseban red: tada su broj redova i broj reči isto.</p>`],
      ["Zašto treba -x", `
        <p>Bez ${code("-x")} se traži niz slova bilo gde u redu, pa ${word("a")} nađe i red ${word("ana")}. ${code("-x")} traži da ceo red bude obrazac. Primer „Reč unutar reči“ pokazuje takav fajl.</p>`],
      ["Zašto je tačno", `
        <p>${code("sort -u")} daje svaku reč tačno jednom, pa svaka dobije tačno jedan red u izlazu. Broj u njemu je broj redova jednakih toj reči, a red je ovde jedna reč. Pošto reči imaju samo mala slova, nijedan znak nema posebno značenje u obrascu. Za proizvoljan tekst bi trebalo dodati ${code("-F")}.</p>`],
      ["Složenost", `
        <p>Svako čitanje je O(n), a ima ih d, dakle O(n · d). Kad su sve reči različite, to je O(n²). Uz to petlja za svaku reč pokreće ${code("tr")} i ${code("grep")}, pa se i na malom fajlu plaća pokretanje procesa. Memorija je O(n), zbog uređivanja u ${code("sort -u")}.</p>
        <p>U jednokratnoj probi, milion reči od kojih je 20 različitih: 1,5 s, prema 0,11 s za awk. Sa 1.000 različitih: 36 s prema 0,15 s.</p>`],
      ["Primamljivo: grep -ow", `
        <p>GNU ${code("grep -ow a words.txt | wc -l")} svaki pogodak cele reči ispiše u svoj red, pa ${code("tr")} nije potreban. Opcije ${code("-o")} i ${code("-w")} nisu u POSIX-u, i to se ovde videlo: za fajl sa redovima „a ana na“ i „ana a“ GNU ${code("grep")} 3.8 nađe ${word("a")} dvaput, a onaj iz BusyBox-a 1.35 pet puta, verovatno zato što pretragu nastavi usred reči. Oblik sa ${code("-cx")} daje isto u oba.</p>`],
    ],
    frames(input) {
      const words = wordsOf(input), L = { list: "sort -u |", grep: "grep -cx", sort: "sort -k2,2nr -k1,1" }, tell = teller();
      if (!words.length) return EMPTY.map((f, i) => ({ ...f, hl: [i ? L.sort : L.list] }));
      const keys = [...new Set(words)].sort(abc), pairs = keys.map((w) => [w, words.filter((x) => x === w).length]), lines = keys.map((w) => input.lines.filter((l) => split(l).includes(w)).length), n = words.length;
      const f = [
        { k: -1, hl: ["grep . | sort -u"], say: `${code("sort -u")} ostavlja svaku reč jednom: ${keys.length} od ${n}. Koliko ih je bilo, u ovom spisku više ne piše, pa će se brojati iznova.` },
      ];
      keys.forEach((w, k) => {
        const c = pairs[k][1], host = inWord(w, words);
        f.push({ k, pairs, hl: [L.grep], say: tell("first", `Za ${word(w)} ${code("grep")} čita ceo fajl, svih ${wordsN(n)}. ${code("tr")} svaku reč stavi u svoj red, a ${code("-c")} prebroji redove koji su jednaki traženoj: ${c}.`, `${word(w)}: novo čitanje od početka, pogodaka ${c}.`) + (host ? ` ${tell("inside", `Reč ${word(host)} takođe sadrži „${esc(w)}“, ali je ${code("-x")} ne računa, jer ceo red mora da bude ta reč.`, `${word(host)} se opet ne računa.`)}` : "") });
      });
      const off = keys.findIndex((w, k) => lines[k] !== pairs[k][1]), done = { k: keys.length, pairs };
      if (off >= 0) f.push({ ...done, lines, hl: [L.grep], say: `Zašto ne kraće, ${code("grep -cw")} pravo nad fajlom? On broji redove fajla sa bar jednim pogotkom. ${word(keys[off])} je u ${lines[off]} ${noun(lines[off], "redu", "reda", "redova")}, a javlja se ${pairs[off][1]} ${noun(pairs[off][1], "put", "puta", "puta")}, jer je u nekom redu više puta.` });
      f.push({ ...done, answer: asRows(ranked(pairs)), hl: [L.sort], say: `Na kraju isto uređivanje po broju. Pročitano je ${keys.length} · ${n} = ${wordsN(keys.length * n)}, a u fajlu ih je ${n}. Čitanje za spisak nije ni uračunato.` });
      return f;
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f, input);
      const words = wordsOf(input), keys = [...new Set(words)].sort(abc), cur = keys[f.k], m = [label("tt", 10, T, "words.txt, reč po reč")];
      input.lines.forEach((l, r) => { const parts = split(l); m.push(...strip(`w${r}_`, 10, rowY(r), parts, (i) => (f.k < 0 ? "idle" : f.answer || f.lines ? "dim" : parts[i] === cur ? "found" : "seen"))); });
      const read = Math.max(0, Math.min(f.k + 1, keys.length)) * words.length;
      m.push(label("rt", 10, 170, "pročitano reči"), mark.cell("read", 130, 154, 60, 24, read, { size: 14, state: read > words.length ? "compare" : "idle" }));
      m.push(...column("k", 330, 64, "sort -u", keys, (i) => (i === f.k ? "active" : f.k > i ? "seen" : "idle")));
      if (f.k >= 0) m.push(...column("c", 402, 52, "pogodaka", keys.map((w, i) => (i <= f.k ? String(f.pairs[i][1]) : "")).filter(Boolean), (i) => (i === f.k ? "found" : "seen")));
      if (f.lines) m.push(...column("l", 490, 60, "grep -cw", f.lines.map(String), (i) => (f.lines[i] === f.pairs[i][1] ? "dim" : "compare")));
      if (f.answer) m.push(...column("o", 600, 86, "izlaz", f.answer, () => "found"));
      return m;
    },
  };

  const load = (lines) => ({ lines, file: lines.length ? lines.join("\n") + "\n" : "" });
  LC.start({
    number: 192, title: "Word Frequency", difficulty: "Srednje", url: "https://leetcode.com/problems/word-frequency/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "grupisanje",
      summary: "Koliko se puta javlja svaka reč u fajlu. Iste reči treba dovesti na jedno mesto: brojačem ili uređivanjem.",
      topics: ["Shell scripting", "Strings"],
      techniques: ["awk", "Pipeline", "Grouping consecutive runs", "Brute force", "Counting", "Sorting"],
      structures: ["HashMap"],
      rust: [],
    },
    input: {
      fields: [{ id: "tekst", label: "words.txt (| je novi red)", size: 60 }],
      presets: [
        { label: "Vodeći i dupli razmaci", values: { tekst: " the day is|the  sunny the|is sunny the" } },
        { label: "Primer iz zadatka", values: { tekst: "the day is sunny the|the the sunny is is" } },
        { label: "Deset puta", values: { tekst: "b a a a a a|b a a a a a" } },
        { label: "Reč unutar reči", values: { tekst: "a ana na|ana a" } },
        { label: "Sve su različite", values: { tekst: "red blue green" } },
        { label: "Jedna reč", values: { tekst: "word" } },
        { label: "Samo razmaci", values: { tekst: "   " } },
        { label: "Prazan fajl", values: { tekst: "" } },
      ],
      parse({ tekst }) {
        if (/[^a-z |]/.test(tekst)) throw new Error("Reči su samo od malih slova engleske abecede, razdvojene razmacima; | je novi red.");
        const lines = tekst === "" ? [] : tekst.split("|"), words = lines.flatMap(split);
        if (lines.length > 4) throw new Error("Za prikaz najviše 4 reda.");
        if (lines.some((l) => l.length > 22)) throw new Error("Za prikaz red može da ima najviše 22 znaka.");
        if (words.some((w) => w.length > 6)) throw new Error("Za prikaz reč može da ima najviše 6 slova.");
        if (words.length > 14) throw new Error("Za prikaz najviše 14 reči.");
        if (new Set(words).size > 8) throw new Error("Za prikaz najviše 8 različitih reči.");
        return load(lines);
      },
      random(rnd) {
        const pool = ["a", "an", "ana", "the", "sunny", "day", "b", "abcdef"].slice(0, 1 + Math.floor(rnd() * 8)), gap = () => " ".repeat(Math.floor(rnd() * 3));
        const lines = Array.from({ length: Math.floor(rnd() * 5) }, () => {
          let l = gap();
          for (let k = Math.floor(rnd() * 4); k > 0; k--) { const w = pool[Math.floor(rnd() * pool.length)]; if (l.length + w.length + 3 <= 22) l += `${w} ${gap()}`; }
          return rnd() < 0.5 ? l.trimEnd() : l;
        });
        return load(lines);
      },
      // Nezavisno od scena: svaki red izlaza se proveri u samom fajlu, i zbir brojeva mora da bude broj reči.
      valid({ file }, answer) {
        const words = file.match(/[a-z]+/g) ?? [], got = answer.map((r) => r.split(" ")), n = got.map((r) => Number(r[1]));
        return new Set(got.map((r) => r[0])).size === got.length && n.reduce((s, c) => s + c, 0) === words.length
          && got.every(([w, c], i) => words.filter((x) => x === w).length === Number(c) && (!i || n[i - 1] > n[i] || (n[i - 1] === n[i] && got[i - 1][0] < w)));
      },
    },
    sh: { file: FILE, ordered: true },
    scenes: [task, counter, pipeline, perWord],
    compare: {
      verdictTitle: "Izabrano: awk i brojači",
      verdict: () => `<p>Sve tri skripte daju isti izlaz. ${code("awk")} je izabran jer pročita fajl jednom, a uređuje samo različite reči.</p>
        <ul><li><b>Prema cevovodu:</b> ne uređuje svih n reči, nego samo d različitih. Na milion reči, od kojih je 1.000 različitih, proba je dala oko 0,15 s prema 1,1 s.</li>
        <li><b>Prema grep-u u petlji:</b> fajl se čita jednom, a ne po jednom za svaku različitu reč.</li>
        <li><b>Gde izabrano gubi:</b> u memoriji, kad su skoro sve reči različite. I u brzini: sa oko 290.000 različitih reči cevovod kome je prvi ${code("sort")} pušten sa ${code("LC_ALL=C")} bio je brži, 0,97 s prema 1,3 s.</li>
        <li><b>Brojke su jednokratna proba</b>, a ne merenje kao kod zadataka u Rustu: jedan računar, dva pokretanja, dok je računar radio i drugo.</li></ul>`,
      article: [
        ["Razlike na jednom mestu", `
          <table><thead><tr><th></th><th>awk i brojači</th><th>sort i uniq</th><th>grep u petlji</th></tr></thead><tbody>
          <tr><td>kako se iste reči sretnu</td><td>isti ključ u nizu</td><td>jedna do druge posle uređivanja</td><td>ne sreću se, traže se iznova</td></tr>
          <tr><td>čitanja fajla</td><td>1</td><td>1</td><td>d + 1</td></tr>
          <tr><td>koliko redova se uređuje</td><td>d</td><td>n, pa d</td><td>n, pa d</td></tr>
          <tr><td>prazna „reč“</td><td>ne može da nastane</td><td>uklanja je ${code("grep .")}</td><td>uklanja je ${code("grep .")}</td></tr>
          <tr><td>tipična greška</td><td>osloniti se na redosled niza</td><td>${code("uniq")} bez ${code("sort")}-a</td><td>${code("grep -c")} broji redove</td></tr></tbody></table>`],
        ["Proba na milion reči", `
          <p>Reči od šest slova, po 20 u redu; mawk 1.3.4, GNU coreutils 9.1. Ovo je proba, ne merenje.</p>
          <table><thead><tr><th>različitih reči</th><th>awk i brojači</th><th>sort i uniq</th><th>isto, uz ${code("LC_ALL=C sort")}</th><th>grep u petlji</th></tr></thead><tbody>
          <tr><td>20</td><td>0,11 s</td><td>0,8 s</td><td>0,33 s</td><td>1,5 s</td></tr>
          <tr><td>1.000</td><td>0,15 s</td><td>1,1 s</td><td>0,38 s</td><td>36 s</td></tr>
          <tr><td>oko 290.000</td><td>1,3 s</td><td>2,4 s</td><td>0,97 s</td><td>nije pušteno</td></tr></tbody></table>
          <p>${code("sort")} podrazumevano poredi po pravilima jezika iz sistema (ovde ${code("en_US.UTF-8")}), što je mnogo sporije od poređenja bajtova. Za reči od malih slova engleske abecede ${code("LC_ALL=C")} daje isti redosled. Uz to GNU ${code("sort")} koristi više jezgara, a awk samo jedno.</p>`],
        ["Iz stvarnog sveta", `
          <p>Isti oblik ima svako „koliko čega“ nad tekstualnim fajlom: koje IP adrese najviše pristupaju serveru, koja se greška najčešće javlja u dnevniku. Umesto svih polja broji se jedno: ${code("awk '{ count[$1]++ } ...'")}. Za jednokratno pitanje u terminalu se obično kuca ${code("sort | uniq -c | sort -rn | head")}, jer se lako sastavi, a brzina nije važna.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Asocijativni niz u samom bash-u</b> (${code("declare -A")}). Ista ideja kao awk, samo što bash red po red čita sam. Traži bash 4.</li>
          <li><b>${code("tr -cs 'a-z' '\\n'")}</b> umesto razmaka hvata i interpunkciju, pa je bolji za običan tekst. Ovde je ulaz već čist, a prazan red na početku ostaje i tada.</li>
          <li><b>Python ili Perl u jednom redu.</b> Opet mapa brojača, samo u drugom jeziku.</li></ul>`],
      ],
    },
  });
})();
