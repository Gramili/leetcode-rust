// Longest Substring with At Most K Distinct Characters: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? `#${scene}` : ""}">${t}</a>`;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const kinds = (n) => `${n} ${plural(n, "različit znak", "različita znaka", "različitih znakova")}`;
  const S = 50, GAP = 8, Y = 92, MAX = { s: 12, k: 6 };
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);

  // ---------- račun ----------
  const count = (t) => new Set(t).size;
  /** Prvi najduži ispravan deo, po definiciji: [početak, dužina]. */
  const LONGEST = (s, k) => {
    let best = [0, 0];
    for (let from = 0; from < s.length; from++) for (let to = from + 1; to <= s.length; to++) if (count(s.slice(from, to)) <= k && to - from > best[1]) best = [from, to - from];
    return best;
  };

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 15, ...o });
  const top = (a, b) => [label("tl", W / 2 - 14, 30, a, { anchor: "end" }), mark.text("tr", W / 2 + 14, 30, b, { cls: "strong", size: 16 })];
  const show = (t) => (t ? code(t) : "prazan deo");
  /** Tekst kao red polja, a prozor [l, r] kao okvir iza njih. f.over znači da okvir trenutno nije ispravan deo. */
  function row(s, f, extra) {
    const n = s.length, m = [], inside = (i) => f.l != null && i >= f.l && i <= f.r;
    if (f.l != null && f.r >= f.l) m.push(mark.cell("window", left(f.l, n) - 4, Y - 4, (f.r - f.l + 1) * (S + GAP) - GAP + 8, S + 8, "", { state: f.answer ? "found" : f.over ? "compare" : "active" }));
    [...s].forEach((c, i) => m.push(mark.cell("c" + i, left(i, n), Y, S, S, c, { sub: i, size: 20, state: f.answer ? (inside(i) ? "found" : "dim") : i === f.bad ? "compare" : f.gone?.includes(i) ? "ghost" : f.l != null && i < f.l ? "dim" : extra?.(i) ?? "idle" })));
    return m;
  }
  const ends = (s, f) => (f.answer ? [] : [
    ...(f.l != null && f.l < s.length ? [mark.pointer("L", left(f.l, s.length) + 13, Y - 12, "L", { down: true, state: "active" })] : []),
    ...(f.r != null && f.r >= 0 ? [mark.pointer("R", left(f.r, s.length) + S - 13, Y - 12, "R", { down: true, state: f.bad === f.r ? "compare" : "active" })] : []),
  ]);
  /** Brojač za svaki znak iz teksta, redom prvog pojavljivanja. */
  function countRow(s, f) {
    const chars = [...new Set(s)], w = 44, x0 = (W - chars.length * (w + 10) + 10) / 2;
    return [label("cl", W / 2, 196, "counts: koliko je kog znaka u prozoru", { anchor: "middle" }),
      ...chars.map((c, i) => mark.cell("k" + c, x0 + i * (w + 10), 208, w, 40, f.counts[c] ?? 0, { size: 18, sub: c, state: !f.answer && f.look === c ? (f.gone?.length ? "compare" : "active") : f.counts[c] ? "seen" : "ghost" }))];
  }
  const answerFrame = (s, k, best) => { const [l, len] = LONGEST(s, k); return { l, r: l + len - 1, answer: [best], best }; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najduži deo sa najviše k vrsta znakova", height: 230,
    lead: "Dat je tekst <code>s</code> i broj <code>k</code>. Vrati <b>dužinu</b> najduže podniske u kojoj je <b>najviše k različitih znakova</b>. Zadatak je na LeetCode-u premium.",
    frames({ s, k }) {
      const n = s.length, best = LONGEST(s, k), [from, len] = best, f = [];
      f.push({ k, title: "ceo tekst", note: `${kinds(count(s))}, a sme najviše ${k}`, say: `Različitih znakova u tekstu ima ${count(s)}, a u traženom delu ih sme biti najviše ${k}. Deo je neprekidan, a isti znak sme da se ponavlja koliko god puta.` });
      const stop = [...s].findIndex((_, i) => count(s.slice(0, i + 1)) > k);
      if (stop >= 0) {
        f.push({ l: 0, r: stop, bad: stop, over: true, title: "od početka", note: `različitih: ${k + 1}`, say: `Od početka se stiže do indeksa ${stop}. Tu je ${code(s[stop])}, ${k ? "znak kog do sada nije bilo i za koga nema mesta" : "a za k = 0 nije dozvoljen nijedan znak"}. Svaki duži deo sa istim početkom sadrži i njega, pa <b>ni on ne može da bude ispravan</b>.` });
        if (stop > 1) f.push({ l: 0, r: stop - 1, title: "bez njega", note: `dužina ${stop}, različitih: ${k}`, say: `Deo pre njega, ${show(s.slice(0, stop))}, jeste ispravan, kao i svaki njegov manji deo. Na te dve osobine se oslanja sve što sledi: ispravnost se produžavanjem samo gubi, a skraćivanjem samo dobija.` });
      }
      f.push({ l: from, r: from + len - 1, good: true, title: "najduži", note: `dužina ${len}, različitih: ${count(s.slice(from, from + len))}`, say: len ? `Najduži ispravan deo je ${show(s.slice(from, from + len))}, od indeksa ${from} do ${from + len - 1}.` : "Za k = 0 je ispravan samo prazan deo." });
      f.push({ l: from, r: from + len - 1, answer: [len], title: "odgovor", note: `${len}`, say: `Vraća se samo dužina: <b>${len}</b>. Gde taj deo počinje, zadatak ne pita. To izgleda kao sitnica, a poslednje rešenje je baš zato najbrže.` });
      return f;
    },
    draw(f, { s, k }) {
      return [...top(`k = ${k}`, f.title), ...row(s, f), mark.text("note", W / 2, 206, f.note, { anchor: "middle", cls: "strong", size: 17 })];
    },
    article: [
      ["Šta se traži", `
        <pre>s = "eceba", k = 2  ->  3    ("ece")
s = "aa",    k = 1  ->  2    ("aa")</pre>
        <p>Ovo je opšti oblik zadatka ${problem("0159", "longest_two_distinct", "159")}, gde je k uvek 2. Tamo je najbrže rešenje koristilo osobinu koja važi samo za dva znaka. Ovde mora da radi za svako k.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 50.000 znakova.</li>
        <li>k je od 0 do 50. <b>Nula je dozvoljena</b>, i tada je odgovor 0.</li></ul>
        <p>Tekst zadatka je napisan po sećanju. Koji se znakovi javljaju, u njemu ne piše. Rešenja ovde rade sa bajtovima, i tabela ima 256 mesta, pa su ispravna za svaki ASCII tekst: slova, cifre, razmak i znake. Za slova kao što je „č“, koja zauzimaju dva bajta, vidi poslednji odeljak u poređenju.</p>`],
      ["Zašto kliznim prozorom", `
        <p>Ako je deo neispravan, neispravno je i svako njegovo produženje. Zato početak koji je jednom postao predalek nikad više ne vredi probati, i oba kraja idu samo napred. To je uslov za ${concept("klizni-prozor", "klizni prozor")}. Da se traži <b>najmanje</b> k različitih znakova, ili <b>tačno</b> k, ovo ne bi važilo u istom obliku.</p>`],
      ["Zamke", `
        <ul><li><b>k = 0.</b> Rešenje koje u prozoru uvek zadrži bar tekući znak vraća 1.</li>
        <li><b>k veće od broja vrsta u tekstu.</b> Odgovor je ceo tekst, i nijedan znak nikad ne izlazi.</li>
        <li><b>Izlazi znak koji je najdavnije viđen</b>, a ne onaj koji je prvi ušao. Za ${code("abacad")} i k = 3, kad stigne ${code("d")}, izlazi ${code("b")}, iako je ${code("a")} ušao pre njega.</li></ul>`],
      ["Četiri rešenja", `
        <ol><li>Gruba sila: iz svakog početka dokle ide.</li>
        <li>Spisak znakova po poslednjem viđenju: levi kraj zna gde da skoči.</li>
        <li>Prozor sa brojačima: levi kraj ide dok prozor ne postane ispravan.</li>
        <li>Prozor koji se nikad ne skuplja: levi kraj ide najviše za jedan.</li></ol>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Iz svakog početka dokle ide", height: 230,
    time: "O(n²)", space: "O(1)",
    lead: "Svaki položaj se isprobava kao početak. Znakovi se dodaju dok ima mesta za nove vrste, a spisak viđenih se za svaki početak pravi iznova.",
    pro: "Nema stanja koje se prenosi, pa nema ni gde da se pogreši", con: "Dug ispravan deo se čita ponovo za svaki svoj početak",
    why: [["Prednost", "Najkraći put od teksta zadatka do koda; dobra provera za ostala rešenja."], ["Mana", "Ako je ceo tekst ispravan, za 50.000 znakova je to 1,25 milijardi koraka."]],
    frames({ s, k }) {
      const n = s.length, f = [];
      let best = 0, reads = 0, again = false;
      f.push({ best, start: -1, hl: ["for start in 0..bytes.len()"], say: `Početak ide redom, od 0 do ${n - 1}. Za svaki se tabela ${code("seen")} i brojač ${code("distinct")} prave iznova.` });
      for (let i = 0; i < n; i++) {
        let to = i;
        while (to < n && count(s.slice(i, to + 1)) <= k) to++;
        const len = to - i, better = len > best;
        reads += len + (to < n ? 1 : 0);
        if (better) best = len;
        f.push({ best, start: i, l: i, r: to - 1, bad: to < n ? to : null, hl: to < n ? ["if distinct == k"] : ["best = best.max(len);"], say: `Od ${i}: ${show(s.slice(i, to))}. ${to < n ? `Sledeći, ${code(s[to])}, bi bio vrsta broj ${k + 1}, pa je tu kraj.` : "Stiglo se do kraja teksta."} Dužina ${len}${better ? ", najveća do sada" : ""}.${!again && i && len > 1 ? (again = true, " Skoro sve ove znakove je pročitao i prethodni početak.") : ""}` });
      }
      f.push({ ...answerFrame(s, k, best), hl: ["pub fn length_of_longest_substring_k_distinct"], say: `Najduže je <b>${best}</b>. Za ${n} ${plural(n, "znak", "znaka", "znakova")} teksta ${plural(reads, "bilo je", "bila su", "bilo je")} ${reads} ${plural(reads, "čitanje", "čitanja", "čitanja")}.` });
      return f;
    },
    draw(f, { s }) {
      return [...top(f.answer ? "gotovo" : f.start < 0 ? "početak: –" : `početak: ${f.start}`, `najduže do sada: ${f.best}`), ...row(s, f), ...(f.answer || f.start < 0 ? [] : [mark.pointer("L", left(f.start, s.length) + S / 2, Y - 12, "start", { down: true, state: "active" })])];
    },
    article: [
      ["Ideja", `<p>Najduži deo negde počinje. Ako se proba svaki početak i sa njega ide dokle može, taj početak ne može da se propusti. Vidi ${concept("gruba-sila", "Gruba sila")}.</p>`],
      ["Zašto sme da se stane", `<p>Kad naiđe znak viška, sadrži ga i svaki duži deo sa istim početkom. Dalje nema šta da se traži, pa ${code("break")} ne gubi ništa.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · D)</b>, gde je D dužina najdužeg ispravnog dela, a u najgorem slučaju O(n²). Kod slučajnih 26 slova i k = 10 je D mali, pa je gruba sila samo oko dvadeset puta sporija od najboljeg. Kad je jedanaesta vrsta retka, delovi su dugi stotinama znakova i razlika je mnogo veća.</p><p><b>Memorija, O(1)</b>: tabela od 256 oznaka.</p>`],
      ["Šta se radi uzalud", `<p>Ako se od početka i stiglo do mesta r, onda se od početka i + 1 stiže <b>bar</b> dotle, jer kraći deo nema više vrsta od dužeg. Gruba sila to ne koristi, nego isti put prelazi ponovo. Svako sledeće rešenje kreće od mesta gde je prethodni početak stao.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("let slot = &mut seen[usize::from(byte)]")} uzima mesto u tabeli jednom, pa se kroz njega i čita i upisuje.</li><li>Tabela ima 256 mesta, a indeks je bajt. Prevodilac zato zna da je indeks uvek ispravan i izbacuje proveru granica. Vidi ${concept("direktno-adresiranje", "Direktno adresiranje")}.</li></ul>`],
    ],
  };

  // ---------- 2. spisak po poslednjem viđenju ----------
  const lastSeen = {
    id: "poslednje_vidjenje", tab: "2. Po poslednjem viđenju", name: "Spisak po poslednjem viđenju", file: "last_seen", title: "Levi kraj skače iza najdavnije viđenog", height: 300,
    time: "O(k · n)", space: "O(k)",
    lead: "Pamti se najviše k znakova, poređanih po tome kad su poslednji put viđeni. Kad stigne nova vrsta, a mesta nema, izlazi prvi u redu, i prozor počinje odmah iza njegovog poslednjeg pojavljivanja.",
    pro: "Tekst ne mora da se čuva: dovoljan je tok znakova", con: "Svaki znak traži svoje mesto u spisku, do k koraka",
    why: [["Prednost", "Levi kraj se računa, a ne traži korak po korak. Zato stari znakovi više ne moraju da budu dostupni."], ["Mana", "Za k = 50 je na dugačkom tekstu više od dvadeset puta sporije od najboljeg."]],
    frames({ s, k }) {
      const n = s.length, f = [];
      let recent = [], l = 0, best = 0, toldOld = false, toldMove = false;
      if (!k) {
        f.push({ best, recent, r: -1, hl: ["if k == 0"], say: "Za k = 0 je jedini ispravan deo prazan. Taj slučaj mora da se odvoji: ostatak koda u prozoru uvek zadrži bar tekući znak." });
        f.push({ ...answerFrame(s, k, 0), recent, hl: ["return 0;"], say: "Vraća se <b>0</b>, bez čitanja teksta." });
        return f;
      }
      f.push({ best, recent, l: 0, r: -1, hl: ["let mut recent: Vec<(u8, usize)>"], say: `Spisak ${code("recent")} je prazan. U njega staje najviše ${k} ${plural(k, "znak", "znaka", "znakova")}, a uz svaki piše gde je poslednji put viđen. Prvi u redu je onaj koji najduže nije viđen.` });
      for (let r = 0; r < n; r++) {
        const c = s[r], at = recent.findIndex(([x]) => x === c);
        let say, hl, out = null, old = l;
        if (at >= 0) {
          const was = recent[at][1], moved = at < recent.length - 1;
          recent = [...recent.slice(0, at), ...recent.slice(at + 1), [c, r]];
          hl = ["recent[at..].rotate_left(1);"];
          say = `${code(c)} je već u prozoru. Mesto mu se menja sa ${was} na ${r}${moved ? ", i prelazi na kraj reda" : ", a na kraju reda je i bio"}.${moved && !toldMove ? (toldMove = true, " Njegov raniji primerak više nije važan: znak ostaje u prozoru dokle god je poslednji unutra.") : ""}`;
        } else {
          if (recent.length === k) { out = recent[0]; recent = recent.slice(1); l = out[1] + 1; }
          recent = [...recent, [c, r]];
          hl = out ? ["let (_, last) = recent.remove(0);", "left = last + 1;"] : ["recent.push((byte, right));"];
          say = out ? `${code(c)} je nova vrsta, a mesta nema. Izlazi ${code(out[0])}, prvi u redu, poslednji put viđen na ${out[1]}. Levi kraj <b>skače pravo na ${l}</b>${l - old > 1 ? `, preko ${l - old} ${plural(l - old, "znaka", "znaka", "znakova")} odjednom` : ""}.${toldOld ? "" : (toldOld = true, " Svaki raniji početak bi zadržao i njega i sve ostale, dakle vrstu previše.")}` : `${code(c)} je nova vrsta i ima mesta, pa staje na kraj reda.`;
        }
        const len = r + 1 - l, better = len > best;
        if (better) best = len;
        f.push({ best, recent, l, r, out: out?.[0], gone: out ? [...Array(l - old).keys()].map((x) => x + old) : [], hl, say: `${say} Dužina je ${len}${better ? ", najveća do sada" : ""}.` });
      }
      f.push({ ...answerFrame(s, k, best), recent, hl: ["best as i32"], say: `Najduže je <b>${best}</b>. Nijedan znak teksta nije pročitan dvaput: levi kraj se računa iz spiska, a ne iz teksta.` });
      return f;
    },
    draw(f, { s, k }) {
      const w = 84, x0 = (W - k * (w + 10) + 10) / 2, m = [...top(f.answer ? "gotovo" : f.r < 0 ? "početak" : `znak ${f.r}`, `najduže do sada: ${f.best}`), ...row(s, f), ...ends(s, f)];
      if (!k) return [...m, mark.text("none", W / 2, 230, "k = 0: spisak ne postoji", { anchor: "middle", cls: "label", size: 15 })];
      m.push(label("rl", W / 2, 200, "recent: najdavnije viđen → tek viđen", { anchor: "middle" }));
      for (let i = f.recent.length; i < k; i++) m.push(mark.cell("free" + i, x0 + i * (w + 10), 212, w, 42, "", { state: "ghost" }));
      f.recent.forEach(([c, p], i) => m.push(mark.cell("q" + c, x0 + i * (w + 10), 212, w, 42, `${c} : ${p}`, { size: 17, state: !f.answer && i === f.recent.length - 1 ? "active" : "seen" })));
      return m;
    },
    article: [
      ["Ideja", `<p>Prozor sa brojačima pomera levi kraj znak po znak dok neka vrsta ne nestane. Ali unapred se zna koja će nestati prva: ona čiji je <b>poslednji</b> primerak najviše levo. Zna se i gde tada staje levi kraj: odmah iza tog primerka. Ako se za svaku vrstu pamti samo mesto poslednjeg viđenja, brojači nisu potrebni.</p>`],
      ["Isto kao LRU keš", `<p>Spisak se ponaša tačno kao ${concept("lru-kes", "LRU keš")} sa k mesta: svaka upotreba premešta znak na kraj, a kad nema mesta, izbacuje se prvi, onaj koji najduže nije korišćen. Prozor je tada „sve od poslednjeg izbacivanja“.</p>`],
      ["Zašto je tačno", `<p>Pravilo posle svakog znaka: u spisku su sve vrste iz prozora, poređane po poslednjem viđenju, a levi kraj je najmanji početak za koji je deo ispravan. Kad stigne nova vrsta, svaki početak do mesta ${code("last")} zadržava svih k starih vrsta plus novu. Prvi početak iza njega izbacuje tačno jednu.</p>`],
      ["Kada je ovo pravo rešenje", `<p>Kad znakovi stižu jedan po jedan i ne čuvaju se: dnevnik, mrežni tok, fajl veći od memorije. Prozor sa brojačima mora ponovo da pročita znak koji izlazi, dakle da čuva ceo prozor, a on može da bude dug koliko i tok. Ovde je dovoljno k parova. To je i uobičajeno dodatno pitanje uz ovaj zadatak.</p>`],
      ["Složenost", `<p><b>Vreme, O(k · n)</b>: spisak se pretražuje i pomera, a kratak je. <b>Memorija, O(k)</b>, bez samog teksta. Sa uređenom mapom po mestu bi bilo O(n log k), a sa dvostruko povezanom listom i tabelom O(n), ali za k do 50 kratak niz u jednom komadu memorije ima malo šta da izgubi.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("rposition", "rposition")} traži od kraja, jer je tek viđen znak najčešće blizu kraja reda.</li><li>${code("recent[at..].rotate_left(1)")} prebacuje jedan element na kraj isečka, a ostale pomera za jedno mesto ulevo, bez brisanja i ponovnog ubacivanja. Vidi ${concept("rotate-left-i-rotate-right", "rotate_left i rotate_right")}.</li><li>Bez izdvojenog k = 0 bi ${code("recent.remove(0)")} nad praznim spiskom prekinuo program.</li></ul>`],
    ],
  };

  // ---------- 3. prozor sa brojačima ----------
  const windowCounts = {
    id: "prozor", tab: "3. Prozor sa brojačima", name: "Prozor sa brojačima", file: "window_counts", title: "Levi kraj ide dok prozor ne postane ispravan", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Desni kraj dodaje znak i povećava mu brojač. Ako je vrsta previše, levi kraj izbacuje znakove jedan po jedan, sve dok nekoj vrsti brojač ne padne na nulu.",
    pro: "Prozor je posle svakog koraka ispravan, pa zna i gde je najduži deo", con: "Koliko će puta krenuti levi kraj, zavisi od teksta, i procesor to stalno pogrešno predviđa",
    why: [["Prednost", "Opšti oblik: radi za svaki uslov koji može da se održava dodavanjem i oduzimanjem jednog elementa."], ["Mana", "Na slučajnom tekstu je nekoliko puta sporije od prozora koji se ne skuplja, iako radi skoro isto."]],
    frames({ s, k }) {
      const n = s.length, f = [], counts = {};
      let l = 0, best = 0, distinct = 0, told = false;
      const snap = (o) => f.push({ best, l, distinct, counts: { ...counts }, ...o });
      snap({ r: -1, hl: ["let mut counts = [0u32; 256];"], say: `Tabela ima brojač za svaki bajt, ukupno 256; na slici su samo znakovi iz teksta. ${code("distinct")} je broj brojača koji nisu nula.` });
      for (let r = 0; r < n; r++) {
        const c = s[r], fresh = !counts[c];
        counts[c] = (counts[c] ?? 0) + 1;
        if (fresh) distinct++;
        if (distinct > k) {
          snap({ r, bad: r, over: true, look: c, hl: ["if *slot == 0", "while distinct > k"], say: `${code(c)} je vrsta broj ${distinct}, a sme najviše ${k}. Levi kraj kreće.${told ? "" : (told = true, " Koliko će daleko stići, ne zna se unapred.")}` });
          const from = l;
          let g;
          while (distinct > k) { g = s[l++]; if (!--counts[g]) distinct--; }
          const len = r + 1 - l, better = len > best;
          if (better) best = len;
          snap({ r, look: g, gone: [...Array(l - from).keys()].map((x) => x + from), hl: ["*gone -= 1;", "left += 1;"], say: `${l - from === 1 ? `Izlazi ${code(g)}, i brojač mu` : `Redom izlaze ${[...s.slice(from, l)].map(code).join(", ")}. Tek kod poslednjeg brojač`} pada na nulu, pa je broj vrsta opet ${distinct}. Prozor je ${show(s.slice(l, r + 1))}, dužine ${len}${better ? ", najveće do sada" : ""}.` });
        } else {
          const len = r + 1 - l, better = len > best;
          if (better) best = len;
          snap({ r, look: c, hl: fresh ? ["if *slot == 0", "best = best.max(right + 1 - left);"] : ["*slot += 1;", "best = best.max(right + 1 - left);"], say: `${code(c)} ${fresh ? `je nova vrsta, sada ih je ${distinct}, što je dozvoljeno` : "je već u prozoru, pa se broj vrsta ne menja"}. Dužina ${len}${better ? ", najveća do sada" : ""}.` });
        }
      }
      snap({ ...answerFrame(s, k, best), hl: ["best as i32"], say: `Najduže je <b>${best}</b>. Desni kraj je napravio ${n} ${plural(n, "korak", "koraka", "koraka")}, a levi ${l}. Ni jedan ni drugi se nije vraćao.` });
      return f;
    },
    draw: (f, { s, k }) => [...top(f.answer ? "gotovo" : f.r < 0 ? `sme različitih: ${k}` : `različitih: ${f.distinct} od ${k}`, `najduže do sada: ${f.best}`), ...row(s, f), ...ends(s, f), ...countRow(s, f)],
    article: [
      ["Ideja", `<p>Prozor je deo od L do R. Desni kraj ide po jedno mesto. Ako time nastane vrsta previše, levi ide dok neka vrsta potpuno ne izađe. Da bi se znalo kada, nije dovoljno znati da li je znak u prozoru, nego <b>koliko puta</b>. To je ${concept("prebrojavanje", "prebrojavanje")} u tabeli po kodu znaka.</p>`],
      ["Zašto je tačno", `<p>Posle svakog kruga je prozor najduži ispravan deo koji se završava na R. Levi kraj se pomera samo dok deo nije ispravan, a početak koji je jednom bio predalek ostaje predalek i za svako veće R. Najduži deo se negde završava, i kad R stigne tamo, prozor je baš on.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>, iako je petlja u petlji: levi kraj za ceo tekst napravi najviše n koraka. <b>Memorija, O(1)</b>: 256 brojača po 4 bajta, dakle 1 KB, ma koliko bilo k.</p>`],
      ["Gde se gubi vreme", `<p>Unutrašnja petlja se nekad ne izvrši nijednom, nekad jednom, nekad deset puta, i to zavisi od sadržaja. Procesor unapred pogađa kuda će grana, a pogrešan pogodak košta petnaestak taktova. Na slučajnom tekstu ih je mnogo. Kad je višak redak, pogađa skoro uvek, i tada je razlika prema najbržem najmanja.</p>`],
      ["Kada ipak uzeti baš ovo", `<ul><li><b>Treba i sam deo</b>, a ne samo dužina: L i R su u svakom trenutku ispravan deo.</li><li><b>Treba po jedan odgovor za svako R</b>, recimo koliko ispravnih delova ima ukupno: na svakom R ih se završava R + 1 − L.</li><li><b>Traži se najkraći deo</b>, kao u zadatku ${problem("0076", "minimum_window", "76")}. Tu prozor mora da se skuplja.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${code("distinct")} se menja samo kad brojač prelazi preko nule. Da se povećava pri svakom ulasku, brojao bi primerke, a ne vrste.</li><li>Za k = 0 petlja izbaci i sam tekući znak, L pretekne R za jedan i dužina je 0. Zato je dužina ${code("right + 1 - left")}: oblik ${code("right - left + 1")} bi oduzimao veće od manjeg i prekinuo program.</li></ul>`],
    ],
  };

  // ---------- 4. prozor koji se ne skuplja ----------
  const steady = {
    id: "stalni_prozor", tab: "4. Prozor koji se ne skuplja", name: "Prozor koji se ne skuplja", file: "steady_window", best: true, technique: ["Sliding window", "Counting", "Direct addressing"], title: "Raste ili se pomera, nikad se ne smanjuje", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Kad je nađen ispravan deo dužine 8, kraći više nikog ne zanima. Zato se prozor posle viška ne skuplja do ispravnog, nego izbaci tačno jedan znak i samo se pomeri. Raste jedino kad je ispravan.",
    pro: "Najbrže na svakom merenom ulazu; najviše jedan znak izlazi po koraku, pa nema unutrašnje petlje", con: "Na kraju je poznata samo dužina: sam prozor ne mora da bude ispravan",
    why: [["Zašto je izabrano", "Ista složenost kao obični prozor, a na slučajnom tekstu nekoliko puta brže, jer je posao po znaku stalan."], ["Ključ", "Dužina prozora je sama po sebi najbolji rezultat do sada, pa promenljiva best nije ni potrebna."]],
    frames({ s, k }) {
      const n = s.length, f = [], counts = {};
      let l = 0, distinct = 0, told = false, bad = false, grew = false;
      const snap = (o) => f.push({ l, distinct, counts: { ...counts }, ...o });
      snap({ r: -1, len: 0, hl: ["let mut counts = [0u32; 256];"], say: `Isti brojači kao malopre. Razlika je u pravilu: prozor sme da bude i neispravan, ali <b>nikad ne sme da postane kraći</b>. Ne vodi se ${code("best")}, jer je dužina prozora baš to.` });
      for (let r = 0; r < n; r++) {
        const c = s[r], fresh = !counts[c];
        counts[c] = (counts[c] ?? 0) + 1;
        if (fresh) distinct++;
        if (distinct > k) {
          const g = s[l], now = distinct;
          if (!--counts[g]) distinct--;
          l++;
          const len = r + 1 - l, ok = distinct <= k;
          snap({ r, len, look: g, gone: [l - 1], over: !ok, slid: true, hl: ["if distinct > k", "left += 1;"], say: `${code(c)} ulazi i različitih je ${now}, više od ${k}. Izlazi <b>samo jedan</b> znak, ${code(g)}, pa se prozor pomerio, a dužina je ostala ${len}. ${ok ? `Time je opet ispravan: ${len ? show(s.slice(l, r + 1)) : "prazan je"}.` : told ? "I dalje je neispravan, i to ne smeta." : (told = true, `I dalje je neispravan. <b>Ne skuplja se</b>: ispravan deo dužine ${len} je već viđen, a kraći ne može da popravi odgovor.`)}` });
          bad = !ok;
        } else {
          const len = r + 1 - l;
          snap({ r, len, look: c, hl: fresh ? ["distinct += i32::from(*slot == 0);"] : ["*slot += 1;"], say: `${code(c)} ${fresh ? `je nova vrsta, ${distinct}. po redu` : "je već tu"}. Prozor je ispravan, pa levi kraj miruje i dužina raste na ${len}.${l && !grew ? (grew = true, ` Duži je od svega dosad, i to baš zato što raste samo kad je ispravan.`) : ""}` });
          bad = false;
        }
      }
      const len = n - l, [from, best] = LONGEST(s, k);
      snap({ l: from, r: from + best - 1, len, answer: [len], hl: ["(bytes.len() - left) as i32"], say: `Kraj teksta. Levi kraj je stao na ${l}, pa je odgovor ${n} − ${l} = <b>${len}</b>. ${bad || (best && s.slice(l) !== s.slice(from, from + best)) ? `Sam prozor je na kraju ${show(s.slice(l))}${bad ? " i nije ispravan" : ""}, a najduži ispravan deo, zelen na slici, je ostao iza njega. Tačna je samo dužina, a ona se i traži.` : "Ovde je prozor na kraju i sam ispravan deo, ali to nije pravilo."}` });
      return f;
    },
    draw: (f, { s, k }) => [...top(f.answer ? "gotovo" : f.r < 0 ? `sme različitih: ${k}` : `različitih: ${f.distinct} od ${k}`, `dužina prozora: ${f.len}`), ...row(s, f), ...ends(s, f), ...countRow(s, f)],
    article: [
      ["Ideja", `
        <p>Obični prozor posle svakog viška se skupi, pa polako raste nazad. Sve dok je kraći od najboljeg do sada, taj rast ničemu ne služi. Ako se traži samo dužina, prozor može da zadrži najbolju postignutu i da se sa njom samo pomera, dok ne naiđe na mesto gde sme da poraste.</p>
        <p>Zato umesto ${code("while")} stoji ${code("if")}. Svaki korak uvede jedan znak i izbaci najviše jedan.</p>`],
      ["Zašto je tačno", `
        <ul><li><b>Odgovor nije prevelik.</b> Prozor poraste samo u koraku u kom posle ulaska novog znaka ima najviše k vrsta. U tom trenutku je ispravan, i ima baš tu dužinu. Dakle svaka dužina koju je imao postoji kao ispravan deo.</li>
        <li><b>Odgovor nije premali.</b> Neka najduži ispravan deo ide od a do b. Dok desni kraj ne pređe b, levi ne može da pređe a: da bi to učinio, u prozoru koji počinje na a bi moralo da bude više od k vrsta, a taj prozor je početak ispravnog dela. Kad R stigne na b, prozor zato obuhvata ceo taj deo, i od tada se ne smanjuje.</li></ul>`],
      ["Zašto je brže od običnog prozora", `
        <p>Broj izmena brojača je manji ili isti, ali to nije glavni razlog. Glavni je što nema petlje nepoznate dužine. Kad se prozor jednom raširi, na slučajnom tekstu je skoro stalno pomalo neispravan. Uslov ${code("distinct > k")} je tada gotovo uvek ispunjen, pa ga procesor pogađa bez greške. Kad je višak redak, uslov skoro nikad nije ispunjen, i opet je predvidljiv.</p>
        <p>Drugi uslov, da li je brojač došao na nulu, jeste nepredvidljiv. Zato nije ${code("if")}, nego se poređenje pretvori u 0 ili 1 i oduzme. Probana je i verzija bez ijednog grananja, gde se i levi kraj pomera za 0 ili 1. Bila je na velikim ulazima 1,5 do 2 puta sporija, verovatno zato što tada svaki korak mora da sačeka levi kraj izračunat u prethodnom, a dobro pogođena grana to čekanje preskoči.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: tačno n koraka, bez unutrašnje petlje. Za 50.000 znakova oko desetinke milisekunde, na svakom rasporedu slično. <b>Memorija, O(1)</b>: 1 KB za brojače.</p>`],
      ["Zamke", `
        <ul><li><b>Prozor na kraju nije odgovor, samo njegova dužina jeste.</b> Ko treba i sam deo, neka u koraku u kom prozor poraste upamti ${code("left")}.</li>
        <li><b>Ne mešaj dva pravila.</b> Čim se uvede ${code("while")}, dužina više nije najbolja do sada i mora da se vodi ${code("best")}.</li>
        <li><b>Važi samo za najduži deo.</b> Za najkraći, ili za broj delova, prozor mora da zna tačnu granicu za svako R.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("i32::from(*slot == 0)")} pretvara ${code("bool")} u 0 ili 1, bez ${code("if")}.</li>
        <li>Indeks ${code("usize::from(byte)")} u tabelu od 256 mesta ne traži proveru granica. ${code("bytes[left]")} je traži, jer prevodilac ne zna da levi kraj ne može da prestigne desni.</li>
        <li>Pozajmica ${code("slot")} prestaje pre nego što se uzme ${code("gone")}. Moraju redom: znak koji ulazi i onaj koji izlazi mogu da budu isti brojač.</li></ul>`],
    ],
  };

  LC.start({
    number: 340, title: "Longest Substring with At Most K Distinct Characters", difficulty: "Srednje", url: "https://leetcode.com/problems/longest-substring-with-at-most-k-distinct-characters/", strict: true,
    meta: {
      date: "2026-12-25",
      card: "najduzi-deo",
      summary: "Nađi dužinu najduže podniske sa najviše k različitih znakova (premium).",
      topics: ["Strings", "Sliding window", "Hash table"],
      techniques: ["Brute force", "Sliding window", "Counting", "Direct addressing"],
      structures: ["Array", "Vec"],
      rust: ["as_bytes", "enumerate", "rposition", "rotate_left and rotate_right"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 16 }, { id: "k", label: "k", size: 3 }],
      presets: [
        { label: "Najdavnije viđen izlazi", values: { s: "abacadcccdb", k: "3" } },
        { label: "LeetCode 1", values: { s: "eceba", k: "2" } },
        { label: "LeetCode 2", values: { s: "aa", k: "1" } },
        { label: "Najduži na početku", values: { s: "aabbabcdabcd", k: "2" } },
        { label: "Svi staju", values: { s: "abcabc", k: "5" } },
        { label: "k = 0", values: { s: "abca", k: "0" } },
      ],
      parse(v) {
        const s = v.s.trim(), k = Number(v.k);
        if (!s.length) throw new Error("Tekst ima bar jedan znak.");
        if (s.length > MAX.s) throw new Error(`Za prikaz je dozvoljeno najviše ${MAX.s} znakova.`);
        if (!/^[A-Za-z0-9]+$/.test(s)) throw new Error("Za prikaz su dozvoljena engleska slova i cifre.");
        if (!/^\d+$/.test(String(v.k).trim()) || k > MAX.k) throw new Error(`Za prikaz je k ceo broj od 0 do ${MAX.k}.`);
        return { s, k };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX.s), many = 1 + Math.floor(rnd() * 6);
        return { s: Array.from({ length: n }, () => "abcdeA"[Math.floor(rnd() * many)]).join(""), k: Math.floor(rnd() * (MAX.k + 1)) };
      },
      /** Nezavisno od scena: za svaku dužinu, od najveće, da li postoji ispravan deo. */
      valid({ s, k }, [ans]) {
        for (let len = s.length; len > 0; len--) for (let i = 0; i + len <= s.length; i++) {
          const part = s.slice(i, i + len);
          if ([...part].filter((c, p) => part.indexOf(c) === p).length <= k) return ans === len;
        }
        return ans === 0;
      },
    },
    scenes: [task, brute, lastSeen, windowCounts, steady],
    compare: {
      nLabel: "broj znakova", race: [1000, 10000, 50000],
      layouts: [["random", "26 slova, k = 10"], ["runs", "ponovljena slova, k = 10"], ["rare", "višak je redak, k = 10"], ["wide", "90 znakova, k = 50"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst. „Ponovljena slova“: svako slovo se javi 1 do 12 puta zaredom. „Višak je redak“: deset slova je izmešano, a jedanaesto se javlja u proseku na svakih 500 mesta, pa su ispravni delovi dugi stotinama znakova.",
      verdictTitle: "Izabrano: prozor koji se ne skuplja",
      verdict(bench, num) {
        const N = 50000, at = (l) => bench[l].find((r) => r.n === N), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, us = (v) => `${num(Math.round(v / 1000))} µs`;
        const R = at("random"), r = at("runs"), q = at("rare"), w = at("wide"), mine = [R, r, q, w].map((o) => o.steady_window);
        const kinds = { random: "26 slova", runs: "ponovljena slova", rare: "redak višak", wide: "90 znakova" }, names = { brute_force: "gruba sila", last_seen: "spisak", window_counts: "prozor sa brojačima" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((k) => o[k] < o.steady_window * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(o.n)}: za ${Math.round((1 - o[k] / o.steady_window) * 100)} %`)));
        return `<p>O(n) vremena, bez unutrašnje petlje. Za ${num(N)} znakova mu treba od ${us(Math.min(...mine))} do ${us(Math.max(...mine))}, zavisno od rasporeda.</p>
        <ul><li><b>Zašto ne prozor sa brojačima:</b> ista složenost, a ${x(R.window_counts, R.steady_window)} puta sporije na slučajnim slovima i ${x(w.window_counts, w.steady_window)} puta na 90 znakova sa k = 50. Kad je višak redak, ${x(q.window_counts, q.steady_window)} puta. Ostaje pravi izbor kad treba i sam deo, a ne samo dužina.</li>
        <li><b>Zašto ne spisak po poslednjem viđenju:</b> ${x(R.last_seen, R.steady_window)} puta sporije za k = 10 i ${x(w.last_seen, w.steady_window)} puta za k = 50. Zauzvrat ne mora da čuva tekst, pa je najbolji za tok podataka.</li>
        <li><b>Zašto ne gruba sila:</b> O(n²) u najgorem slučaju. Na slučajnim slovima ${x(R.brute_force, R.steady_window)} puta sporija, a kad je višak redak ${x(q.brute_force, q.steady_window)} puta.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije sporije za više od 3 %."} Gubi u onome što zna na kraju: poznata je dužina, ali ne i mesto.</li></ul>`;
      },
      article: [
        ["Šta se pamti", `
          <table><thead><tr><th>rešenje</th><th>pamti</th><th>levi kraj</th><th>čita ponovo stare znakove</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>viđene vrste, iznova za svaki početak</td><td>svaki redom</td><td>da, za svaki početak</td></tr>
          <tr><td>po poslednjem viđenju</td><td>k znakova i mesta</td><td>skok</td><td>ne</td></tr>
          <tr><td>prozor sa brojačima</td><td>brojač po znaku</td><td>dok treba</td><td>da, jednom</td></tr>
          <tr><td>prozor koji se ne skuplja</td><td>brojač po znaku</td><td>najviše za jedan</td><td>da, najviše jednom</td></tr></tbody></table>`],
        ["Kako izabrati u praksi", `
          <ul><li><b>Treba samo dužina</b> (najduža sesija sa najviše pet proizvoda): prozor koji se ne skuplja.</li>
          <li><b>Treba i koji je to deo:</b> prozor sa brojačima, ili isti stalni prozor koji pri svakom rastu upamti levi kraj.</li>
          <li><b>Podaci stižu uživo i ne čuvaju se:</b> spisak po poslednjem viđenju.</li>
          <li><b>k je tačno 2:</b> dve promenljive i dužina poslednjeg niza istih, zadatak ${problem("0159", "longest_two_distinct", "159", "poslednji_niz")}.</li></ul>`],
        ["Znakovi van ASCII i druge vrednosti", `
          <p>Tabela po bajtu broji bajtove, a „č“ su dva. Za takav tekst prvo ${code("s.chars()")} u niz, a brojači u ${concept("hashmap", "HashMap")}. Isto važi kad elementi nisu znakovi nego, recimo, šifre proizvoda. Pravilo prozora ostaje isto, a u mapi se vodi broj vrsta posebno, kao i ovde, pa ključevi sa nulom ne moraju da se brišu.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prozor sa heš mapom.</b> Isti prozor, samo su brojači u mapi. Izmeren je u zadatku ${problem("0159", "longest_two_distinct", "159", "prozor_mapa")}, gde je bio desetak puta sporiji od tabele.</li>
          <li><b>Uređena mapa po poslednjem viđenju</b> (${concept("btreemap", "BTreeMap")}), O(n log k). Ista ideja kao spisak, sa boljom granicom za veliko k. Ovde je k najviše 50.</li>
          <li><b>Binarna pretraga po dužini.</b> Ako postoji ispravan deo dužine 8, postoji i dužine 7, pa može da se traži granica, a svaka proba je prozor stalne dužine. O(n log n), i ništa ne dobija.</li></ul>`],
      ],
    },
  });
})();
