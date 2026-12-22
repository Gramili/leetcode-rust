// Shortest Word Distance II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
// Zadatak sa klasom: struktura se napravi jednom, a svaka scena redom odgovara na sve upite.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 16, MAX_Q = 3, MAX_KINDS = 6;

  // ---------- račun ----------
  const kindsOf = (words) => [...new Set(words)];
  const placesOf = (words, w) => range(words.length).filter((i) => words[i] === w);
  const nearest = (words, a, b) => {
    let best = null;
    for (const i of placesOf(words, a)) for (const j of placesOf(words, b)) if (!best || Math.abs(i - j) < best.d) best = { d: Math.abs(i - j), i, j };
    return best;
  };
  const listed = (out) => `[${out.join(", ")}]`;

  // ---------- crtanje ----------
  const cw = (n) => Math.min(88, Math.floor((W - 32) / n));
  const X = (i, n) => (W - n * cw(n)) / 2 + i * cw(n) + 2, mid = (i, n) => X(i, n) + (cw(n) - 4) / 2;
  const fit = (words) => Math.min(15, Math.floor(((cw(words.length) - 10) / (Math.max(...words.map((w) => w.length)) * 0.6)) * 2) / 2);
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /** Upiti na vrhu: tekući je istaknut, a ispod završenih stoji odgovor. */
  const strip = (f, { queries }) => queries.map(([a, b], q) => mark.cell("q" + q, (W - queries.length * 220 + 20) / 2 + q * 220, 14, 200, 30, `${a}, ${b}`, { size: 12, state: q === f.q ? "active" : f.out[q] != null ? "seen" : "idle", sub: f.out[q] != null ? `→ ${f.out[q]}` : "" }));
  const ROW = 84;
  const wordRow = (words, look) => words.flatMap((w, i) => [mark.cell("w" + i, X(i, words.length), ROW, cw(words.length) - 4, 34, w, { size: fit(words), state: look(i) }), label("ix" + i, mid(i, words.length), ROW + 50, i, { anchor: "middle", size: 12 })]);
  const box = (key, x, y, w, t, v, state = "idle") => [label(key + "l", x + w / 2, y - 8, t, { anchor: "middle", size: 13 }), mark.cell(key, x, y, w, 36, v == null ? "nema" : String(v), { size: 17, state: v == null ? "ghost" : state })];
  /** Indeks: po jedan red za svaku reč. `look(reč, k)` daje stanje k-tog mesta u njenom spisku. */
  function index(words, { upto = words.length, look = () => "idle", rowState = () => "idle" } = {}) {
    const m = [label("it", 20, 166, "places: reč → mesta")];
    kindsOf(words).forEach((w, r) => {
      const y = 176 + r * 34, P = placesOf(words, w).filter((p) => p < upto);
      if (!P.length) return;
      m.push(mark.cell("k" + r, 20, y, 74, 28, w, { size: Math.min(14, Math.floor(64 / (w.length * 0.6))), state: rowState(w) }), ...P.map((p, k) => mark.cell(`p${r}_${k}`, 102 + k * 34, y, 30, 28, p, { size: 14, state: look(w, k) })));
    });
    return m;
  }
  const side = (f) => [...box("best", 636, 196, 104, "best", f.best, f.hit ? "found" : "idle"), ...box("steps", 636, 268, 104, "poređenja", f.steps ?? 0, "seen"), ...(f.at === undefined ? [] : box("at", 636, 340, 104, "granica (at)", f.at, f.set ? "active" : "idle"))];
  const HEIGHT = 390;
  /** Scena sa indeksom: `f.look` su stanja mesta po reči, `f.on` istaknute reči u spisku. */
  const withIndex = (f, input) => {
    const { words } = input, pair = f.pair ?? [];
    return [...strip(f, input), ...wordRow(words, (i) => (f.upto != null && f.upto < words.length ? (i === f.upto - 1 ? "active" : i < f.upto ? "seen" : "idle") : pair.includes(i) ? (f.hit ? "found" : i === pair[0] ? "active" : "compare") : f.on?.includes(words[i]) ? "seen" : "idle")),
      ...index(words, { upto: f.upto, look: (w, k) => f.look?.[w]?.[k] ?? "idle", rowState: (w) => (f.on ? (f.on[0] === w ? "active" : f.on[1] === w ? "compare" : "dim") : "idle") }),
      ...(f.upto == null ? side(f) : [])];
  };

  /** Pravljenje indeksa u kadrovima; isto za tri rešenja, a opširno samo u prvom. */
  function building(words, full) {
    const PUSH = "places.entry(word).or_default().push(i as i32);";
    if (!full) return [{ upto: 0, out: [], hl: ["let mut places: HashMap<String, Vec<i32>> = HashMap::new();"], say: `Pravi se isti ${concept("invertovani-indeks", "indeks")} kao u prethodnom rešenju: za svaku reč spisak njenih mesta.` }, { out: [], hl: [PUSH], say: `Posle jednog čitanja ${words.length} reči indeks je gotov. Svaki spisak mesta je uređen, jer se spisak reči čita redom.` }];
    const f = [{ upto: 0, out: [], hl: ["let mut places: HashMap<String, Vec<i32>> = HashMap::new();"], say: "Pre prvog upita, u <code>new</code>, pravi se mapa: za svaku reč spisak mesta na kojima stoji. Na početku je prazna." }];
    f.push({ upto: 1, out: [], hl: [PUSH], say: `Reč ${code(words[0])} je na mestu 0. Nema je u mapi, pa ${code("or_default")} napravi prazan spisak, i u njega se upiše 0.` });
    const again = range(words.length).find((i) => words.indexOf(words[i]) < i);
    if (again != null && again + 1 < words.length) f.push({ upto: again + 1, out: [], hl: [PUSH], say: `Reč ${code(words[again])} se ponavlja, na mestu ${again}. Mesto se dopiše na kraj njenog spiska. Pošto se čita sleva nadesno, spisak ostaje uređen bez sortiranja.` });
    f.push({ out: [], hl: [PUSH], say: `Pročitano je svih ${words.length} reči. Sam spisak više nije potreban: upiti gledaju samo mesta.` });
    return f;
  }
  const lookup = "let (a, b) = (&self.places[&word1], &self.places[&word2]);";

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti spisak, mnogo upita", height: HEIGHT,
    lead: "Isto pitanje kao u <a href=\"../leetcode_0243_shortest_word_distance/index.html\">zadatku 243</a>, ali se nad istim spiskom postavlja <b>hiljadama puta</b>, sa raznim rečima. Pravi se struktura: jednom dobije spisak, a posle odgovara na <code>shortest(word1, word2)</code>.",
    frames({ words, queries }) {
      const f = [], out = [];
      f.push({ out: [], say: `Spisak od ${words.length} reči se zadaje jednom. Za njim ${plural(queries.length, "dolazi", "dolaze", "dolazi")} ${queries.length} ${plural(queries.length, "upit", "upita", "upita")}.` });
      queries.forEach(([a, b], q) => {
        const best = nearest(words, a, b);
        f.push({ q, out: [...out], pair: [best.i, best.j], hit: true, say: `${code(`shortest(${a}, ${b})`)}: najbliže su na mestima ${best.i} i ${best.j}, pa je odgovor ${best.d}.` });
        out.push(best.d);
      });
      const [a, b] = queries[0], A = placesOf(words, a).length, B = placesOf(words, b).length;
      f.push({ out: [...out], index: true, say: "Mesta na kojima stoji neka reč ne zavise od upita. Zato se mogu zapisati <b>jednom</b>, unapred. Upit onda ne čita spisak, nego samo dva reda ove tabele." });
      f.push({ out: [...out], index: true, on: [a, b], say: `Zamka je u dužinama: ${code(a)} ima ${A}, a ${code(b)} ${B} ${plural(B, "mesto", "mesta", "mesta")}. ${Math.max(A, B) >= 3 * Math.min(A, B) ? "Kad je jedan spisak mnogo kraći, pročitati ceo duži znači platiti za mesta koja ne mogu da budu odgovor." : "Ovde su slične. U pravim tekstovima je jedna reč često na hiljadama mesta, a druga na dva."}` });
      f.push({ out: [...out], done: true, answer: [...out], say: `Odgovori su <b>${listed(out)}</b>.` });
      return f;
    },
    draw(f, input) {
      const { words } = input;
      return [...strip(f, input), ...wordRow(words, (i) => (f.pair?.includes(i) ? "found" : f.done ? "seen" : f.on?.[0] === words[i] ? "active" : f.on?.[1] === words[i] ? "compare" : "idle")),
        ...(f.index || f.done ? index(words, { rowState: (w) => (f.on?.[0] === w ? "active" : f.on?.[1] === w ? "compare" : "idle"), look: (w) => (f.on && !f.on.includes(w) ? "dim" : "idle") }) : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>LeetCode napravi strukturu i redom poziva njenu metodu:</p>
        <pre>["WordDistance", "shortest", "shortest"]
[[["practice", "makes", "perfect", "coding", "makes"]],
 ["coding", "practice"], ["makes", "coding"]]
izlaz: [null, 3, 1]</pre>
        <p>Zadatak je na LeetCode-u zaključan (premium), pa su tekst i ograničenja ovde po sećanju.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Spisak ima do 30.000 reči, a svaka od 1 do 10 malih slova.</li>
        <li>Obe reči upita su u spisku, i <b>različite su</b>.</li>
        <li>Upita je najviše 5.000.</li></ul>`],
      ["Šta je novo prema zadatku 243", `
        <p>Tamo je najbolji bio jedan prolaz bez ikakvog pamćenja. Ovde bi se on ponovio za svaki upit: 5.000 puta po 30.000 reči je 150 miliona pročitanih reči. Isti spisak se čita iznova, a u njemu se ništa nije promenilo.</p>
        <p>Zato se posao deli na dva dela: pripremu, koja se plaća jednom, i upit, koji treba da bude što jeftiniji.</p>`],
      ["Zamka: nejednake dužine", `
        <p>Kad su mesta zapisana, ostaje pitanje kako proći kroz dva uređena spiska. Uobičajen odgovor su dva pokazivača. Oni pročitaju <b>oba</b> spiska, i kad jedan ima dva mesta, a drugi petnaest hiljada. Druga dva rešenja sa ove stranice taj slučaj izbegavaju.</p>`],
      ["Četiri načina", `
        <ol><li><b>Prolaz za svaki upit:</b> zadatak 243 u petlji.</li>
        <li><b>Dva pokazivača</b> kroz dva spiska mesta.</li>
        <li><b>Binarna pretraga</b> dužeg spiska, za svako mesto iz kraćeg.</li>
        <li><b>Skokovi:</b> ${concept("eksponencijalna-pretraga", "eksponencijalna pretraga")} koja se kroz duži spisak kreće samo napred.</li></ol>`],
    ],
  };

  // ---------- 1. prolaz za svaki upit ----------
  const scan = {
    id: "prolaz", tab: "1. Prolaz za svaki upit", name: "Prolaz za svaki upit", file: "scan", technique: ["Brute force"], title: "Zadatak 243, iznova za svaki upit", height: 250,
    time: "O(N)", space: "O(1)",
    lead: "Struktura samo čuva spisak. Svaki upit ga pročita od početka do kraja i pamti poslednje mesto svake reči. N je broj reči u spisku, a vreme je za jedan upit.",
    pro: "Bez pripreme i bez dodatne memorije; za upit ili dva najbrže ukupno", con: "Svaki upit čita ceo spisak, i kad se tražene reči pojavljuju samo jednom",
    why: [["Prednost", "Kad je upit samo jedan, priprema se ne isplati."], ["Mana", "Cena upita ne zavisi od toga koliko su reči retke."]],
    frames({ words, queries }) {
      const f = [], out = [], n = words.length;
      f.push({ out: [], read: 0, hl: ["WordDistance { words: words_dict }"], say: `${code("new")} samo sačuva spisak. Sav posao ostaje za upite.` });
      queries.forEach(([a, b], q) => {
        let l1 = null, l2 = null, best = null;
        f.push({ q, out: [...out], l1, l2, best, read: q * n, hl: ["let (mut last1, mut last2) = (None, None);"], say: q === 0 ? `Upit ${code(`${a}, ${b}`)}. Nijedna reč još nije viđena.` : `Upit ${code(`${a}, ${b}`)}. Od prethodnog se ne zna ništa, pa se kreće opet od mesta 0.` });
        words.forEach((w, i) => {
          if (w !== a && w !== b) return;
          const one = w === a; if (one) l1 = i; else l2 = i;
          const other = one ? l2 : l1, set = one ? "last1 = Some(i);" : "last2 = Some(i);";
          const d = other == null ? null : i - other, better = d != null && (best == null || d < best);
          if (better) best = d;
          f.push({ q, at: i, other, out: [...out], l1, l2, best, better, read: q * n + i + 1, hl: d == null ? [set] : [set, "best = best.min(a.abs_diff(b));"], say: d == null ? `${code(w)} na mestu ${i}. Druga još nije viđena.` : `${code(w)} na mestu ${i}, druga poslednji put na ${other}: rastojanje ${d}. ${better ? "Najmanje do sada." : `Ne popravlja ${best}.`}` });
        });
        out.push(best);
        f.push({ q, out: [...out], l1, l2, best, done: true, read: (q + 1) * n, hl: ["best as i32"], say: `Odgovor je ${best}. Pročitano je svih ${n} reči, a tražene su bile na ${placesOf(words, a).length + placesOf(words, b).length} mesta.` });
      });
      f.push({ out: [...out], read: queries.length * n, end: true, answer: [...out], hl: ["pub fn shortest"], say: `Odgovori: <b>${listed(out)}</b>. Za ${queries.length} ${plural(queries.length, "upit", "upita", "upita")} je pročitano ${queries.length} · ${n} = ${queries.length * n} reči. Za 5.000 upita nad 30.000 reči je to 150 miliona.` });
      return f;
    },
    draw(f, input) {
      const { words, queries } = input, [a, b] = queries[f.q ?? 0];
      return [...strip(f, input), ...wordRow(words, (i) => (i === f.at || i === f.other ? (f.better ? "found" : words[i] === a ? "active" : "compare") : f.end ? "idle" : f.done || i < f.at ? "seen" : "idle")),
        ...(f.end || f.q == null ? [] : [...box("l1", 40, 186, 150, `last1 (${a})`, f.l1), ...box("l2", 220, 186, 150, `last2 (${b})`, f.l2), ...box("best", 400, 186, 150, "best", f.best, f.better || f.done ? "found" : "idle")]), ...box("read", 580, 186, 150, "pročitano reči", f.read, "seen")];
    },
    article: [
      ["Ideja", `<p>Izabrano rešenje <a href="../leetcode_0243_shortest_word_distance/index.html#jedan_prolaz">zadatka 243</a> ne pamti ništa i čita spisak jednom. Ovde je spremljeno u metodu <code>shortest</code>, a struktura čuva samo spisak. Služi i kao merilo za ostala.</p>`],
      ["Zašto je tačno", `<p>Razlog je isti kao tamo: najbliža pojava sa leve strane je uvek poslednja viđena. Upiti ne utiču jedan na drugi, jer metoda strukturu samo čita.</p>`],
      ["Složenost", `<p><b>Upit, O(N)</b>, bez obzira na to koliko su reči retke. <b>Pravljenje, O(1)</b>: spisak se samo preuzme. <b>Dodatna memorija, O(1).</b></p>`],
      ["Kada je ovo dobar izbor", `<p>Kad se nad jednim spiskom postavi svega nekoliko upita. Priprema indeksa mora da pročita sve reči i da za svaku izračuna heš, pa je skuplja od jednog prolaza. Od kog broja upita se isplati, izračunato je u poređenju.</p>`],
      ["Detalji u Rustu", `<ul><li><code>new(words_dict: Vec&lt;String&gt;)</code> prima vlasništvo, pa se spisak ne kopira, nego se samo premesti u strukturu. Vidi ${concept("impl-i-metode", "impl i metode")}.</li>
        <li><code>shortest</code> prima <code>&amp;self</code>: upiti ne menjaju strukturu, pa bi smeli da idu i iz više niti.</li></ul>`],
    ],
  };

  // ---------- 2. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "2. Dva pokazivača", name: "Dva pokazivača", file: "two_pointers", technique: ["Inverted index", "Two pointers"], title: "Zapiši mesta, pa hodaj kroz dva spiska", height: HEIGHT,
    time: "O(m + n)", space: "O(N)",
    lead: "Priprema za svaku reč zapiše gde stoji. Upit uzme dva spiska mesta i prolazi ih uporedo: uvek se pomera onaj na manjem mestu. Dužine ta dva spiska su m i n, a m je manja.",
    pro: "Upit gleda samo mesta traženih reči; najbrže kad su obe približno jednako česte", con: "Čita i ceo duži spisak, ma koliko drugi bio kratak",
    why: [["Prednost", "Korak je jedno poređenje i jedno povećanje; brži se teško može napisati."], ["Mana", "Za m = 3 i n = 15.000 pogleda skoro svih 15.000 mesta."]],
    frames({ words, queries }) {
      const f = building(words, true), out = [];
      queries.forEach(([a, b], q) => {
        const A = placesOf(words, a), B = placesOf(words, b);
        let i = 0, j = 0, best = null, steps = 0;
        const look = (hit) => ({ [a]: A.map((_, k) => (k < i ? "dim" : k === i ? (hit ? "found" : "active") : "idle")), [b]: B.map((_, k) => (k < j ? "dim" : k === j ? (hit ? "found" : "compare") : "idle")) });
        f.push({ q, out: [...out], on: [a, b], best, steps, hl: [lookup], say: `Upit ${code(`${a}, ${b}`)}. Iz mape se uzmu dva spiska, dužina ${A.length} i ${B.length}. Ostale reči se ne gledaju.` });
        while (i < A.length && j < B.length) {
          const d = Math.abs(A[i] - B[j]), better = best == null || d < best, left = A[i] < B[j];
          if (better) best = d;
          steps++;
          f.push({ q, out: [...out], on: [a, b], pair: [A[i], B[j]], hit: better, look: look(better), best, steps, hl: ["best = best.min((a[i] - b[j]).abs());", left ? "i += 1;" : "j += 1;"], say: `|${A[i]} − ${B[j]}| = ${d}${better ? ", najmanje do sada" : ""}. ${steps === 1 && q === 0 ? `Napušta se manje mesto, ${Math.min(A[i], B[j])}: sve što u drugom spisku tek dolazi od njega je još dalje.` : `Napušta se ${Math.min(A[i], B[j])}.`}` });
          if (left) i++; else j++;
        }
        out.push(best);
        f.push({ q, out: [...out], on: [a, b], look: look(false), best, steps, done: true, hl: ["while i < a.len() && j < b.len() {"], say: `Jedan spisak je potrošen. Odgovor je ${best}, posle ${steps} ${plural(steps, "koraka", "koraka", "koraka")} za spiskove od ${A.length} i ${B.length} ${plural(B.length, "mesta", "mesta", "mesta")}.` });
      });
      f.push({ out: [...out], answer: [...out], hl: ["pub fn shortest"], say: `Odgovori: <b>${listed(out)}</b>. Spisak reči je pročitan jednom, u pripremi, a upiti su gledali samo svoja dva reda.` });
      return f;
    },
    draw: withIndex,
    article: [
      ["Ideja", `<p>Priprema pravi ${concept("invertovani-indeks", "invertovani indeks")}: umesto „na mestu 7 je reč luk“ piše „luk je na mestima 0, 1, 7…“. Upit je tada drugi deo rešenja <a href="../leetcode_0243_shortest_word_distance/index.html#dva_spiska">zadatka 243 sa dva spiska</a>, bez čitanja reči.</p>`],
      ["Zašto je tačno", `<p>Kad je <code>a[i]</code> manje od <code>b[j]</code>, svi preostali članovi drugog spiska su još veći, dakle dalji. Mesto <code>a[i]</code> je sa <code>b[j]</code> dalo najbolje što je preostalo i sme da se napusti. Isto važi u obrnutom slučaju. Vidi ${concept("dva-pokazivaca", "Dva pokazivača")}.</p>`],
      ["Složenost", `<p><b>Upit, O(m + n)</b>, jer svaki korak napusti jedno mesto. <b>Pravljenje, O(N)</b> u proseku, uz heš za svaku reč. <b>Memorija, O(N)</b>: svako mesto spiska je zapisano tačno jednom, po 4 bajta, i još jedan ključ za svaku različitu reč.</p>`],
      ["Gde se gubi vreme", `<p>U početnom primeru reč <code>so</code> ima dva mesta, a <code>luk</code> devet. Pokazivač prolazi mesta 7, 8, 9, 10, 11, 12 jedno po jedno, iako je iz dva pogleda jasno da su sva levo od 14. Sledeća dva rešenja preskaču baš takve delove.</p>`],
      ["Zamka: mesto uz svaku reč, ne kopija reči", `<p>U mapi je svaka reč jednom, kao ključ. Česta greška je da se čuvaju parovi (reč, mesto) i da se posle sortiraju. To je i sporije i nepotrebno: redosled čitanja već daje uređene spiskove.</p>`],
      ["Detalji u Rustu", `<ul><li><code>words_dict.into_iter()</code> predaje svaku reč mapi, pa se tekst ne kopira. Ponovljena reč se odmah oslobodi.</li>
        <li>${concept("or-default", "or_default")} napravi prazan <code>Vec</code> kad ključa nema, i vrati vezu ka njemu.</li>
        <li><code>self.places[&amp;word1]</code> prekida program ako reči nema. Zadatak garantuje da postoji; inače bi išlo <code>get</code>.</li></ul>`],
    ],
  };

  // ---------- 3. binarna pretraga ----------
  const binary = {
    id: "binarna_pretraga", tab: "3. Binarna pretraga", name: "Binarna pretraga", file: "binary_search", technique: ["Inverted index", "Binary search"], title: "Kraći spisak pita, duži se polovi", height: HEIGHT,
    time: "O(m log n)", space: "O(N)",
    lead: "Prolazi se samo kroz kraći spisak. Za svako njegovo mesto se u dužem polovljenjem nađe gde bi ono stajalo. Najbliža su samo dva suseda te granice.",
    pro: "Kad je jedan spisak kratak, drugi se skoro i ne čita", con: "Kad su oba duga, polovi se iznova za svako mesto, i to je sporije od običnog hoda",
    why: [["Prednost", "Za m = 3 i n = 15.000 je dovoljno četrdesetak poređenja."], ["Mana", "Svaka pretraga kreće od celog spiska, iako se zna da je granica desno od prethodne."]],
    frames({ words, queries }) {
      const f = building(words, false), out = [];
      queries.forEach(([a, b], q) => {
        const swap = placesOf(words, a).length > placesOf(words, b).length, [s, l] = swap ? [b, a] : [a, b], S = placesOf(words, s), L = placesOf(words, l);
        let best = null, steps = 0;
        const look = (k, fn) => ({ [s]: S.map((_, x) => (x < k ? "dim" : x === k ? "active" : "idle")), [l]: L.map((_, x) => fn(x)) });
        f.push({ q, out: [...out], on: [s, l], best, steps, hl: ["let (short, long) ="], say: `Upit ${code(`${a}, ${b}`)}. Kraći spisak je ${code(s)} (${S.length}), a polovi se ${code(l)} (${L.length}).${q === 0 && S.length < L.length ? " Obrnuto bi bilo tačno, ali sa više pretraga." : ""}` });
        S.forEach((place, k) => {
          let lo = 0, hi = L.length;
          while (lo < hi) {
            const m = (lo + hi) >> 1, less = L[m] < place, [plo, phi] = [lo, hi];
            steps++;
            f.push({ q, out: [...out], on: [s, l], at: null, pair: [place, L[m]], look: look(k, (x) => (x === m ? "compare" : x < plo || x >= phi ? "dim" : "idle")), best, steps, hl: ["let at = long.partition_point(|&p| p < place);"], say: `Traži se granica za mesto ${place}${k && plo === 0 && phi === L.length ? ", opet u celom spisku" : ""}. Sredina je ${L[m]}: ${less ? `manje od ${place}, pa je granica desno` : `nije manje od ${place}, pa je granica tu ili levo`}.` });
            if (less) lo = m + 1; else hi = m;
          }
          const near = [lo > 0 ? L[lo - 1] : null, lo < L.length ? L[lo] : null], ds = near.map((v) => (v == null ? null : Math.abs(v - place))), d = Math.min(...ds.filter((v) => v != null)), better = best == null || d < best;
          if (better) best = d;
          f.push({ q, out: [...out], on: [s, l], at: lo, set: true, pair: [place, near[ds.indexOf(d)]], hit: better, look: look(k, (x) => (x === lo || x === lo - 1 ? (better && Math.abs(L[x] - place) === d ? "found" : "compare") : "dim")), best, steps, hl: [...(lo > 0 ? ["best = best.min(place - long[at - 1]);"] : []), ...(lo < L.length ? ["best = best.min(long[at] - place);"] : [])], say: `Levo od ${place} je ${near[0] ?? "ništa"}, desno ${near[1] ?? "ništa"}. Najbliže je na rastojanju ${d}.${better ? " Najmanje do sada." : ""}${k === 0 && q === 0 ? " Sva ostala mesta su iza ta dva, pa ne mogu da budu bliža." : ""}` });
        });
        out.push(best);
        f.push({ q, out: [...out], on: [s, l], best, steps, done: true, hl: ["for &place in short {"], say: `Kraći spisak je potrošen. Odgovor je ${best}, posle ${steps} ${plural(steps, "poređenja", "poređenja", "poređenja")} mesta.` });
      });
      f.push({ out: [...out], answer: [...out], hl: ["pub fn shortest"], say: `Odgovori: <b>${listed(out)}</b>.` });
      return f;
    },
    draw: withIndex,
    article: [
      ["Ideja", `<p>Za jedno mesto p je pitanje jednostavno: šta mu je u drugom spisku najbliže? Spisak je uređen, pa ${concept("binarna-pretraga", "binarna pretraga")} nađe granicu između manjih i većih. Najbliži je ili poslednji manji ili prvi veći.</p>
        <p>Broj pitanja je dužina jednog spiska, a cena pitanja logaritam drugog. Zato pita <b>kraći</b>.</p>`],
      ["Zašto je tačno", `<p>Najbliži par sadrži neko mesto iz kraćeg spiska. Kad petlja dođe do njega, uporedi ga sa oba suseda granice, a svi ostali su od suseda dalji. Nijedan par zato ne može da bude bliži od nađenog.</p>`],
      ["Zamka: samo jedan sused", `<p>${concept("partition-point", "partition_point")} vraća mesto prvog koji <b>nije manji</b>. Lako je uporediti samo njega i zaboraviti levog. Tada bi za mesto 14 i spisak <code>…12, 15</code> odgovor bio tačan, a za <code>…13, 16</code> pogrešan. Uz to levi ne postoji kad je granica 0, a desni kad je na kraju, pa oba imaju svoj uslov.</p>`],
      ["Složenost", `<p><b>Upit, O(m log n).</b> Za m = 3 i n = 15.000 to je oko 3 · 14 = 42 poređenja umesto 15.000. Ali za m = n = 10.000 je oko 140.000, prema 20.000 kod dva pokazivača. Rešenje dakle nije uvek bolje od prethodnog. <b>Memorija, O(N)</b> za indeks.</p>`],
      ["Šta ostaje neiskorišćeno", `<p>Mesta kraćeg spiska rastu, pa rastu i granice. Pretraga za drugo mesto ipak kreće od celog spiska, kao da se o prvom ništa ne zna. Sledeće rešenje tu grešku ispravlja.</p>`],
      ["Detalji u Rustu", `<ul><li>Animacija polovi na uobičajen način. Biblioteka sredinu bira malo drugačije, pa broj poređenja može da se razlikuje za jedan ili dva. Granica je ista.</li>
        <li><code>let (short, long) = if … { (a, b) } else { (b, a) }</code> samo zameni imena veza; spiskovi se ne pomeraju.</li></ul>`],
    ],
  };

  // ---------- 4. skokovi ----------
  const gallop = {
    id: "skokovi", tab: "4. Skokovi", name: "Skokovi", file: "galloping", best: true, technique: ["Inverted index", "Exponential search"], title: "Kroz duži spisak skokovima 1, 2, 4, 8", height: HEIGHT,
    time: "O(m log(1 + n/m))", space: "O(N)",
    lead: "Kao binarna pretraga, ali se u dužem spisku pamti dokle se stiglo. Odatle se skače sve dalje, 1, 2, 4, 8 mesta, dok se granica ne preskoči, pa se polovi samo poslednji skok.",
    pro: "Kratki spiskovi kao kod binarne pretrage, a za dugačke nikad gore od reda m + n", con: "Kad su obe reči jednako česte, sporije je od dva pokazivača",
    why: [["Zašto je izabrano", "Jedino ima najbolju složenost za svaki odnos dužina: za nejednake kao binarna pretraga, za jednake linearno."], ["Ključ", "Cena pretrage zavisi od toga koliko je granica daleko, a ne od dužine spiska."]],
    frames({ words, queries }) {
      const f = building(words, false), out = [], JUMP = "while jump <= rest.len() && rest[jump - 1] < place {", HALF = "at += low + rest[low..high].partition_point(|&p| p < place);";
      let explained = false, halved = false;
      queries.forEach(([a, b], q) => {
        const swap = placesOf(words, a).length > placesOf(words, b).length, [s, l] = swap ? [b, a] : [a, b], S = placesOf(words, s), L = placesOf(words, l);
        let best = null, steps = 0, at = 0;
        const look = (k, fn) => ({ [s]: S.map((_, x) => (x < k ? "dim" : x === k ? "active" : "idle")), [l]: L.map((_, x) => fn(x)) });
        const base = () => ({ q, out: [...out], on: [s, l], best, steps, at });
        f.push({ ...base(), hl: ["let mut at = 0;"], say: `Upit ${code(`${a}, ${b}`)}. Kraći spisak je ${code(s)} (${S.length}), duži ${code(l)} (${L.length}). ${q === 0 ? `${code("at")} pamti dokle se u dužem stiglo, i nikad se ne vraća.` : "U dužem se kreće od početka."}` });
        for (let k = 0; k < S.length; k++) {
          const place = S[k], n = L.length - at;
          let jump = 1;
          for (;;) {
            if (jump > n) { f.push({ ...base(), look: look(k, (x) => (x < at + (jump >> 1) ? "dim" : "idle")), pair: [place], hl: [JUMP], say: `Sledeći skok bi bio iza kraja spiska. Granica je ${n > jump >> 1 ? "u ostatku" : "na samom kraju"}.` }); break; }
            const x0 = at + jump - 1, less = L[x0] < place, from = at + (jump >> 1); steps++;
            f.push({ ...base(), pair: [place, L[x0]], look: look(k, (x) => (x === x0 ? "compare" : x < from ? "dim" : "idle")), hl: less ? [JUMP, "jump *= 2;"] : [JUMP], say: `Mesto ${place}${k && jump === 1 ? `, od dela dokle se stiglo` : ""}, skok ${jump}: ${L[x0]} ${less ? `je manje od ${place}, pa se skok udvostručuje` : `nije manje od ${place}. Skakanje staje`}.${!explained && less && jump === 4 ? " I preskočeno mesto pre njega je manje, pa se ne gleda." : ""}` });
            if (less && jump === 4) explained = true;
            if (!less) break;
            jump *= 2;
          }
          let lo = jump >> 1, hi = Math.min(jump - 1, n);
          while (lo < hi) {
            const m = (lo + hi) >> 1, less = L[at + m] < place, [plo, phi] = [lo, hi]; steps++;
            f.push({ ...base(), pair: [place, L[at + m]], look: look(k, (x) => (x === at + m ? "compare" : x < at + plo || x >= at + phi ? "dim" : "idle")), hl: [HALF], say: `${halved ? "Polovi se poslednji skok" : `Granica je između poslednja dva skoka, i samo se taj deo polovi: ${phi - plo} ${plural(phi - plo, "mesto", "mesta", "mesta")} umesto ${L.length}`}. ${L[at + m]} ${less ? "je manje" : "nije manje"} od ${place}.` });
            halved = true;
            if (less) lo = m + 1; else hi = m;
          }
          at += lo;
          const near = [at > 0 ? L[at - 1] : null, at < L.length ? L[at] : null], ds = near.map((v) => (v == null ? null : Math.abs(v - place))), d = Math.min(...ds.filter((v) => v != null)), better = best == null || d < best, last = at === L.length, here = at;
          if (better) best = d;
          f.push({ ...base(), set: true, pair: [place, near[ds.indexOf(d)]], hit: better, look: look(k, (x) => (x === here || x === here - 1 ? (better && Math.abs(L[x] - place) === d ? "found" : "compare") : x < here ? "dim" : "idle")), hl: [...(at > 0 ? ["best = best.min(place - long[at - 1]);"] : []), last ? "break;" : "best = best.min(long[at] - place);"], say: `Levo od ${place} je ${near[0] ?? "ništa"}, desno ${near[1] ?? "ništa"}. Najbliže je na rastojanju ${d}.${better ? " Najmanje do sada." : ""}${last && k < S.length - 1 ? " Desno nema više ničega. Preostala mesta kraćeg spiska su još dalje, pa se petlja prekida." : ""}` });
          if (last) break;
        }
        out.push(best);
        f.push({ ...base(), done: true, hl: ["for &place in short {"], say: `Odgovor je ${best}, posle ${steps} ${plural(steps, "poređenja", "poređenja", "poređenja")} mesta.` });
      });
      f.push({ out: [...out], answer: [...out], hl: ["pub fn shortest"], say: `Odgovori: <b>${listed(out)}</b>. Na ovako kratkim spiskovima je ušteda mala. Kad jedan ima 15.000 mesta, a drugi tri, umesto hiljada koraka je dovoljno nekoliko desetina.` });
      return f;
    },
    draw: withIndex,
    article: [
      ["Ideja", `<p>Dva pokazivača se kreću samo napred, ali korak po korak. Binarna pretraga preskače, ali svaki put kreće ispočetka. ${concept("eksponencijalna-pretraga", "Eksponencijalna pretraga")} spaja oba: kreće odakle je stala, i skače sve većim skokovima.</p>
        <p>Od mesta <code>at</code> se gledaju članovi na udaljenosti 0, 1, 3, 7, 15… Dok su manji od traženog, sve do njih otpada. Prvi koji nije manji zatvara deo u kom je granica.</p>`],
      ["Zašto je tačno", `<p>Pre svakog mesta <code>place</code> važi: svi članovi pre <code>at</code> su manji od njega. Važi i posle, jer su sledeća mesta kraćeg spiska samo veća. Skokovi ne menjaju granicu, samo sužavaju deo u kom se traži, i zato je rezultat isti kao kod binarne pretrage celog spiska.</p>
        <p>Prekid petlje je takođe bezbedan. Kad je <code>at</code> na kraju dužeg spiska, najbliži sledećim mestima je opet njegov poslednji član, a oni su od njega sve dalji.</p>`],
      ["Složenost: zašto ni najgori slučaj nije loš", `<p>Ako je granica udaljena g članova, potrebno je oko log g skokova i još toliko polovljenja. Te udaljenosti se sabiraju: sve zajedno ne prelaze n, jer se <code>at</code> ne vraća. Zbir m logaritama je najveći kad su udaljenosti jednake, po n/m. Zato je <b>upit O(m log(1 + n/m))</b>.</p>
        <ul><li>m = 3, n = 15.000: nekoliko desetina poređenja, kao binarna pretraga.</li>
        <li>m = n: logaritam je stalan broj, pa je vreme linearno, kao kod dva pokazivača.</li></ul>
        <p><b>Memorija, O(N)</b> za indeks.</p>`],
      ["Gde se gubi", `<p>Linearno ne znači jednako brzo. Kad su spiskovi iste dužine, granica je skoro uvek na prvom ili drugom članu. Skokovi tada ne preskaču ništa, a petlja i polovljenje se ipak pokrenu za svako mesto. Isprobano je da se prva dva, četiri ili osam članova pregledaju redom. Kod jednakih spiskova to nije pomoglo. Pomaže samo izbor postupka prema odnosu dužina; vidi poređenje.</p>`],
      ["Zamka: skok preko kraja", `<p>Skok sme da pređe kraj spiska, pa uslov <code>jump &lt;= rest.len()</code> stoji <b>ispred</b> čitanja. Gornja granica za polovljenje je zato <code>min(jump − 1, rest.len())</code>. Kad se to zaboravi, program radi na svim primerima u kojima se granica nađe na vreme, a pukne kad je tražena reč posle svih ostalih.</p>`],
      ["Detalji u Rustu", `<ul><li><code>&amp;long[at..]</code> je ${concept("isecak", "isečak")} bez kopiranja. Rezultat pretrage se broji od njegovog početka, pa se dodaje na <code>at</code>.</li>
        <li>Posle petlje je <code>jump / 2</code> broj članova za koje se već zna da su manji. Za <code>jump = 1</code> je to 0, pa prvi krug nije poseban slučaj.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 244, title: "Shortest Word Distance II", difficulty: "Srednje", url: "https://leetcode.com/problems/shortest-word-distance-ii/",
    meta: {
      date: "2026-12-22",
      card: "najblizi-dogadjaj",
      summary: "Struktura nad spiskom reči koja na mnogo upita vraća najmanje rastojanje dve reči.",
      topics: ["Array", "Hash table", "Strings"],
      techniques: ["Binary search", "Brute force", "Exponential search", "Inverted index", "Two pointers"],
      structures: ["HashMap", "Vec"],
      rust: ["impl and methods", "or_default", "partition_point"],
    },
    input: {
      fields: [{ id: "w", label: "reči", size: 56 }, { id: "q", label: "upiti", size: 24 }],
      presets: [
        { label: "Retka i česta reč", values: { w: "luk luk med sir so med caj luk luk luk luk luk luk med so luk", q: "so luk, caj sir" } },
        { label: "LeetCode 1", values: { w: "practice makes perfect coding makes", q: "coding practice, makes coding" } },
        { label: "Obe jednako česte", values: { w: "so luk luk so med luk so so luk", q: "so luk, luk med" } },
        { label: "Retka reč je posle svih", values: { w: "luk luk luk luk luk luk luk luk luk luk luk med sir so med so", q: "so luk" } },
        { label: "Retka reč je pre svih", values: { w: "so med so sir sir luk luk luk luk luk luk luk", q: "luk so, so med" } },
      ],
      parse(v) {
        const words = v.w.toLowerCase().split(/[\s,;"[\]]+/).filter(Boolean);
        if (words.length < 2 || words.length > MAX_N) throw new Error(`reči: za prikaz treba od 2 do ${MAX_N} reči, razdvojenih razmakom.`);
        if (words.some((w) => !/^[a-z]{1,10}$/.test(w))) throw new Error("reči: svaka ima od 1 do 10 slova, od a do z.");
        if (fit(words) < 11) throw new Error("reči: predugačke su za prikaz; uzmi kraće reči ili manje njih.");
        if (kindsOf(words).length > MAX_KINDS) throw new Error(`reči: za prikaz najviše ${MAX_KINDS} različitih.`);
        const queries = v.q.toLowerCase().split(/[,;]/).map((s) => s.trim().split(/\s+/).filter(Boolean)).filter((p) => p.length);
        if (!queries.length || queries.length > MAX_Q) throw new Error(`upiti: od 1 do ${MAX_Q}, razdvojeni zarezom.`);
        for (const p of queries) {
          if (p.length !== 2) throw new Error("upiti: svaki ima tačno dve reči, razdvojene razmakom.");
          for (const w of p) if (!words.includes(w)) throw new Error(`upiti: reč „${w}“ mora da postoji u spisku.`);
          if (p[0] === p[1]) throw new Error("upiti: dve reči moraju da budu različite.");
        }
        return { words, queries };
      },
      random(rnd) {
        const pool = ["so", "luk", "med", "sir", "caj"], n = 2 + Math.floor(rnd() * (MAX_N - 1)), kinds = 2 + Math.floor(rnd() * 4), power = 1 + Math.floor(rnd() * 3);
        // stepen iskrivi učestalosti, pa je jedan spisak često mnogo duži
        const words = range(n).map(() => pool[Math.floor(rnd() ** power * kinds)]), at = Math.floor(rnd() * n);
        words[at] = "so"; words[(at + 1 + Math.floor(rnd() * (n - 1))) % n] = "luk";
        const known = kindsOf(words), queries = range(1 + Math.floor(rnd() * MAX_Q)).map(() => { const i = Math.floor(rnd() * known.length), j = (i + 1 + Math.floor(rnd() * (known.length - 1))) % known.length; return [known[i], known[j]]; });
        return { words, queries };
      },
      /** Nezavisno od scena: na razdaljini d postoji par, a ni na jednoj manjoj ga nema. */
      valid: ({ words, queries }, ans) => ans.length === queries.length && queries.every(([a, b], q) => {
        const has = (d) => words.some((w, i) => (w === a && words[i + d] === b) || (w === b && words[i + d] === a));
        return ans[q] > 0 && has(ans[q]) && !range(ans[q]).some((d) => d > 0 && has(d));
      }),
    },
    scenes: [task, scan, pointers, binary, gallop],
    compare: {
      nLabel: "broj reči u spisku", race: [10, 100, 1000, 10000],
      layouts: [["balanced", "obe reči česte"], ["skewed", "česta i retka"], ["rare", "obe retke"], ["build", "pravljenje strukture"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Prva tri rasporeda mere <b>jedan upit</b> nad gotovom strukturom, a četvrti njeno pravljenje i oslobađanje. „Obe česte“: svaka na trećini mesta. „Česta i retka“: jedna na polovini mesta, druga na tri. „Obe retke“: po tri mesta. Kod pravljenja se svaka reč javlja oko pet puta.",
      verdictTitle: "Izabrano: skokovi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : v < 1e9 ? `${num(Math.round(v / 1e5) / 10)} ms` : `${num(Math.round(v / 1e7) / 100)} s`);
        const N = 30000, Q = 5000, b = at("balanced", N), s = at("skewed", N), c = at("build", N);
        const total = (k, r) => c[k] + Q * r[k], pays = Math.ceil((c.galloping - c.scan) / (b.scan - b.galloping));
        const names = { scan: "prolaz", two_pointers: "dva pokazivača", binary_search: "binarna pretraga" }, kinds = { balanced: "obe česte", skewed: "česta i retka", rare: "obe retke" };
        const lost = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((k) => {
          const rows = bench[l].filter((r) => r.galloping > r[k] * 1.05);
          if (!rows.length) return [];
          const w = rows.reduce((p, r) => (r.galloping / r[k] > p.galloping / p[k] ? r : p));
          return [`<b>${names[k]}</b>, ${kinds[l]}, za n = ${rows.map((r) => num(r.n)).join(", ")}: najviše ${x(w.galloping, w[k])} puta brže (${t(w[k])} prema ${t(w.galloping)})`];
        }));
        return `<p>Najbolja složenost za svaki odnos dužina. Kad je jedna reč česta, a druga retka, upit nad ${num(N)} reči traje ${t(s.galloping)}. Dva pokazivača za isto trebaju ${t(s.two_pointers)}, dakle ${x(s.two_pointers, s.galloping)} puta više.</p>
        <ul><li><b>Najveći zadatak</b>, ${num(N)} reči i ${num(Q)} upita, sa pripremom: kod česte i retke reči ${t(total("galloping", s))}, prema ${t(total("two_pointers", s))} za dva pokazivača i ${t(total("scan", s))} za prolaz.</li>
        <li><b>Zašto ne dva pokazivača:</b> brža su samo kad su obe reči jednako česte: ${t(b.two_pointers)} prema ${t(b.galloping)}. Tu se gubi ${x(b.galloping, b.two_pointers)} puta, a kod nejednakih dobija ${x(s.two_pointers, s.galloping)} puta.</li>
        <li><b>Zašto ne binarna pretraga:</b> za retku reč je jednako dobra, ${t(s.binary_search)}. Ali kad su obe česte traje ${t(b.binary_search)}, dakle ${x(b.binary_search, b.galloping)} puta duže.</li>
        <li><b>Kad se priprema isplati:</b> indeks za ${num(N)} reči košta ${t(c.galloping)}. Prema prolazu se vrati posle oko ${num(pays)} upita, i to u rasporedu koji mu najmanje odgovara.</li>
        <li><b>Gde je nešto drugo brže:</b> ${lost.length ? `${lost.join("; ")}.` : "nigde za više od 5 %."}</li></ul>`;
      },
      article: [
        ["Ko šta čita", `
          <table><thead><tr><th>rešenje</th><th>priprema</th><th>upit</th><th>m = 3, n = 15.000</th><th>m = n = 10.000</th></tr></thead><tbody>
          <tr><td>prolaz</td><td>ništa</td><td>ceo spisak reči</td><td>30.000 reči</td><td>30.000 reči</td></tr>
          <tr><td>dva pokazivača</td><td>indeks</td><td>oba spiska mesta</td><td>do 15.000 mesta</td><td>do 20.000 mesta</td></tr>
          <tr><td>binarna pretraga</td><td>indeks</td><td>m puta log n</td><td>oko 42</td><td>oko 140.000</td></tr>
          <tr><td>skokovi</td><td>indeks</td><td>m puta log(1 + n/m)</td><td>do oko 80</td><td>nekoliko desetina hiljada</td></tr></tbody></table>
          <p>Skokovi za jednu retku reč prave nešto više poređenja od binarne pretrage, jer se do granice ide i skokovima i polovljenjem. Dobijaju čim retkih mesta ima više.</p>`],
        ["Izbor prema odnosu dužina", `
          <p>Dužine oba spiska se znaju pre nego što upit krene. Zato može da se bira: dok je duži spisak manje od triput duži, dva pokazivača, a inače skokovi. To je izmereno kao <code>by_ratio</code> u <code>bench.json</code>, i u oba slučaja je blizu boljeg od ta dva.</p>
          <p>Na stranici je ostao jedan postupak, jer izbor traži oba tela u istoj strukturi i granicu koja zavisi od računara. U programu kome je ovo najsporije mesto vredi ga dodati. Biblioteke za pretragu teksta rade upravo tako.</p>`],
        ["Zašto priprema toliko košta", `
          <p>Za svaku reč se računa heš, traži ključ i po potrebi povećava spisak. To je mnogo skuplje od običnog čitanja. Priprema se plaća jednom, pa što je upita više, to manje znači. Kad je upit samo jedan, ovo je pogrešan pristup, i zato je zadatak 243 rešen bez mape.</p>`],
        ["Kad se upiti ponavljaju", `
          <p>Odgovor za isti par reči je uvek isti, pa može da se zapamti u drugoj mapi, sa parom kao ključem. LeetCode potpis metode je <code>&amp;self</code>, pa bi za to trebao <code>RefCell</code>. To je dodatak uz bilo koje rešenje, a ne drugi pristup.</p>`],
        ["Isti posao u pretraživačima", `
          <p>Pretraživač teksta za svaku reč čuva uređen spisak dokumenata u kojima se nalazi. Upit „retka <i>i</i> česta reč“ traži presek ta dva spiska, a skokovi su uobičajen način da se dugi ne čita ceo. Kad se uz dokumente čuvaju i mesta u njima, isti postupak nalazi reči koje stoje blizu jedna druge. Više o tome: ${concept("invertovani-indeks", "Invertovani indeks")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svi odgovori unapred.</b> Tabela za svaki par različitih reči bi dala upit O(1). Ali 30.000 različitih reči ima 450 miliona parova, a po 4 bajta je to 1,8 GB. Prolazi samo kad je različitih reči malo.</li>
          <li><b>Heš tabela mesta</b> umesto uređenog spiska. Kaže da li je neko mesto zauzeto, ali ne i koje je najbliže.</li>
          <li><b>Dve iste reči u upitu.</b> Zadatak ih isključuje. Ovde bi prolaz vratio −1, a ostala tri 0. Šta tada treba raditi, pokazuje <a href="../leetcode_0245_shortest_word_distance_3/index.html">zadatak 245</a>.</li></ul>`],
      ],
    },
  });
})();
