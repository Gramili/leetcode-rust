// Repeated DNA Sequences: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const windowsN = (n) => `${n} ${plural(n, "prozor", "prozora", "prozora")}`;
  const lettersN = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;

  // ---------- račun ----------
  const L = 10;
  const PAIR = { A: "00", C: "01", T: "10", G: "11" };
  const windowsOf = (s) => Array.from({ length: Math.max(0, s.length - L + 1) }, (_, i) => s.slice(i, i + L));
  const number = (w) => parseInt([...w].map((c) => PAIR[c]).join(""), 2);
  /** Nezavisno od scena: prozor kome se prvo i poslednje mesto razlikuju. */
  const repeatedOf = (s) => windowsOf(s).filter((w, i) => s.indexOf(w) === i && s.lastIndexOf(w) !== i);
  const list = (a) => (a.length ? a.map(code).join(", ") : "prazan spisak");
  const ending = (found) => (found.length ? `U odgovoru ${found.length === 1 ? "je" : "su"} ${list(found)}.` : "Nijedan prozor se ne ponavlja, pa je odgovor prazan spisak.");
  const SHORT = (s) => `Tekst ima ${lettersN(s.length)}, manje od 10, pa nema nijednog prozora.`;

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  const total = (k) => label("total", W - 24, 24, `u odgovoru: ${k}`, { anchor: "end" });
  const step = (n) => Math.min(40, Math.floor(720 / n));
  const X = (i, n) => (W - n * step(n)) / 2 + i * step(n);
  const letters = (key, s, y, state, from = 0, to = s.length) => Array.from({ length: to - from }, (_, k) => k + from).map((i) => mark.cell(key + i, X(i, s.length), y, step(s.length) - 2, 30, s[i], { size: 15, state: state(i) }));
  const inside = (at) => (i) => (at != null && i >= at && i < at + L ? "active" : "idle");
  // Broj prozora kao deset parova bitova. Par nosi redni broj slova, pa pri pomeranju klizi ulevo.
  const slotX = (k) => 150 + k * 46;
  /** `end` je broj pročitanih slova; `out` crta i slovo koje upravo ispada. */
  function register(s, end, y, { out, fresh, state = "seen" } = {}) {
    const m = [label("rl", 24, y - 12, "poslednjih 10 slova, po dva bita")];
    for (let k = 0; k < L; k++) {
      const i = end - L + k;
      m.push(i < 0 ? mark.cell("e" + k, slotX(k), y, 42, 28, "00", { size: 14, state: "ghost" }) : mark.cell("r" + i, slotX(k), y, 42, 28, PAIR[s[i]], { size: 14, sub: s[i], state: fresh && i === end - 1 ? "active" : state }));
    }
    if (out) m.push(mark.cell("r" + (end - L - 1), slotX(-1), y, 42, 28, PAIR[s[end - L - 1]], { size: 14, sub: s[end - L - 1], state: "compare" }));
    else if (end >= L) m.push(mark.text("rv", W - 24, y + 19, `= ${fmt(number(s.slice(end - L, end)))}`, { anchor: "end", cls: "strong" }));
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Delovi od deset slova koji se ponavljaju", height: 330,
    lead: "Dat je tekst od slova A, C, G i T. Vrati sve delove dužine 10 koji se u njemu javljaju više od jednom. Svaki ide u odgovor jednom, bilo kojim redom.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli okvir širine deset slova koji klizi preko teksta, svaki put za jedno slovo udesno. Sve što se u njemu vidi je jedan prozor. Od n slova ima ih n − 9. Traže se sadržaji koji su se u okviru pojavili bar dvaput.</p>
        <p>Pojavljivanja smeju da se <b>preklapaju</b>. U ${code("AAAAAAAAAAA")} (jedanaest slova A) su dva prozora, pomerena za jedno mesto, i oba glase ${code("AAAAAAAAAA")}. To se računa kao ponavljanje.</p>`],
      ["Prozora ima malo različitih", `
        <p>Na svakom od deset mesta može da stoji jedno od četiri slova, pa različitih prozora ima 4<sup>10</sup> = 1.048.576. Za biranje jednog od četiri slova dovoljna su dva bita, a za ceo prozor dvadeset. Znači, prozor nije samo tekst: on je i broj manji od milion i pedeset hiljada.</p>
        <p>Dva prozora su ista tačno kad su im brojevi isti, pa ovde nema nikakvih sudara ni provere. Tako radi ${concept("pakovanje-u-bite", "pakovanje u bite")}.</p>`],
      ["Susedni prozori dele devet slova", `
        <p>Kad okvir sklizne, jedno slovo ispadne levo, jedno uđe desno, a devet ostaje. Ko svaki prozor čita od početka, svako slovo pročita deset puta. Sa brojem se prethodni prozor samo pomeri za dva bita, pa je posao po slovu stalan, kolika god bila širina okvira.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Od 1 do 100.000 slova.</b> Poređenje svakog prozora sa svakim bi bilo oko pet milijardi poređenja.</li>
        <li><b>Samo A, C, G i T</b>, velikim slovima.</li>
        <li><b>Tekst sme da bude kraći od 10.</b> Tada nema prozora i odgovor je prazan.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Treći put.</b> Ako se prozor upisuje svaki put kad je već viđen, posle tri pojavljivanja stoji dvaput u odgovoru. Treba ga upisati samo pri <b>drugom</b>.</li>
        <li><b>Kratak tekst.</b> Dužina je bez znaka, pa <code>s.len() - 10</code> za devet slova nije −1. U probnom režimu prekida program, a inače postane ogroman broj.</li>
        <li><b>Preskakanje preklapanja.</b> Ko posle nađenog prozora skoči za deset mesta, propusti ponavljanja koja počinju unutar njega.</li></ul>`],
    ],
    frames({ s }) {
      const w = windowsOf(s), f = [], found = repeatedOf(s);
      if (!w.length) return [{ say: SHORT(s) }, { found, answer: found, say: `Odgovor je prazan spisak. Zamka je u računu: poslednji prozor počinje na mestu n − 10, a to je ovde −${10 - s.length}. Dužina u Rustu nema znak, pa takvo oduzimanje u probnom režimu prekida program.` }];
      f.push({ at: 0, say: `Okvir od 10 slova klizi preko teksta. Od ${lettersN(s.length)} ${plural(w.length, "nastaje", "nastaju", "nastaje")} ${windowsN(w.length)}; prvi je ${code(w[0])}.` });
      if (w.length > 1) {
        f.push({ at: 1, say: `Drugi počinje jedno mesto dalje: ${code(w[1])}. Devet slova deli sa prvim, samo su u okviru za mesto levo.` });
        const target = found.reduce((a, b) => (!a || w.filter((x) => x === b).length > w.filter((x) => x === a).length ? b : a), null);
        if (target) {
          const at = w.flatMap((x, i) => (x === target ? [i] : [])), gap = at[1] - at[0];
          f.push({ rows: at.slice(0, 2), say: `${code(target)} počinje na mestu ${at[0]} i na mestu ${at[1]}. ${gap < L ? `Ta dva pojavljivanja dele ${lettersN(L - gap)} teksta, ali se svejedno računaju kao dva.` : "Ne preklapaju se, a da se preklapaju, isto bi se računala."} Zato ide u odgovor.` });
          if (at.length > 2) f.push({ rows: at.slice(0, 3), third: true, say: `Zamka: isti prozor se javlja i treći put, na mestu ${at[2]}${at.length > 3 ? `, i još ${at.length - 3} puta posle toga` : ""}. U odgovoru sme da stoji samo jednom, pa treba znati ne samo da je viđen, nego i da je <b>već upisan</b>.` });
        } else {
          const same = (a, b) => [...w[a]].filter((c, k) => c === w[b][k]).length;
          let pair = [0, 1];
          for (let a = 0; a < w.length; a++) for (let b = a + 1; b < w.length; b++) if (same(a, b) > same(...pair)) pair = [a, b];
          f.push({ rows: pair, differ: true, say: `Nijedna dva prozora nisu ista. Najsličniji su ovi, od mesta ${pair[0]} i ${pair[1]}: slažu se na ${same(...pair)} od 10 mesta, a to nije dovoljno.` });
        }
      }
      const k = found.length ? w.indexOf(found[0]) : 0;
      f.push({ pack: k, say: `Ključno zapažanje: četiri slova se razlikuju pomoću dva bita, pa je prozor broj od 20 bitova. ${code(w[k])} je ${fmt(number(w[k]))}. Svih mogućih prozora ima samo 4<sup>10</sup> = 1.048.576, i svaki ima svoj broj.` });
      if (w.length > 1) {
        const a = Math.min(k, w.length - 2);
        f.push({ slide: a, say: `Ni taj broj ne mora da se pravi iz početka. Prozori od mesta ${a} i ${a + 1} dele devet parova bitova. Novi broj je stari pomeren za dva bita, bez para za ${s[a]} na levom kraju i sa parom za ${s[a + L]} na desnom.` });
      }
      f.push({ found, answer: found, say: `${ending(found)} Rešenja se razlikuju po tome kako pamte šta je već viđeno.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, w = windowsOf(s), m = [];
      if (f.pack != null) {
        m.push(label("a", 24, 34, `prozor od mesta ${f.pack}`));
        [...w[f.pack]].forEach((c, k) => m.push(mark.cell("p" + (f.pack + k), 50 + k * 66, 70, 60, 44, c, { size: 20, state: "active" }), mark.cell("b" + (f.pack + k), 50 + k * 66, 130, 60, 36, PAIR[c], { size: 18, state: "seen" })));
        m.push(center("v", 214, `20 bitova = broj ${fmt(number(w[f.pack]))}`, 20), center("c", 260, "mogućih prozora: 4 · 4 · … · 4 = 1.048.576", 16));
        return m;
      }
      if (f.slide != null) {
        const a = f.slide, put = (row, at, y) => [...w[at]].map((_, k) => at + k).map((i) => mark.cell(row + i, 50 + (i - a) * 60, y, 56, 36, PAIR[s[i]], { size: 18, sub: s[i], state: i === a ? "compare" : i === a + L ? "active" : "seen" }));
        m.push(label("a", 24, 34, `prozor od mesta ${a}, broj ${fmt(number(w[a]))}`), ...put("u", a, 50), label("b", 24, 160, `prozor od mesta ${a + 1}, broj ${fmt(number(w[a + 1]))}`), ...put("d", a + 1, 176), center("c", 286, "devet parova je zajedničko", 16));
        return m;
      }
      m.push(label("a", 24, 30, "tekst"), ...letters("L", s, 50, f.found ? () => "idle" : inside(f.at)));
      if (f.rows) {
        m.push(label("o", 24, 122, f.differ ? "dva najsličnija prozora" : "isti prozor, na svakom mestu gde počinje"));
        f.rows.forEach((at, r) => m.push(...letters(`o${r}_`, s, 140 + r * 44, (i) => (f.differ ? (s[f.rows[0] + i - at] === s[f.rows[1] + i - at] ? "seen" : "compare") : r === 2 ? "compare" : "found"), at, at + L)));
        if (f.third) m.push(center("t", 304, "tri pojavljivanja, jedno mesto u odgovoru", 16));
      }
      if (f.found) {
        m.push(label("o", 24, 132, "odgovor"));
        if (!f.found.length) m.push(mark.cell("none", W / 2 - 70, 150, 140, 34, "prazan spisak", { size: 14, state: "ghost" }));
        f.found.forEach((x, i) => m.push(mark.cell("f" + i, 24 + (i % 4) * 180, 150 + Math.floor(i / 4) * 40, 172, 34, x, { size: 16, state: "found" })));
      }
      return m;
    },
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Svaki sa ranijima", name: "Svaki sa ranijima", file: "earlier_windows", technique: ["Brute force"], title: "Uporedi svaki prozor sa svima koji su počeli pre njega", height: 330,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki prozor se prebroji koliko ranijih prozora glasi isto. Ako je takav tačno jedan, ovo je drugo pojavljivanje i prozor ide u odgovor.",
    pro: "Bez ikakve pomoćne strukture; za nekoliko desetina slova je dovoljno", con: "Za 100.000 slova oko pet milijardi poređenja",
    why: [["Prednost", "Pravilo „tačno jedan raniji“ samo rešava i treće pojavljivanje."], ["Mana", "Isti par mesta se iznova gleda za svaki prozor. Za najveći ulaz je presporo."]],
    article: [
      ["Ideja", `
        <p>Pitanje „da li se ovo već pojavilo?“ se rešava tako što se pogleda sve što je bilo pre. Nema tabele ni skupa, a tekst je ujedno i jedina evidencija. Uvek je od koristi imati ovakvo rešenje, makar za proveru bržih.</p>`],
      ["Zašto baš tačno jedan", `
        <p>Za svako pojavljivanje prozora broj ranijih jednakih je drugačiji: za prvo 0, za drugo 1, za treće 2. Uslov <code>earlier == 1</code> zato može da bude ispunjen samo jednom za svaki sadržaj, i to samo ako se on ponavlja. Time su obe polovine zadatka rešene jednim poređenjem: ponovljen je, i još nije upisan.</p>
        <p>Da piše <code>earlier &gt;= 1</code>, prozor koji se javlja tri puta bi bio upisan dvaput.</p>`],
      ["Zašto može ranije da se stane", `
        <p>Posle dva nađena jednaka broj može samo da raste, a za odluku je svejedno da li je 2 ili 20. <code>take(2)</code> tada prekida pretragu. To pomaže na tekstu sa mnogo ponavljanja, a kod teksta bez njih se i dalje gleda sve.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²):</b> za 100.000 slova prozora ima 99.991, a parova 99.991 · 99.990 / 2, oko pet milijardi. Poređenje dva prozora obično stane na prvom slovu, ali i tada je to pet milijardi poređenja.</p>
        <p><b>Memorija, O(1)</b>, ne računajući odgovor: pamte se samo dva mesta i brojač.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>for end in 10..=s.len()</code> ide preko mesta <b>iza</b> prozora. Kad je tekst kraći od 10, početak opsega je veći od kraja i petlja se ne izvrši nijednom. Oduzimanje koje bi otišlo ispod nule se nigde ne pojavljuje.</li>
        <li><code>&amp;s[a..b]</code> na tekstu broji bajtove. Ovde je svako slovo jedan bajt, pa je to isto što i broj slova. Sa slovom č u tekstu isečak bi mogao da padne na sredinu znaka i prekine program.</li>
        <li><code>filter</code> i <code>take</code> su lenji: dok <code>count</code> ne zatraži sledeći, ništa se ne poredi. Zato <code>take(2)</code> zaista štedi posao.</li></ul>`],
    ],
    frames({ s }) {
      const w = windowsOf(s), f = [], found = [];
      f.push({ seen: [], found: 0, hl: ["let mut repeated = Vec::new();"], say: w.length ? `Odgovor je prazan. Donji red ima po jedno polje za svako mesto na kome prozor počinje, i u njemu će pisati da li je taj raniji prozor isti.` : `${SHORT(s)} Opseg 10..=${s.length} je prazan i petlja se preskače.` });
      w.forEach((x, at) => {
        const seen = [];
        for (let j = 0; j < at && seen.filter(Boolean).length < 2; j++) seen.push(w[j] === x);
        const k = seen.filter(Boolean).length, first = seen.indexOf(true);
        if (k === 1) found.push(x);
        f.push({ at, seen, k, first, found: found.length, hl: k === 1 ? ["if earlier == 1 {", "repeated.push(window.to_string());"] : k === 2 ? [".take(2)"] : ["&s[other - 10..other] == window"], say: at === 0
          ? `Prozor od mesta 0 nema ranijih, pa je broj jednakih 0.`
          : k === 0 ? `Pre prozora od mesta ${at} ${at === 1 ? "je jedan" : `ih je ${at}`}, i nijedan nije ${code(x)}. Prvi put se vidi, pa za sada ne ide nigde.`
            : k === 1 ? `${code(x)} je već počinjao na mestu ${first}. Tačno jedan raniji znači da je ovo <b>drugo</b> pojavljivanje: upisuje se u odgovor.`
              : `${code(x)} ima dva ranija jednaka, od mesta ${first} i ${seen.lastIndexOf(true)}. Upisan je kad je bio drugi po redu, pa se sada preskače.${seen.length < at ? (at - seen.length === 1 ? " Preostali jedan se i ne gleda." : ` Preostalih ${at - seen.length} se i ne gleda.`) : ""}` });
      });
      const pairs = f.reduce((t, x) => t + x.seen.length, 0);
      f.push({ seen: [], done: true, found: found.length, answer: found, hl: ["pub fn find_repeated_dna_sequences"], say: w.length ? `Svi prozori su pregledani, uz ${pairs} ${plural(pairs, "poređenje", "poređenja", "poređenja")}. ${ending(found)}` : "Vraća se prazan spisak, bez ijednog poređenja." });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, count = Math.max(0, n - L + 1), good = new Set(repeatedOf(s).flatMap((x) => windowsOf(s).flatMap((y, i) => (x === y ? [i] : []))));
      const m = [label("a", 24, 24, "tekst i trenutni prozor"), total(f.found), ...letters("L", s, 42, inside(f.at))];
      m.push(label("s", 24, 108, "gde počinje raniji prozor"));
      for (let j = 0; j < count; j++) m.push(mark.cell("s" + j, X(j, n), 120, step(n) - 2, 28, j < f.seen.length ? (f.seen[j] ? "=" : "≠") : "", { size: 14, state: f.done ? (good.has(j) ? "found" : "idle") : j === f.at ? "active" : j < f.seen.length ? (f.seen[j] ? "found" : "idle") : "ghost" }));
      if (f.k) m.push(label("e", 24, 190, `raniji jednak, od mesta ${f.first}`), ...letters("E", s, 204, () => "found", f.first, f.first + L));
      if (f.at != null) m.push(center("k", 284, f.k === 2 ? "ranijih jednakih: 2, dalje se ne traži" : `ranijih jednakih: ${f.k}`));
      if (f.done) m.push(center("k", 284, f.found ? "označena su mesta ponovljenih prozora" : "nema ponovljenih prozora"));
      return m;
    },
  };

  // ---------- 2. heš tabela ----------
  const hash = {
    id: "hes", tab: "2. Tekst kao ključ", name: "HashMap, tekst kao ključ", file: "text_counts", technique: ["Hash table"], title: "Broj pojavljivanja za svaki prozor, u heš tabeli", height: 360,
    time: "O(n)", space: "O(n)",
    lead: "Prozor je ključ, a vrednost je broj pojavljivanja. Kad broj postane tačno 2, prozor se upiše u odgovor.",
    pro: "Radi za svaku dužinu prozora i svaku azbuku; najkraći kod", con: "Heš se računa od svih deset slova za svaki prozor, a tabela na slučajnom tekstu raste do nekoliko megabajta",
    why: [["Prednost", "Ništa ne pretpostavlja o slovima, pa bi isto radilo i za običan tekst."], ["Mana", "Svaki prozor se čita ispočetka, iako se od prethodnog razlikuje za jedno slovo."]],
    article: [
      ["Ideja", `
        <p>Umesto da se raniji prozori svaki put pregledaju, njihov broj se vodi uz sam sadržaj. ${concept("hes-tabela", "Heš tabela")} na pitanje „koliko puta je ovo bilo?“ odgovara u jednom koraku, pa je dovoljan jedan prolaz.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog prozora u tabeli stoji tačan broj dosadašnjih pojavljivanja. Taj broj raste po jedan, pa kroz vrednost 2 prođe <b>tačno jednom</b>, i to samo za prozore koji se ponavljaju. Zato se upis u tom trenutku desi jednom po sadržaju, i odgovor ne treba naknadno čistiti.</p>`],
      ["Dva skupa umesto brojača", `
        <p>Često se vidi i oblik sa dva skupa, „viđeni“ i „ponovljeni“. Radi isto, ali svaki ponovljen prozor traži dve pretrage. Brojač u jednoj tabeli nosi oba podatka: 1 znači viđen, a 2 i više znači već upisan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u proseku, uz stalni činilac 10: heš se računa od svih slova prozora, a kad se ključ nađe, poredi se i sam tekst.</p>
        <p><b>Memorija, O(n):</b> po jedan upis za svaki različit prozor. Za 100.000 slučajnih slova to je oko 95.000 upisa od po 24 bajta, u tabeli koja sa praznim mestima zauzme preko 3 MB.</p>`],
      ["Zamke", `
        <ul><li><b>„Bar 2“ umesto „tačno 2“.</b> Sa <code>&gt;= 2</code> svako sledeće pojavljivanje opet upisuje isti tekst.</li>
        <li><b>Redosled prolaska kroz HashMap.</b> Ko prvo prebroji sve, pa tek onda prođe kroz tabelu, dobije drugačiji redosled pri svakom pokretanju. Zadatku to ne smeta, ali testovima obično smeta. Upis pri drugom pojavljivanju daje uvek isti redosled.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Ključ je <code>&amp;str</code>, pogled na deo teksta: adresa i dužina, 16 bajtova. Slova ostaju gde jesu. To prolazi zato što <code>s</code> živi duže od tabele.</li>
        <li><code>counts.${concept("entry", "entry")}(window).${concept("or-default", "or_default")}()</code> nađe ili napravi upis jednom pretragom i vrati vezu ka broju. Odvojeni <code>get</code> i <code>insert</code> bi računali heš dvaput.</li>
        <li>Tekst se prepisuje tek u <code>to_string</code>, samo za prozore koji idu u odgovor.</li></ul>`],
    ],
    frames({ s }) {
      const w = windowsOf(s), f = [], order = [], count = new Map(), found = [];
      f.push({ rows: [], found: 0, hl: ["let mut counts: HashMap<&str, u32> = HashMap::new();"], say: w.length ? "Tabela je prazna. Svaki prozor će u njoj dobiti jedan red: sadržaj i broj pojavljivanja." : `${SHORT(s)} Petlja se ne izvrši nijednom i tabela ostaje prazna.` });
      w.forEach((x, at) => {
        const k = (count.get(x) ?? 0) + 1;
        if (k === 1) order.push(x);
        count.set(x, k);
        if (k === 2) found.push(x);
        f.push({ at, now: x, k, rows: order.map((y) => [y, count.get(y)]), found: found.length, hl: k === 2 ? ["*count += 1;", "if *count == 2 {"] : ["counts.entry(window).or_default();", "*count += 1;"], say: k === 1
          ? at > 1 ? `${code(x)} nije u tabeli: nov red, broj 1.` : `${code(x)} nije u tabeli. <code>or_default</code> napravi red sa nulom, a uvećanje ga odmah podigne na 1.${at === 1 ? " Iako se od prethodnog razlikuje samo po jednom slovu na svakom kraju, heš se računa iz svih deset slova." : ""}`
          : k === 2 ? `${code(x)} je već u tabeli i broj sa 1 raste na 2. To je trenutak za upis u odgovor.`
            : `${code(x)} je sada viđen ${k} puta. Uslov je „tačno 2“, pa se ne upisuje ponovo.` });
      });
      f.push({ rows: order.map((y) => [y, count.get(y)]), done: true, found: found.length, answer: found, hl: ["pub fn find_repeated_dna_sequences"], say: w.length ? `Kraj teksta. U tabeli ${order.length === 1 ? "je jedan red" : `${plural(order.length, "je", "su", "je")} ${order.length} ${plural(order.length, "različit prozor", "različita prozora", "različitih prozora")}`}. ${ending(found)}` : "Vraća se prazan spisak." });
      return f;
    },
    draw(f, { s }) {
      const m = [label("a", 24, 24, "tekst i trenutni prozor"), total(f.found), ...letters("L", s, 42, inside(f.at)), label("t", 24, 108, "tabela: prozor i broj pojavljivanja")];
      f.rows.forEach(([x, k], i) => {
        const x0 = 24 + (i % 4) * 180, y = 122 + Math.floor(i / 4) * 36, state = x === f.now ? (f.k > 2 ? "compare" : "active") : k > 1 ? "found" : f.done ? "dim" : "seen";
        m.push(mark.cell("k" + x, x0, y, 126, 30, x, { size: 14, state }), mark.cell("c" + x, x0 + 130, y, 42, 30, k, { size: 15, state }));
      });
      if (!f.rows.length) m.push(mark.cell("none", 24, 122, 126, 30, "prazna", { size: 14, state: "ghost" }));
      if (f.done) m.push(center("d", 346, f.found ? "označeni redovi su odgovor" : "nijedan broj nije veći od 1", 15));
      return m;
    },
  };

  // ---------- 3. sortiranje ----------
  const sorting = {
    id: "sortiranje", tab: "3. Sortirani brojevi", name: "Sortirani brojevi", file: "sorted_codes", technique: ["Sorting", "Bit packing"], title: "Svaki prozor u broj, pa sortiranje skupi iste jedan do drugog", height: 400,
    time: "O(n log n)", space: "O(n)",
    lead: "Prozor se prevodi u broj od 20 bitova, i to iz prethodnog broja, u tri operacije. Kad se niz brojeva sortira, isti prozori su susedi, pa je dovoljno pogledati grupe.",
    pro: "Na tekstu od nekoliko stotina slova brže od tabele; samo jedan niz malih brojeva", con: "Uz svako slovo ide i sortiranje, i tekst se na kraju sastavlja nazad iz bitova",
    why: [["Prednost", "Niz od četiri bajta po prozoru je sve što treba, pa nema troška pripreme."], ["Mana", "Mora da sačeka ceo tekst. Ništa ne može da se kaže dok se sve ne sortira."]],
    article: [
      ["Ideja", `
        <p>Jednake vrednosti posle sortiranja stoje jedna do druge. Tada pitanje „da li se ponavlja“ više ne traži pamćenje, nego pogled na suseda. To radi i nad samim tekstovima, ali su dva broja uporediva jednom operacijom, a dva teksta slovo po slovo.</p>`],
      ["Kako broj klizi", `
        <p>Broj čuva poslednjih deset slova, po dva bita, najstarije slovo levo. Za sledeće slovo se uradi troje:</p>
        <ol><li><b>pomeranje</b> za dva bita ulevo napravi mesto desno;</li>
        <li><b>ili</b> na to mesto upiše par novog slova;</li>
        <li><b>maska</b> od 20 jedinica odseče par koji je izašao levo.</li></ol>
        <p>Podrobnije, sa drugim širinama i azbukama: ${concept("pakovanje-u-bite", "Pakovanje u bite")}.</p>`],
      ["Odakle bitovi za slovo", `
        <p>ASCII kodovi su A 01000<b>00</b>1, C 01000<b>01</b>1, T 01010<b>10</b>0 i G 01000<b>11</b>1. Istaknuti bitovi, na mestima 1 i 2, kod četiri slova su četiri različite vrednosti: 00, 01, 10, 11. Zato je dovoljno <code>(letter &gt;&gt; 1) &amp; 3</code>, bez ijednog grananja.</p>
        <p>To je srećna okolnost baš ove četiri oznake. Za drugu azbuku se piše <code>match</code> ili tabela.</p>`],
      ["Zašto je tačno", `
        <p>Svaki par bitova određuje jedno slovo, pa se iz broja prozor može jednoznačno pročitati nazad. Zato isti broj znači isti prozor, bez ikakve provere, što kod heša ne važi. Grupa jednakih u sortiranom nizu sadrži sva pojavljivanja jednog prozora, i svaka grupa duža od jedan daje tačno jedan tekst, bilo da ih je dva ili dvadeset.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog sortiranja; pravljenje brojeva i prolaz kroz grupe su O(n). <b>Memorija, O(n):</b> četiri bajta po prozoru, za 100.000 slova oko 400 KB. <code>sort_unstable</code> sortira u mestu.</p>`],
      ["Zamke", `
        <ul><li><b>Bez maske</b> u broju od 32 bita ostane poslednjih 16 slova umesto 10. Dva ista prozora sa različitim slovima ispred tada dobiju različite brojeve, i ponavljanje se ne vidi.</li>
        <li><b>Prerano upisivanje.</b> Dok nije pročitano deset slova, broj postoji ali ne predstavlja prozor: vodeće nule izgledaju kao slova A.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>codes.${concept("chunk-by", "chunk_by")}(|a, b| a == b)</code> deli sortiran niz na grupe suseda koji su jednaki. Grupe su pogledi, ništa se ne kopira.</li>
        <li><code>(0..10).rev()</code> ide od najvišeg para ka najnižem, jer je prvo slovo prozora najdalje levo. <code>collect</code> od niza <code>char</code> pravi <code>String</code>.</li></ul>`],
    ],
    frames({ s }) {
      const w = windowsOf(s), f = [], nums = w.map(number);
      const hPush = ["codes.push(code);"], hCode = ["((code << 2) | pair) & MASK;"];
      f.push({ end: 0, put: 0, hl: ["let mut codes = Vec::with_capacity(s.len());"], say: "Broj je na početku 0. Deset mesta po dva bita čeka slova: A je 00, C je 01, T je 10, G je 11." });
      f.push({ end: Math.min(9, s.length), put: 0, hl: ["if at >= 9 {"], say: w.length ? `Posle devet slova broj još ne predstavlja prozor. Prazno mesto levo izgleda kao 00, dakle kao A, pa bi prerano upisan broj bio pogrešan.` : `${SHORT(s)} Nijedan broj se ne upisuje u niz.` });
      if (w.length) f.push({ end: 10, put: 1, fresh: true, hl: [...hCode, ...hPush], say: `Sa desetim slovom je ceo prozor u broju: ${code(w[0])} je ${fmt(nums[0])}. Upisuje se u niz.` });
      if (w.length > 1) {
        f.push({ end: 11, put: 1, out: true, fresh: true, hl: hCode, say: `Sledeće slovo: sve se pomeri za dva bita ulevo i desno uđe ${s[10]}. Par za ${s[0]} izlazi preko leve ivice, i njega odseca maska. Ostalih devet slova se ne čita ponovo.` });
        f.push({ end: 11, put: 2, hl: hPush, say: `Novi prozor ${code(w[1])} je ${fmt(nums[1])}, dobijen iz prethodnog u tri operacije.` });
      }
      if (w.length > 2) f.push({ end: s.length, put: w.length, hl: hPush, say: `Tako do kraja teksta. U nizu ${plural(w.length, "je", "su", "je")} ${w.length} ${plural(w.length, "broj", "broja", "brojeva")}, redom kojim prozori počinju. Ako među njima ima istih, za sada su razbacani.` });
      const order = w.map((_, i) => i).sort((a, b) => nums[a] - nums[b] || a - b), found = [];
      if (w.length > 1) f.push({ end: s.length, put: w.length, order, sorted: true, hl: ["codes.sort_unstable();"], say: "Posle sortiranja su isti brojevi jedan do drugog. Redovi se čitaju sleva nadesno, pa naniže." });
      for (let i = 0; i < order.length;) {
        let j = i;
        while (j < order.length && nums[order[j]] === nums[order[i]]) j++;
        if (j - i > 1) {
          found.push(w[order[i]]);
          f.push({ end: s.length, put: w.length, order, hot: [i, j], found: found.length, hl: [".filter(|group| group.len() > 1)", ".map(|group| decode(group[0]))"], say: `Grupa od ${j - i} jednaka broja ${fmt(nums[order[i]])}. ${j - i > 2 ? "Koliko god da ih je, grupa je jedna, pa treće pojavljivanje ovde nije nikakav poseban slučaj. " : ""}Parovi bitova se prevedu nazad u slova i u odgovor ide ${code(w[order[i]])}.`.replace(/Grupa od (\d+) jednaka broja/, (_, k) => `Grupa od ${k} ${plural(+k, "jednakog broja", "jednaka broja", "jednakih brojeva")}`) });
          i = j;
        } else {
          while (j < order.length && nums[order[j]] !== nums[order[j - 1]] && nums[order[j]] !== nums[order[j + 1]]) j++;
          f.push({ end: s.length, put: w.length, order, hot: [i, j], single: true, found: found.length, hl: [".chunk_by(|a, b| a == b)"], say: j - i === 1 ? `Broj ${fmt(nums[order[i]])} nema jednakog suseda. Grupa od jednog se preskače.` : `Ovde ${plural(j - i, "je", "su", "je")} ${j - i} ${plural(j - i, "različit broj", "različita broja", "različitih brojeva")}. Svaki je grupa za sebe i preskače se.` });
          i = j;
        }
      }
      f.push({ end: s.length, put: w.length, order, done: true, found: found.length, answer: found, hl: ["pub fn find_repeated_dna_sequences"], say: w.length ? `Sve grupe su pregledane. ${ending(found)}${found.length > 1 ? " Redosled je po veličini broja, a ne po mestu u tekstu, što zadatak dozvoljava." : ""}` : "Niz brojeva je prazan, pa nema ni grupa. Odgovor je prazan spisak." });
      return f;
    },
    draw(f, { s }) {
      const w = windowsOf(s), twice = new Set(repeatedOf(s)), order = f.order ?? w.map((_, i) => i);
      const m = [label("a", 24, 24, "tekst"), total(f.found ?? 0), ...letters("L", s, 36, (i) => (f.order || f.done ? "idle" : f.fresh && i === f.end - 1 ? "active" : i < f.end && i >= f.end - L ? "seen" : "idle"))];
      m.push(...(f.order || f.done ? [] : register(s, f.end, 112, f)), label("c", 24, 184, f.order ? "brojevi posle sortiranja" : "niz brojeva, uz svaki piše njegov prozor"));
      order.slice(0, f.put).forEach((i, at) => {
        const hot = f.hot && at >= f.hot[0] && at < f.hot[1], state = hot ? (f.single ? "compare" : "found") : f.done ? (twice.has(w[i]) ? "found" : "dim") : !f.order && at === f.put - 1 && f.put <= 2 ? "active" : "seen";
        m.push(mark.cell("n" + i, 24 + (at % 4) * 180, 196 + Math.floor(at / 4) * 32, 172, 28, `${w[i]} ${fmt(number(w[i]))}`, { size: 13, state }));
      });
      if (!f.put) m.push(mark.cell("none", 24, 196, 172, 28, "prazan", { size: 14, state: "ghost" }));
      if (f.sorted) m.push(center("d", 130, "isti brojevi su sada susedi", 16));
      if (f.hot) m.push(center("d", 130, f.single ? "bez jednakog suseda, preskače se" : `grupa od ${f.hot[1] - f.hot[0]}, jedan tekst u odgovor`, 16));
      if (f.done) m.push(center("d", 130, f.found ? `grupa sa više od jednog broja: ${f.found}` : "nema grupe sa više od jednog broja", 16));
      return m;
    },
  };

  // ---------- 4. tabela ----------
  const STATES = ["00", "01", "11"];
  const table = {
    id: "tabela", tab: "4. Dva bita po prozoru", name: "Tabela sa dva bita po prozoru", file: "two_bit_table", best: true, technique: ["Direct addressing", "Bit packing"], title: "Broj prozora je mesto u tabeli", height: 392,
    time: "O(n)", space: "O(1)",
    lead: "Svih mogućih prozora ima 1.048.576, pa svaki dobija svoje mesto u tabeli. Na njemu stoje dva bita: 00 znači nije viđen, 01 viđen jednom, a 11 već upisan u odgovor.",
    pro: "Po slovu nekoliko operacija i jedno čitanje tabele, bez heša i bez sudara; tabela od 256 KB ne raste sa tekstom", con: "Cela tabela se briše pre početka, pa na kratkom tekstu gubi; radi samo za kratak prozor i malu azbuku",
    why: [["Zašto je izabrano", "Jedino je uz heš linearno, a na najdužem dozvoljenom tekstu je najbrže."], ["Zamka", "Jedan bit po prozoru nije dovoljan: treće pojavljivanje bi opet upisalo isti tekst."]],
    article: [
      ["Ideja", `
        <p>Heš tabela od ključa pravi broj, pa po njemu bira mesto, a onda proverava da tu nije neko drugi. Ovde je prozor već broj, i to dovoljno mali da svaki mogući dobije svoje mesto. To je ${concept("direktno-adresiranje", "direktno adresiranje")}: nema računanja heša, nema sudara i nema poređenja tekstova.</p>`],
      ["Zašto dva bita", `
        <p>Jedan bit bi zapamtio samo „viđen“. Pri drugom i trećem pojavljivanju bi slika bila ista, pa bi se prozor upisao dvaput. Treba razlikovati tri stanja:</p>
        <table><thead><tr><th>bitovi</th><th>značenje</th><th>kad prozor opet dođe</th></tr></thead><tbody>
        <tr><td>00</td><td>nije viđen</td><td>postaje 01</td></tr>
        <tr><td>01</td><td>viđen jednom</td><td>postaje 11, i upisuje se</td></tr>
        <tr><td>11</td><td>već upisan</td><td>ništa</td></tr></tbody></table>
        <p>Prelaz 01 → 11 se za svako mesto desi najviše jednom, pa je i svaki tekst u odgovoru tačno jednom.</p>`],
      ["Kako se nalazi mesto", `
        <p>U jedan <code>u64</code> staju 32 prozora po dva bita. Od 20 bitova broja, gornjih 15 (<code>code &gt;&gt; 5</code>) bira jedan od 32.768 brojeva <code>u64</code>, a donjih 5 (<code>code &amp; 31</code>) bira par u njemu. Par počinje na bitu <code>2 · (code &amp; 31)</code>.</p>
        <p>Primer: ${code("ACACACACAC")} je 69.905. To je 2.184 · 32 + 17, dakle broj sa indeksom 2.184 i par koji počinje na bitu 34.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> za svako slovo pomeranje, maska i jedno mesto u tabeli. Pre toga se jednom očisti 256 KB.</p>
        <p><b>Memorija, O(1)</b> po dužini teksta: uvek 256 KB, i za deset i za sto hiljada slova. Ali broj 4<sup>10</sup> krije dužinu prozora. Za 12 slova bi trebalo 4 MB, za 16 već 1 GB, pa je ovo rešenje za <b>kratke</b> prozore.</p>`],
      ["Zašto dva bita, a ne ceo bajt", `
        <p>Sa jednim bajtom po prozoru kod je kraći, jer nema traženja para. Tabela je tada 1 MB, četiri puta veća. Pristupi su razbacani, pa je bitno koliko tabele staje u brzu memoriju procesora, a i brisanje pre početka traje srazmerno veličini.</p>`],
      ["Zamke", `
        <ul><li><b>Maska.</b> Bez nje broj već posle jedanaestog slova može da pređe 2<sup>20</sup>, i čitanje tabele prekida program.</li>
        <li><b>Nule na početku.</b> Za prvih devet slova broj postoji, ali nije prozor. Bez uslova <code>at &lt; 9</code> tekst ${code("AAAAAAAAAA")} bi se prijavio kao ponovljen, iako ima samo jedan prozor.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>vec![0_u64; 1 &lt;&lt; 15]</code> traži od sistema već očišćenu memoriju na heap-u. Obično polje <code>[0_u64; 1 &lt;&lt; 15]</code> bi zauzelo 256 KB steka, što je u dubljoj rekurziji ili u niti sa malim stekom rizik.</li>
        <li><code>*word &gt;&gt; shift &amp; 3</code>: pomeranje je jače od <code>&amp;</code>, pa se prvo par spusti na dno, a onda odseče ostatak.</li>
        <li><code>match</code> nad tri stanja drži ceo opis na jednom mestu. Poslednja grana <code>_</code> pokriva 11, i 10 koje nikad ne nastaje.</li></ul>`],
    ],
    frames({ s }) {
      const w = windowsOf(s), f = [], state = new Map(), found = [];
      const snap = () => Object.fromEntries(state);
      f.push({ end: 0, t: snap(), found: 0, hl: ["let mut table = vec![0_u64; 1 << 15];"], say: "Tabela ima po dva bita za svaki mogući prozor, sve na 00. Broj prozora je na početku 0." });
      f.push({ end: Math.min(9, s.length), t: snap(), found: 0, hl: ["if at < 9 {"], say: w.length ? "Prvih devet slova samo ulazi u broj. Levo je još prazno mesto, pa ovo nije prozor i tabela se ne dira." : `${SHORT(s)} Tabela se ne dira.` });
      w.forEach((x, at) => {
        const old = state.get(x) ?? 0, k = number(x);
        if (at === 1) f.push({ end: at + L, t: snap(), out: true, fresh: true, found: found.length, hl: ["((code << 2) | pair) & MASK;"], say: `Pomeranje za dva bita: desno uđe ${s[at + 9]}, a par za ${s[0]} pređe levu ivicu. Maska ga odseca, inače bi broj pokazivao van tabele.` });
        if (old < 2) state.set(x, old + 1);
        if (old === 1) found.push(x);
        f.push({ end: at + L, at, t: snap(), now: x, old, fresh: true, found: found.length, hl: [["0b00 => *word |= 0b01 << shift,"], ["*word |= 0b10 << shift;", "repeated.push(s[at - 9..=at].to_string());"], ["_ => {}"]][old], say: old === 0
          ? `${at === 0 ? `Deseto slovo dovršava prvi prozor. Njegov broj je ${fmt(k)}, i to je ujedno mesto u tabeli.` : `${code(x)} je broj ${fmt(k)}.`} Tamo piše 00, dakle nije viđen. Postaje 01.`
          : old === 1 ? `${code(x)}, broj ${fmt(k)}: na tom mestu već piše 01. Drugo pojavljivanje, pa tekst ide u odgovor, a 01 postaje 11.`
            : `${code(x)} je opet tu, ali na mestu ${fmt(k)} piše 11: već je u odgovoru. ${found.length === 1 && at < 5 ? "Sa samo jednim bitom po prozoru ovo se ne bi videlo." : "Ništa se ne menja."}` });
      });
      f.push({ end: s.length, t: snap(), done: true, found: found.length, answer: found, hl: ["pub fn find_repeated_dna_sequences"], say: w.length ? `Kraj teksta, posle jednog prolaza. Od 1.048.576 mesta ${state.size === 1 ? "dotaknuto je jedno" : `${plural(state.size, "dotaknuto je", "dotaknuta su", "dotaknuto je")} ${state.size}`}. ${ending(found)}` : "Nijedno mesto nije dotaknuto. Vraća se prazan spisak." });
      return f;
    },
    draw(f, { s }) {
      const all = [...new Set(windowsOf(s))].sort((a, b) => number(a) - number(b));
      const m = [label("a", 24, 24, "tekst"), total(f.found), ...letters("L", s, 36, (i) => (f.done ? "idle" : f.fresh && i === f.end - 1 ? "active" : i < f.end && i >= f.end - L ? "seen" : "idle")), ...register(s, f.end, 112, f)];
      m.push(label("t", 24, 190, all.length ? "mesta u tabeli koja će ovaj tekst dotaći; ispod je broj prozora" : "tabela: 1.048.576 mesta, sva na 00"));
      all.forEach((x, i) => {
        const v = f.t[x] ?? 0;
        m.push(mark.cell("t" + x, 24 + (i % 8) * 90, 204 + Math.floor(i / 8) * 54, 82, 28, STATES[v], { size: 16, sub: fmt(number(x)), state: x === f.now ? (f.old === 2 ? "compare" : "active") : v === 2 ? "found" : v === 1 ? "seen" : "ghost" }));
      });
      if (f.done) m.push(center("d", 380, f.found ? "mesta sa 11 su odgovor" : "nijedno mesto nije 11", 15));
      return m;
    },
  };

  const NAMES = { earlier_windows: "svaki sa ranijima", text_counts: "HashMap", sorted_codes: "sortirani brojevi" };
  LC.start({
    strict: true,
    number: 187, title: "Repeated DNA Sequences", difficulty: "Srednje", url: "https://leetcode.com/problems/repeated-dna-sequences/",
    meta: {
      date: "2026-12-19",
      card: "bez-duplikata",
      summary: "Delovi dužine 10 koji se u DNK nizu javljaju više od jednom.",
      topics: ["Hash table", "Bit manipulation", "Subsequence and subarray", "Strings"],
      techniques: ["Direct addressing", "Brute force", "Hash table", "Sliding window", "Bit packing", "Sorting"],
      structures: ["HashMap", "String", "Vec"],
      rust: ["chunk_by", "entry", "or_default", "Bit shifts"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 34 }],
      presets: [
        { label: "Preklapanje i treći put", values: { s: "ACACACACACACACGT" } },
        { label: "LeetCode 1", values: { s: "AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT" } },
        { label: "LeetCode 2", values: { s: "AAAAAAAAAAAAA" } },
        { label: "Razlika u prvom slovu", values: { s: "ACCCCCCCCCAGGCCCCCCCCCA" } },
        { label: "Tačno jedan prozor", values: { s: "ACGTACGTAC" } },
        { label: "Kraće od prozora", values: { s: "ACGTACGTA" } },
      ],
      parse(v) {
        const s = v.s.trim().toUpperCase();
        if (!/^[ACGT]+$/.test(s)) throw new Error("s: samo slova A, C, G i T, bar jedno.");
        if (s.length > 32) throw new Error("Za prikaz najviše 32 slova.");
        return { s };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), kinds = 1 + r(4), pick = () => "ACGT"[r(kinds)];
        const piece = Array.from({ length: 1 + r(13) }, pick);
        return { s: Array.from({ length: 1 + r(32) }, (_, i) => (r(24) === 0 ? "ACGT"[r(4)] : piece[i % piece.length])).join("") };
      },
      valid: ({ s }, ans) => String([...ans].sort()) === String(repeatedOf(s).sort()),
    },
    scenes: [task, brute, hash, sorting, table],
    compare: {
      nLabel: "broj slova u tekstu",
      race: [100, 1000, 10000],
      layouts: [["random", "slučajna slova"], ["copies", "kopije četiri komada od 50 slova"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi tekst. Pravljenje ulaza i oslobađanje odgovora se ne mere, a zauzimanje i oslobađanje tabela da. Poređenje svakog sa ranijima se preko 10.000 slova ne meri.",
      verdictTitle: "Izabrano: tabela sa dva bita po prozoru",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), r1 = (v) => num(Math.round(v * 10) / 10);
        const t = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${r1(v / 1000)} µs` : `${r1(v / 1e6)} ms`);
        const big = at("random", 100000), cop = at("copies", 100000), mid = at("random", 10000), best = "two_bit_table";
        const lost = ["random", "copies"].map((l) => {
          const rows = bench[l].filter((r) => Object.keys(NAMES).some((k) => r[k] != null && r[k] < r[best] * 0.97));
          if (!rows.length) return null;
          const last = rows.at(-1), by = Object.keys(NAMES).filter((k) => last[k] != null).reduce((a, b) => (last[a] <= last[b] ? a : b));
          return `${l === "random" ? "slučajna slova" : "kopije"}, zaključno sa ${num(last.n)} slova: ${NAMES[by]} ${t(last[by])} prema ${t(last[best])}`;
        }).filter(Boolean);
        return `<p>Za 100.000 slučajnih slova, najviše koliko zadatak dozvoljava, tabela traje ${t(big[best])}. Sortirani brojevi traže ${r1(big.sorted_codes / big[best])} puta više, a HashMap ${r1(big.text_counts / big[best])} puta. I složenost je na njenoj strani: O(n), i u najgorem slučaju.</p>
        <ul><li><b>Zašto ne sortiranje:</b> isti brojevi, ali uz svaki ide i njegov deo sortiranja. Na tekstu sastavljenom od kopija: ${t(cop.sorted_codes)} prema ${t(cop[best])}.</li>
        <li><b>Zašto ne HashMap:</b> heš od deset slova za svaki prozor i tabela od nekoliko megabajta. Kad je ključ broj umesto teksta, ${t(big.code_counts)} umesto ${t(big.text_counts)}, i dalje daleko od izabranog.</li>
        <li><b>Zašto ne svaki sa ranijima:</b> već za 10.000 slučajnih slova ${t(mid.earlier_windows)}; za najveći ulaz bi bilo oko sto puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `na kratkom tekstu, jer pre prvog slova očisti celu tabelu, a to je isti posao i za deset slova (${t(at("random", 10)[best])}). ${lost.join("; ")}. Ko obrađuje mnogo kratkih tekstova, treba da uzme sortiranje.` : "nigde za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Gde rešenja pamte šta je viđeno", `
          <table><thead><tr><th>rešenje</th><th>evidencija</th><th>treće pojavljivanje</th><th>za 100.000 slova</th></tr></thead><tbody>
          <tr><td>svaki sa ranijima</td><td>sam tekst</td><td>ranijih jednakih ima 2</td><td>ništa</td></tr>
          <tr><td>HashMap</td><td>tekst → broj</td><td>broj je 3, a traži se 2</td><td>preko 3 MB</td></tr>
          <tr><td>sortirani brojevi</td><td>niz brojeva</td><td>ista grupa</td><td>400 KB</td></tr>
          <tr><td>tabela</td><td>dva bita na mestu prozora</td><td>već piše 11</td><td>256 KB, uvek</td></tr></tbody></table>
          <p>Obrni pogled i vidi se zajednička nit: svako rešenje mora da razlikuje „viđen“ od „već upisan“, samo to zapisuje na drugom mestu.</p>`],
        ["Koliko vredi pakovanje", `
          <p>Pakovanje samo po sebi ne menja složenost, jer je dužina prozora stalna. Vredi zbog toga što otvara dva puta kojih za tekst nema: poređenje jednom operacijom i korišćenje broja kao indeksa. HashMap sa brojem kao ključem dobija samo prvo, i zato je napredak osetan, ali manji nego kod tabele.</p>`],
        ["Kada izabrano ne može", `
          <ul><li><b>Duži prozor.</b> Svaka dva slova više uvećaju tabelu šesnaest puta. Za 16 slova bi bila 1 GB, pa se prelazi na sortiranje ili heš. U <code>u64</code> staju prozori do 32 slova.</li>
          <li><b>Veća azbuka.</b> Za 26 slova treba pet bitova, i prozor od deset slova je broj od 50 bitova. Kao ključ je odličan, kao indeks nemoguć.</li>
          <li><b>Prozor proizvoljne dužine.</b> Tada broj ne staje u jedan tip, i ostaje ${concept("kotrljajuci-hes", "kotrljajući heš")}. On isto klizi, ali različiti prozori mogu da dobiju isti broj, pa je potrebna provera.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>HashMap sa brojem kao ključem.</b> Ista ideja kao drugo rešenje, samo sa kraćim ključem. Izmereno je uz ostala, i pomenuto gore.</li>
          <li><b>Sopstvena heš tabela srazmerna tekstu.</b> Niz od bar dvaput više mesta nego slova, u kome uz broj prozora stoje ista dva bita. Na kratkom tekstu nema skupo brisanje, pa je to najbrža od isprobanih varijanti od stotinak do nekoliko hiljada slova, a na najdužem slučajnom tekstu gubi od tabele. Traži svoj heš i rešavanje sudara, za dobitak od najviše desetak mikrosekundi.</li>
          <li><b>Radiks sortiranje.</b> Broj od 20 bitova se sortira u dva prolaza po deset bitova. Ubrzava treće rešenje na dugom tekstu, ali ne stiže tabelu.</li>
          <li><b>Sufiksni niz ili stablo.</b> Nalazi ponavljanja svih dužina odjednom. Za jednu poznatu, kratku dužinu je to mnogo više posla nego što treba. Nije mereno ovde.</li>
          <li><b>Kotrljajući heš za proizvoljna slova.</b> Ovde prozor staje u 20 bitova, pa se heš ne sudara. Šta kad ne staje: <a href="../../algorithms/rabin_karp/index.html">Rabin-Karp</a>.</li></ul>`],
      ],
    },
  });
})();
