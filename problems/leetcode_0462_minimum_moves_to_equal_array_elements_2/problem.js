// Minimum Moves to Equal Array Elements II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const many = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const show = (v) => String(v).replace("-", "−");
  const minus = (v) => (v < 0 ? `(${show(v)})` : show(v));
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const plus = (a) => a.map(show).join(" + ");
  const summed = (a) => (a.length > 1 ? `${plus(a)} = ${show(sum(a))}` : show(a[0]));
  const MAX_N = 9, MAX_V = 9999;

  // ---------- račun ----------
  const sort = (a) => [...a].sort((x, y) => x - y);
  const median = (a) => sort(a)[a.length >> 1];
  const away = (a, t) => a.map((x) => Math.abs(x - t));
  const cost = (a, t) => sum(away(a, t));
  const mean = (a) => Math.round(sum(a) / a.length) || 0;

  // ---------- crtanje ----------
  const CW = 78, X = (i, n) => (W - n * CW) / 2 + i * CW + 3, mid = (i, n) => X(i, n) + (CW - 6) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  const row = (key, y, name, a, look) => [label(key + "_", 24, y - 9, name), ...a.map((v, i) => mark.cell(key + i, X(i, a.length), y, CW - 6, 36, v == null ? "" : show(v), { size: 17, state: v == null ? "ghost" : look(i) }))];
  /** Isto, ali za brojeve koji se premeštaju: ključ je početno mesto broja. */
  const items = (a) => a.map((v, id) => ({ v, id }));
  const moving = (y, name, a, look) => [label("m_", 24, y - 9, name), ...a.map((x, i) => mark.cell("m" + x.id, X(i, a.length), y, CW - 6, 36, show(x.v), { size: 17, state: look(i, x) }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Gde se naći da ukupan put bude najkraći", height: 300,
    lead: "U jednom potezu se <b>jedan</b> broj poveća ili smanji za jedan. Koliko je najmanje poteza potrebno da svi brojevi postanu jednaki?",
    frames({ a }) {
      const n = a.length, s = sort(a), t = mean(a), m = median(a), best = cost(a, m), bad = cost(a, t), f = [], low = s[(n - 1) >> 1], left = t > m;
      f.push({ now: a, say: `${n === 1 ? "Broj je samo jedan, pa je odgovor unapred jasan. Pravilo je ipak isto za svaki niz." : `Ima ${many(n)}.`} Svi treba da stignu na isti cilj, a svaki do njega ide sam, korak po korak. Broj poteza je zato <b>zbir udaljenosti</b> do cilja. Pitanje je samo koji cilj izabrati.` });
      f.push({ now: a, t, name: "prosek", say: `Prva pomisao je prosek, ovde ${show(t)}${Number.isInteger(sum(a) / n) ? "" : " (zaokruženo)"}. Udaljenosti su ispod brojeva, a zbir je ${show(bad)}.` });
      f.push({ now: a, t: m, name: "srednji po veličini", say: `Drugi pokušaj: broj koji bi u uređenom nizu bio u sredini, ${show(m)}. Zbir je ${show(best)}${bad > best ? `, za ${show(bad - best)} manje. <b>Prosek nije tačan odgovor.</b> Njega vuku najdalji brojevi` : ". Ovde je i prosek bio jednako dobar, ali to ne mora tako da bude"}.` });
      const gain = s.filter((x) => (left ? x < t : x > t)).length, lose = n - gain;
      f.push({ now: s, t, name: "prosek", sides: true, say: bad > best ? `Zašto? Isti brojevi, uređeni. Pomeri cilj sa ${show(t)} za jedan ${left ? "naniže" : "naviše"}: korak manje ${plural(gain, "hoda", "hodaju", "hoda")} ${many(gain)}, a korak više ${many(lose)}. Zbir padne za ${gain - lose}. Isplati se ići ka strani na kojoj je <b>više brojeva</b>, ma koliko drugi bili daleko.` : "Zašto baš sredina? Isti brojevi, uređeni. Kad se cilj pomeri za jedan, svi sa jedne strane hodaju korak manje, a svi ostali korak više. Pomeranje se isplati samo ka strani na kojoj je <b>više od polovine</b> brojeva." });
      f.push({ now: s, t: m, name: "medijana", balanced: true, done: true, answer: best, say: `Kad se strane izjednače, nijedno pomeranje više ne pomaže. To je ${concept("medijana", "medijana")}. ${n % 2 === 0 && low !== m ? `Brojeva je paran broj, pa je svaki cilj od ${show(low)} do ${show(m)} jednako dobar.` : ""} Odgovor je <b>${show(best)}</b>.`.replace(/ {2,}/g, " ") });
      return f;
    },
    draw(f) {
      const a = f.now, n = a.length, d = f.t == null ? a.map(() => null) : away(a, f.t);
      const look = (i) => (f.t == null ? "idle" : f.balanced ? (i === n >> 1 ? "found" : i < n >> 1 ? "active" : "compare") : f.sides ? (a[i] === f.t ? "seen" : a[i] < f.t ? "active" : "compare") : a[i] === f.t ? "found" : "idle");
      const m = [...row("a", 54, f.sides || f.balanced ? "nums, uređeni" : "nums", a, look), ...row("d", 142, "udaljenost do cilja", d, () => (f.done ? "found" : "seen"))];
      if (f.t != null) m.push(center("t", 222, `cilj ${show(f.t)}, ${f.name}`), center("s", 256, `zbir: ${show(sum(d))}`));
      if (f.sides) m.push(label("l", W / 2, 286, `manjih od cilja: ${a.filter((x) => x < f.t).length}, većih: ${a.filter((x) => x > f.t).length}`, { anchor: "middle" }));
      if (f.balanced) m.push(label("l", W / 2, 286, `ispred srednjeg: ${n >> 1}, iza njega: ${n - 1 - (n >> 1)}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("[1, 2, 3]")} odgovor je 2: jedinica poraste, trojka padne, i svi su 2. Za ${code("[1, 10, 2, 9]")} je 16. U ${problem("0453", "minimum_moves_to_equal_array_elements", "zadatak", "zadatku 453")} jedan potez povećava sve osim jednog, pa je tamo cilj uvek najmanji broj. Ovde svaki broj ide za sebe, i sme na obe strane.</p>`],
      ["Dokaz pomeranjem cilja", `
        <p>Neka je L brojeva levo od cilja, i D na cilju ili desno. Pomeri cilj za jedan ulevo: L brojeva uštedi po potez, a D izgubi po jedan. Zbir se promeni za D − L. Dok je levo više od polovine, isplati se ići ulevo. Simetrično važi za desno. Staje se tek kad nijedna strana nema više od polovine, a to je sredina uređenog niza.</p>
        <p>U računu se nigde nije pojavilo <b>koliko</b> je ko daleko. Broj 40 i broj 4.000 vuku cilj jednako, po jedan korak.</p>`],
      ["Dokaz parovima", `
        <p>Upari najmanji sa najvećim, drugi sa pretposlednjim, i tako redom. Dva broja iz para moraju zajedno da pređu bar razliku između sebe, a tačno toliko pređu kad je cilj između njih. Sredina niza je između <b>u svakom</b> paru. Zato je zbir razlika ujedno i donja granica i dostižan rezultat. Iz ovog dokaza nastaje drugo rešenje.</p>`],
      ["Zašto ne prosek", `
        <p>Za ${code("[1, 2, 3, 4, 100]")} prosek je 22, i do njega treba 156 poteza. Do trojke je dovoljan 101. Prosek daje najmanji zbir <b>kvadrata</b> udaljenosti, što je drugo pitanje. Na nizu kao ${code("[1, 2, 3]")} se razlika ne vidi, i tu greška lako prođe neprimećena.</p>`],
      ["Paran broj brojeva", `
        <p>Tada su srednja dva, i svaki ceo broj između njih je jednako dobar cilj: sa obe strane ih je isto. Prosek ta dva srednja ne mora da se računa, dovoljno je uzeti bilo koji od njih.</p>`],
      ["Šta staje u 32 bita", `
        <p>Brojeva je od 1 do 100.000, svaki od −1.000.000.000 do 1.000.000.000, a odgovor staje u ${code("i32")}.</p>
        <ul><li><b>Razlika dva broja staje:</b> najviše 2.000.000.000, a granica je 2.147.483.647. Da su dozvoljeni svi ${code("i32")} brojevi, ne bi stajala.</li>
        <li><b>Zbir do najboljeg cilja staje</b> u svakom trenutku, jer sabirci nisu negativni, pa nijedan međuzbir nije veći od odgovora.</li>
        <li><b>Zbir do lošeg cilja ne mora da stane:</b> ide do 200.000 milijardi. Zato prvo rešenje sabira u ${code("i64")}.</li></ul>`],
    ],
  };

  // ---------- 1. svaki cilj ----------
  const every = {
    id: "svaki_cilj", tab: "1. Svaki cilj", name: "Svaki cilj", file: "every_target", technique: ["Brute force"], title: "Isprobaj svaki broj iz niza", height: 280,
    time: "O(n²)", space: "O(1)",
    lead: "Najbolji cilj je uvek i jedan od brojeva iz niza. Zato je dovoljno isprobati njih, za svaki sabrati udaljenosti svih, i zapamtiti najmanji zbir.",
    pro: "Ne traži zapažanje o sredini; radi i kad je cena puta neka druga funkcija, ako je cilj i tada među zadatim brojevima", con: "Za 100.000 brojeva je to deset milijardi koraka",
    why: [["Prednost", "Dobro merilo za ostala rešenja, i za kratke nizove dovoljno brzo."], ["Mana", "Susedni ciljevi daju skoro iste zbirove, a svaki se računa ispočetka."]],
    frames({ a }) {
      const n = a.length, f = [{ upto: 0, best: null, hl: ["let mut best = i64::MAX;"], say: "Još nijedan cilj nije isproban, pa je najbolji zbir postavljen na najveći mogući broj." }];
      let best = Infinity;
      a.forEach((t, i) => {
        const c = cost(a, t), better = c < best, seen = a.indexOf(t) < i;
        best = Math.min(best, c);
        f.push({ at: i, t, best, hl: ["let moves: i64 = nums.iter()", ...(better ? ["best = best.min(moves);"] : [])], say: i === 0 ? `Cilj je ${show(t)}, prvi broj. ${n > 1 ? `Udaljenosti su ${summed(away(a, t))}` : "Udaljenost je 0"}. To je za sada najbolje.` : seen ? `Cilj ${show(t)} je već isproban. Kod to ne proverava, i ponovo dobije ${show(c)}.` : `Cilj ${show(t)}: zbir je ${show(c)}. ${better ? "Manje od svega do sada." : c === best ? "Isto kao najbolji." : `Nije bolje od ${show(best)}.`}` });
      });
      f.push({ best, done: true, answer: best, hl: ["best as i32"], say: n === 1 ? "Cilj je bio samo jedan, i odgovor je <b>0</b>." : `Najmanji od ${n} ${plural(n, "zbira", "zbira", "zbirova")} je <b>${show(best)}</b>. Izračunato je ${n} · ${n} = ${n * n} udaljenosti.` });
      return f;
    },
    draw(f, { a }) {
      const m = [...row("a", 54, "nums", a, (i) => (f.done ? (cost(a, a[i]) === f.best ? "found" : "seen") : i === f.at ? "active" : "idle")), ...row("d", 142, f.done ? "zbir za taj cilj" : "udaljenost do cilja", f.done ? a.map((t) => cost(a, t)) : f.at == null ? a.map(() => null) : away(a, f.t), (i) => (f.done ? (cost(a, a[i]) === f.best ? "found" : "seen") : i === f.at ? "active" : "seen"))];
      if (f.at != null) m.push(center("s", 222, `cilj ${show(f.t)}, zbir ${show(cost(a, f.t))}`));
      m.push(center("b", 256, f.best == null ? "best: još ništa" : `best = ${show(f.best)}`, 16));
      return m;
    },
    article: [
      ["Zašto su dovoljni brojevi iz niza", `
        <p>Neka je cilj između dva susedna broja uređenog niza. Dok se pomera između njih, broj onih levo i broj onih desno se ne menjaju, pa zbir svakim korakom raste za isto, pada za isto, ili stoji. U jednom od dva smera zato sigurno ne raste, i može se ići do prvog broja iz niza. Van niza nema razloga da se ide, jer bi svi hodali više.</p>
        <p>Zato ne mora da se isprobava dve milijarde celih brojeva, nego najviše n.</p>`],
      ["Zašto je tačno", `
        <p>Za svaki cilj je zbir izračunat po definiciji, a među isprobanima je sigurno i najbolji. Testovi ovo rešenje porede i sa pretragom u širinu kroz sve nizove koji mogu da nastanu.</p>`],
      ["Zamka: zbir u 32 bita", `
        <p>Zadatak obećava da u 32 bita staje <b>odgovor</b>, a ne i zbir za svaki cilj. Neka je 99.999 brojeva −1.000.000.000, a jedan 1.000.000.000. Odgovor je dve milijarde. Ali kad je na redu baš taj jedan kao cilj, zbir je oko 200.000 milijardi. U ${code("i32")} bi se prelio i mogao slučajno da ispadne najmanji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: n ciljeva puta n udaljenosti. Sabiranje je jednostavno, pa procesor radi više brojeva odjednom, ali kvadrat ostaje. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <p>${concept("abs-diff", "abs_diff")} vraća udaljenost kao ${code("u32")}, koji je uvek dovoljno širok, a ${concept("i64-from", "i64::from")} je proširi pre sabiranja. Tip ${code("i64")} je naveden uz ${code("moves")}, jer ${concept("sum-i-product", "sum")} mora da zna u šta sabira.</p>`],
    ],
  };

  // ---------- 2. dva kraja ----------
  const ends = {
    id: "dva_kraja", tab: "2. Uređivanje i dva kraja", name: "Uređivanje i dva kraja", file: "two_ends", technique: ["Sorting", "Two pointers"], title: "Zbir razlika spoljnih parova", height: 330,
    time: "O(n log n)", space: "O(log n)",
    lead: "Niz se uredi. Najmanji i najveći zajedno pređu tačno svoju razliku, gde god da se nađu između. Isto važi za sledeći par, i tako do sredine. Cilj se nigde ni ne izračuna.",
    pro: "Kod je sam dokaz; na već uređenom nizu od sto i više brojeva najbrže, jer uređivanje samo potvrdi red", con: "Uređuje sve brojeve, a potrebno je samo znati koji je u kojoj polovini",
    why: [["Prednost", "Nema pitanja koji je od dva srednja broja pravi, jer se sredina ne traži."], ["Mana", "Kod izmešanih brojeva skoro sve vreme ode na uređivanje."]],
    frames({ a }) {
      const n = a.length, all = items(a), s = [...all].sort((x, y) => x.v - y.v || x.id - y.id), f = [], pairs = n >> 1;
      let total = 0;
      f.push({ now: all, k: 0, total, hl: ["pub fn min_moves2"], say: "Niz kakav je stigao. Redosled ne utiče na odgovor, pa brojevi smeju da se premeste." });
      f.push({ now: s, sorted: true, k: 0, total, hl: ["nums.sort_unstable();"], say: `Uređeno${s.every((x, i) => x.id === i) ? ", a i bilo je tako" : ""}. Sada se skida po jedan broj sa oba kraja.` });
      for (let k = 0; k < pairs; k++) {
        const lo = s[k].v, hi = s[n - 1 - k].v, d = hi - lo;
        total += d;
        f.push({ now: s, sorted: true, k: k + 1, total, hl: ["moves += high - low;"], say: k === 0 ? `Par ${show(lo)} i ${show(hi)}. Ako je cilj između njih, jedan ide naviše, drugi naniže, i <b>zajedno</b> pređu ${show(hi)} − ${minus(lo)} = ${show(d)}. Manje ne može, jer moraju da se sretnu.` : d === 0 ? `Par ${show(lo)} i ${show(hi)} je već jednak, i ne dodaje ništa.` : `Sledeći par je unutar prethodnog: ${show(hi)} − ${minus(lo)} = ${show(d)}. Ukupno ${show(total)}.` });
      }
      f.push({ now: s, sorted: true, k: pairs, total, done: true, answer: total, hl: ["while let [low, middle @ .., high] = rest {"], say: `${n % 2 ? `Ostao je samo ${show(s[pairs].v)}, i obrazac sa dva kraja više ne odgovara. On je na cilju i ne ide nikud.` : "Nije ostao nijedan broj, pa obrazac sa dva kraja više ne odgovara."} Odgovor je <b>${show(total)}</b>.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, m = moving(54, f.sorted ? "nums, uređeni" : "nums", f.now, (i) => { const k = Math.min(i, n - 1 - i), single = n % 2 && i === n >> 1; return !f.sorted ? "idle" : f.done ? (single ? "found" : "seen") : single ? "idle" : k === f.k - 1 ? "active" : k < f.k ? "seen" : "idle"; });
      for (let k = 0; k < f.k; k++) m.push(mark.cell("p" + k, X(k, n), 110 + k * 40, X(n - 1 - k, n) + CW - 6 - X(k, n), 32, show(f.now[n - 1 - k].v - f.now[k].v), { size: 16, state: f.done ? "found" : k === f.k - 1 ? "active" : "seen" }));
      m.push(center("t", 306, f.done ? `odgovor: ${show(f.total)}` : `moves = ${show(f.total)}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto da se pita gde je cilj, pita se koliko <b>par</b> mora da pređe. Za dva broja je odgovor njihova razlika, i ne zavisi od toga gde se sretnu, dok god je to između njih.</p>`],
      ["Zašto se parovi ne sukobljavaju", `
        <p>Posle ${concept("sortiranje", "uređivanja")} su parovi jedan unutar drugog, kao zagrade. Mesto u sredini pripada svima, pa jedan isti cilj odgovara svakom paru. Kad bi se uparili susedi, na primer prvi i drugi, pa treći i četvrti, njihovi razmaci ne bi imali zajedničko mesto. Zbir bi bio premali i nijedan cilj ga ne bi dostigao.</p>`],
      ["Zašto manje nije moguće", `
        <p>Za svaki cilj t važi |low − t| + |high − t| ≥ high − low. Kad se to sabere po parovima, dobije se da nijedan cilj ne može bolje od zbira razlika. A sredina ga dostiže.</p>`],
      ["Kad je ulaz već uređen", `
        <p>Ugrađeno uređivanje prvo pogleda da li je niz već uređen, i tada je gotovo posle jednog prolaza. Zato je ovo rešenje na takvom ulazu, od sto brojeva naviše, brže i od izabranog. Brojke su u poređenju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog uređivanja; sam zbir je pola prolaza. <b>Memorija, O(log n)</b> za stack uređivanja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("[low, middle @ .., high]")} je ${concept("sabloni-isecaka", "šablon isečka")}: prvi, poslednji i sve između njih. Ne odgovara isečku sa manje od dva člana, pa ${concept("while-let", "while let")} tada stane. Indeksa i poređenja ${code("i < j")} nema.</li>
        <li>${code("sort_unstable")} je dovoljan, jer se jednaki brojevi ničim ne razlikuju.</li></ul>`],
    ],
  };

  // ---------- 3. quickselect ----------
  const select = {
    id: "podela", tab: "3. Podela oko pivota", name: "Podela oko pivota", file: "quickselect", technique: ["Quickselect", "Dutch national flag"], title: "Traži se samo srednji, pa se uređuje samo oko njega", height: 330,
    time: "O(n²)", space: "O(1)",
    lead: "Izabrani broj, pivot, podeli niz na manje, jednake i veće. Posle toga se zna u kojoj je grupi mesto n / 2, i dalje se radi samo u njoj. Na kraju se saberu udaljenosti do nađenog broja.",
    pro: "U proseku O(n); pokazuje kako se do sredine stiže bez uređivanja", con: "Najgori slučaj je O(n²), a kod izmešanih brojeva procesor stalno pogrešno pogađa poređenja",
    why: [["Prednost", "Bez dodatne memorije, i bez ijedne gotove metode."], ["Mana", "Biblioteka radi isto, brže i sa garancijom za najgori slučaj."]],
    frames({ a: nums }) {
      const a = items(nums), n = a.length, half = n >> 1, f = [], told = {};
      let from = 0, to = n, seed = 5, looked = 0;
      const once = (key, first, later = "") => { const t = told[key] ? later : first; told[key] = true; return t; };
      const snap = (o) => f.push({ a: [...a], from, to, ...o });
      snap({ hl: ["let half = nums.len() / 2;"], say: `U uređenom nizu bi srednji broj bio na mestu ${n} / 2 = ${half}. Traži se ko pripada tom mestu, a ostali ne moraju da se poređaju.` });
      for (;;) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const len = to - from, pivot = a[from + Math.floor((seed * len) / 2 ** 32)];
        let less = from, i = from, more = to;
        looked += len;
        const now = () => ({ pivot: pivot.v, less, i, more });
        snap({ ...now(), chosen: pivot.id, hl: ["let pivot = nums[pick];"], say: len === 1 ? `Ostao je samo ${show(pivot.v)}, pa je on i pivot.` : once("pivot", `Nasumično je izabran pivot ${show(pivot.v)}. Manji će ići levo, veći desno, a jednaki ostaju između.`, `Novi pivot je ${show(pivot.v)}. Gleda se samo deo od ${many(len)}, a zatamnjeni su otpali.`) });
        while (i < more) {
          const x = a[i];
          if (x.v < pivot.v) { [a[less], a[i]] = [a[i], a[less]]; less++; i++; snap({ ...now(), hot: x.id, hl: ["nums.swap(less, i);"], say: `${show(x.v)} je manje od ${show(pivot.v)} i ide na kraj leve grupe.` }); }
          else if (x.v === pivot.v) { i++; snap({ ...now(), hot: x.id, hl: ["Ordering::Equal => i += 1,"], say: `${show(x.v)} je jednako pivotu i ostaje u sredini.` }); }
          else { more--; const y = a[more]; [a[i], a[more]] = [a[more], a[i]]; snap({ ...now(), hot: x.id, hl: ["nums.swap(i, more);"], say: `${show(x.v)} je veće i ide na kraj. ${y.id === x.id ? "Već je tamo." : `Na njegovo mesto dolazi ${show(y.v)}${once("back", ", koje još nije pregledano, pa se sada gleda ono")}.`}` }); }
        }
        if (half >= less && half < more) {
          const m = pivot.v, d = away(a.map((x) => x.v), m), total = sum(d);
          snap({ ...now(), split: "same", hl: ["break pivot;"], say: `Mesto ${half} je među brojevima jednakim pivotu. Srednji broj je ${show(m)}, i nađen je posle ${looked} ${plural(looked, "pregledanog broja", "pregledana broja", "pregledanih brojeva")}.` });
          snap({ ...now(), split: "same", d, done: true, answer: total, hl: ["nums.iter().map(|x| (x - median).abs()).sum()"], say: `Još jedan prolaz za udaljenosti: ${plus(d)}. Odgovor je <b>${show(total)}</b>. ${n > 2 ? "Strane ne moraju da budu uređene, jer zbir ne zavisi od redosleda." : ""}`.trim() });
          return f;
        }
        const down = half < less, cut = down ? to - less : more - from;
        snap({ ...now(), split: down ? "less" : "more", hl: [down ? "to = less;" : "from = more;"], say: `${down ? `Manjih ima dovoljno da mesto ${half} bude među njima` : `Mesto ${half} je među većima`}. ${down ? "Jednaki i veći" : "Manji i jednaki"} otpadaju, ukupno ${many(cut)}.` });
        if (down) to = less; else from = more;
      }
    },
    draw(f, { a }) {
      const n = a.length, half = n >> 1;
      const look = (i, x) => {
        if (f.done) return i === half ? "found" : "seen";
        if (i < f.from || i >= f.to) return "dim";
        if (f.pivot == null) return "idle";
        if (f.chosen != null) return x.id === f.chosen ? "active" : "idle";
        if (f.split) { const part = i < f.less ? "less" : i >= f.more ? "more" : "same"; return part !== f.split ? "dim" : part === "same" ? "found" : "active"; }
        return i < f.less ? "seen" : i < f.i ? "active" : i >= f.more ? "compare" : "idle";
      };
      const m = [...moving(74, "nums", f.a, look), ...range(n).map((i) => mark.text("ix" + i, mid(i, n), 130, i === half ? `${i}, sredina` : i, { anchor: "middle", cls: i === half ? "strong" : "label", size: 12 }))];
      m.push(center("p", 32, f.pivot == null ? `traži se mesto ${half}` : f.done ? `srednji broj je ${show(f.pivot)}` : `pivot je ${show(f.pivot)}`));
      if (f.pivot != null && !f.done) m.push(center("g", 170, f.split ? (f.split === "same" ? "sredina je među jednakima" : f.split === "less" ? "sredina je među manjima" : "sredina je među većima") : `manjih ${f.less - f.from}, jednakih ${f.i - f.less}, nepregledano ${f.more - f.i}, većih ${f.to - f.more}`, 15));
      m.push(...row("d", 210, "udaljenost do srednjeg", f.d ?? a.map(() => null), () => "found"), center("t", 306, f.done ? `odgovor: ${show(f.answer)}` : "zbir se računa na kraju"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>${concept("izbor-k-tog-elementa", "Quickselect")}: kao quicksort, samo što se posle podele nastavlja u <b>jednoj</b> strani. Druga ne može da sadrži traženo mesto, pa njen redosled nikoga ne zanima. Podela na tri grupe je ${concept("holandska-zastava", "Dutch national flag")}. Isti postupak, za bilo koje k, je korak po korak u ${problem("0215", "kth_largest_element_in_an_array", "izbor", "zadatku 215")}.</p>`],
      ["Zašto je u proseku O(n)", `
        <p>Slučajan pivot obično odbaci poštenu trećinu ili polovinu. Zbir 1 + 1/2 + 1/4 + … je 2, a ne log n, jer svaki krug gleda sve manje brojeva. Zbog neravnih podela je ukupno nešto više, nekoliko prolaza, ali i dalje srazmerno sa n.</p>`],
      ["Najgori slučaj", `
        <p>Ako pivot svaki put ispadne najmanji ili najveći, otpada samo po jedan broj, i ukupno je O(n²). Da se pivot uzima sa ivice, to bi se dešavalo na svakom uređenom nizu. Nasumičan izbor to čini neverovatnim, ali ga ne isključuje.</p>`],
      ["Zašto tri grupe, a ne dve", `
        <p>Ako su svi brojevi isti, podela na „manje“ i „ostale“ odbacuje po jedan broj u krugu. Sa posebnom grupom za jednake je gotovo odmah.</p>`],
      ["Udaljenosti od premeštenog niza", `
        <p>Podela menja redosled, ali ne i brojeve. Zbir udaljenosti ne zavisi od reda, pa kopija početnog niza nije potrebna.</p>`],
      ["Složenost i detalji", `
        <p><b>Vreme:</b> O(n) u proseku, O(n²) u najgorem slučaju. <b>Memorija, O(1).</b> Petlja ${code("loop")} vraća vrednost: ${code("break pivot")} je ujedno i kraj i rezultat koji se upisuje u ${code("median")}. Poređenje u tri grane je ${concept("ordering", "Ordering")}.</p>`],
    ],
  };

  // ---------- 4. select_nth ----------
  const library = {
    id: "biblioteka", tab: "4. select_nth_unstable", name: "select_nth_unstable", file: "select_nth", best: true, technique: ["Quickselect"], title: "Srednji broj iz biblioteke, pa jedan prolaz", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Gotova metoda dovede na mesto n / 2 baš onaj broj koji bi tu bio u uređenom nizu. Zatim se saberu udaljenosti svih do njega.",
    pro: "O(n) i u najgorem slučaju, tri reda koda, najbrže na izmešanim brojevima od sto naviše", con: "Na već uređenom nizu od sto i više brojeva gubi od uređivanja, jer ne proverava da li posla uopšte ima",
    why: [["Zašto je izabrano", "Jedino ima O(n) kao garanciju, a na velikom izmešanom nizu je i višestruko brže."], ["Ključ", "Za zbir je dovoljna jedna vrednost iz sredine; redosled svih ostalih je nepotreban."]],
    frames({ a: nums }) {
      const all = items(nums), n = all.length, half = n >> 1, s = [...all].sort((x, y) => x.v - y.v || x.id - y.id), small = new Set(s.slice(0, half).map((x) => x.id)), m = s[half], f = [];
      const after = [...all.filter((x) => small.has(x.id)), m, ...all.filter((x) => x.id !== m.id && !small.has(x.id))], d = away(after.map((x) => x.v), m.v), total = sum(d), left = d.slice(0, half), right = d.slice(half + 1);
      f.push({ now: all, d: 0, hl: ["let half = nums.len() / 2;"], say: n === 1 ? "Broj je samo jedan, pa je on i srednji." : `Brojeva je ${n}, pa je sredina na mestu ${half}. ${n % 2 ? "Sa obe strane ih ostaje isto." : "Broj je paran, pa su srednja dva; uzima se desni, a levi bi dao isti zbir."}` });
      f.push({ now: after, split: true, d: 0, hl: ["nums.select_nth_unstable(half);"], say: `Na mesto ${half} dolazi ${show(m.v)}. Levo su samo brojevi koji nisu veći, desno samo oni koji nisu manji. Unutar strana red <b>nije određen</b>, i ne treba da bude.` });
      if (half) f.push({ now: after, split: true, d: half, hl: ["(x - median).abs()"], say: `Levi idu naviše: ${summed(left)}.` });
      if (right.length) f.push({ now: after, split: true, d: n, hl: ["(x - median).abs()"], say: `Srednji stoji, a desni idu naniže: ${summed(right)}.` });
      f.push({ now: after, split: true, d: n, done: true, answer: total, hl: [".sum()"], say: `Ukupno <b>${show(total)}</b>. Dva prolaza kroz niz, bez uređivanja i bez dodatne memorije.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, half = n >> 1, m = f.now[half].v, d = away(f.now.map((x) => x.v), m);
      const side = (i) => (!f.split ? "idle" : i === half ? "found" : i < half ? "active" : "compare");
      const out = [...moving(54, "nums", f.now, (i) => (f.done && i !== half ? "seen" : side(i))), ...range(n).map((i) => mark.text("ix" + i, mid(i, n), 108, i === half ? `${i}, sredina` : i, { anchor: "middle", cls: i === half ? "strong" : "label", size: 12 })),
        ...row("d", 156, "udaljenost do srednjeg", d.map((v, i) => (i < f.d ? v : null)), (i) => (f.done ? "found" : i === half ? "found" : side(i)))];
      out.push(center("t", 240, f.split ? `srednji broj je ${show(m)}` : `traži se mesto ${half}`), center("s", 272, f.done ? `odgovor: ${show(sum(d))}` : `zbir: ${show(sum(d.slice(0, f.d)))}`, 16));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Zapažanje iz zadatka kaže da je cilj ${concept("medijana", "medijana")}. Za nju ne treba ceo red, nego samo jedan broj na pravom mestu, a to je tačno posao metode ${code("select_nth_unstable")}. Isti par koraka je i u ${problem("0296", "best_meeting_point", "medijane", "zadatku 296")}, tamo dvaput, jednom za redove i jednom za kolone.</p>`],
      ["Po čemu je bolja od ručne podele", `
        <ul><li><b>Garancija.</b> Dokumentacija obećava O(n) i u najgorem slučaju. Kad pivoti ispadnu loši, metoda pređe na drugi način biranja.</li>
        <li><b>Bez grananja.</b> Broj se premesti u oba slučaja, a menja se samo granica, pa procesor nema šta da pogrešno pogodi. Ručna petlja sa tri grane to ne može.</li></ul>
        <p>Više o tome je u ${problem("0215", "kth_largest_element_in_an_array", "biblioteka", "zadatku 215")}.</p>`],
      ["Zašto nije važno koji od dva srednja", `
        <p>Kad je n paran, između dva srednja broja stoji po n / 2 brojeva sa svake strane. Pomeranje cilja po tom razmaku jednima skrati put tačno koliko drugima produži. Test proverava svaki ceo cilj za ${code("[1, 2, 9, 10]")}: od 2 do 9 je zbir 16, a svuda drugde veći.</p>`],
      ["Provera najvećih brojeva", `
        <p>${code("x - median")} je najviše 2.000.000.000, i ${code("abs")} takvog broja je bezbedan. Međuzbir nikad ne pređe odgovor. Testovi rade u debug izdanju, gde bi prelivanje prekinulo program, i sadrže ulaz čiji je odgovor tačno 2<sup>31</sup> − 1.</p>
        <p>Van granica ovog zadatka treba oprezniji oblik: ${concept("abs-diff", "abs_diff")} i zbir u ${code("i64")}, kao u prvom rešenju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: izbor srednjeg i još jedan prolaz. <b>Memorija, O(1)</b>, jer se sve dešava u zadatom nizu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Metoda vraća trojku: levi deo, vezu ka srednjem i desni deo. Obrazac ${code("(_, &mut median, _)")} uzme samo broj, i to kao kopiju. Odmah posle toga je niz ponovo slobodan za čitanje.</li>
        <li>Mesto mora da postoji. Za prazan niz bi poziv prekinuo program, ali zadatak garantuje bar jedan broj.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 462, title: "Minimum Moves to Equal Array Elements II", difficulty: "Srednje", url: "https://leetcode.com/problems/minimum-moves-to-equal-array-elements-ii/",
    meta: {
      date: "2026-12-30",
      card: "najveci-k",
      summary: "Najmanje koraka da svi brojevi budu jednaki, kad se jedan broj u potezu poveća ili smanji za jedan.",
      topics: ["Array", "Math", "Median", "Sorting"],
      techniques: ["Brute force", "Dutch national flag", "Quickselect", "Sorting", "Two pointers"],
      structures: ["Vec"],
      rust: ["Ordering", "Slice patterns", "abs_diff", "i64::from", "sum and product", "swap and reverse", "while let", "wrapping_add"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 40 }],
      presets: [
        { label: "Jedan daleki broj", values: { a: "8, 1, 3, 40, 2, 3, 6" } },
        { label: "LeetCode 1", values: { a: "1, 2, 3" } },
        { label: "LeetCode 2: paran broj", values: { a: "1, 10, 2, 9" } },
        { label: "Zamka: prosek", values: { a: "1, 2, 3, 4, 100" } },
        { label: "Već uređen, sa minusima", values: { a: "-7, -2, 0, 4, 5, 11" } },
        { label: "Svi isti", values: { a: "5, 5, 5" } },
        { label: "Jedan broj", values: { a: "12" } },
      ],
      parse(q) {
        const list = q.a.replace(/−/g, "-").replace(/[[\]]/g, "").split(/[,\s]+/).filter(Boolean);
        if (!list.length || list.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (list.some((t) => !/^-?\d+$/.test(t) || Math.abs(+t) > MAX_V)) throw new Error(`niz: za prikaz su celi brojevi od −${MAX_V} do ${MAX_V}.`);
        return { a: list.map((t) => Number(t) || 0) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = [2, 10, 60, 900][Math.floor(rnd() * 4)];
        return { a: range(n).map(() => Math.floor(rnd() * (2 * top + 1)) - top || 0) };
      },
      /** Nezavisno od scena: svi celi ciljevi od najmanjeg do najvećeg. */
      valid({ a }, ans) {
        let best = Infinity;
        for (let t = Math.min(...a); t <= Math.max(...a); t++) best = Math.min(best, cost(a, t));
        return ans === best;
      },
    },
    scenes: [task, every, ends, select, library],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "izmešani brojevi"], ["sorted", "već uređeni"], ["few", "samo pet različitih vrednosti"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Brojevi su od −10.000 do 10.000, a u trećem rasporedu iz pet vrednosti. Svaki poziv dobija drugačiji niz. U vreme ulazi i oslobađanje ulaznog niza, jednako za sva rešenja. Proba svakog cilja za 100.000 brojeva nije merena.",
      verdictTitle: "Izabrano: select_nth_unstable",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, r = at("random", N), s = at("sorted", N), k = at("random", 10000);
        const names = { every_target: "svaki cilj", two_ends: "uređivanje", quickselect: "podela oko pivota" }, kinds = { random: "izmešani", sorted: "uređeni", few: "pet vrednosti" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((row) => Object.keys(names).filter((q) => row[q] != null && row[q] < row.select_nth * 0.95).map((q) => `${names[q]}, ${kinds[l]}, n = ${num(row.n)}: ${t(row[q])} prema ${t(row.select_nth)}`)));
        return `<p>Jedino ima O(n) i u najgorem slučaju. Za ${num(N)} izmešanih brojeva mu treba ${t(r.select_nth)}.</p>
        <ul><li><b>Zašto ne svaki cilj:</b> za 10.000 izmešanih brojeva traje ${t(k.every_target)}, ${x(k.every_target, k.select_nth)} puta duže.</li>
        <li><b>Zašto ne uređivanje i dva kraja:</b> za ${num(N)} izmešanih brojeva ${t(r.two_ends)}, ${x(r.two_ends, r.select_nth)} puta duže. Oba nađu isti zbir, ali uređivanje usput poređa i ono što nije traženo.</li>
        <li><b>Zašto ne ručna podela:</b> ista zamisao, a za ${num(N)} izmešanih brojeva ${t(r.quickselect)}, ${x(r.quickselect, r.select_nth)} puta duže, i bez garancije za najgori slučaj.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom ulazu."}</li>
        <li><b>Ako je ulaz često već uređen:</b> dovoljno je prvo proveriti red, i tada samo pročitati sredinu. Za ${num(N)} uređenih brojeva to traje ${t(s.checked)} umesto ${t(s.select_nth)}, a na izmešanima provera stane skoro odmah: ${t(r.checked)} prema ${t(r.select_nth)}. Na skoro uređenom nizu ne pomaže.</li></ul>`;
      },
      article: [
        ["Šta koje rešenje sazna", `
          <table><thead><tr><th>rešenje</th><th>zna cilj</th><th>uredi niz</th><th>najgori slučaj</th></tr></thead><tbody>
          <tr><td>svaki cilj</td><td>da, i cenu svakog drugog</td><td>ne</td><td>O(n²)</td></tr>
          <tr><td>uređivanje i dva kraja</td><td>ne, samo zbir</td><td>da</td><td>O(n log n)</td></tr>
          <tr><td>podela oko pivota</td><td>da</td><td>ne, samo podeli</td><td>O(n²)</td></tr>
          <tr><td>select_nth_unstable</td><td>da</td><td>ne, samo podeli</td><td>O(n)</td></tr></tbody></table>`],
        ["Kad povećanje i smanjenje ne koštaju isto", `
          <p>Čest slučaj u praksi: podići nivo zaliha košta jedno, a spustiti drugo. Neka je u cena povećanja za jedan, a d cena smanjenja. Pomeranje cilja naviše tada košta u za svaki broj ispod, a štedi d za svaki iznad. Isplati se dok je ispod manje od udela <b>d / (u + d)</b> svih brojeva.</p>
          <p>Cilj je dakle i dalje jedan broj iz uređenog niza, samo na drugom mestu. Za jednake cene je to polovina, medijana. Ako je smanjenje tri puta skuplje, to je mesto na tri četvrtine. Kod ostaje isti, menja se samo indeks u ${code("select_nth_unstable")}. Test ${code("different_prices")} to poredi sa probom svih ciljeva.</p>`],
        ["Kad je dozvoljen samo jedan smer", `
          <p>Ako brojevi smeju samo da rastu, cilj je najveći, a ako smeju samo da padaju, najmanji. Tada nema šta da se bira, i dovoljan je jedan prolaz. To je ono na šta se svede ${problem("0453", "minimum_moves_to_equal_array_elements", "zbir_bez_najmanjeg", "zadatak 453")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređivanje, pa sredina i zbir udaljenosti.</b> Razlikuje se od dva kraja samo po poslednjem prolazu; ceo trošak je i tamo uređivanje.</li>
          <li><b>Polovljenje cilja.</b> Zbir prvo pada pa raste, pa se najmanji može tražiti i poređenjem susednih ciljeva, u O(n log V), gde je V raspon vrednosti. Oko trideset prolaza umesto nekoliko.</li>
          <li><b>Prebrojavanje vrednosti.</b> Odlično kad je raspon mali, kao kod 200 redova tabele u ${problem("0296", "best_meeting_point", "prelasci", "zadatku 296")}. Ovde je raspon dve milijarde.</li>
          <li><b>Dva hipa.</b> Imaju smisla kad brojevi stižu jedan po jedan, a odgovor treba posle svakog: ${problem("0295", "find_median_from_data_stream", "dva_hipa", "zadatak 295")}.</li></ul>`],
      ],
    },
  });
})();
