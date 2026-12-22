// Largest Number: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);

  // ---------- račun ----------
  const join = (w) => w.join("");
  const tidy = (s) => (s[0] === "0" ? "0" : s);
  /** Prvo mesto na kome se dva teksta razlikuju, ili -1. */
  const differ = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return i; return -1; };
  /** Svi redosledi istim redom kao u src/permutations.rs. */
  function orders(words) {
    const w = [...words], out = [];
    const go = (at) => {
      if (at === w.length) { out.push([...w]); return; }
      for (let pick = at; pick < w.length; pick++) { [w[at], w[pick]] = [w[pick], w[at]]; go(at + 1); [w[at], w[pick]] = [w[pick], w[at]]; }
    };
    go(0);
    return out;
  }
  /** Nezavisno od scena: najveći zapis među svim redosledima. */
  const largest = (words) => tidy(orders(words).map(join).reduce((a, b) => (b > a ? b : a)));
  const KEY = 18;
  const tape = (w) => w.repeat(KEY).slice(0, KEY);

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  const wordW = (w) => Math.max(44, w.length * 13 + 18);
  /** Brojevi kao kutije, na sredini; ids prate isti broj kroz razne redoslede. */
  const boxes = (key, words, y, state, { h = 42, ids, left } = {}) => {
    const all = words.reduce((s, w) => s + wordW(w) + 10, -10);
    let x = left ?? (W - all) / 2;
    return words.map((w, i) => { const c = mark.cell(key + (ids ? ids[i] : i), x, y, wordW(w), h, w, { size: 19, state: state(i) }); x += wordW(w) + 10; return c; });
  };
  /** Zapis cifru po cifru, da se vidi na kom mestu se dva razlikuju. */
  const DW = 24;
  const digits = (key, s, x, y, state) => [...s].map((c, i) => mark.cell(`${key}${i}`, x + i * DW, y, DW - 2, 30, c, { size: 15, state: state(i) }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najveći broj od zadatih delova", height: 350,
    lead: "Dat je niz nenegativnih brojeva. Poređaj ih tako da, kad se napišu jedan za drugim, daju najveći mogući broj. Rezultat se vraća kao tekst, jer ne mora da stane ni u jedan celobrojni tip.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Brojevi su kartice sa ciframa. Kartica ne sme da se seče ni da se okrene, samo se bira redosled. Od 3, 30, 34 i 9 može da se složi 24 zapisa, a najveći je 934330.</p>
        <p>Svi zapisi imaju isti broj cifara, jer se uvek potroše sve kartice. Zato je veći onaj koji je veći na <b>prvom mestu</b> na kome se razlikuju, baš kao kad se porede dva teksta iste dužine.</p>`],
      ["Zašto običan redosled ne valja", `
        <ul><li><b>Po veličini, opadajuće.</b> 34 je veće od 9, pa dođe ispred. Ali zapis koji počinje sa 3 gubi od svakog koji počinje sa 9.</li>
        <li><b>Po abecedi, opadajuće.</b> Mnogo bolje, jer poredi prve cifre. Greši kad je jedan broj početak drugog: 30 je po abecedi posle 3, pa dođe ispred, i dobije se 303 umesto 330.</li></ul>
        <p>Kratkom broju „nedostaju“ cifre za poređenje. Na njihovom mestu će stajati ono što dođe posle njega, a to azbučni redosled ne gleda.</p>`],
      ["Pravilo koje radi", `
        <p>Dva susedna broja a i b mogu da stoje kao ab ili kao ba. Cifre levo i desno od njih ostaju iste, pa je ceo zapis veći tačno onda kad je veći taj deo. Zato a treba da bude ispred b kad je spoj ab veći od spoja ba.</p>
        <p>Da bi po tom pravilu smelo da se sortira, ono mora da bude dosledno: ako a ide pre b, a b pre c, onda i a mora pre c. To ovde važi, ali nije očigledno. Dokaz je u trećem i četvrtom rešenju.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Od 1 do 100 brojeva</b>, svaki od 0 do 10<sup>9</sup>. Rezultat zato može da ima i preko 900 cifara.</li>
        <li><b>Nema negativnih</b>, pa znak minus ne može da se nađe usred zapisa.</li></ul>`],
      ["Zamka sa nulama", `
        <p>Za <code>[0, 0]</code> spajanje daje „00“, a traži se broj, dakle „0“. Dovoljno je pogledati prvi broj posle sortiranja: ako je najveći među njima nula, sve su nule. Nula u sredini ili na kraju, kao u 100, normalno ostaje.</p>`],
    ],
    frames({ words }) {
      const f = [], n = words.length, total = join(words).length;
      const byValue = [...words].sort((a, b) => b - a), byText = [...words].sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
      const best = [...words].sort((a, b) => (a + b < b + a ? 1 : a + b > b + a ? -1 : 0)), goal = join(best);
      const rows = [["po veličini, opadajuće", byValue], ["po abecedi, opadajuće", byText], ["najveći mogući", best]];
      const gap = (w) => differ(join(w), goal);
      f.push({ rows: [], say: `${n === 1 ? "Jedan broj se može napisati samo na jedan način" : `Od ${n === 2 || n === 3 || n === 4 ? `${n} broja` : `${n} brojeva`} svaki redosled daje zapis od ${total} ${plural(total, "cifre", "cifre", "cifara")}`}. ${n === 1 ? "" : "Pošto su svi iste dužine, odlučuje prva cifra u kojoj se razlikuju."}` });
      f.push({ rows: rows.slice(0, 1), say: `Prvi pokušaj: najveći broj napred. Dobija se ${code(join(byValue))}. ${gap(byValue) < 0 ? "Ovde je to slučajno tačno." : `To nije najveće: na ${gap(byValue) + 1}. mestu može da stoji ${goal[gap(byValue)]}, a ne ${join(byValue)[gap(byValue)]}. Bitne su početne cifre, a ne veličina broja.`}` });
      f.push({ rows: rows.slice(0, 2), say: `Drugi pokušaj: poredi brojeve kao tekst, cifru po cifru sleva. Dobija se ${code(join(byText))}. ${gap(byText) < 0 ? "Ovde je tačno, ali ne važi uvek: 3 i 30 bi složio kao 303, a 330 je veće." : `${gap(byText) > gap(byValue) ? "Bliže je, ali" : "Ni to nije najveće:"} na ${gap(byText) + 1}. mestu i dalje može bolje. Broj koji je početak drugog broja po abecedi uvek ispadne manji.`}` });
      // Prvi susedni par koji bi trebalo obrnuti; ako ga nema, prva dva broja iz najboljeg redosleda.
      let pair = null;
      for (const order of [byText, byValue]) for (let i = 0; i + 1 < n && !pair; i++) if (order[i] + order[i + 1] < order[i + 1] + order[i]) pair = [order[i + 1], order[i]];
      if (!pair && n > 1) pair = [best[0], best[1]];
      if (pair) {
        const [a, b] = pair, same = a + b === b + a;
        f.push({ rows: rows.slice(0, 2), pair, say: `Pogledaj samo dva suseda, ${code(a)} i ${code(b)}. Kakav god bio ostatak, oni su negde kao ${code(a + b)} ili kao ${code(b + a)}.` });
        f.push({ rows: rows.slice(0, 2), pair, verdict: true, say: same ? `Ta dva spoja su jednaka, pa je njihov međusobni redosled nebitan.` : `${code(a + b)} je veće od ${code(b + a)}. Cifre levo i desno od ovog para se zamenom ne menjaju, pa svaki zapis u kome je ${code(b)} neposredno ispred ${code(a)} može da se popravi. Pravilo: a ide pre b kad je spoj ab veći od ba.` });
      }
      f.push({ rows, pair, verdict: !!pair, final: true, answer: tidy(goal), say: `Kad nijedan susedni par ne može da se popravi, dobija se ${code(goal)}.${goal[0] === "0" && total > 1 ? " Pošto su sve nule, broj se piše jednom cifrom: 0." : n > 1 ? " Rešenja se razlikuju po tome kako do tog redosleda dolaze." : ""}` });
      return f;
    },
    draw(f, { words }) {
      const goal = largest(words), m = [label("a", 24, 28, "zadati brojevi"), ...boxes("w", words, 40, () => "idle", { left: 24, h: 36 })];
      f.rows.forEach(([name, order], r) => {
        const y = 110 + r * 34, s = join(order), bad = differ(s, join(words.length ? [...words].sort((a, b) => (a + b < b + a ? 1 : -1)) : []));
        m.push(label("r" + r, 24, y, name), ...[...s].slice(0, 20).map((c, i) => mark.cell(`d${r}_${i}`, 236 + i * DW, y - 20, DW - 2, 28, c, { size: 15, state: r === 2 ? "found" : i === bad ? "compare" : bad >= 0 && i > bad ? "dim" : "idle" })));
        if (s.length > 20) m.push(mark.text("more" + r, 236 + 20 * DW + 4, y, "…", { size: 15 }));
      });
      if (f.pair) {
        const [a, b] = f.pair, w = (a.length + b.length) * DW, same = a + b === b + a;
        const spoj = (key, s, x, cut, state) => [mark.text(key + "t", x + w / 2, 232, key === "ab" ? `${a} pa ${b}` : `${b} pa ${a}`, { anchor: "middle", cls: "label", size: 14 }), ...digits(key, s, x, 244, (i) => state(i, cut))];
        m.push(...spoj("ab", a + b, W / 2 - w - 40, a.length, (i, cut) => (f.verdict ? "found" : i < cut ? "active" : "seen")),
          ...spoj("ba", b + a, W / 2 + 40, b.length, (i, cut) => (f.verdict ? (same ? "found" : "compare") : i < cut ? "seen" : "active")));
        if (f.verdict) m.push(mark.text("sign", W / 2, 266, same ? "=" : ">", { anchor: "middle", cls: "strong", size: 24 }));
      }
      if (f.final) m.push(center("ans", 328, `odgovor: ${goal}`, goal.length > 24 ? 15 : 19));
      return m;
    },
  };

  // ---------- 1. svi redosledi ----------
  const brute = {
    id: "permutacije", tab: "1. Svi redosledi", name: "Svi redosledi", file: "permutations", title: "Isprobaj svaki redosled i zadrži najveći zapis", height: 330,
    time: "O(n · n!)", space: "O(n)",
    lead: "Na prvo mesto redom dolazi svaki broj, na drugo svaki preostali, i tako do kraja. Svaki gotov redosled se spoji u tekst i uporedi sa najboljim do sada.",
    pro: "Ne treba nikakvo pravilo ni dokaz; služi kao provera ostalih", con: "Za 10 brojeva 3,6 miliona redosleda, a zadatak dozvoljava 100 brojeva",
    why: [["Prednost", "Po definiciji je tačno: gleda sve što je moguće."], ["Mana", "Već za petnaestak brojeva traje predugo, pa ne poštuje ograničenja zadatka."]],
    article: [
      ["Ideja", `
        <p>Doslovno čitanje zadatka: od svih redosleda izaberi onaj koji daje najveći zapis. Redosledi se prave ${concept("vracanje-unazad", "vraćanjem unazad")}. Na mesto <code>at</code> se zamenom dovede jedan od preostalih brojeva, rekurzija popuni ostatak, pa se zamena poništi.</p>`],
      ["Zašto smeju da se porede tekstovi", `
        <p>Tekst „9“ je po abecedi posle teksta „34“, iako je broj manji. Ovde to ne smeta, jer svi zapisi imaju <b>istu dužinu</b>. Za brojeve iste dužine azbučni i brojčani redosled se poklapaju, jer odlučuje prva različita cifra, a ona je na najvrednijem mestu.</p>
        <p>Poređenje brojeva ovde i ne bi moglo: rezultat može da ima 900 cifara.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · n!):</b> redosleda je n!, a svaki se spaja u tekst dužine srazmerne broju n (brojevi imaju najviše deset cifara). Za 8 brojeva je to 40.320 redosleda, za 10 već 3,6 miliona, a za 100 broj sa 158 cifara.</p>
        <p><b>Memorija, O(n):</b> radni raspored, dva zapisa i dubina rekurzije.</p>`],
      ["Gde se gubi posao", `
        <p>Kad je na početku 3, a postoji 9, nijedan nastavak ne može da pobedi, a postupak ih ipak sve prođe. ${concept("odsecanje", "Odsecanje")} bi tu pomoglo, ali brojevi sa istim početkom (3, 30, 33, 34) ostaju, pa najgori slučaj ostaje isti. Pravi izlaz je uvideti da o dva broja može da se odluči bez gledanja ostalih.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>arrange</code> je obična funkcija unutar funkcije, a ne zatvorenje: zatvorenje ne može samo sebe da pozove po imenu. Zato sve što joj treba dobija kroz parametre.</li>
        <li><code>words.swap(pick, at)</code> posle povratka je obavezno. Bez njega bi sledeći izbor krenuo od pomešanog rasporeda, pa bi se neki redosledi ponovili, a neki izostali.</li>
        <li><code>words.concat()</code> spaja sve tekstove jednim zauzimanjem memorije, jer ukupnu dužinu izračuna unapred.</li></ul>`],
    ],
    frames({ words }) {
      const all = orders(words), f = [];
      let best = "", skipped = 0;
      f.push({ order: words, best, k: 0, hl: ["arrange(&mut words, 0, &mut best);"], say: `${all.length === 1 ? "Postoji samo jedan redosled" : `Redosleda je ${words.map((_, i) => words.length - i).join(" · ")} = ${all.length}`}. Najbolji zapis je na početku prazan tekst, manji od svakog drugog.` });
      all.forEach((o, i) => {
        const s = join(o), better = s > best;
        if (!better && i >= 6) { skipped++; return; }
        const at = best ? differ(s, best) : -1, old = best;
        if (better) best = s;
        f.push({ order: o, joined: s, best: old, at, better, k: i + 1, hl: [better ? "*best = joined;" : "let joined = words.concat();"], say: `${skipped ? `(Preskočeno bez poboljšanja: ${skipped}.) ` : ""}${!old ? `Prvi redosled daje ${code(s)}, i za sada je najbolji jer drugih nema.` : at < 0 ? `${code(s)} je isto kao najbolji do sada, pa se ništa ne menja.` : `${code(s)} i ${code(old)} se prvi put razlikuju na ${at + 1}. mestu: ${s[at]} ${better ? "&gt;" : "&lt;"} ${old[at]}. ${better ? "Ovaj je bolji." : "Ostaje stari."}`}` });
        skipped = 0;
      });
      const w = tidy(best);
      f.push({ order: all.find((o) => join(o) === best), best, k: all.length, done: true, answer: w, hl: ["if best.starts_with('0') {"], say: `${skipped ? "Od preostalih nijedan nije bolji. " : ""}Pregledano je svih ${all.length}. Najveći zapis je ${code(best)}${w !== best ? ", a pošto počinje nulom, sve su nule i vraća se 0" : ""}.` });
      return f;
    },
    draw(f, { words }) {
      const all = orders(words).length, len = join(words).length, x = (W - len * DW) / 2;
      const m = [label("k", 24, 28, `redosled ${f.k} od ${all}`, { size: 15 }), ...boxes("w", f.order, 48, () => (f.done ? "found" : f.k ? "active" : "idle"))];
      if (f.joined) m.push(label("jl", 24, 138, "ovaj zapis"), ...digits("j", f.joined, x, 148, (i) => (i === f.at ? (f.better ? "found" : "compare") : f.at >= 0 && i > f.at ? "dim" : "idle")));
      m.push(label("bl", 24, 218, "najbolji do sada"));
      if (f.best) m.push(...digits("b", f.best, x, 228, (i) => (f.done ? "found" : i === f.at ? (f.better ? "compare" : "found") : f.at >= 0 && i > f.at ? "dim" : "seen")));
      else m.push(mark.cell("none", W / 2 - 60, 228, 120, 30, "prazan", { size: 14, state: "ghost" }));
      if (f.better || f.done) m.push(center("r", 304, f.done ? `odgovor: ${tidy(f.best)}` : "novi najbolji", 17));
      return m;
    },
  };

  // ---------- umetanje, zajedničko za oba poređenja spojeva ----------
  /**
   * Za kratke nizove Rust sortira umetanjem: novi broj se poredi sa levim susedom dok god treba ispred
   * njega. `a` je novi broj, `b` levi sused. Vraća korake { ids, at, a, b, swap }.
   */
  function insertion(words) {
    const ids = words.map((_, i) => i), out = [];
    for (let i = 1; i < ids.length; i++) for (let j = i; j > 0; j--) {
      const a = words[ids[j]], b = words[ids[j - 1]], swap = a + b > b + a;
      out.push({ ids: [...ids], at: j, a, b, swap });
      if (!swap) break;
      [ids[j - 1], ids[j]] = [ids[j], ids[j - 1]];
      out.push({ ids: [...ids], at: j - 1, a, b, moved: true });
    }
    return { steps: out, ids };
  }
  const line = (f, words) => boxes("w", f.ids.map((i) => words[i]), 48, (i) => (f.done ? "found" : f.at == null ? "idle" : f.moved ? (i === f.at ? "active" : i === f.at + 1 ? "seen" : "idle") : i === f.at ? "active" : i === f.at - 1 ? "compare" : "idle"), { ids: f.ids });
  const answerFrame = (words, ids, extra) => { const s = join(ids.map((i) => words[i])); return { ids, done: true, answer: tidy(s), s, ...extra }; };

  // ---------- 2. spoj kao tekst ----------
  const text = {
    id: "tekst", tab: "2. Spoj kao tekst", name: "Spoj kao tekst", file: "join_as_text", title: "Sortiraj tako što uporediš „ab“ i „ba“", height: 330,
    time: "O(n log n)", space: "O(n)",
    lead: "Za svaka dva broja se naprave oba spoja, i broj ide napred ako je spoj u kome je prvi veći. Sortiranje radi ostalo.",
    pro: "Pravilo iz zadatka, prepisano u kod bez ikakvog računa", con: "Dva nova teksta za svako poređenje: najsporije sortiranje od tri",
    why: [["Prednost", "Radi za brojeve proizvoljne dužine, i očigledno je šta se poredi."], ["Mana", "Svako poređenje dvaput zauzima i oslobađa memoriju."]],
    article: [
      ["Ideja", `
        <p>Pravilo iz prvog taba postaje funkcija za poređenje: a ide pre b ako je spoj ab veći od spoja ba. Sve ostalo radi <code>${concept("sort-by", "sort_by")}</code>, koji poredak dobija spolja i ne zanima ga odakle dolazi. Tehnika je objašnjena na strani ${concept("sortiranje-po-spoju", "Sortiranje po spoju")}.</p>`],
      ["Zašto je rezultat najveći", `
        <p>Pretpostavi da u najvećem zapisu negde stoji b neposredno ispred a, a spoj ab je veći od ba. Kad ta dva zamene mesta, levi i desni deo zapisa ostaju isti, a sredina poraste. Dobijen je veći zapis, što je nemoguće, jer je onaj već bio najveći. U najvećem zapisu dakle nijedan susedni par nije naopako, a to je upravo sortiran niz.</p>`],
      ["Zašto pravilo sme da se koristi za sortiranje", `
        <p>Sortiranje ne poredi svaka dva broja. Kad zna da a ide pre b i b pre c, zaključi da a ide pre c. Kod pravila koje gleda parove to ne mora da važi: papir, kamen i makaze imaju jasno pravilo za svaki par, a redosled od sva tri ne postoji.</p>
        <p>Ovde važi. Ako a ima p cifara, a b ima q, onda je ab = a · 10<sup>q</sup> + b, a ba = b · 10<sup>p</sup> + a. Nejednakost ab &gt; ba se sređivanjem svodi na a / (10<sup>p</sup> − 1) &gt; b / (10<sup>q</sup> − 1). Sa obe strane je običan broj koji zavisi od samo jednog elementa, a obični brojevi se uvek mogu poređati. Četvrto rešenje taj broj koristi direktno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> poređenja, svako nad tekstom od najviše 20 cifara, što je stalan broj. Za 100 brojeva to je nekoliko stotina poređenja, a svako pravi dva teksta. <b>Memorija, O(n)</b> za tekstove i pomoćni niz stabilnog sortiranja.</p>`],
      ["Zamke", `
        <ul><li><b>Smer.</b> Poredi se <code>b_first.cmp(&amp;a_first)</code>, a ne obrnuto. <code>sort_by</code> slaže od najmanjeg, a ovde najveći treba da bude prvi.</li>
        <li><b>Nule.</b> Bez provere prvog broja <code>[0, 0]</code> daje „00“.</li>
        <li><b>Netačno pravilo.</b> Funkcija koja nije dosledna nije samo pogrešna: dokumentacija kaže da <code>sort_by</code> tada sme da prekine program (<code>panic</code>) ili da ostavi neodređen redosled.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>format!("{a}{b}")</code> pravi nov <code>String</code>. Može i bez njega: <code>b.bytes().chain(a.bytes()).cmp(a.bytes().chain(b.bytes()))</code> poredi iste cifre, a ne zauzima ništa. To je ista ideja, pa nije posebno rešenje.</li>
        <li>Prikaz ide umetanjem, jer tako Rust sortira kratke nizove. Za duže se kombinuje sa spajanjem, ali rezultat je isti za svako ispravno sortiranje.</li></ul>`],
    ],
    frames({ words }) {
      const { steps, ids } = insertion(words), f = [];
      f.push({ ids: words.map((_, i) => i), hl: ["nums.iter().map(i32::to_string).collect();"], say: `Brojevi se prvo pretvore u tekst. Broj se zatim umeće među one levo od sebe: poredi se sa levim susedom i ide ispred njega dok god to daje veći spoj.` });
      steps.forEach((s, k) => {
        const ab = s.a + s.b, ba = s.b + s.a, at = differ(ab, ba);
        if (s.moved) f.push({ ...s, hl: ["b_first.cmp(&a_first)"], say: `${code(s.a)} prelazi ispred ${code(s.b)}.${s.at > 0 ? ` Levo je još ${code(words[s.ids[s.at - 1]])}, pa se poredi i sa njim.` : " Stigao je na početak."}` });
        else f.push({ ...s, ab, ba, diff: at, hl: ["let a_first = format!(\"{a}{b}\");", "let b_first = format!(\"{b}{a}\");"], say: at < 0
          ? `${code(ab)} = ${code(ba)}: spojevi su jednaki, pa ${code(s.a)} ostaje gde jeste.`
          : `${k === 0 ? `Novi broj je ${code(s.a)}, levo od njega je ${code(s.b)}. Dva spoja su iste dužine, pa odlučuje prva različita cifra. ` : ""}${code(ab)} ${s.swap ? "&gt;" : "&lt;"} ${code(ba)}, na ${at + 1}. mestu. ${s.swap ? `${code(s.a)} treba ispred.` : `${code(s.a)} ostaje iza ${code(s.b)}${s.at > 1 ? ", a sa brojevima još levlje se i ne poredi: oni su već ispred njega po pravilu" : ""}.`}` });
      });
      const last = answerFrame(words, ids, { hl: [tidy(join(ids.map((i) => words[i]))) === "0" ? "if words[0] == \"0\" {" : "words.concat()"] });
      last.say = `${last.answer === "0" ? "Na početku je nula, dakle sve su nule, i odgovor je 0." : `Redosled je gotov, pa se brojevi spoje: ${code(last.s)}.`} ${steps.length ? `Za ${steps.filter((s) => !s.moved).length} ${plural(steps.filter((s) => !s.moved).length, "poređenje", "poređenja", "poređenja")} napravljeno je dvaput toliko tekstova.` : ""}`;
      f.push(last);
      return f;
    },
    draw(f, { words }) {
      const m = [label("a", 24, 28, "niz tokom sortiranja"), ...line(f, words)];
      if (f.ab) {
        const x = W / 2 - (f.ab.length * DW) / 2, st = (good) => (i) => (f.diff < 0 ? "seen" : i === f.diff ? (good ? "found" : "compare") : i > f.diff ? "dim" : "seen");
        m.push(label("l1", x - 14, 169, `${f.a} pa ${f.b}`, { anchor: "end" }), ...digits("ab", f.ab, x, 148, st(f.swap)),
          label("l2", x - 14, 219, `${f.b} pa ${f.a}`, { anchor: "end" }), ...digits("ba", f.ba, x, 198, st(!f.swap)),
          center("v", 284, f.diff < 0 ? "spojevi su jednaki" : f.swap ? `${f.a} ide ispred ${f.b}` : `${f.a} ostaje iza ${f.b}`, 17));
      }
      if (f.done) m.push(center("v", 200, f.answer, f.answer.length > 24 ? 18 : 24));
      return m;
    },
  };

  // ---------- 3. spoj kao broj ----------
  const number = {
    id: "brojevi", tab: "3. Spoj kao broj", name: "Spoj kao broj", file: "join_as_number", title: "Isti spojevi, ali izračunati umesto napisani", height: 330,
    time: "O(n log n)", space: "O(n)",
    lead: "Spoj ab je a pomereno ulevo za onoliko mesta koliko b ima cifara, plus b. Poređenje je tada poređenje dva broja, bez ijednog teksta.",
    pro: "Poređenje bez zauzimanja memorije; najbrže za nekoliko brojeva", con: "Stepeni i broj cifara se računaju iznova u svakom poređenju",
    why: [["Prednost", "Za mali niz je brže od izabranog, koje prvo mora da napravi ključeve."], ["Mana", "Isti broj se meri i pomera u svakom poređenju u kome učestvuje."]],
    article: [
      ["Ideja", `
        <p>Napisati 30 iza 3 znači napraviti mesta za dve cifre i upisati 30: 3 · 100 + 30 = 330. Uopšteno, ab = a · 10<sup>q</sup> + b, gde je q broj cifara broja b. Pravilo poređenja je isto kao u prethodnom rešenju, samo se spoj dobija jednim množenjem i jednim sabiranjem.</p>`],
      ["Odakle broj cifara", `
        <p><code>ilog10</code> je ceo deo logaritma: za 30 daje 1, pa je cifara 1 + 1 = 2. Za nulu logaritam ne postoji, i <code>ilog10</code> bi prekinuo program. <code>checked_ilog10</code> vraća <code>None</code>, a <code>unwrap_or(0)</code> to pretvara u jednu cifru, koliko nula i ima.</p>`],
      ["Koliko velik može da bude spoj", `
        <p>Najveći broj u zadatku je 10<sup>9</sup>, sa deset cifara. Najveći spoj je 999.999.999 ispred 1.000.000.000, i to je oko 10<sup>19</sup>. U <code>i64</code> staje do 9,2 · 10<sup>18</sup>, pa bi se tu prelilo. U <code>u64</code> staje do 1,8 · 10<sup>19</sup>, dakle taman dovoljno. Za brojeve sa jednom cifrom više bi trebalo <code>u128</code>.</p>`],
      ["Zašto je poredak dosledan", `
        <p>Poredi se a · 10<sup>q</sup> + b sa b · 10<sup>p</sup> + a. Kad se sve sa a prebaci na jednu stranu: a · (10<sup>q</sup> − 1) prema b · (10<sup>p</sup> − 1). Deljenjem sa oba činioca u zagradi dobija se a / (10<sup>p</sup> − 1) prema b / (10<sup>q</sup> − 1). Tako je „ab &gt; ba“ preslikano na poređenje dva razlomka, od kojih svaki zavisi od samo jednog broja, pa kruga ne može da bude.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> poređenja. Isti red kao kod teksta, ali bez zauzimanja memorije u svakom poređenju. Računanje stepena, <code>pow</code>, je nekoliko množenja. <b>Memorija, O(n)</b> samo za rezultat: sortira se u mestu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>sort_unstable_by</code> ne čuva redosled jednakih. To ovde ne smeta: ako su ab i ba jednaki, rezultat je isti kako god stajali.</li>
        <li><code>a as u64</code> je bezbedno jer su brojevi nenegativni. Za negativan bi <code>as</code> ćutke dao ogroman broj.</li>
        <li><code>nums.iter().map(i32::to_string).collect()</code> pravi pravo <code>String</code>: skupljanje tekstova u tekst ih nadovezuje.</li></ul>`],
    ],
    frames({ words }) {
      const { steps, ids } = insertion(words), f = [];
      f.push({ ids: words.map((_, i) => i), hl: ["nums.sort_unstable_by(|&a, &b| {"], say: `Sortiranje je isto kao u prethodnom rešenju, i poređenja idu istim redom. Menja se samo kako se dolazi do spoja: brojevi ostaju brojevi.` });
      let first = true;
      for (const s of steps) {
        const ab = s.a + s.b, ba = s.b + s.a;
        if (s.moved) { f.push({ ...s, hl: ["b_first.cmp(&a_first)"], say: `${code(s.a)} prelazi ispred ${code(s.b)}.` }); continue; }
        if (first) f.push({ ...s, ab, ba, stage: 1, hl: ["10_u64.pow(x.checked_ilog10().unwrap_or(0) + 1)"], say: `Da bi ${code(s.b)} stalo iza ${code(s.a)}, treba ${s.b.length} ${plural(s.b.length, "prazno mesto", "prazna mesta", "praznih mesta")}: ${s.a} · ${10 ** s.b.length}. U drugom spoju se pomera ${code(s.b)}, za ${s.a.length} ${plural(s.a.length, "mesto", "mesta", "mesta")}.` });
        f.push({ ...s, ab, ba, stage: 2, hl: ["let a_first = a * shift(b) + b;", "let b_first = b * shift(a) + a;"], say: `${first ? "Na nule se doda drugi broj. " : ""}${s.a} · ${10 ** s.b.length} + ${s.b} = ${Number(ab)}, a ${s.b} · ${10 ** s.a.length} + ${s.a} = ${Number(ba)}. ${ab === ba ? "Jednaki su, pa redosled nije bitan." : s.swap ? `Prvi je veći, pa ${code(s.a)} ide ispred.` : `Drugi je veći, pa ${code(s.a)} ostaje iza.`}` });
        first = false;
      }
      const last = answerFrame(words, ids, {}), times = new Map();
      for (const s of steps) if (!s.moved) for (const id of [s.ids[s.at], s.ids[s.at - 1]]) times.set(id, (times.get(id) ?? 0) + 1);
      const [most, count] = [...times].sort((p, q) => q[1] - p[1])[0] ?? [];
      last.hl = [last.answer === "0" ? "if nums[0] == 0 {" : "nums.iter().map(i32::to_string).collect()"];
      last.say = `${last.answer === "0" ? "Prvi broj je nula, pa su sve nule i odgovor je 0." : `Tek sada se pravi tekst, i to jednom: ${code(last.s)}.`}${count > 1 ? ` Broj ${code(words[most])} je učestvovao u ${count} poređenja, i svaki put su mu cifre brojane iznova. To je posao koji sledeće rešenje izbegava.` : ""}`;
      f.push(last);
      return f;
    },
    draw(f, { words }) {
      const m = [label("a", 24, 28, "niz tokom sortiranja"), ...line(f, words)];
      if (f.ab) {
        const w = f.ab.length * DW;
        const block = (key, p, q, x, good) => {
          const s = p + q, done = f.stage === 2;
          return [mark.text(key + "t", x + w / 2, 134, `${p} · ${10 ** q.length}${done ? ` + ${q}` : ""}`, { anchor: "middle", cls: "label", size: 15 }),
            ...[...s].map((c, i) => mark.cell(`${key}1_${i}`, x + i * DW, 146, DW - 2, 28, i < p.length ? c : "0", { size: 15, state: i < p.length ? "active" : "ghost" })),
            ...(done ? [...q].map((c, i) => mark.cell(`${key}2_${i}`, x + (p.length + i) * DW, 180, DW - 2, 28, c, { size: 15, state: "seen" })) : []),
            ...(done ? digits(key + "3", s, x, 216, () => (good ? "found" : "compare")) : [])];
        };
        const same = f.ab === f.ba;
        m.push(...block("p", f.a, f.b, W / 2 - w - 46, f.swap || same), ...block("q", f.b, f.a, W / 2 + 46, !f.swap || same));
        if (f.stage === 2) m.push(mark.text("sign", W / 2, 238, same ? "=" : f.swap ? ">" : "<", { anchor: "middle", cls: "strong", size: 24 }), center("v", 298, same ? "svejedno je" : f.swap ? `${f.a} ide ispred ${f.b}` : `${f.a} ostaje iza ${f.b}`, 17));
      }
      if (f.done) m.push(center("v", 200, f.answer, f.answer.length > 24 ? 18 : 24));
      return m;
    },
  };

  // ---------- 4. ključ ----------
  const ROW = 42, TX = 250;
  const key = {
    id: "kljuc", tab: "4. Ključ po broju", name: "Ključ: ponovljene cifre", file: "repeating_key", best: true, technique: ["Sorting by concatenation"], title: "Ponovi cifre svakog broja, pa sortiraj obične brojeve", height: 340,
    time: "O(n log n)", space: "O(n)",
    lead: "Spoj ab je veći od ba tačno kad je aaa... veće od bbb... Zato svaki broj dobija svoj ključ, cifre ponovljene do 18 mesta, i sortira se po njemu. Parovi više ne trebaju.",
    pro: "Ključ se računa jednom po broju, a poređenje je poređenje dva cela broja", con: "Mora da se dokaže; za nekoliko brojeva pravljenje ključeva košta više nego što donosi",
    why: [["Zašto je izabrano", "Ista složenost kao ostala sortiranja, a od desetak brojeva naviše najbrže."], ["Mana", "Za tri do pet brojeva je sporije od poređenja spojeva kao brojeva."]],
    article: [
      ["Ideja", `
        <p>Kratkom broju za poređenje nedostaju cifre. Koje cifre treba da zamislimo iza 3 da bi poređenje sa 30 i 34 ispalo tačno? Ne nule, jer tada 3 i 30 postanu isti, a ne ni devetke. Odgovor je: <b>opet isti broj</b>. Od 3 nastaje 333..., od 30 nastaje 303030..., od 34 nastaje 343434... Po abecedi je 34, pa 3, pa 30, baš kako treba.</p>`],
      ["Zašto je tačno", `
        <p>Beskonačan zapis 0,343434... je razlomak 34/99, i uopšte 0,aaa... = a / (10<sup>p</sup> − 1), gde je p broj cifara. U prethodna dva rešenja je pokazano da je ab &gt; ba isto što i a / (10<sup>p</sup> − 1) &gt; b / (10<sup>q</sup> − 1). To su baš ova dva beskonačna zapisa. Pravilo za parove i pravilo „sortiraj po ponovljenim ciframa“ su dakle jedno isto pravilo.</p>
        <p>Time je usput dokazano i da je pravilo za parove dosledno: iza njega sve vreme stoji po jedan običan broj za svaki element.</p>`],
      ["Zašto je dovoljno 18 cifara", `
        <p>Zapis je beskonačan, a u <code>u64</code> staje oko 19 cifara. Dva zapisa koji se ponavljaju na p i na q cifara, a slažu se na prvih p + q − 1 mesta, slažu se zauvek (to je poznata teorema o periodičnim nizovima, Fajn i Vilf). Brojevi ovde imaju najviše deset cifara. Za dužine 10 i 9 to je 18 mesta, a kad su dužine jednake, već jedan ceo primerak odlučuje.</p>
        <p>Ako su ključevi jednaki, kao kod 12 i 1212, onda je i ab jednako ba, pa redosled ta dva broja ne menja rezultat.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>, ali skupi deo, pravljenje ključa, radi se n puta, a ne n log n puta. Za 100 brojeva to je 100 ključeva, prema nekoliko stotina poređenja u kojima bi se spojevi pravili iznova. <b>Memorija, O(n)</b> za ključeve i rezultat.</p>`],
      ["Zamke", `
        <ul><li><b>Razlomak kao <code>f64</code>.</b> Ključ a / (10<sup>p</sup> − 1) izgleda kraće, ali <code>f64</code> ima oko 16 cifara. Za 777777787 i 77777778 oba količnika ispadnu isti <code>f64</code>, iako su spojevi različiti.</li>
        <li><b>Ponavljanje do premale dužine.</b> Često se vidi „ponovi do 10 cifara“. Brojevi 111111121 i 11111112 imaju istih prvih deset cifara, 1111111211, i prvi put se razilaze tek na 16. mestu. Sa kraćim ključem bi njihov redosled bio slučajan.</li>
        <li><b>Nula.</b> Njen ključ je nula, najmanji mogući, pa je uvek na kraju. Ako je na početku, sve su nule.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>sort_by_cached_key</code> izračuna svaki ključ tačno jednom i čuva ga u pomoćnom nizu. Običan <code>sort_by_key</code> bi ga računao u svakom poređenju, pa bi glavni dobitak nestao.</li>
        <li><code>${concept("reverse", "Reverse")}</code> okreće poređenje, pa je najveći ključ prvi, bez posebnog <code>reverse()</code> na kraju.</li>
        <li>Petlja u <code>key</code> upisuje primerak po primerak: 34 · 10<sup>16</sup>, pa 34 · 10<sup>14</sup>... Za broj sa pet cifara na kraju ostanu tri mesta, i tu staju samo prve tri cifre.</li></ul>`],
    ],
    frames({ words }) {
      const f = [], n = words.length, at = words.map((_, i) => i);
      f.push({ ids: at, full: 0, hl: ["nums.sort_by_cached_key(|&x| Reverse(key(x)));"], say: `Za svaki broj se pravi ključ od ${KEY} cifara. Dok god ključ nije gotov, broj se ni sa kim ne poredi.` });
      words.forEach((w, i) => {
        const copies = Math.floor(KEY / w.length), rest = KEY % w.length;
        if (i === 0) f.push({ ids: at, full: 0, part: { i, len: w.length }, hl: ["key += x * 10_u64.pow(room);"], say: `Prvi primerak broja ${code(w)} ide na početak ključa. Iza njega je ostalo ${KEY - w.length} praznih mesta, a nule ne smeju tu: sa njima bi 3 i 30 imali isti ključ.` });
        f.push({ ids: at, full: i + 1, now: i, hl: [rest ? "key + x / 10_u64.pow(digits - room)" : "while room >= digits {"], say: `${i === 0 ? "Prazna mesta popunjava isti taj broj, iznova i iznova. " : ""}${code(w)} staje ${copies} ${plural(copies, "put", "puta", "puta")}${rest ? `, a na preostala ${rest} ${plural(rest, "mesto", "mesta", "mesta")} idu samo njegove početne cifre` : ""}.${words.indexOf(w) < i ? " Isti broj, isti ključ." : ""}` });
      });
      const ids = [...at].sort((a, b) => (tape(words[a]) < tape(words[b]) ? 1 : tape(words[a]) > tape(words[b]) ? -1 : a - b));
      f.push({ ids, full: n, sorted: true, hl: ["nums.sort_by_cached_key(|&x| Reverse(key(x)));"], say: n > 1 ? `Sada je to obično sortiranje celih brojeva, od najvećeg ključa. Spojevi se više ne prave.` : `Sa jednim brojem nema šta da se sortira.` });
      for (let k = 0; k + 1 < n; k++) {
        const a = words[ids[k]], b = words[ids[k + 1]], d = differ(tape(a), tape(b));
        f.push({ ids, full: n, sorted: true, pair: k, diff: d, hl: ["Reverse(key(x))"], say: d < 0
          ? `${code(a)} i ${code(b)} imaju isti ključ, a i spojevi su im isti: ${code(a + b)}. Svejedno je ko je prvi.`
          : `${code(a)} je ispred ${code(b)}: ključevi se razilaze na ${d + 1}. mestu, ${tape(a)[d]} > ${tape(b)[d]}. Provera spojem: ${code(a + b)} > ${code(b + a)}.` });
      }
      const last = answerFrame(words, ids, { full: n, sorted: true });
      last.hl = [last.answer === "0" ? "if nums[0] == 0 {" : "nums.iter().map(i32::to_string).collect()"];
      last.say = last.answer === "0" ? "Najveći ključ je nula, pa su svi brojevi nule i odgovor je 0." : `Brojevi se spoje tim redom: ${code(last.s)}. Napravljeno je ${n} ${plural(n, "ključ", "ključa", "ključeva")}, po jedan za svaki broj, koliko god poređenja bilo.`;
      f.push(last);
      return f;
    },
    draw(f, { words }) {
      const m = [label("a", 24, 28, "broj"), label("b", TX, 28, "ključ: prvih 18 cifara")];
      f.ids.forEach((id, r) => {
        const w = words[id], y = 42 + r * ROW, inPair = f.pair === r || f.pair === r - 1, upper = f.pair === r;
        m.push(mark.cell("w" + id, 24, y, 110, 32, w, { size: 18, state: f.done ? "found" : inPair ? (upper ? "active" : "compare") : f.now === id || f.part?.i === id ? "active" : f.full > id ? "seen" : "idle" }));
        const len = f.full > id ? KEY : f.part?.i === id ? f.part.len : 0;
        for (let i = 0; i < KEY; i++) {
          const on = i < len, copy = Math.floor(i / w.length) % 2;
          const state = !on ? "ghost" : inPair && i === f.diff ? (upper ? "found" : "compare") : inPair && f.diff >= 0 && i > f.diff ? "dim" : f.now === id || f.part?.i === id ? (copy ? "seen" : "active") : "idle";
          m.push(mark.cell(`k${id}_${i}`, TX + i * 26, y + 1, 24, 30, on ? tape(w)[i] : "", { size: 14, state }));
        }
      });
      if (f.done) m.push(center("v", 324, `odgovor: ${f.answer}`, f.answer.length > 24 ? 16 : 20));
      return m;
    },
  };

  const NAMES = { permutations: "svi redosledi", join_as_text: "spoj kao tekst", join_as_number: "spoj kao broj" };
  LC.start({
    strict: true,
    number: 179, title: "Largest Number", difficulty: "Srednje", url: "https://leetcode.com/problems/largest-number/",
    meta: {
      date: "2026-12-19",
      card: "samo vežba: nadovezivanje brojeva u najveći zapis je zagonetka; opšta pouka o ključu je na strani Sortiranje po spoju",
      summary: "Poređaj brojeve tako da spojeni daju najveći mogući zapis.",
      topics: ["Lexicographic order", "Array", "Sorting", "Strings"],
      techniques: ["Brute force", "Sorting by concatenation", "Backtracking"],
      structures: ["String", "Vec"],
      rust: ["format!", "join and concat", "Ordering", "Reverse", "sort_by"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 30 }],
      presets: [
        { label: "Jedan je početak drugog", values: { nums: "3, 30, 34, 9" } },
        { label: "LeetCode 1", values: { nums: "10, 2" } },
        { label: "LeetCode 2", values: { nums: "3, 30, 34, 5, 9" } },
        { label: "Same nule", values: { nums: "0, 0, 0" } },
        { label: "Isti ključ: 12 i 1212", values: { nums: "12, 1212, 121" } },
        { label: "Razlika tek na kraju", values: { nums: "43243, 432" } },
      ],
      parse(v) {
        const words = v.nums.split(/[\s,;[\]]+/).filter(Boolean);
        if (words.length < 1 || words.length > 6) throw new Error("Za prikaz treba od 1 do 6 brojeva.");
        for (const w of words) if (!/^\d{1,5}$/.test(w)) throw new Error(`„${w}“: za prikaz treba ceo broj od 0 do 99999.`);
        return { words: words.map((w) => String(Number(w))) };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), kinds = 2 + r(9);
        return { words: Array.from({ length: 1 + r(5) }, () => String(Number(Array.from({ length: 1 + r(4) }, () => r(kinds)).join("")))) };
      },
      valid: ({ words }, ans) => ans === largest(words),
    },
    scenes: [task, brute, text, number, key],
    compare: {
      nLabel: "broj elemenata niza",
      race: [3, 5, 8],
      layouts: [["random", "slučajni brojevi, 1 do 9 cifara"], ["prefix", "isti početak: 3, 33, 3335..."]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi niz. Pravljenje ulaza i oslobađanje memorije se ne mere, a zauzimanje tekstova i pomoćnih nizova da. Svi redosledi se preko 8 brojeva ne mere. Zadatak dozvoljava do 100 brojeva; veće veličine su tu da se vidi rast.",
      verdictTitle: "Izabrano: ključ po broju",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), r1 = (v) => num(Math.round(v * 10) / 10), x = (a, b) => r1(a / b);
        const t = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${r1(v / 1000)} µs` : `${r1(v / 1e6)} ms`);
        const big = at("random", 100), pre = at("prefix", 100), eight = at("random", 8);
        const lost = ["random", "prefix"].flatMap((l) => bench[l].flatMap((r) => Object.keys(NAMES).filter((k) => r[k] != null && r[k] < r.repeating_key * 0.97).map((k) => `${l === "random" ? "slučajni" : "isti početak"}, n = ${num(r.n)}: ${NAMES[k]} ${t(r[k])} prema ${t(r.repeating_key)}`)));
        return `<p>Sva tri sortiranja su O(n log n), pa odlučuje merenje. Za 100 slučajnih brojeva, najviše koliko zadatak dozvoljava, ključ traje ${t(big.repeating_key)}: spoj kao broj ${x(big.join_as_number, big.repeating_key)} puta duže, a spoj kao tekst ${x(big.join_as_text, big.repeating_key)} puta.</p>
        <ul><li><b>Zašto ne spoj kao broj:</b> isto pravilo, ali se spojevi računaju u svakom poređenju. Sa istim početkom, 100 brojeva: ${t(pre.join_as_number)} prema ${t(pre.repeating_key)}.</li>
        <li><b>Zašto ne spoj kao tekst:</b> dva nova teksta za svako poređenje. Za 100 slučajnih brojeva ${t(big.join_as_text)}.</li>
        <li><b>Zašto ne svi redosledi:</b> već za 8 brojeva ${t(eight.permutations)}, prema ${t(eight.repeating_key)}; za 100 se ne bi završilo.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `na kratkim nizovima, jer pravi ključeve i pomoćni niz pre prvog poređenja. ${lost.join("; ")}. U stotinama nanosekundi je to sitno, ali ako su nizovi uvek tako kratki, spoj kao broj je bolji izbor.` : "nigde za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Pravilo za par i ključ za jednog", `
          <p>Prva dva sortiranja odgovaraju na pitanje „ko od ova dva ide prvi?“. Treće odgovara na „gde je ovaj na pravoj?“. Drugo pitanje je korisnije kad god može da se postavi: ključ se izračuna jednom, može da se sačuva, upiše u bazu kao kolona ili iskoristi za binarnu pretragu. Pravilo za par ne može.</p>
          <table><thead><tr><th>rešenje</th><th>šta se pravi</th><th>koliko puta</th></tr></thead><tbody>
          <tr><td>spoj kao tekst</td><td>dva teksta</td><td>po poređenju</td></tr>
          <tr><td>spoj kao broj</td><td>dva stepena, dva spoja</td><td>po poređenju</td></tr>
          <tr><td>ključ po broju</td><td>jedan ceo broj</td><td>po elementu</td></tr></tbody></table>`],
        ["Šta znači da je poredak dosledan", `
          <p>Svako sortiranje preskače poređenja oslanjajući se na to da iz „a pre b“ i „b pre c“ sledi „a pre c“. Kad pravilo za par nije izvedeno iz nekog broja po elementu, to treba dokazati. Najkraći dokaz je pronaći ključ: ako postoji, doslednost sledi sama, jer je imaju i obični brojevi.</p>
          <p>U Rustu to nije samo teorija. Dokumentacija za <code>sort_by</code> kaže da funkcija koja nije potpun poredak sme da izazove <code>panic</code>.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Najkraće za pisanje, na papiru ili na razgovoru za posao:</b> spoj kao tekst. Pravilo se vidi, a za 100 brojeva brzina nije bitna.</li>
          <li><b>Uvek samo nekoliko brojeva:</b> spoj kao broj, bez ijednog dodatnog niza.</li>
          <li><b>Mnogo brojeva ili više sortiranja istih:</b> ključ.</li>
          <li><b>Brojevi duži od deset cifara:</b> ključ u <code>u64</code> više nije dovoljan. Tada tekst, ili poređenje cifara u krug bez pravljenja spoja.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Biranje najboljeg n puta.</b> Na prvo mesto onaj koji pobeđuje sve ostale, pa opet među preostalima. To je isto pravilo za par, ali sa O(n²) poređenja.</li>
          <li><b>Poređenje po spoju bez pravljenja teksta</b>, preko <code>chain</code> nad bajtovima. Isti postupak kao spoj kao tekst, bez zauzimanja memorije. Nije mereno ovde.</li>
          <li><b>Radiks sortiranje po ključu.</b> Kad je ključ ceo broj, može i bez poređenja, u nekoliko prolaza kroz niz, po grupama cifara. Za niz od najviše 100 brojeva teško da se isplati; nije mereno ovde.</li>
          <li><b>Ključ kao tekst od 18 znakova.</b> Ista ideja, ali se uz svaki broj zauzima i tekst.</li></ul>`],
      ],
    },
  });
})();
