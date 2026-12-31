// Rabin-Karp: mnogo reči iste dužine jednim prolazom, preko kotrljajućeg heša. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const C = W / 2, P = 41, S = 37, NONE = "nema", BASE = 31, MOD = 997;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const page = (to, t) => `<a href="../${to}/index.html">${t}</a>`;
  const P28 = (scene, t) => `<a href="../../problems/leetcode_0028_first_occurrence/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const windowsN = (n) => `${n} ${plural(n, "prozor", "prozora", "prozora")}`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, y, t, size = 16) => mark.text(key, C, y, t, { anchor: "middle", cls: "strong", size });
  const val = (c) => c.charCodeAt(0);

  // ---------- račun ----------
  const sumOf = (t) => [...t].reduce((s, c) => s + val(c), 0);
  const hashOf = (t) => [...t].reduce((h, c) => (h * BASE + val(c)) % MOD, 0);
  const lastWindow = ({ text, m }) => text.length - m;
  const hitsOf = ({ text, words, m }) => Array.from({ length: Math.max(0, text.length - m + 1) }, (_, at) => words.flatMap((w) => (text.slice(at, at + m) === w ? [{ at, w }] : []))).flat();
  const list = (hits) => (hits.length ? hits.map(({ at, w }) => `${w} na ${at}`).join(", ") : NONE);
  const ending = (hits) => (hits.length ? `Nađeno: ${hits.map(({ at, w }) => `${code(w)} na mestu ${at}`).join(", ")}.` : "Nijedna reč se ne javlja, pa je spisak prazan.");

  // ---------- zajedničko crtanje ----------
  const col = (i, { text }) => 64 + (684 - text.length * P) / 2 + i * P;
  const Y1 = 46;
  /** Red teksta; ispod slova stoji redni broj, ili kod slova kad se sa njim računa. */
  const textRow = (input, look, sub = (c, i) => i) => [label("lt", 12, Y1 + 23, "tekst"), ...[...input.text].map((c, i) => mark.cell("t" + i, col(i, input), Y1, S, S, c, { size: 19, sub: String(sub(c, i)), state: look(i) }))];
  const inside = (f, input, i) => i >= f.at && i < f.at + input.m;
  /** Broj svakog prozora stoji ispod njegovog prvog slova; ispod broja je mesto. */
  const numberRow = (values, input, name, look, y = 126) => [label("ln", 12, y + 19, name), ...values.map((v, i) => mark.cell("h" + i, col(i, input), y, S, 28, v, { size: 13, sub: String(i), state: look(i) }))];
  /** Reči u kutijama, sa brojem ispod. */
  const wordBoxes = ({ words }, y, line, look) => words.flatMap((w, k) => LC.diagram.box("w" + k, { x: C - (words.length * 178 - 14) / 2 + k * 178, y, w: 164, h: 52 }, w, { size: 17, lines: line ? [line(w)] : [], state: look(w) }));
  const foundLine = (hits, y) => (hits.length ? [strong("hits", y, `nađeno: ${[...new Set(hits.map((h) => h.w))].map((w) => `${w} na ${hits.filter((h) => h.w === w).map((h) => h.at).join(", ")}`).join("; ")}`, 14)] : []);
  const top = (left, right) => [left && label("cl", 12, 22, left), right && label("cr", W - 12, 22, right, { anchor: "end" })].filter(Boolean);

  /** Reč duža od teksta: ista tri kadra u svakoj sceni. */
  function tooLong(input) {
    const { text, m } = input;
    return [
      { over: "idle", hits: [], hl: ["let m = words.first().map_or(0, |word| word.len());"], say: `Tekst ima ${letters(text.length)}, a reči po ${m}. Prozor bi morao da bude duži od celog teksta.` },
      { over: "compare", hits: [], hl: ["if m == 0 || m > text.len() {"], say: `Prozora dužine ${m} nema. Zato se to proverava pre svega: ${code("text[..m]")} bi na ovom tekstu prekinulo program.` },
      { over: "dim", hits: [], done: true, answer: NONE, hl: ["return found;"], say: "Vraća se prazan spisak, bez ijednog računa." }];
  }
  const overDraw = (f, input) => [...textRow(input, () => f.over), ...wordBoxes(input, 170, null, () => (f.over === "compare" ? "compare" : "idle")), ...(f.done ? [strong("res", 270, "nijedan prozor", 16)] : [])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Susedni prozori se razlikuju samo u dva slova", height: 330,
    lead: "Dati su tekst i spisak reči, <b>sve iste dužine</b>. Nađi svako mesto na kom počinje bilo koja od njih, i reci koja je to reč.",
    frames(input) {
      const { text, words, m } = input, n = text.length, hits = hitsOf(input), k = words.length, f = [];
      const many = k > 1 ? `${k} ${plural(k, "reč", "reči", "reči")}` : "jednu reč";
      if (m > n) return tooLong(input).map(({ hl, ...o }) => o);
      const sums = Array.from({ length: n - m + 1 }, (_, i) => sumOf(text.slice(i, i + m))), targets = words.map(sumOf);
      const fake = sums.flatMap((s, i) => (targets.includes(s) && !words.includes(text.slice(i, i + m)) ? [i] : []));
      f.push({ kind: "read", at: 0, say: `Tekst ima ${letters(n)}, a treba naći ${many} od po ${letters(m)}. Isečak teksta te dužine zove se <b>prozor</b>. Za svaki od ${windowsN(n - m + 1)} se pita: da li je to neka od reči?` });
      f.push({ kind: "ask", at: 0, say: k > 1
        ? `Najprostije rešenje bi prozor ${code(text.slice(0, m))} poredilo sa svakom reči posebno. Ovde ih je ${k}, pa to i nije strašno. Ali sa hiljadu reči bi se <b>isti prozor čitao hiljadu puta</b>, a u njemu svaki put piše isto.`
        : `Za jednu reč je dovoljno poređenje slovo po slovo, i za to postoje dobri postupci. Ovde je pitanje šta kad reči bude hiljadu: <b>isti prozor bi se čitao hiljadu puta</b>, a u njemu svaki put piše isto.` });
      f.push({ kind: "sum", at: 0, upto: 0, say: `Zato prozor treba pretvoriti u <b>jedan broj</b>, pa samo pitati da li je taj broj na spisku brojeva svih reči. Najprostiji broj je zbir kodova slova, koji pišu ispod njih: ${[...text.slice(0, m)].map(val).join(" + ")}${m > 1 ? ` = ${sums[0]}` : ""}.` });
      if (n > m) f.push({ kind: "roll", at: 1, upto: 1, out: 0, in: m, say: `Sledeći prozor. ${m > 1 ? `${m === 2 ? "Slovo u sredini je ostalo isto" : `Od ${letters(m)}, ${m - 1} ${plural(m - 1, "je ostalo isto", "su ostala ista", "je ostalo isto")}`}: samo je ${code(text[0])} izašlo, a ${code(text[m])} ušlo.` : `Prozor ima samo jedno slovo, pa ${code(text[0])} izlazi, a ${code(text[m])} ulazi.`} Zato se ni zbir ne računa ispočetka: ${sums[0]} − ${val(text[0])} + ${val(text[m])} = ${sums[1]}. <b>Dva koraka, ma koliko reč bila duga.</b>` });
      f.push({ kind: "all", upto: n - m, at: -1, say: `Isto tako do kraja teksta. ${targets.some((t) => sums.includes(t)) ? "Istaknuti su prozori čiji je zbir jednak zbiru neke reči." : "Nijedan zbir nije jednak zbiru neke reči, pa je odgovor već jasan: ni slova ne mogu da budu ista."}` });
      if (fake.length) {
        const i = fake[0], w = words.find((x) => sumOf(x) === sums[i]);
        const anagram = [...w].sort().join("") === [...text.slice(i, i + m)].sort().join("");
        f.push({ kind: "fake", upto: n - m, at: i, fake, word: w, say: `Zamka: na mestu ${i} piše ${code(text.slice(i, i + m))}, a zbir je isti kao za ${code(w)}. ${anagram ? "Slova su ista, samo <b>drugim redom</b>, a zbir red ne vidi." : "Slova su različita, a zbir se slučajno poklopio."} ${fake.length > 1 ? `Takvih lažnih poklapanja je ovde ${fake.length}.` : ""} Kad bi se verovalo samo broju, odgovor bi bio pogrešan.` });
      }
      f.push({ kind: "end", upto: n - m, at: -1, done: true, answer: list(hits), say: `${ending(hits)} Traži se dakle broj koji ume oboje: da se <b>popravi u stalnom broju koraka</b> kad prozor klizne, i da <b>zavisi od redosleda</b> slova. Takav je ${concept("kotrljajuci-hes", "kotrljajući heš")}.` });
      return f;
    },
    draw(f, input) {
      if (f.over) return overDraw(f, input);
      const { text, words, m } = input, sums = Array.from({ length: (f.upto ?? -1) + 1 }, (_, i) => sumOf(text.slice(i, i + m))), hits = hitsOf(input);
      const look = (i) => (f.done ? (hits.some((h) => i >= h.at && i < h.at + m) ? "found" : "dim") : f.at < 0 ? "idle" : f.kind === "fake" ? (inside(f, input, i) ? "compare" : "dim") : i === f.out ? "compare" : i === f.in ? "found" : inside(f, input, i) ? (f.kind === "roll" ? "seen" : "active") : "idle");
      const target = (s) => words.some((w) => sumOf(w) === s);
      return [...textRow(input, look, (c, i) => (sums.length ? val(c) : i)),
        ...(sums.length ? numberRow(sums, input, "zbir", (i) => (f.done ? (hits.some((h) => h.at === i) ? "found" : "dim") : f.kind === "fake" ? (i === f.at ? "compare" : "dim") : f.kind === "all" ? (target(sums[i]) ? "active" : "seen") : i === f.at ? "active" : "seen")) : []),
        ...(f.kind === "roll" ? [strong("calc", 212, `${sums[0]} − ${val(text[0])} + ${val(text[m])} = ${sums[1]}`)] : []),
        ...wordBoxes(input, 232, sums.length ? (w) => `zbir ${sumOf(w)}` : null, (w) => (f.kind === "ask" ? "active" : f.kind === "fake" ? (w === f.word ? "compare" : "dim") : f.done ? (hits.some((h) => h.w === w) ? "found" : "dim") : "idle")),
        ...(f.done ? foundLine(hits, 314) : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Funkcija dobija tekst dužine n i k reči, sve dužine m. Vraća parove: mesto u tekstu i redni broj reči.</p>
        <pre>find_any("skrakosokar", ["rak", "sok"])  →  [(2, 0), (6, 1)]
find_any("aaa", ["aa"])                  →  [(0, 0), (1, 0)]
find_any("abc", ["xy", "yx"])            →  []</pre>
        <p>Pojavljivanja smeju da se preklapaju, i sva se vraćaju. Za jednu reč je to ista pretraga kao na stranici ${page("kmp", "Knuth-Morris-Pratt")}.</p>`],
      ["Gde se ovakvo pitanje javlja", `
        <p>Reči iste dužine deluju kao čudno ograničenje, dok se ne vidi odakle dolaze. Kad se traži da li je pasus <b>prepisan</b>, poznati dokument se iseče na sve delove od, recimo, 50 slova, i svaki se traži u novom dokumentu. Kod nizova DNK se traže svi delovi od 16 ili 20 slova sa spiska. Reči nije zadao čovek, nego ih je napravio program, pa su sve iste dužine i ima ih na hiljade.</p>`],
      ["Ključno zapažanje", `
        <p>Dva susedna prozora dužine m imaju zajedničkih m − 1 slova. Ko svaki čita ispočetka, svako slovo teksta pročita m puta. Ako se umesto slova pamti broj koji se iz njih računa, i ako se taj broj može <b>popraviti</b> kad jedno slovo izađe a drugo uđe, svako slovo se dotakne samo dvaput: kad ulazi i kad izlazi.</p>
        <p>Drugi dobitak je nezavisan od prvog. Kad je prozor broj, pitanje „da li je to neka od k reči“ postaje jedno traženje u ${concept("hes-tabela", "heš tabeli")}. Broj reči tada skoro da ne utiče na vreme.</p>`],
      ["Šta broj sme, a šta ne sme da kaže", `
        <p>Različiti brojevi znače sigurno različite tekstove: isti tekst uvek daje isti broj. Obrnuto ne važi. Mogućih tekstova je više nego brojeva, pa neki moraju da dele isti. To je <b>sudar</b>, i zbog njega se svako poklapanje na kraju potvrdi slovima.</p>
        <p>Sudar dakle ne kvari odgovor, nego <b>troši vreme</b>. Dobar broj ih ima malo, loš mnogo. Zbir slova je loš: ne razlikuje nijedna dva anagrama.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Prazna reč</b> se ne traži: odgovor je prazan spisak, isti dogovor kao kod KMP-a.</li>
        <li><b>Reči različite dužine</b> nisu dozvoljene, i funkcija to odmah proveri. Za njih se reči podele po dužini, pa svaka grupa dobije svoj prolaz, ili se uzme ${page("aho_corasick", "Aho-Corasick")}.</li>
        <li><b>Ista reč dvaput</b> na spisku je u redu: vraćaju se oba redna broja.</li>
        <li><b>Mesta su bajtovi</b>, kao kod ${concept("str-find", "str::find")}. Na slici su zato samo slova bez kvačica, gde je slovo isto što i bajt.</li></ul>`],
    ],
  };

  // ---------- 1. reč po reč ----------
  const naive = {
    id: "rec_po_rec", tab: "1. Reč po reč", name: "Reč po reč", file: "word_by_word", title: "Svaki prozor se poredi sa svakom reči", height: 350,
    time: "O(n · k · m)", space: "O(1)",
    lead: "Na svakom mestu se redom proba svaka reč, slovo po slovo, do prve razlike.",
    pro: "Nekoliko redova, bez pripreme i bez memorije; za jednu reč brže od svih rešenja sa heš tabelom iz biblioteke", con: "Vreme raste pravo srazmerno broju reči",
    frames(input) {
      const { text, words, m } = input, n = text.length, f = [], hits = [];
      if (m > n) return tooLong(input);
      let count = 0, told = false;
      f.push({ at: 0, count, start: true, hits: [], hl: ["for (start, window) in text.windows(m).enumerate() {"], say: `Reči stoje ispod teksta, sve na istom mestu. Brojač gore levo broji pročitana slova teksta: svako poređenje jednog slova je jedno čitanje.` });
      for (let at = 0; at + m <= n; at++) {
        const same = words.map((w) => { let k = 0; while (k < m && text[at + k] === w[k]) k++; return k; });
        const here = words.filter((w, k) => same[k] === m), used = same.reduce((s, k) => s + Math.min(k + 1, m), 0);
        count += used;
        hits.push(...here.map((w) => ({ at, w })));
        const long = words.findIndex((w, k) => same[k] > 0 && same[k] < m);
        f.push({ at, same, count, hits: [...hits], hl: here.length ? ["found.push((start, w));"] : ["if window == word.as_bytes() {"], say: `Mesto ${at}, prozor ${code(text.slice(at, at + m))}: ${here.length ? `to je ${code(here[0])}. <b>Pogodak.</b>` : long >= 0 ? `sa ${code(words[long])} se ${plural(same[long], "slaže", "slažu", "slaže")} ${letters(same[long])}, pa razlika.` : "svaka reč otpada na prvom slovu."} Pročitanih slova: ${used}.${!told && words.length > 1 ? ` Prvo slovo prozora je pročitano ${words.length} puta, po jednom za svaku reč.` : ""}` });
        told = true;
      }
      f.push({ at: -1, count, done: true, hits, answer: list(hits), hl: ["for (w, word) in words.iter().enumerate() {"], say: `${ending(hits)} Ukupno je pročitano ${letters(count)}, a tekst ih ima ${n}. Sa hiljadu reči bi svako mesto tražilo bar hiljadu poređenja, i kad nijedna reč ne liči na tekst.` });
      return f;
    },
    draw(f, input) {
      if (f.over) return overDraw(f, input);
      const { words, m } = input, most = f.same ? Math.max(...f.same) : 0;
      return [...top(`pročitano slova: ${f.count}`), ...textRow(input, (i) => (f.done ? (f.hits.some((h) => i >= h.at && i < h.at + m) ? "found" : "dim") : f.start ? "idle" : !inside(f, input, i) ? (i < f.at ? "dim" : "idle") : most === m ? "found" : i - f.at <= most ? "active" : "idle")),
        ...(f.done ? wordBoxes(input, 170, null, (w) => (f.hits.some((h) => h.w === w) ? "found" : "dim")) : words.flatMap((w, r) => [label("lw" + r, 12, 146 + r * 40, r ? "" : "reči"), ...[...w].map((c, j) => mark.cell(`w${r}_${j}`, col(f.at + j, input), 124 + r * 40, S, 34, c, { size: 18, state: f.start ? "idle" : j < f.same[r] ? "found" : j === f.same[r] ? "compare" : "ghost" }))])).filter((x) => x.text !== ""),
        ...foundLine(f.hits, 330)];
    },
    article: [
      ["Ideja", `
        <p>Definicija zadatka, prepisana u kod: na svakom mestu za svaku reč pitaj da li tu piše. Ništa ne može da se promaši, pa ovo rešenje služi i kao provera za ostala.</p>`],
      ["Gde se gubi vreme", `
        <p>Većina reči otpadne već na prvom slovu, pa jedna reč na jednom mestu u proseku košta jedva nešto više od jednog poređenja. Problem je množenje: 50.000 mesta i 1.000 reči su 50 miliona poređenja i onda kad se nijedna reč nigde ne slaže.</p>
        <p>Sve te reči dobijaju isti odgovor iz istog prozora. Ali svaka ga čita sama, i ništa od onoga što je prethodna saznala ne koristi.</p>`],
      ["Pametnija pretraga jedne reči ne pomaže", `
        <p>${page("kmp", "KMP")} i ${concept("str-find", "str::find")} smanjuju posao za jednu reč. Kad se puste redom za svih k, opet se tekst pročita k puta. Množilac k ostaje, menja se samo koliko košta jedno čitanje. U poređenju na kraju su izmereni i oni.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n · k · m)</b> u najgorem slučaju, kad se reči slažu sa prozorom skoro do kraja. Na običnom tekstu je blizu n · k. <b>Dodatna memorija O(1)</b>, bez spiska pogodaka, koji imaju sva rešenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("text.windows(m)")} (${concept("windows", "windows")}) daje sve prozore redom, bez računanja granica. Za ${code("m == 0")} bi prekinuo program, pa provera ide ispred.</li>
        <li>${code("words.first().map_or(0, ...)")} pokriva i prazan spisak reči: dužina je tada 0 i vraća se prazan odgovor.</li>
        <li>${code("window == word.as_bytes()")} poredi dva ${concept("isecak", "isečka")} po sadržaju, a ne po adresi. Reči i tekst se ne kopiraju.</li></ul>`],
    ],
  };

  // ---------- 2. tabela prozora ----------
  const windowMap = {
    id: "tabela", tab: "2. Tabela reči", name: "Heš tabela reči", file: "window_map", title: "Reči su ključevi, a prozor se traži u tabeli", height: 370,
    time: "O((n + k) · m)", space: "O(k)",
    lead: "Sve reči se stave u heš tabelu. Za svaki prozor je dovoljno jedno traženje, ma koliko reči bilo.",
    pro: "Broj reči više ne utiče na vreme; kod je najkraći posle prvog rešenja, a tačnost čuva biblioteka", con: "Tabela za svako traženje pročita svih m slova prozora, pa dugačke reči skupo košta",
    frames(input) {
      const { text, words, m } = input, n = text.length, f = [], hits = [], reads = Array(n).fill(0);
      if (m > n) return tooLong(input);
      f.push({ at: -1, reads: [...reads], fill: true, hits: [], hl: ["places.entry(word.as_bytes()).or_default().push(w);"], say: `Svaka reč postaje ključ u heš tabeli. Uz ključ stoji redni broj reči. To se radi jednom, pre čitanja teksta.` });
      let told = 0;
      for (let at = 0; at + m <= n; at++) {
        for (let j = 0; j < m; j++) reads[at + j]++;
        const w = text.slice(at, at + m), ok = words.includes(w);
        if (ok) hits.push({ at, w });
        f.push({ at, reads: [...reads], ok, hits: [...hits], hl: ok ? ["found.extend(same.iter().map(|&w| (start, w)));"] : ["if let Some(same) = places.get(window) {"], say: `Mesto ${at}: ključ je ${code(w)}${ok ? ", i u tabeli ga ima. <b>Pogodak.</b>" : ", i njega u tabeli nema."}${told === 0 ? ` Jedno traženje zamenjuje poređenje sa svim rečima. Ali da bi tabela izračunala gde da gleda, mora da pročita <b>ceo</b> ključ: ${letters(m)}.` : told === 1 && m > 1 ? ` I ovaj ključ se čita ceo, iako je novo samo njegovo poslednje slovo.` : ""}` });
        told++;
      }
      const all = reads.reduce((a, b) => a + b, 0);
      f.push({ at: -1, reads, done: true, hits, answer: list(hits), hl: ["for (start, window) in text.windows(m).enumerate() {"], say: `${ending(hits)} Pročitano je ukupno ${all}: ${windowsN(n - m + 1)} po ${letters(m)}. ${m > 1 && n > m ? `Stubići pokazuju da je isto slovo čitano i po ${Math.max(...reads)} puta. Broj reči je nestao iz računa, a dužina reči nije.` : "Ovde nijedno slovo nije čitano više puta, pa ni nema šta da se uštedi."}` });
      return f;
    },
    draw(f, input) {
      if (f.over) return overDraw(f, input);
      const { text, m } = input, w = text.slice(f.at, f.at + m), B = 184;
      return [...top(`pročitano slova: ${f.reads.reduce((a, b) => a + b, 0)}`), ...textRow(input, (i) => (f.done ? (f.hits.some((h) => i >= h.at && i < h.at + m) ? "found" : "dim") : f.at < 0 ? "idle" : inside(f, input, i) ? (f.ok ? "found" : "active") : i < f.at ? "dim" : "idle")),
        label("lr", 12, B + 16, "čitanja"), ...f.reads.flatMap((v, i) => (v ? [mark.cell("b" + i, col(i, input) + 6, B - v * 11, S - 12, v * 11, "", { state: !f.done && f.at >= 0 && inside(f, input, i) ? "active" : "seen" })] : [])), ...f.reads.map((v, i) => mark.text("r" + i, col(i, input) + S / 2, B + 16, String(v), { anchor: "middle", size: 13 })),
        label("lk", 12, 232, "tabela: ključ je reč"), ...wordBoxes(input, 244, (x) => `reč broj ${input.words.indexOf(x)}`, (x) => (f.fill ? "active" : f.done ? (f.hits.some((h) => h.w === x) ? "found" : "dim") : f.ok && x === w ? "found" : "idle")),
        ...foundLine(f.hits, 340)];
    },
    article: [
      ["Ideja", `
        <p>Pitanje „da li je ovaj prozor neka od reči“ je pitanje o pripadnosti skupu, a za to postoji ${concept("hes-tabela", "heš tabela")}. Umesto k poređenja po mestu ostaje jedno traženje.</p>`],
      ["Koliko košta jedno traženje", `
        <p>Za traženje u tabeli se obično kaže O(1), ali to važi kad je ključ male, stalne veličine. Ovde je ključ tekst od m slova. Tabela mora da ga pročita celog da bi izračunala njegov heš, a kad nađe kandidata, pročita ga još jednom da ga uporedi. Zato je traženje O(m), a ceo prolaz O(n · m).</p>
        <p>Za reči od desetak slova to se ne oseti: veći deo cene je ionako stalan. Za delove od 500 slova je to glavni trošak, što se vidi u merenju.</p>`],
      ["Zašto tabela ne može da se kotrlja", `
        <p>${code("HashMap")} dobije ključ i sama ga hešira, svaki put od početka. Funkcija koju pri tome koristi nema način da iz heša jednog ključa dobije heš susednog. Zna samo da su to dva različita ključa, a ne da se preklapaju. Tu informaciju imamo mi, i u sledeća dva rešenja je koristimo.</p>`],
      ["Složenost", `
        <p><b>Vreme O((n + k) · m)</b> u proseku: k reči se upiše, a n prozora potraži. <b>Dodatna memorija O(k)</b>: ključevi su pogledi na postojeće reči, pa se slova ne kopiraju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Ključ je ${code("&[u8]")}, i prozor je ${code("&[u8]")}, pa se traži bez pravljenja novog teksta. Sa ${code("HashMap<String, _>")} bi svaki upis kopirao reč.</li>
        <li>${code("entry(...).or_default().push(w)")} (${concept("entry", "entry")}) pravi prazan spisak kad ključa nema. Spisak je potreban zato što ista reč može da bude zadata dvaput.</li></ul>`],
      ["Kada baš ovo", `
        <p>Kad su reči kratke i nije važno da se iscedi svaka mikrosekunda. Nema nijednog broja koji treba izabrati, nema modula ni osnove, i nema šta da se pogreši.</p>`],
    ],
  };

  // ---------- 3 i 4: broj koji se kotrlja ----------
  /**
   * Zajednički kadrovi za zbir i pravi heš. `kind` daje: of(tekst), roll(h, izlazi, ulazi) -> { next, text }, i tekstove.
   */
  function rolling(input, kind) {
    const { text, words, m } = input, n = text.length, f = [], hits = [], values = [];
    const targets = words.map(kind.of);
    let checks = 0, fakes = 0, toldRoll = false, toldNo = false, toldYes = false, toldFake = false;
    const snap = (o) => f.push({ values: [...values], checks, hits: [...hits], ...o });
    kind.intro(snap, targets);
    values.push(kind.of(text.slice(0, m)));
    snap({ at: 0, fresh: true, hl: [kind.hl.first], say: `Prvi prozor, ${code(text.slice(0, m))}, dobija broj ${values[0]}. <b>Samo on</b> se računa od početka, slovo po slovo.` });
    for (let at = 0; at + m <= n; at++) {
      const now = text.slice(at, at + m), h = values[at], same = words.filter((w, k) => targets[k] === h);
      let prefix = "", calc, out, inn;
      if (at) {
        out = at - 1; inn = at + m - 1;
        const r = kind.roll(values[at - 1], text[out], text[inn]);
        calc = r.text;
        prefix = toldRoll ? `Izlazi ${code(text[out])}, ulazi ${code(text[inn])}: ${r.next}. ` : kind.rollSay(values[at - 1], text[out], text[inn], r);
      }
      if (at && !toldRoll) { snap({ at, calc, out, in: inn, hl: kind.hl.roll, say: prefix }); toldRoll = true; prefix = ""; out = inn = undefined; }
      if (!same.length) {
        snap({ at, calc, out, in: inn, no: true, hl: at && prefix ? kind.hl.roll : [kind.hl.look], say: `${prefix}${toldNo ? `Broja ${h} nema među rečima.` : `Broja ${h} nema među brojevima reči. Različit broj znači <b>sigurno</b> različit tekst, pa se nijedno slovo ne poredi.`}` });
        toldNo = true;
      } else {
        const ok = same.includes(now), w = ok ? now : same[0];
        checks += same.length;
        if (ok) hits.push({ at, w }); else fakes++;
        const also = ok && same.length > 1 ? ` Isti broj ima i ${same.filter((x) => x !== now).map(code).join(", ")}, pa su i ta slova upoređena.` : "";
        snap({ at, calc, out, in: inn, ok, fake: !ok, word: w, hl: ok ? ["found.push((start, w));"] : [kind.hl.verify], say: ok
          ? `${prefix}Broj ${h} pripada reči ${code(w)}, a i slova su ista: <b>pogodak na mestu ${at}</b>.${toldYes ? "" : " Broj je samo skrenuo pažnju, presudila su slova."}${also}`
          : `${prefix}Broj ${h} pripada ${same.length > 1 ? "rečima" : "reči"} ${same.map(code).join(", ")}, ali u prozoru piše ${code(now)}. ${toldFake ? "Opet uzaludna provera." : kind.fakeSay}` });
        if (ok) toldYes = true; else toldFake = true;
      }
      if (at + m < n) values.push(kind.of(text.slice(at + 1, at + 1 + m)));
    }
    f.push({ values, checks, hits: [...hits], at: -1, done: true, answer: list(hits), hl: ["for (start, window) in text.windows(m).enumerate() {"], say: `${ending(hits)} ${kind.end(checks, fakes, n - m + 1)}` });
    return f;
  }
  const rollDraw = (kind) => (f, input) => {
    if (f.over) return overDraw(f, input);
    const { m } = input, hit = (i) => f.hits.some((h) => h.at === i);
    const look = (i) => (f.done ? (f.hits.some((h) => i >= h.at && i < h.at + m) ? "found" : "dim") : f.at < 0 ? "idle" : i === f.out ? "compare" : !inside(f, input, i) ? (i < f.at ? "dim" : "idle") : f.ok ? "found" : f.fake ? "compare" : f.no && i !== f.in ? "seen" : "active");
    return [...top(`provera slova: ${f.checks}`, kind.corner), ...textRow(input, look, val),
      ...(f.values.length ? numberRow(f.values, input, kind.row, (i) => (f.done ? (hit(i) ? "found" : "dim") : i === f.at ? (f.ok ? "found" : f.fake ? "compare" : "active") : hit(i) ? "found" : "seen")) : []),
      ...(f.calc ? [strong("calc", 218, f.calc, 15)] : []), ...(f.done ? [strong("calc", 218, `uzaludnih provera: ${f.checks - f.hits.length}`, 15)] : []), ...(f.power ? [strong("power", 218, f.power, 15)] : []),
      ...wordBoxes(input, 240, f.bare ? null : (w) => `${kind.row} ${kind.of(w)}`, (w) => (f.start ? "active" : f.done ? (f.hits.some((h) => h.w === w) ? "found" : "dim") : w === f.word ? (f.ok ? "found" : "compare") : "idle")),
      ...foundLine(f.hits, 330)];
  };

  const sumKind = {
    of: sumOf, row: "zbir",
    hl: { first: "let mut sum = sum_of(&text[..m]);", look: "for &w in by_sum.get(&sum).into_iter().flatten() {", verify: "if window == words[w].as_bytes() {", roll: ["sum = sum + u64::from(next) - u64::from(window[0]);"] },
    roll: (h, a, b) => ({ next: h - val(a) + val(b), text: `${h} − ${val(a)} + ${val(b)} = ${h - val(a) + val(b)}` }),
    rollSay: (h, a, b, r) => `Prozor klizi za jedno mesto. Slovo ${code(a)} izlazi i nosi svojih ${val(a)}, a ${code(b)} ulazi i donosi ${val(b)}. Novi zbir je ${r.next}, dobijen bez čitanja ostalih slova.`,
    fakeSay: "Zbir ne zavisi od redosleda, pa svi rasporedi istih slova dele broj. Provera slova čuva tačnost, ali je <b>posao bio uzaludan</b>.",
    end: (checks, fakes, n) => (fakes ? `Slova su proveravana za ${checks} ${plural(checks, "reč", "reči", "reči")}, a uzaludnih mesta je bilo ${fakes} od ${n}. U tekstu od istih slova bi to bilo svako mesto, i vratili bismo se na prvo rešenje.` : "Ovde nije bilo nijedne uzaludne provere. Izaberi primer sa anagramima, pa će se videti gde zbir ne valja."),
    intro(snap, targets) { snap({ at: -1, start: true, hl: ["by_sum.entry(sum_of(word.as_bytes())).or_default().push(w);"], say: `Ispod svakog slova je njegov kod. Broj reči je zbir kodova, i on postaje ključ u tabeli: ${targets.join(", ")}.${new Set(targets).size < targets.length ? " Neke reči imaju <b>isti zbir</b>, pa dele ključ." : ""}` }); },
  };
  const sum = {
    id: "zbir", tab: "3. Zbir slova", name: "Kotrljajući zbir", file: "letter_sum", title: "Broj se popravlja u dva koraka, ali ne vidi redosled", height: 346,
    time: "O(n · k · m)", space: "O(k)",
    lead: "Prozor se zameni zbirom kodova svojih slova. Zbir se lako popravlja kad prozor klizne, ali ga anagrami lako prevare.",
    pro: "Najprostiji broj koji se kotrlja; cena pomeranja ne zavisi od dužine reči", con: "Malo različitih zbirova, pa je mnogo uzaludnih provera; na anagramima je spor kao poređenje sa svakom reči, i sporiji",
    frames: (input) => (input.m > input.text.length ? tooLong(input) : rolling(input, sumKind)),
    draw: rollDraw(sumKind),
    article: [
      ["Ideja", `
        <p>Za kotrljanje treba operacija koja ume da se poništi. Sabiranje je najprostija takva: slovo koje izlazi se oduzme, slovo koje ulazi se doda. Prozor od 3 i prozor od 3.000 slova se popravljaju istim brojem koraka.</p>`],
      ["Zašto je ipak tačno", `
        <p>Isti tekst ima isti zbir, pa nijedan pravi pogodak ne može da bude preskočen. Lažni se odbace u redu ${code("if window == words[w].as_bytes()")}. Bez tog reda bi na početnom primeru odgovor bio pogrešan na tri mesta: ${code("kra")} i ${code("kar")} bi prošli kao ${code("rak")}, a ${code("kos")} kao ${code("sok")}.</p>`],
      ["Zašto je zbir slab", `
        <ul><li><b>Ne vidi redosled.</b> Reč od m različitih slova ima m! rasporeda, i svi imaju isti zbir. Za 8 slova to je 40.320 tekstova na jednom broju.</li>
        <li><b>Malo je različitih vrednosti.</b> Zbir 10 malih slova je između 970 i 1.220, dakle najviše 251 mogućnost. Hiljadu reči se tu mora gurati, i to najviše oko sredine, gde su i prozori.</li></ul>
        <p>Zato mu vreme raste sa brojem reči i na običnom tekstu, samo sporije. A u rasporedu „anagrami“, gde je svaki prozor sastavljen od istih slova kao svaka reč, na svakom mestu proverava sve reči.</p>`],
      ["Kad je ovo ipak pravi broj", `
        <p>Kad se redosled <b>namerno</b> ne gleda. Zadatak „nađi sva mesta na kojima je bilo koji anagram ove reči“ traži upravo broj koji se ne menja pri mešanju. U zadatku <a href="../../problems/leetcode_0030_concatenation_substring/index.html#otisci">30. Substring with Concatenation</a> zbir otisaka radi iz istog razloga. Slabost je ovde u izboru za pogrešno pitanje.</p>`],
      ["Složenost", `
        <p><b>Vreme</b> je O(n + k · m) kad se zbirovi retko poklope, a O(n · k · m) kad se poklapaju svuda. <b>Dodatna memorija O(k).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("sum + next - window[0]")}: prvo se dodaje, pa oduzima. Zbir u sebi sadrži slovo koje izlazi, pa ni obrnuto ne bi otišlo ispod nule, ali ovako se to ne mora ni dokazivati.</li>
        <li>${code("get(&sum).into_iter().flatten()")} pravi iterator i kad ključa nema: ${code("None")} daje nula krugova, pa ${code("if let")} nije potreban.</li></ul>`],
    ],
  };

  const topOf = (m) => { let t = 1; for (let i = 1; i < m; i++) t = (t * BASE) % MOD; return t; };
  const hashKind = (input) => {
    const T = topOf(input.m);
    return {
      of: hashOf, row: "heš", corner: `na slici: osnova ${BASE}, modul ${MOD}`,
      hl: { first: "let mut hash = hash_of(&text[..m]);", look: "for &w in &slots[hash as usize & mask] {", verify: "if hashes[w] == hash && window == words[w].as_bytes() {", roll: ["let without = hash + gone[usize::from(window[0])];", "hash = push(without, base, next);"] },
      roll(h, a, b) {
        const without = (((h - val(a) * T) % MOD) + MOD) % MOD, next = (without * BASE + val(b)) % MOD;
        return { without, next, text: `(${h} − ${val(a)} · ${T}) · ${BASE} + ${val(b)}  →  ${next}` };
      },
      rollSay: (h, a, b, r) => `Prozor klizi. ${code(a)} je bilo na prvom mestu i vredelo ${val(a)} · ${T}; to se oduzme i ostane ${r.without}. Množenje sa ${BASE} pomeri preostala slova za jedno mesto ulevo, a ${code(b)} dođe na kraj sa svojih ${val(b)}. Posle svakog koraka se pamti samo ostatak pri deljenju sa ${MOD}: <b>${r.next}</b>.`,
      fakeSay: `To je <b>sudar</b>: na slici postoji samo ${MOD} mogućih brojeva, pa se i različiti tekstovi sretnu. U kodu ih ima preko dva triliona, tačnije 2⁶¹ − 1, i ovo se praktično ne dešava. Provera ipak ostaje, jer „praktično“ nije isto što i „nikad“.`,
      end: (checks, fakes, n) => `Slova su proverena za ${checks} ${plural(checks, "reč", "reči", "reči")} na ${windowsN(n)}, ${fakes ? `od toga uzaludno na ${fakes} ${plural(fakes, "mestu", "mesta", "mesta")}, zbog malog modula na slici.` : checks ? "i nijednom uzalud." : "dakle nijednom."} Tekst je pročitan jednom, a za još hiljadu reči bi se samo tabela popunila sa još hiljadu brojeva.`,
      intro(snap, targets) {
        const w = input.words[0];
        snap({ at: -1, bare: true, power: input.m > 1 ? `vrednost prvog mesta: ${BASE} na ${input.m - 1}  →  ${T}` : "reč od jednog slova: heš je sam kod slova", hl: ["let top = (1..m).fold(1, |power, _| push(power, base, 0));"], say: `Slova se gledaju kao <b>cifre broja</b> u osnovi ${BASE}, pa svako mesto vredi drugačije, i redosled počinje da se broji. U kodu je osnova nasumična, a modul 2⁶¹ − 1. Na slici su mali brojevi, ${BASE} i ${MOD}, da bi mogli da se prate.` });
        snap({ at: -1, start: true, hl: ["slots[hash as usize & mask].push(w);"], say: `Broj reči ${code(w)}: kreće se od nule, a za svako slovo se dosadašnji broj pomnoži sa ${BASE} i doda se kod slova. Uz ostatak pri deljenju sa ${MOD} izađe ${targets[0]}.${input.words.length > 1 ? ` Za ostale isto: ${targets.slice(1).join(", ")}.` : ""} Brojevi se stave u tabelu.` });
      },
    };
  };
  const rk = {
    id: "rabin_karp", tab: "4. Rabin-Karp", name: "Rabin-Karp", file: "rabin_karp", title: "Prozor je broj, a slova su njegove cifre", height: 346, best: true,
    time: "O(n + k · m)", space: "O(k)",
    lead: "Heš prozora zavisi i od slova i od njihovih mesta, a popravlja se u stalnom broju koraka. Svi heševi reči stoje u tabeli, pa je po mestu dovoljan jedan pogled.",
    pro: "Tekst se čita jednom, ma koliko reči bilo; za kratke reči skoro isto vreme za jednu i za hiljadu", con: "Sve reči moraju da budu iste dužine; za jednu do nekoliko reči je biblioteka brža",
    frames: (input) => (input.m > input.text.length ? tooLong(input) : rolling(input, hashKind(input))),
    draw: (f, input) => rollDraw(hashKind(input))(f, input),
    article: [
      ["Ideja", `
        <p>U običnom broju 314 cifra 3 ne vredi tri, nego tri stotine. Zato 314 i 143 nisu isti broj, iako imaju iste cifre. Isto se uradi sa slovima: kod slova je cifra, a osnova je neki broj veći od svakog koda.</p>
        <pre>heš("rak") = r · 31² + a · 31 + k      (na slici, pa ostatak pri 997)</pre>
        <p>Postupak su objavili Majkl Rabin i Ričard Karp 1987. godine. Kako se takav broj kotrlja, na običnim ciframa, piše u pojmu ${concept("kotrljajuci-hes", "Rolling hash")}, a pretraga jedne reči tim putem je u ${P28("hes", "zadatku 28")}. Ovde je novo to što je reči mnogo.</p>`],
      ["Zašto je kotrljanje tačno", `
        <p>Neka je prozor x₀x₁…xₘ₋₁, a osnova b. Njegov heš je zbir x₀·bᵐ⁻¹ + x₁·bᵐ⁻² + … + xₘ₋₁. Oduzimanje x₀·bᵐ⁻¹ skine prvo slovo. Množenje sa b svakom preostalom slovu podigne stepen za jedan, a to je tačno pomeranje za jedno mesto ulevo. Na upražnjeno poslednje mesto, sa vrednošću 1, dođe novo slovo.</p>
        <p>Ostatak pri deljenju ništa ne kvari: može da se uzme posle svakog sabiranja, oduzimanja i množenja, i konačni ostatak je isti. Zato broj nikad ne naraste preko modula, a poređenje ostaje tačno u jednom smeru: isti prozori imaju isti ostatak.</p>`],
      ["Koliko su česti sudari", `
        <p>Za dva različita teksta dužine m, razlika njihovih heševa je polinom po osnovi, stepena najviše m − 1. Po prostom modulu takav polinom ima najviše m − 1 nula. Sudar se dešava samo ako je izabrana osnova baš jedna od njih.</p>
        <p>Osnova se bira nasumično između 256 i 2⁶¹ − 1, dakle od oko 2,3 · 10¹⁸ brojeva. Za reči od 1.000 slova je verovatnoća sudara jednog para najviše oko 4 · 10⁻¹⁶. Milion prozora i hiljadu reči su milijardu parova, pa se jedna uzaludna provera očekuje ređe nego jednom u dva miliona ovakvih pretraga.</p>
        <p>To važi za <b>svaki</b> tekst, i za onaj koji je neko smišljao, jer osnovu ne može unapred da zna. Šta se desi kad je zna, pokazuje „Dublje“.</p>`],
      ["Tabela bez drugog heširanja", `
        <p>${code("HashMap<u64, _>")} bi broj koji je već heš još jednom heširala. Ovde se njegovih nekoliko najnižih bitova odmah koristi kao mesto u nizu ${code("slots")}. Mesta je bar četiri puta više nego reči, pa je na većini prozora mesto prazno i posao je gotov jednim pogledom.</p>
        <p>U istom mestu mogu da se nađu i reči sa različitim heševima. Zato se poredi i ceo heš, ${code("hashes[w] == hash")}, a tek onda slova. O tome kako se prave prave heš tabele: <a href="../../data_structures/hash_map/index.html">Hash map</a>.</p>`],
      ["Modul bez deljenja", `
        <p>Deljenje je među sporijim računskim naredbama, a trebalo bi po jedno za svako slovo. Broj 2⁶¹ − 1 je prost i ima zgodnu osobinu: 2⁶¹ pri deljenju njime daje ostatak 1. Zato sve iznad 61. bita može samo da se <b>doda</b> na donji deo. Funkcija ${code("push")} to uradi dvaput i na kraju, ako treba, oduzme modul.</p>
        <p>Veličina je izabrana tako da proizvod dva ostatka staje u ${code("u128")}, a da mogućih brojeva bude dovoljno. Sa modulom oko milijarde bi se kod milijardu parova očekivao poneki sudar.</p>`],
      ["Zamke", `
        <ul><li><b>Oduzimanje bez znaka.</b> ${code("hash - ...")} može da ode ispod nule. Zato je u ${code("gone")} upisano koliko treba <b>dodati</b>: modul manje udeo slova.</li>
        <li><b>Vrednost prvog mesta</b> je osnova na m − 1, a ne na m. Sa m bi sve radilo za prvi prozor, a svaki sledeći bi bio pogrešan.</li>
        <li><b>Osnova manja od koda slova.</b> Dve kratke reči tada mogu da dobiju isti broj i bez ikakvog ostatka: u osnovi 10 su „cifre“ 1, 12 i 2, 2 isti broj, 22. Na slici je osnova 31, manja od kodova; u kodu je bar 256.</li>
        <li><b>Izostavljena provera slova.</b> Program bi radio na svim testovima, i jednom, bez traga, vratio pogrešno mesto.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme O(n + k · m)</b> očekivano, bez pogodaka: priprema pročita svaku reč jednom, a svako mesto u tekstu košta stalno mnogo. Svaki pravi pogodak dodaje O(m) za potvrdu. Tekst od istih slova, u kom je pogodak svuda, zato daje O(n · m); tu gubi od ${page("kmp", "KMP-a")}.</p>
        <p><b>Dodatna memorija O(k)</b>, i još tabela od 256 brojeva, koja je iste veličine za svaki ulaz.</p>`],
    ],
  };

  // ---------- Dublje ----------
  // Razlika heševa dva Tue-Morsova teksta dužine 2^k, za neparnu osnovu: koliko je puta sigurno deljiva sa 2.
  const TWOS = [0, 1, 4, 8, 13, 19, 26, 34, 43, 53, 64];
  const morse = (n) => Array.from({ length: n }, (_, i) => (i.toString(2).replaceAll("0", "").length % 2 ? "b" : "a")).join("");
  const flip = (s) => [...s].map((c) => (c === "a" ? "b" : "a")).join("");
  const LONG = "prenaprenosprenaprava";
  const repeatAt = (m) => { for (let i = 0; i + m <= LONG.length; i++) { const j = LONG.indexOf(LONG.slice(i, i + m)); if (j < i) return [j, i]; } return null; };
  const figures = {
    "Slova nameštena protiv poznate osnove": {
      label: "Par tekstova koji ima isti heš za svaku neparnu osnovu", height: 300,
      frames: () => [0, 1, 2, 3, 4, 7, 9, 10].map((k, step) => ({
        k, say: [
          `Dva teksta od po jednog slova, a i b. Heševi im se razlikuju za 1. Račun ide u ${code("u64")} bez modula: šta pređe 64 bita, prelije se i nestane. Napadač zna samo to, a osnovu ne zna.`,
          `Pravilo: na tekst se nalepi njegov „negativ“, u kom su a i b zamenjeni. Dobija se ${code("ab")} i ${code("ba")}. Razlika heševa je osnova − 1, a za neparnu osnovu je to paran broj.`,
          `Još jednom: ${code("abba")} i ${code("baab")}. Razlika je dobila činilac osnova² − 1, koji je uvek deljiv sa 8, dakle tri puta sa 2. Ukupno je deljiva sa 2 bar 4 puta.`,
          `Svako udvostručavanje donosi činilac koji ima bar jednu dvojku više od prethodnog: 1, 3, 4, 5, 6… Dužina raste dvostruko, a dvojki je sve više.`,
          `Dužina 16: razlika ima bar 13 dvojki, dakle u 64 bita joj se poslednjih 13 bitova sigurno nule.`,
          `Dužina 128: 34 dvojke. Od 64 bita razlike, više od pola je sigurno nula, <b>ma koja da je osnova</b>.`,
          `Dužina 512: 53. Još jedno udvostručavanje je dovoljno.`,
          `Dužina 1.024: 64 dvojke. Razlika je deljiva sa 2⁶⁴, a u ${code("u64")} je to <b>nula</b>. Dva različita teksta imaju isti heš za svaku neparnu osnovu, pa ni nasumična osnova ne pomaže. Lek je prost modul.`][step] })),
      draw(f) {
        const n = 2 ** f.k, a = morse(Math.min(n, 16)), row = (key, y, s) => [label("l" + key, 12, y + 20, key), ...[...s].map((c, i) => mark.cell(key + i, 96 + i * 36, y, 32, 30, c, { size: 16, state: c === "a" ? "seen" : "active" })), ...(n > 16 ? [label("m" + key, 680, y + 20, "…")] : [])];
        return [label("len", 12, 24, `dužina: ${n.toLocaleString("sr-Latn")}`), ...row("prvi", 40, a), ...row("drugi", 80, flip(a)),
          label("bits", 12, 154, `sigurnih nula na kraju razlike: ${TWOS[f.k]} od 64`),
          ...Array.from({ length: 64 }, (_, i) => mark.cell("z" + i, 96 + (i % 32) * 18, 168 + (i >> 5) * 26, 16, 22, i >= 64 - TWOS[f.k] ? "0" : "", { size: 12, state: i >= 64 - TWOS[f.k] ? (f.k === 10 ? "compare" : "found") : "ghost" })),
          ...(f.k === 10 ? [strong("eq", 262, "heševi su isti, a tekstovi različiti")] : [label("odd", 96, 262, "važi za svaku neparnu osnovu")])];
      },
    },
    "Najduži ponovljen deo": {
      label: "Polovljenje dužine, a za svaku dužinu jedan prolaz", height: 210,
      frames: () => {
        const f = [{ low: 0, high: LONG.length, say: `Koji je najduži deo teksta koji se u njemu javlja bar dvaput? Dužina nije poznata, a Rabin-Karp traži jednu dužinu. Ali ako se ponavlja deo od 7 slova, ponavlja se i njegovih prvih 6. Zato dužina može da se traži <b>polovljenjem</b>.` }];
        let low = 0, high = LONG.length;
        while (high - low > 1) {
          const m = (low + high) >> 1, at = repeatAt(m);
          if (at) low = m; else high = m;
          f.push({ low, high, m, at, say: at ? `Dužina ${m}: heševi svih prozora idu u skup, jedan po jedan. Heš prozora na mestu ${at[1]} je već u njemu, od mesta ${at[0]}, i slova su ista: ${code(LONG.slice(at[0], at[0] + m))}. Može li duže?` : `Dužina ${m}: jednim prolazom su heševi svih prozora stavljeni u skup, i nijedan se nije ponovio. Duže od ovoga ne treba ni gledati.` });
        }
        const at = repeatAt(low);
        f.push({ low, high, m: low, at, done: true, say: `Dužina ${low} se ponavlja, ${high} ne: najduži je ${code(LONG.slice(at[0], at[0] + low))}. Prolaza je bilo ${f.length - 1}, a po jednom prolazu se svako slovo dotakne stalan broj puta. Ukupno O(n log n), očekivano.` });
        return f;
      },
      draw(f) {
        const P2 = 34, x = (i) => 24 + i * P2, on = (i, k) => f.at && i >= f.at[k] && i < f.at[k] + f.m;
        return [label("rng", 12, 24, `ponavlja se: ${f.low}   ne ponavlja se: ${f.high === LONG.length ? "?" : f.high}`), ...(f.m ? [strong("m", 24, `dužina ${f.m}`)] : []),
          ...[...LONG].map((c, i) => mark.cell("c" + i, x(i), 48, 30, 34, c, { size: 17, sub: String(i), state: on(i, 0) || on(i, 1) ? (f.done ? "found" : "active") : f.m && !f.at ? "seen" : "idle" })),
          ...(f.at ? f.at.map((s, k) => mark.cell("bar" + k, x(s), 118 + k * 34, f.m * P2 - 4, 26, f.m > 1 ? LONG.slice(s, s + f.m) : "", { size: 14, state: f.done ? "found" : "active" })) : f.m ? [strong("none", 142, "svi prozori su različiti")] : [])];
      },
    },
  };
  const deep = {
    title: "Kad broj sme da zameni tekst", figures,
    article: [
      ["Dva odvojena problema", `
        <p>U Rabin-Karpu su spojene dve ideje, i vredi ih razdvojiti. <b>Otisak</b>: umesto dugačkog teksta poredi se kratak broj. <b>Kotrljanje</b>: broj za sledeći prozor se dobija iz prethodnog. Prva sama za sebe je heš tabela, rešenje 2. Druga sama za sebe je klizni prozor, koji radi i za zbir, i za najveći broj, i za prosek.</p>
        <p>Teško je naći broj koji ume oboje. Dobri heševi opšte namene mešaju bitove tako da se iz starog ne može dobiti novi. Lako popravljivi brojevi, kao zbir, slabo razlikuju tekstove. Polinom po prostom modulu je retko mesto na kom se oba zahteva sreću, i uz to se zna <b>dokaz</b> koliko su sudari retki.</p>`],
      ["Slova nameštena protiv poznate osnove", `
        <p>U mnogim uputstvima se modul preskoči: računa se u ${code("u64")}, a prekoračenje se pusti. To je ostatak pri deljenju sa 2⁶⁴, brz je i na slučajnom tekstu radi odlično. Ali 2⁶⁴ nije prost, i to se može iskoristiti.</p>
        <p>Niz sa slike se zove Tue-Morsov. Test uz kod potvrđuje da njegova dva oblika od 1.024 slova daju isti heš za hiljadu nasumičnih neparnih osnova, a da se na 512 slova još razlikuju za osnovu 3. Sa parnom osnovom je još gore: posle 64 slova se početak reči potpuno prelije, pa heš zavisi samo od kraja.</p>
        <p>Kad je modul prost, a osnova stalna i poznata, napad je i dalje moguć: unapred se nađu reči koje se sudaraju, i od njih se sastavi tekst. Odgovor ostaje tačan, jer slova presuđuju, ali svako mesto košta O(m). Zato se bira i prost modul <b>i</b> nasumična osnova.</p>`],
      ["Najduži ponovljen deo", `
        <p>Ovde Rabin-Karp radi nešto što KMP ne ume: reč koja se traži nije ni zadata. Pravilo „ako se ponavlja duže, ponavlja se i kraće“ dozvoljava ${page("binary_search", "polovljenje")} po dužini. Slika radi istim redom kao test u ${code("lib.rs")}.</p>
        <p>I ovde isti heš traži potvrdu slovima. Bez nje bi jedan sudar polovljenje poslao na pogrešnu stranu, i svi kasniji koraci bi bili uzalud. Isto pitanje bez heša rešava <a href="../../data_structures/suffix_array/index.html">Suffix array</a>, i isplati se kad o istom tekstu ima još pitanja.</p>`],
      ["Las Vegas i Monte Karlo", `
        <p>Rešenje sa proverom slova je <b>uvek tačno</b>, a nasumično mu je samo vreme. Takvi algoritmi se zovu Las Vegas. Ako se provera izostavi, vreme je sigurno, a tačnost je samo vrlo verovatna; to je Monte Karlo. Druga vrsta ima smisla kad slova nisu ni pri ruci, na primer kad se tekst čita sa mreže i odmah baca, ili kad se dve datoteke porede na dva računara. Tada se uzima kriptografski heš, a ne ovaj.</p>`],
      ["Veze sa drugim algoritmima", `
        <ul><li><b>${page("kmp", "Knuth-Morris-Pratt")}</b>: jedna reč, vreme sigurno, bez ijednog slučajnog izbora.</li>
        <li><b>${page("aho_corasick", "Aho-Corasick")}</b>: mnogo reči <b>različitih</b> dužina, jedan prolaz, vreme sigurno.</li>
        <li><b><a href="../../problems/leetcode_0187_repeated_dna_sequences/index.html">187. Repeated DNA Sequences</a></b>: azbuka od četiri slova i dužina 10. Prozor tu staje ceo u broj, pa ostatak i sudari ne postoje.</li>
        <li><b><a href="../../data_structures/merkle_tree/index.html">Merkle tree</a></b>: otisak umesto sadržaja, ali za velike podatke na dva mesta.</li></ul>`],
    ],
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "broj reči koje se traže",
    layouts: [["obican", "običan tekst, reči od 10"], ["dnk", "DNK, reči od 16"], ["duge", "običan tekst, reči od 500"], ["anagrami", "sve sami anagrami"]],
    race: [1, 10, 100, 1000],
    benchNote: "Tekst uvek ima 50.000 bajtova, a n je <b>broj reči</b>. Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>; krug duži od 100 ms meren je tri puta. Nanosekunde važe za ovaj računar; bitni su odnosi. Običan tekst su isečci iz objašnjenja pojmova ovog projekta. Pola reči je isečeno iz samog teksta, pa pogodaka ima. U rasporedu „anagrami“ tekst ponavlja istih 16 slova, a reči su ta slova u nasumičnom redu.",
    verdictTitle: "Izabrano: Rabin-Karp",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), ms = (x) => (x >= 1e6 ? `${r(x / 1e6)} ms` : `${r(x / 1e3)} µs`);
      const row = (k, n) => bench[k].find((b) => b.n === n), few = row("obican", 1), many = row("obican", 1000), longW = row("duge", 100), ana = row("anagrami", 1000);
      const ratio = (a, b) => (a <= b ? `${r(b / a)} puta brži` : `${r(a / b)} puta sporiji`);
      const names = { word_by_word: "poređenje reč po reč", window_map: "heš tabela reči", letter_sum: "kotrljajući zbir" };
      /** Od koliko reči je Rabin-Karp brži od petlje oko str::find, i ostaje brži. */
      const from = (k) => { const i = bench[k].findLastIndex((b) => b.std <= b.rabin_karp); return i === bench[k].length - 1 ? null : bench[k][i + 1].n; };
      const loses = Object.entries(names).flatMap(([s, what]) => {
        const at = compare.layouts.map(([k, name]) => [name, bench[k].filter((b) => b[s] * 1.05 < b.rabin_karp).map((b) => num(b.n)).join(", ")]).filter(([, n]) => n);
        if (!at.length) return [];
        const everywhere = at.length === compare.layouts.length && at.every(([, n]) => n === at[0][1]);
        return [`${what} (${everywhere ? `svi rasporedi, broj reči ${at[0][1]}` : at.map(([name, n]) => `${name}, broj reči ${n}`).join("; ")})`];
      });
      return `<p>Tekst od 50.000 bajtova i hiljadu reči:</p>
        <table><thead><tr><th>raspored</th><th>reč po reč</th><th>heš tabela</th><th>zbir</th><th>Rabin-Karp</th><th><code>str::find</code> za svaku</th><th>KMP za svaku</th></tr></thead><tbody>
        ${compare.layouts.map(([k, name]) => { const b = row(k, 1000); return `<tr><td>${name}</td>${["word_by_word", "window_map", "letter_sum", "rabin_karp", "std", "kmp"].map((s) => `<td>${ms(b[s])}</td>`).join("")}</tr>`; }).join("")}</tbody></table>
        <p>Rabin-Karp jedini ima dobru složenost i po broju reči i po njihovoj dužini. Od jedne reči do hiljadu, na običnom tekstu, vreme mu se promeni sa ${ms(few.rabin_karp)} na ${ms(many.rabin_karp)}, a poređenju reč po reč sa ${ms(few.word_by_word)} na ${ms(many.word_by_word)}.</p>
        <ul><li><b>Gde gubi, malo reči:</b> za jednu reč je ${ratio(few.rabin_karp, few.std)} od <code>str::find</code>. Najmanji izmeren broj reči od kog ga stalno pretiče: ${compare.layouts.map(([k, name]) => `${name}: ${from(k) ? num(from(k)) : "više od 1.000"}`).join("; ")}. Za manje od toga uzmi petlju oko biblioteke.</li>
        ${loses.length ? `<li><b>Gde gubi od ostala tri:</b> ${loses.join("; ")}.</li>` : ""}
        <li><b>Zašto kotrljanje:</b> za 100 reči od po 500 slova heš tabela, koja svaki prozor čita ceo, traži ${ms(longW.window_map)}, a Rabin-Karp ${ms(longW.rabin_karp)}.</li>
        <li><b>Zašto redosled mora da se broji:</b> na anagramima zbir traži ${ms(ana.letter_sum)}, a Rabin-Karp ${ms(ana.rabin_karp)}. Oba su tačna i oba se kotrljaju; razlika su samo uzaludne provere.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Vodoravna osa ovde nije dužina teksta, nego broj reči. Linija koja je ravna kaže: broj reči nije bitan. Linije koje rastu pod istim nagibom, reč po reč i zbir na anagramima, kažu: deset puta više reči, deset puta više vremena.</p>
        <p>Na „običnom tekstu“ i zbir polako raste. To je teorija iz trećeg rešenja: različitih zbirova je malo, a reči sve više, pa ih na svakom ključu ima po nekoliko.</p>`],
      ["Šta je u ceni po slovu", `
        <p>Heš tabela reči i kotrljajući zbir koriste ${code("HashMap")} iz biblioteke, koja svaki ključ hešira funkcijom otpornom na nameštene ključeve. Rabin-Karp to ne radi: njegov broj je već heš, i osnova je već nasumična, pa odmah gleda u niz. Deo njegove prednosti nad zbirom kad je reči malo dolazi odatle, a ne iz samog kotrljanja.</p>
        <p>Kad je reči hiljadu, i Rabin-Karp uspori: kod kratkih reči malo, a kod reči od 500 slova oko sedam puta. Priprema tada pročita sva slova svih reči, a kod reči od 500 slova to je pola miliona slova, deset puta više od samog teksta.</p>`],
      ["Biblioteka za jednu reč", `
        <p>${code("str::find")} ne čita svako slovo: kad vidi bajt kog u reči nema, preskoči celu njenu dužinu. Zato je za jednu dugačku reč na običnom tekstu teško dostižan. Na DNK su samo četiri slova, preskakanja skoro da nema, i prednost se istopi. Šta tačno radi, piše u <a href="../kmp/index.html#poredjenje">poređenju uz KMP</a>.</p>`],
      ["Koje rešenje za koje pitanje", `
        <table><thead><tr><th>pitanje</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>jedna ili nekoliko reči</td><td>${code("str::find")}, ${code("match_indices")}</td></tr>
        <tr><td>mnogo kratkih reči iste dužine, bez žurbe</td><td>heš tabela reči i ${code("windows")}</td></tr>
        <tr><td>mnogo reči iste dužine, ili su dugačke</td><td>Rabin-Karp</td></tr>
        <tr><td>mnogo reči različitih dužina</td><td>${page("aho_corasick", "Aho-Corasick")}</td></tr>
        <tr><td>delovi koji se ponavljaju, a nisu zadati</td><td>Rabin-Karp sa polovljenjem dužine, ili <a href="../../data_structures/suffix_array/index.html">Suffix array</a></td></tr></tbody></table>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Dva heša umesto jednog.</b> Često se računaju dva mala modula, oko milijarde svaki, da bi sudari bili ređi. Jedan modul od 61 bita daje istu sigurnost jednim množenjem.</li>
        <li><b>Kotrljanje sa ${code("xor")} i okretanjem bitova.</b> Druga porodica brojeva koji se kotrljaju. Ideja je ista, menja se samo račun.</li>
        <li><b>Pretraga po poslednjim slovima</b> (Vu i Manber). Kao Horspul iz ${P28("horspul", "zadatka 28")}, samo za mnogo reči: preskače delove teksta umesto da ih čita.</li></ul>`],
    ],
  };

  LC.start({
    title: "Rabin-Karp", group: "Strings", strict: true,
    summary: "Mnogo reči iste dužine jednim prolazom: prozor teksta je broj koji se popravlja u stalnom broju koraka, a slova se proveravaju samo kad se broj poklopi.",
    input: {
      fields: [{ id: "text", label: "tekst", size: 18 }, { id: "words", label: "reči iste dužine", size: 22 }],
      presets: [
        { label: "Dve reči i njihovi anagrami", values: { text: "skrakosokar", words: "rak sok" } },
        { label: "Sudar: drugačija slova, isti heš na slici", values: { text: "lanenisir", words: "sir" } },
        { label: "Samo anagrami: najgore za zbir", values: { text: "abcabcabcabc", words: "acb cba bac" } },
        { label: "Četiri reči od četiri slova", values: { text: "kosasokakosava", words: "kosa soka osak sava" } },
        { label: "Preklopljeni pogoci", values: { text: "aaaaaaab", words: "aaa aab" } },
        { label: "Reči od jednog slova", values: { text: "banana", words: "b n" } },
        { label: "Reč duža od teksta", values: { text: "sok", words: "sokovi" } },
      ],
      parse(v) {
        const text = v.text.trim(), words = [...new Set(v.words.split(/[\s,]+/).filter(Boolean))];
        if (!/^[a-z]{1,16}$/.test(text)) throw new Error("Tekst treba da ima od 1 do 16 malih slova engleske azbuke.");
        if (!words.length || words.length > 4) throw new Error("Za prikaz treba od 1 do 4 različite reči.");
        for (const w of words) {
          if (!/^[a-z]{1,6}$/.test(w)) throw new Error(`„${w}“: reč treba da ima od 1 do 6 malih slova engleske azbuke.`);
          if (w.length !== words[0].length) throw new Error(`„${w}“ i „${words[0]}“ nisu iste dužine, a Rabin-Karp to traži.`);
        }
        return { text, words, m: words[0].length };
      },
      // Za scripts/dev/build_algorithms.mjs: malo različitih slova, da pogodaka i anagrama bude mnogo.
      random(rnd) {
        const kinds = "abcz".slice(0, 1 + Math.floor(rnd() * 4)), make = (n) => Array.from({ length: n }, () => kinds[Math.floor(rnd() * kinds.length)]).join("");
        const text = make(1 + Math.floor(rnd() * 16)), m = 1 + Math.floor(rnd() * 6), words = new Set();
        for (let i = 0; i < 1 + Math.floor(rnd() * 4); i++) { const at = Math.floor(rnd() * text.length), cut = text.slice(at, at + m); words.add(rnd() < 0.5 && cut.length === m ? cut : make(m)); }
        return { text, words: [...words], m };
      },
      /** Nezavisno od scena: indexOf za svaku reč, pa uređeno po mestu. */
      valid({ text, words }, ans) {
        const all = [];
        words.forEach((w, k) => { for (let at = text.indexOf(w); at >= 0; at = text.indexOf(w, at + 1)) all.push([at, k]); });
        all.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        return ans === (all.length ? all.map(([at, k]) => `${words[k]} na ${at}`).join(", ") : NONE);
      },
    },
    scenes: [task, naive, windowMap, sum, rk],
    deep,
    compare,
  });
})();
