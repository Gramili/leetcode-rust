// Longest Increasing Subsequence: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const list = (v) => v.map(show).join(", ");
  const MAX_N = 10, DETAIL = 10;

  // ---------- račun ----------
  /** Za svako mesto dužina najdužeg rastućeg podniza koji se tu završava, i mesto pre njega. */
  function endings(a) {
    const len = [], prev = [];
    a.forEach((x, i) => { let best = 0, from = -1; for (let j = 0; j < i; j++) if (a[j] < x && len[j] > best) { best = len[j]; from = j; } len.push(best + 1); prev.push(from); });
    return { len, prev };
  }
  /** Mesta jednog najdužeg podniza koji se završava na mestu i. */
  const chain = (prev, i) => { const out = []; for (; i >= 0; i = prev[i]) out.unshift(i); return out; };
  const longest = (a) => { const { len, prev } = endings(a), top = Math.max(...len); return chain(prev, len.indexOf(top)); };
  /** Uzimaj svaki broj koji je veći od poslednjeg uzetog. */
  const greedy = (a) => a.reduce((t, x, i) => (!t.length || x > a[t.at(-1)] ? [...t, i] : t), []);

  // ---------- crtanje ----------
  const CW = 66, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 6) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const fit = (t) => (t.length > 5 ? 13 : t.length > 4 ? 15 : 18);
  const row = (key, y, values, look, n = values.length) => values.map((v, i) => { const t = v == null ? "" : show(v); return mark.cell(key + i, X(i, n), y, CW - 6, 42, t, { size: fit(t), state: v == null ? "ghost" : look(i) }); });
  const index = (n, y) => range(n).map((i) => label("ix" + i, mid(i, n), y, i, { anchor: "middle", size: 11 }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Preskakanje je dozvoljeno, zamena mesta nije", height: 230,
    lead: "Iz niza se obriše koliko god brojeva, a ostali zadrže redosled. Koliko najviše može da ih ostane, tako da <b>svaki bude strogo veći od prethodnog</b>?",
    frames({ a }) {
      const best = longest(a), g = greedy(a), last = best.at(-1), f = [];
      f.push({ say: `Niz ima ${a.length} ${plural(a.length, "broj", "broja", "brojeva")}. Traži se samo <b>dužina</b> najdužeg rastućeg podniza, a ne i on sam.` });
      const runs = a.reduce((r, x, i) => (i && a[i - 1] < x ? (r.at(-1).push(i), r) : [...r, [i]]), []), run = runs.reduce((x, y) => (y.length > x.length ? y : x));
      f.push({ pick: run, note: "najduži neprekidan rastući deo", say: `Bez preskakanja je lako: najduži rastući deo od susednih brojeva je ${list(run.map((i) => a[i]))}, dužine ${run.length}. Preskakanje je ovde dozvoljeno, pa odgovor može da bude veći${run.length < best.length ? ", i ovde jeste" : ", ali ovde nije"}.` });
      f.push({ pick: g, note: "uzimaj svaki koji je veći od poslednjeg", say: `Najprostiji pokušaj: kreni od prvog i uzimaj svaki broj koji je veći od poslednjeg uzetog. Dobije se ${list(g.map((i) => a[i]))}, dužine ${g.length}. ${g.length < best.length ? "<b>Zamka:</b> rano uzet velik broj zatvori put manjima koji dolaze posle." : "Ovde je to dovoljno, ali samo slučajno."}` });
      const late = range(a.length).filter((i) => i > g.at(-1));
      if (g.length < best.length && late.length) f.push({ pick: g, late, note: "uzeto, a dalje ne može", say: `Posle ${show(a[g.at(-1)])} ${plural(late.length, "ostaje", "ostaju", "ostaje")} još ${list(late.map((i) => a[i]))}, i ništa od toga nije veće. Podniz iste dužine sa <b>manjim</b> poslednjim brojem bi mogao dalje.` });
      f.push({ pick: best, done: true, answer: best.length, note: "najduži", say: `Najduži je ${list(best.map((i) => a[i]))}, pa je odgovor <b>${best.length}</b>. ${last < a.length - 1 ? "Ne završava se poslednjim brojem niza, i članovi mu ne moraju da budu susedni." : "Može da ih bude i više iste dužine; dužina je ista."}` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, on = new Set(f.pick ?? []);
      const m = [label("t", X(0, n), 48, "nums"), ...row("a", 60, a, (i) => (on.has(i) ? (f.done ? "found" : "active") : f.late?.includes(i) ? "compare" : f.pick ? "dim" : "idle")), ...index(n, 118)];
      if (f.pick) m.push(center("c", 172, `${f.note}: ${on.size}`));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("[10, 9, 2, 5, 3, 7, 101, 18]")} odgovor je 4, na primer 2, 3, 7, 101. Za ${code("[7, 7, 7, 7]")} je 1, jer jednaki brojevi ne rastu.</p>
        <p>${concept("podniz", "Podniz")} ne mora da bude neprekidan. Neprekidan rastući deo je mnogo lakši zadatak: jedan brojač koji se vrati na jedan kad niz opadne.</p>`],
      ["Zašto uzimanje redom ne radi", `
        <p>Kad se naiđe na broj veći od poslednjeg uzetog, ne zna se da li ga treba uzeti. Uzimanje sada produži podniz za jedan, ali podigne granicu za sve ostale. Koliko to košta zavisi od brojeva koji tek dolaze.</p>`],
      ["Ključno zapažanje", `
        <p>Za nastavak podniza su važne samo dve stvari: koliko je dugačak i kojim se brojem završava. Sve ostalo o njemu može da se zaboravi. Od dva podniza iste dužine uvek je bolji onaj sa manjim poslednjim brojem.</p>`],
      ["Granice iz zadatka", `
        <p>Niz ima od 1 do 2.500 brojeva, svaki od −10.000 do 10.000. Podnizova je 2<sup>2500</sup>, a parova mesta oko tri miliona. Dodatno pitanje traži O(n log n).</p>`],
    ],
  };

  // ---------- 1. uzmi ili preskoči ----------
  const brute = {
    id: "uzmi_ili_preskoci", tab: "1. Uzmi ili preskoči", name: "Uzmi ili preskoči", file: "take_or_skip", technique: ["Brute force", "Recursion"], title: "Svaki rastući podniz, jedan po jedan", height: 280,
    time: "O(2ⁿ)", space: "O(n)",
    lead: "Za svaki broj postoje dve mogućnosti: preskoči ga, ili ga uzmi ako je veći od poslednjeg uzetog. Probaju se obe, i zadrži se bolja.",
    pro: "Ne može da promaši, jer prođe kroz sve", con: "Na rastućem nizu se posao udvostruči za svaki novi broj",
    why: [["Prednost", "Iz nje se vidi od čega ishod zavisi: od mesta i od poslednjeg uzetog broja."], ["Mana", "Za isto mesto i isti poslednji broj računa ponovo, ma koliko puta se do toga došlo."]],
    frames({ a }) {
      const leaves = [], f = [];
      const go = (i, taken) => { if (i === a.length) { leaves.push(taken); return; } go(i + 1, taken); if (!taken.length || a[taken.at(-1)] < a[i]) go(i + 1, [...taken, i]); };
      go(0, []);
      let best = [], hidden = false;
      f.push({ seen: 0, best: 0, hl: ["longest(&nums, None)"], say: "Još ništa nije uzeto, pa poslednjeg broja nema. Zato se predaje None, i sme da se uzme bilo koji." });
      leaves.forEach((t, k) => {
        const better = t.length > best.length;
        if (better) best = t;
        if (k >= DETAIL && !better) { hidden = true; return; }
        const x = t.length ? list(t.map((i) => a[i])) : "";
        f.push({ pick: t, seen: k + 1, best: best.length, better, hl: [k ? "skip.max(1 + longest(rest, Some(x)))" : "return 0;"], say: k === 0 ? "Prvo se preskoči sve. Niz je pročitan do kraja, i dužina je 0." : `${hidden ? "Kraći od najboljeg su preskočeni na slici. " : ""}${k === 1 ? `Povratak za jedan korak, i umesto preskakanja se poslednji broj uzme: ${x}.` : `Sledeći izbor: ${x}, dužina ${t.length}.`}${better && k > 1 ? " <b>To je najviše do sada.</b>" : ""}` });
        hidden = false;
      });
      f.push({ pick: best, seen: leaves.length, best: best.length, done: true, answer: best.length, hl: ["pub fn length_of_lis(nums: Vec<i32>) -> i32"], say: `Odgovor je <b>${best.length}</b>. Rastućih podnizova, zajedno sa praznim, ima ${leaves.length}, i svaki je napravljen posebno.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, on = new Set(f.pick ?? []);
      return [label("t", X(0, n), 48, "nums"), ...row("a", 60, a, (i) => (on.has(i) ? (f.done ? "found" : "active") : f.pick ? "dim" : "idle")), ...index(n, 118),
        center("c", 172, f.pick ? `uzeto: ${on.size}` : "ništa nije uzeto"), label("s", W / 2, 212, `pregledano podnizova: ${f.seen}`, { anchor: "middle" }), label("b", W / 2, 242, `najduži do sada: ${f.best}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>${concept("gruba-sila", "Gruba sila")} u obliku rekurzije. Poziv dobija ostatak niza i poslednji uzeti broj, a vraća koliko još najviše može da se uzme.</p>`],
      ["Zašto je tačno", `
        <p>Prvi broj ostatka je ili u najboljem podnizu ili nije. Funkcija izračuna obe mogućnosti i uzme veću. Prazan ostatak daje nulu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ⁿ)</b>. Najgore je na rastućem nizu, jer tada svaki izbor mesta prolazi. Na strogo opadajućem nizu podnizova ima samo n + 1, pa je to jedini raspored na kom je ovo podnošljivo. <b>Memorija, O(n)</b>, za dubinu rekurzije.</p>`],
      ["Šta se radi uzalud", `
        <p>Koliko još može da se uzme zavisi samo od mesta u nizu i poslednjeg uzetog broja. Takvih parova ima oko n², a poziva eksponencijalno mnogo. Kad bi se ishodi pamtili (${concept("memoizacija", "memoizacija")}), posao bi pao na O(n²). Sledeće rešenje isto postiže jednostavnije, sa jednim nizom.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>Option&lt;i32&gt;</code> za poslednji broj čini poseban slučaj vidljivim. Vrednost kao −1 ne bi valjala, jer niz sme da ima negativne brojeve.</li>
        <li>${concept("split-first", "split_first")} daje prvi broj i ostatak, a za prazan isečak <code>None</code>. ${concept("let-else", "let else")} tada odmah vraća nulu.</li>
        <li>${concept("is-some-and-i-is-none-or", "is_some_and")} spaja „postoji“ i „nije manji“ u jedan uslov.</li></ul>`],
    ],
  };

  // ---------- 2. po poslednjem članu ----------
  const dp = {
    id: "po_poslednjem", tab: "2. Po poslednjem članu", name: "Tabela po poslednjem članu", file: "best_ending_here", technique: ["Dynamic programming"], title: "Najduži koji se završava baš ovde", height: 320,
    time: "O(n²)", space: "O(n)",
    lead: "Za svako mesto se računa dužina najdužeg rastućeg podniza koji se <b>završava</b> tim brojem. To je najduži od ranijih koji se završavaju manjim brojem, i još jedan.",
    pro: "Jednostavno, i lako se dopuni da vrati i sam podniz ili broj takvih podnizova", con: "Za svaki broj čita sve ranije, i kad među njima nema ništa novo",
    why: [["Prednost", "Isti oblik radi za svaki uslov između susednih članova, ne samo za „veći od“."], ["Mana", "Za 2.500 brojeva je to tri miliona poređenja, i kad je odgovor jedan."]],
    frames({ a }) {
      const { len, prev } = endings(a), n = a.length, f = [], FOLD = "best.max(if y < x { length } else { 0 })", PUSH = "lengths.push(before + 1);";
      f.push({ made: 0, hl: ["let mut lengths: Vec<i32> = Vec::with_capacity(nums.len());"], say: "Ispod svakog broja će stajati dužina najdužeg rastućeg podniza koji se njim završava." });
      a.forEach((x, i) => {
        const smaller = range(i).filter((j) => a[j] < x);
        f.push({ made: i + 1, at: i, smaller, from: prev[i], hl: [FOLD, PUSH], say: i === 0 ? `Pre broja ${show(x)} nema ničega. Podniz je samo on, dužina 1.` : !smaller.length ? `Broj ${show(x)}: ranije nema manjeg, pa počinje nov podniz, dužina 1.` : `Broj ${show(x)}: ranije ${plural(smaller.length, "je manji", "su manji", "su manji")} ${list(smaller.map((j) => a[j]))}. ${smaller.length > 1 ? `Najduži se završava na ${show(a[prev[i]])}, dužine ${len[prev[i]]}` : `Tu je dužina ${len[prev[i]]}`}, pa je ovde <b>${len[i]}</b>.` });
      });
      const top = Math.max(...len), end = len.indexOf(top);
      f.push({ made: n, done: true, pick: chain(prev, end), answer: top, hl: ["lengths.into_iter().max().unwrap_or(0)"], say: `Odgovor je <b>najveća</b> od svih dužina, ${top}${len[n - 1] < top ? `, a ne poslednja, koja je ovde ${len[n - 1]}` : ""}. ${plural((n * (n - 1)) / 2, "Bilo je", "Bila su", "Bilo je")} ${(n * (n - 1)) / 2} ${plural((n * (n - 1)) / 2, "poređenje", "poređenja", "poređenja")}.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, { len } = endings(a), on = new Set(f.pick ?? []), small = new Set(f.smaller ?? []);
      const m = [label("t", X(0, n), 100, "nums"), ...row("a", 112, a, (i) => (on.has(i) ? "found" : i === f.at ? "active" : small.has(i) ? "compare" : f.at != null && i < f.at ? "dim" : "idle")), ...index(n, 170),
        label("l", X(0, n), 206, "najduži koji se tu završava"), ...row("l", 218, len.map((v, i) => (i < f.made ? v : null)), (i) => (on.has(i) ? "found" : i === f.at ? "active" : i === f.from ? "compare" : "seen"))];
      if (f.from >= 0) m.push(mark.arc("from", mid(f.from, n), mid(f.at, n), 108, { state: "active" }));
      if (f.at != null) m.push(label("c", W / 2, 296, f.from >= 0 ? `${len[f.from]} + 1 = ${len[f.at]}` : "nema manjeg ranije: 1", { anchor: "middle", size: 16 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>„Najduži u prvih i brojeva“ nije dovoljan podatak: ne zna se čime se završava, pa ni da li sme da se nastavi. Zato se pitanje suzi na podniz koji se <b>završava tačno na mestu i</b>. Isti potez postoji kod ${concept("kadaneov-algoritam", "Kadaneovog algoritma")}, i često je prvi korak u ${concept("dinamicko-programiranje", "dinamičkom programiranju")}.</p>`],
      ["Zašto je tačno", `
        <p>Podniz koji se završava na mestu i ima ispred poslednjeg člana neki raniji, manji broj, ili nema ništa. Kad se ukloni poslednji član, ostane podniz koji se završava na tom ranijem mestu, a za njega je najbolja dužina već u tabeli.</p>`],
      ["Zamka: poslednja vrednost nije odgovor", `
        <p>Najduži podniz ne mora da se završi poslednjim brojem. Zato se na kraju uzima najveća od svih vrednosti. Greška prolazi neprimećeno na svim primerima koji se završavaju velikim brojem.</p>`],
      ["Kad treba i sam podniz", `
        <p>Uz dužinu se pamti i mesto prethodnika, strelica sa slike. Od mesta sa najvećom dužinom se ide unazad po njima. Kod je na stranici ${concept("najduzi-rastuci-podniz", "Longest increasing subsequence")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: n · (n − 1) / 2 poređenja, uvek, bez obzira na raspored. Za 2.500 brojeva je to 3.123.750. <b>Memorija, O(n)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>U ${concept("fold", "fold")} se uzima vrednost <code>if y &lt; x { length } else { 0 }</code>, pa njen maksimum. Ranija verzija, u kojoj je uslov birao između <code>best.max(length)</code> i <code>best</code>, u posebnoj probi je bila oko šest puta sporija: prevodilac je nije pretvorio u naredbe koje obrađuju po četiri broja odjednom.</li>
        <li>${concept("zip", "zip")} staje na kraju kraćeg niza, i oba su dužine i, pa provera granica nije potrebna.</li></ul>`],
    ],
  };

  // ---------- 3. repovi ----------
  const FIND = "let at = tails.partition_point(|&tail| tail < x);", PUSH = "tails.push(x);", SET = "tails[at] = x;";
  const tails = {
    id: "repovi", tab: "3. Repovi", name: "Repovi i binarna pretraga", file: "tails", best: true, technique: ["Binary search", "Longest increasing subsequence"], title: "Za svaku dužinu najmanji mogući kraj", height: 330,
    time: "O(n log n)", space: "O(n)",
    lead: "Za svaku dužinu se pamti samo jedan broj: najmanji kojim se rastući podniz te dužine može završiti. Ti brojevi su uvek uređeni, pa se mesto za nov broj nalazi binarnom pretragom.",
    pro: "Najbolja složenost, i kratak kod; repova ima najviše koliko i članova odgovora", con: "Niz repova na kraju nije traženi podniz, pa ako on treba, moraju da se pamte i prethodnici",
    why: [["Zašto je izabrano", "Najbolja složenost, i ubedljivo najbrže na dugačkom nizu."], ["Ključ", "Od dva podniza iste dužine, onaj sa većim krajem nikad više ne treba."]],
    frames({ a }) {
      const f = [], t = [], n = a.length, { prev } = endings(a), { len } = endings(a);
      let told = false;
      f.push({ read: 0, tails: [], hl: ["let mut tails: Vec<i32> = Vec::with_capacity(nums.len());"], say: `Niz repova je prazan. Na mestu k će stajati najmanji kraj rastućeg podniza dužine k + 1.` });
      a.forEach((x, i) => {
        const at = t.filter((v) => v < x).length, old = t[at], grows = at === t.length;
        f.push({ read: i, at: i, slot: at, find: true, tails: [...t], hl: [FIND], say: !t.length ? `Broj ${show(x)}: repova još nema, pa je mesto 0.` : at === 0 ? `Broj ${show(x)}: nijedan rep nije manji, pa ovaj broj može samo da počne nov podniz. Mesto 0.` : `Broj ${show(x)}: strogo ${plural(at, "manji je", "manja su", "manjih je")} ${at} ${plural(at, "rep", "repa", "repova")}. Znači da može da nastavi podniz dužine ${at}, a ne i duži. Mesto ${at}.` });
        t[at] = x;
        const seq = list(chain(prev, i).map((j) => a[j]));
        const said = !grows && old !== x;
        f.push({ read: i + 1, at: i, slot: at, wrote: true, tails: [...t], hl: [grows ? PUSH : SET], say: grows ? `Veći je od svih repova, pa se dodaje na kraj. ${t.length > 1 ? `Sada postoji podniz dužine <b>${t.length}</b>: ${seq}.` : "Postoji podniz dužine 1."}` : old === x ? `Tu već stoji ${show(x)}. Jednak broj ne produžava strogo rastući podniz, pa se ništa ne menja.` : `Umesto ${show(old)} dolazi ${show(x)}. Dužina ${at + 1} se sada može završiti <b>manjim</b> brojem: ${seq}. ${told ? "" : "Najduži nije porastao, ali je sledećim brojevima lakše da nastave."}` });
        told ||= said;
      });
      const real = longest(a).map((i) => a[i]);
      let k = 0;
      const isSub = (a.forEach((x) => { if (x === t[k]) k++; }), k === t.length);
      f.push({ read: n, tails: [...t], done: true, answer: Math.max(...len), hl: ["tails.len() as i32"], say: `Odgovor je broj repova, <b>${t.length}</b>. ${isSub ? "Repovi su ovde slučajno i pravi podniz, ali to ne mora da bude tako." : `<b>Zamka:</b> repovi ${list(t)} nisu podniz ovog niza, jer su upisivani u različito vreme. Pravi podniz te dužine je ${list(real)}.`}` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, slots = Math.max(f.tails.length, f.find ? f.slot + 1 : 0);
      const m = [label("t", X(0, n), 48, "nums"), ...row("a", 60, a, (i) => (i === f.at ? "active" : i < f.read ? "dim" : "idle")), ...index(n, 118), label("l", X(0, n), 164, "tails: najmanji kraj za svaku dužinu")];
      const values = range(Math.max(slots, 1)).map((i) => f.tails[i] ?? null);
      m.push(...row("r", 178, values, (i) => (f.done ? "found" : f.wrote && i === f.slot ? "active" : f.find && i < f.slot ? "compare" : "seen"), n));
      values.forEach((_, i) => m.push(label("d" + i, mid(i, n), 240, i + 1, { anchor: "middle", size: 12 })));
      if (f.at != null) m.push(label("c", W / 2, 292, f.find ? `manjih od ${show(a[f.at])}: ${f.slot}, dakle mesto ${f.slot}` : `upisano na mesto ${f.slot}`, { anchor: "middle", size: 16 }));
      if (f.done) m.push(center("c2", 292, `broj repova: ${f.tails.length}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>U prethodnom rešenju se pamti po jedna dužina za svaki broj. Mnogi od tih podataka ne trebaju. Ako se podniz dužine 3 može završiti i sa 5 i sa 8, sve što može da se nastavi na 8 može i na 5. Osmica se zaboravi. Ostaje po jedan broj za svaku dužinu, i to je njen <b>rep</b>.</p>`],
      ["Zašto su repovi uređeni", `
        <p>Uzmi podniz dužine k + 1 sa najmanjim krajem i skini mu poslednji član. Ostane podniz dužine k, sa manjim krajem. Zato je rep dužine k strogo manji od repa dužine k + 1. Uređenost ne mora da se održava posebno, i ${concept("binarna-pretraga", "binarna pretraga")} sme odmah.</p>`],
      ["Zašto se menja tačno jedan rep", `
        <p>Neka je <code>at</code> repova strogo manje od x. Tada x može da nastavi podniz dužine <code>at</code>, i napravi dužinu <code>at + 1</code>. Za tu dužinu stari rep je bio veći ili jednak x, pa je x bar isto toliko dobar. Za manje dužine rep je već manji od x. Za veće x ne može da pomogne, jer njihov prethodnik nije manji od njega.</p>`],
      ["Zamka: repovi nisu podniz", `
        <p>Dužina niza <code>tails</code> je tačna, a njegov sadržaj uglavnom nije podniz. Manji broj koji je stigao kasnije može da stoji ispred većeg koji je stigao ranije. Ako treba i sam podniz, uz svaki rep se pamti <b>mesto</b> u nizu, a uz svaki broj mesto prethodnika.</p>`],
      ["Zamka: strogo ili ne", `
        <p>Ovde je uslov <code>tail &lt; x</code>, pa jednak broj zameni jednak i ništa se ne produži. Za podniz koji sme da ima jednake brojeve uslov je <code>tail &lt;= x</code>. To je jedina razlika između te dve varijante.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: jedna pretraga po broju. Pretražuje se niz dužine odgovora, a ne n, pa je tačnije O(n log k). Na opadajućem nizu je k uvek 1. <b>Memorija, O(n)</b>: mesto se uzme odmah za najduži mogući odgovor, da se niz ne bi selio dok raste.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("partition-point", "partition_point")} vraća koliko prvih članova ispunjava uslov, i to je baš traženo mesto. Kad ga ispunjavaju svi, vraća dužinu niza.</li>
        <li><code>binary_search</code> bi radio isto, ali vraća <code>Ok</code> ili <code>Err</code>, pa oba slučaja moraju da se spoje.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 300, title: "Longest Increasing Subsequence", difficulty: "Srednje", url: "https://leetcode.com/problems/longest-increasing-subsequence/",
    meta: {
      date: "2026-12-25",
      card: "najmanje-premestanja",
      summary: "Dužina najdužeg strogo rastućeg podniza, uz preskakanje brojeva ali bez promene redosleda.",
      topics: ["Subsequence and subarray", "Array", "Binary search", "Dynamic programming"],
      techniques: ["Binary search", "Brute force", "Dynamic programming", "Longest increasing subsequence", "Recursion"],
      structures: ["Vec"],
      rust: ["enumerate", "fold", "is_some_and and is_none_or", "let else", "partition_point", "split_first and split_last", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 34 }],
      presets: [
        { label: "Repovi nisu podniz", values: { a: "4, 10, 5, 3, 8, 9, 1" } },
        { label: "LeetCode 1", values: { a: "10, 9, 2, 5, 3, 7, 101, 18" } },
        { label: "LeetCode 2", values: { a: "0, 1, 0, 3, 2, 3" } },
        { label: "LeetCode 3: svi isti", values: { a: "7, 7, 7, 7, 7, 7, 7" } },
        { label: "Opadajući", values: { a: "9, 7, 4, 2, -3" } },
        { label: "Rastući", values: { a: "1, 2, 3, 5, 8" } },
        { label: "Dva rastuća dela", values: { a: "4, 5, 6, 7, 1, 2, 3" } },
      ],
      parse(q) {
        const items = q.a.replace(/−/g, "-").split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > 10000)) throw new Error("niz: brojevi su celi, od −10.000 do 10.000.");
        return { a: items.map((s) => Number(s) || 0) };
      },
      random(rnd) {
        const top = 3 + Math.floor(rnd() * 40);
        return { a: range(1 + Math.floor(rnd() * MAX_N)).map(() => Math.floor(rnd() * top) - Math.floor(top / 4)) };
      },
      /** Nezavisno od scena: svaki izbor mesta, pa provera da li raste. */
      valid({ a }, ans) {
        let best = 0;
        for (let bits = 0; bits < 1 << a.length; bits++) { const t = a.filter((_, i) => (bits >> i) & 1); if (t.every((x, i) => !i || t[i - 1] < x)) best = Math.max(best, t.length); }
        return ans === best;
      },
    },
    scenes: [task, brute, dp, tails],
    compare: {
      nLabel: "dužina niza",
      race: [10, 20],
      layouts: [["random", "slučajni brojevi"], ["rising", "skoro uređen"], ["falling", "opadajući"]],
      benchNote: "Medijana 15 merenja, a za 25.000 brojeva 5, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. „Skoro uređen“ je rastući niz u kom je svaki deseti broj zamenjen slučajnim. U vreme ulazi i oslobađanje ulaznog niza. Zadatak dozvoljava do 2.500 brojeva; 25.000 je izmereno da se vidi rast. Uzmi ili preskoči je mereno do 20.",
      verdictTitle: "Izabrano: repovi i binarna pretraga",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 2500, r = at("random", N), up = at("rising", N), big = at("random", 25000), e = at("rising", 20), names = { take_or_skip: "uzmi ili preskoči", best_ending_here: "tabela po poslednjem članu" }, kinds = { random: "slučajni brojevi", rising: "skoro uređen", falling: "opadajući" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((row) => Object.keys(names).filter((k) => row[k] != null && row[k] < row.tails * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(row.n)}: ${t(row[k])} prema ${t(row.tails)}`)));
        return `<p>O(n log n) vremena i O(n) memorije. Za ${num(N)} slučajnih brojeva mu treba ${t(r.tails)}.</p>
        <ul><li><b>Zašto ne uzmi ili preskoči:</b> za 20 skoro uređenih brojeva traje ${t(e.take_or_skip)}, a repovima treba ${t(e.tails)}.</li>
        <li><b>Zašto ne tabela po poslednjem članu:</b> za ${num(N)} slučajnih brojeva traje ${t(r.best_ending_here)}, ${x(r.best_ending_here, r.tails)} puta duže. Za 25.000 je razlika ${x(big.best_ending_here, big.tails)} puta. Ipak, i ona staje u ograničenja zadatka.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Kod tako kratkog niza je n² malo, a poređenja u tabeli idu po četiri odjednom.` : "ni na jednoj merenoj veličini."}</li>
        <li><b>Linearna umesto binarne pretrage repova:</b> za ${num(N)} slučajnih brojeva ${t(r.linear)}, a za skoro uređene ${t(up.linear)} prema ${t(up.tails)}. Na opadajućem nizu, gde je rep samo jedan, linearna je brža: ${t(at("falling", N).linear)} prema ${t(at("falling", N).tails)}. Binarna pretraga je sigurna i kad je odgovor dugačak.</li>
        <li><b>Repovi u samom ulaznom nizu</b>, bez dodatne memorije: ${t(r.in_place)} za ${num(N)} slučajnih brojeva, a ${t(e.in_place)} prema ${t(e.tails)} za 20 skoro uređenih. Opisano ispod.</li></ul>`;
      },
      article: [
        ["Šta se pamti posle svakog broja", `
          <table><thead><tr><th>rešenje</th><th>šta se pamti</th><th>posao za jedan broj</th></tr></thead><tbody>
          <tr><td>uzmi ili preskoči</td><td>samo trenutni izbor</td><td>do dvaput više izbora nego pre njega</td></tr>
          <tr><td>po poslednjem članu</td><td>dužina za svaki raniji broj</td><td>pregled svih ranijih</td></tr>
          <tr><td>repovi</td><td>jedan broj za svaku dužinu</td><td>jedna binarna pretraga</td></tr></tbody></table>`],
        ["Kad je kvadratno rešenje bolji izbor", `
          <p>Kad uslov nije uređenje. Na primer: svaki sledeći broj mora da bude deljiv prethodnim, ili kutija mora da bude i šira i viša. Tada jedan „najbolji kraj“ za svaku dužinu ne postoji, i repovi ne važe. Tabela po poslednjem članu radi i dalje, samo sa drugim uslovom.</p>`],
        ["Gde se ovo sreće", `
          <p>Spisak je u starom redosledu, a treba ga dovesti u nov uz <b>najmanje premeštanja</b>. Stavke koje već stoje u dobrom međusobnom redosledu ne treba dirati, a najviše njih je baš najduži rastući podniz njihovih novih mesta. Tako rade neki okviri za korisnički interfejs kad osvežavaju spisak na strani.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Repovi u ulaznom nizu.</b> Posle i pročitanih brojeva repova je najviše i, pa smeju da se upisuju na početak samog niza <code>nums</code>, i dodatna memorija je O(1). Isti postupak, ali ulaz ostaje pokvaren, a na slici i u kodu je teže razlikovati šta je rep, a šta još nepročitan broj. Zato je na stranici ostao poseban niz.</li>
          <li><b>Fenwickovo stablo po vrednostima.</b> Za svaki broj pita koliki je najduži podniz sa manjim krajem. Isto O(n log n), izmereno i sporije od repova na svim veličinama. Vredi kad se traži i broj takvih podnizova, ili zbir umesto dužine. Struktura je opisana u ${`<a href="../../data_structures/fenwick_tree/index.html">Fenwick tree</a>`}.</li>
          <li><b>Zajednički podniz sa uređenom kopijom.</b> Uredi niz, izbaci ponovljene, pa nađi najduži zajednički podniz sa polaznim. Tačno, ali O(n²) i sa celom tabelom.</li>
          <li><b>Rekurzija sa pamćenjem po mestu i poslednjem broju.</b> Isti račun kao tabela, uz n² polja memorije.</li>
          <li><b>Pasijans.</b> Karte se slažu na gomile, uvek na prvu čija je gornja karta veća ili jednaka. Broj gomila je odgovor. To su repovi, ispričani drugim rečima.</li></ul>`],
      ],
    },
  });
})();
