// Longest Increasing Path in a Matrix: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const all = (xs, state) => Object.fromEntries(xs.map((v) => [v, state]));
  const MAX_R = 4, MAX_C = 5;

  // ---------- račun ----------
  /** Tabela u jednom nizu, sa susedima svakog polja redom gore, dole, levo, desno, kao u Rustu. */
  function read({ g }) {
    const R = g.length, C = g[0].length, a = g.flat();
    const near = range(R * C).map((i) => { const r = Math.floor(i / C), c = i % C; return [r > 0 ? i - C : -1, r < R - 1 ? i + C : -1, c > 0 ? i - 1 : -1, c < C - 1 ? i + 1 : -1].filter((x) => x >= 0); });
    const up = near.map((xs, i) => xs.filter((x) => a[x] > a[i])), down = near.map((xs, i) => xs.filter((x) => a[x] < a[i]));
    return { R, C, a, near, up, down, spot: (i) => `(${Math.floor(i / C)}, ${i % C})` };
  }
  /** Dužine od polja nagore, prolazima dok se nešto menja; nezavisno od scena. */
  function lengths({ a, up }) {
    const L = a.map(() => 1);
    for (let again = true; again;) { again = false; a.forEach((_, i) => { for (const x of up[i]) if (L[x] >= L[i]) { L[i] = L[x] + 1; again = true; } }); }
    return L;
  }
  /** Jedan najduži put od polja i. */
  const pathFrom = (t, L, i) => { const p = [i]; while (L[p.at(-1)] > 1) p.push(t.up[p.at(-1)].find((x) => L[x] === L[p.at(-1)] - 1)); return p; };
  const longest = (t) => { const L = lengths(t), m = Math.max(...L); return pathFrom(t, L, L.indexOf(m)); };
  const text = (t, p) => p.map((i) => t.a[i]).join(" → ");
  const steps = (p) => p.slice(1).map((x, k) => `${p[k]}>${x}`);

  // ---------- crtanje ----------
  const S = 42, P = 60, Y = 56, LX = 44, RX = 432, H = 356;
  const at = (t, i, x) => [x + (i % t.C) * P, Y + Math.floor(i / t.C) * P];
  /** Leva tabela: brojevi i strelice ka većem susedu. `st[i]` je stanje polja, `es["i>j"]` strelice. */
  function table(t, st = {}, es = {}, rest = "ghost") {
    const out = [mark.text("tl", LX, 34, "tabela", { cls: "label", size: 14 })];
    if (rest) t.up.forEach((xs, i) => xs.forEach((j) => {
      const [x1, y1] = at(t, i, LX), [x2, y2] = at(t, j, LX), dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1), h = S / 2;
      out.push(mark.link(`e${i}_${j}`, x1 + h + dx * (h + 2), y1 + h + dy * (h + 2), x2 + h - dx * (h + 2), y2 + h - dy * (h + 2), { arrow: true, state: es[`${i}>${j}`] ?? rest }));
    }));
    t.a.forEach((v, i) => { const [x, y] = at(t, i, LX); out.push(mark.cell("g" + i, x, y, S, S, v, { size: 17, state: st[i] ?? "idle" })); });
    return out;
  }
  /** Desna tabela: po jedan zapisan broj za svako polje, prazno dok ga nema. */
  const notes = (t, title, values, st = {}) => [mark.text("tr", RX, 34, title, { cls: "label", size: 14 }),
    ...values.map((v, i) => { const [x, y] = at(t, i, RX); return mark.cell("k" + i, x, y, S, S, v ?? "", { size: 17, state: st[i] ?? (v == null ? "ghost" : "seen") }); })];
  const note = (s) => mark.text("note", W / 2, 328, s, { anchor: "middle", cls: "strong", size: 16 });
  const answerSay = (t, p) => (p.length === 1 ? "Nijedno polje nema većeg suseda, pa je svaki put dugačak jedno polje." : `Jedan takav put je ${text(t, p)}.`);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Strelica uvek vodi ka većem broju", height: H,
    lead: "Data je tabela celih brojeva. Sa polja se prelazi gore, dole, levo ili desno, ali samo na <b>veći</b> broj. Treba naći dužinu najdužeg takvog puta, u poljima.",
    frames(input) {
      const t = read(input), { a, up, near, spot } = t, L = lengths(t), best = longest(t), f = [], count = up.flat().length, m = best.length;
      f.push({ rest: null, note: `${t.R} × ${t.C}, ${fields(a.length)}`, say: `Tabela ima ${fields(a.length)}. Put sme da počne bilo gde i da se završi bilo gde. Jedini uslov je da svaki sledeći broj bude strogo veći od prethodnog.` });
      f.push({ note: `dozvoljenih koraka: ${count}`, say: count ? `Svaki dozvoljen korak je strelica od manjeg broja ka većem susedu. ${plural(count, "Ima", "Ima", "Ima")} ih ${count}. Tabela je time postala usmeren graf, a pitanje: koliko polja ima <b>najduži put po strelicama</b>?` : "Dozvoljen korak bi bila strelica od manjeg broja ka većem susedu. Ovde nema nijedne." });
      const equal = range(a.length).filter((i) => near[i].some((x) => a[x] === a[i]));
      if (equal.length) f.push({ st: all(equal, "compare"), note: "između jednakih strelice nema", say: `Istaknuta polja imaju suseda sa istim brojem. Između njih nema strelice ni u jednom smeru, jer put mora <b>strogo</b> da raste.` });
      const ends = range(a.length).filter((i) => !up[i].length);
      f.push({ st: all(ends, "found"), note: `krajeva: ${ends.length}, kruga nema`, say: `Sa zelenih polja se ne može dalje, jer nemaju većeg suseda. Na takvom polju se svaki put mora završiti: brojevi stalno rastu, pa se nijedno polje ne može ponoviti. <b>Kruga nema</b>, i zato ne treba pamtiti kuda se već prošlo.` });
      const low = a.indexOf(Math.min(...a));
      if (L[low] < m) { const p = pathFrom(t, L, low); f.push({ st: all(p, "compare"), es: all(steps(p), "compare"), note: `od najmanjeg broja: ${p.length}`, say: `<b>Zamka: krenuti od najmanjeg broja.</b> Najmanji je ${a[low]}, na ${spot(low)}, a najbolje odatle je ${text(t, p)}, dužine ${p.length}. Početak najdužeg puta samo nema manjeg suseda; ne mora da bude najmanji u celoj tabeli.` }); }
      f.push({ answer: m, st: all(best, "found"), es: all(steps(best), "found"), note: `odgovor: ${m}`, say: `Najduži put ima <b>${m}</b> ${plural(m, "polje", "polja", "polja")}. ${answerSay(t, best)} Vraća se samo dužina.` });
      return f;
    },
    draw: (f, input) => { const t = read(input), s = (W - (t.C * P - 18)) / 2 - LX; return [...table(t, f.st, f.es, f.rest === null ? null : "idle").map((m) => (m.type === "link" ? { ...m, x1: m.x1 + s, x2: m.x2 + s } : { ...m, x: m.x + s })), note(f.note)]; },
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>9 9 4             3 4 5
6 6 8   ->  4     3 2 6   ->  4
2 1 1             2 2 1</pre>
        <p>U prvom je put 1 → 2 → 6 → 9, a u drugom 3 → 4 → 5 → 6. Dijagonala nije korak, i preko ivice se ne prelazi na drugu stranu.</p>`],
      ["Ključno zapažanje: graf bez krugova", `
        <p>Obično je najduži put u grafu veoma težak zadatak, jer treba paziti da se nijedan čvor ne ponovi. Ovde to dolazi besplatno: brojevi duž puta strogo rastu, pa povratka nema. Takav graf se zove ${concept("usmeren-graf-bez-krugova", "usmeren graf bez krugova")}.</p>
        <p>Posledica: najduži put <b>od</b> nekog polja zavisi samo od tog polja, a ne od toga kako se do njega došlo. Ako su poznati odgovori za sve veće susede, odgovor je najveći od njih plus jedan.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabela ima od 1 do 200 redova i od 1 do 200 kolona, dakle najviše 40.000 polja.</li>
        <li>Brojevi su od 0 do 2<sup>31</sup> − 1, pa staju u ${code("i32")}, a −1 je slobodno za posebna značenja.</li>
        <li>Bar jedno polje postoji, pa je odgovor najmanje 1.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Strogo raste.</b> Dva jednaka susedna broja nisu korak. Sa „veći ili jednak“ bi se između njih moglo ići tamo i nazad bez kraja.</li>
        <li><b>Najmanji broj nije uvek početak</b>, a najveći nije uvek kraj.</li>
        <li><b>Najveći sused nije uvek najbolji korak.</b> Skok na 9 završava put, a preko manjih brojeva može da bude mnogo duži.</li></ul>`],
      ["Koliko dug put može da bude", `
        <p>Do broja polja. Ako brojevi rastu duž zmije, prvom kolonom dole, drugom gore i tako dalje, put prođe kroz svih 40.000. To je najgori slučaj za rekurziju, i u poređenju se meri posebno.</p>`],
    ],
  };

  // ---------- 1. svi putevi ----------
  const every = {
    id: "svi_putevi", tab: "1. Svi putevi", name: "Svi putevi", file: "every_path", technique: ["Brute force", "Depth-first search", "Recursion"], title: "Isto polje se pita iznova i iznova", height: H,
    time: "O(m · n · 3^L)", space: "O(L)",
    lead: "Iz svakog polja se rekurzijom isproba svaki rastući put. Najbolji nastavak plus jedan je odgovor za to polje. Ništa se ne pamti.",
    pro: "Doslovno prepisano pravilo, i jedina memorija su otvoreni pozivi", con: "Do istog polja vodi mnogo puteva, i za svaki se sve računa ispočetka",
    why: [["Prednost", "Na nasumičnim brojevima su putevi kratki, pa se i ovo završi."], ["Mana", "Na tabeli u kojoj brojevi pravilno rastu već 30 × 30 ne bi završilo."]],
    frames(input) {
      const t = read(input), { a, up, spot } = t, asked = a.map(() => 0), f = [], L = lengths(t);
      let total = 0, best = 0;
      const snap = (o) => f.push({ asked: [...asked], st: {}, es: {}, ...o });
      snap({ note: "pitanja: 0", hl: ["let mut longest = 0;"], say: "Desna tabela broji koliko puta je svako polje <b>pitano</b> za najduži put odatle. Dovoljno bi bilo po jednom." });
      const open = [];
      const go = (i, show) => {
        asked[i]++; total++; open.push(i);
        if (show) snap({ st: { ...all(open, "active") }, es: all(steps(open), "active"), hot: i, note: `pitanja: ${total}`, hl: up[i].length ? ["best = best.max(from(matrix, y, x));"] : ["best + 1"], say: up[i].length ? `${open.length === 1 ? `Prvo je polje ${spot(i)}, sa brojem ${a[i]}. ` : `Put je sada ${text(t, open)}. `}Veći ${up[i].length === 1 ? "sused je" : "susedi su"} ${join(up[i].map((x) => a[x]))}${up[i].length > 1 ? ", i probaće se svaki" : ""}.` : `Put je sada ${text(t, open)}. Većeg suseda nema, pa je odgovor za ovo polje 1.` });
        for (const x of up[i]) go(x, show);
        open.pop();
      };
      a.forEach((v, i) => {
        const before = total, seen = [...asked];
        go(i, i === 0);
        const again = range(a.length).filter((x) => asked[x] > seen[x] && seen[x] > 0), p = pathFrom(t, L, i), better = L[i] > best;
        best = Math.max(best, L[i]);
        snap({ st: all(p, "found"), es: all(steps(p), "found"), hot: i, note: `pitanja: ${total}, najduže: ${best}`, hl: ["longest = longest.max(from(&matrix, r, c));"], say: `Od ${v} na ${spot(i)} je najduže ${p.length === 1 ? "samo to polje" : text(t, p)}, dakle ${L[i]}.${better && i ? " To je najbolje do sada." : ""}${i ? ` ${plural(total - before, "Postavljeno je", "Postavljena su", "Postavljeno je")} ${total - before} ${plural(total - before, "pitanje", "pitanja", "pitanja")}${again.length ? `, od toga za ${fields(again.length)} ne prvi put` : ""}.` : ""}` });
      });
      const top = asked.indexOf(Math.max(...asked));
      snap({ answer: best, done: true, note: `odgovor: ${best}, pitanja: ${total}`, hl: ["pub fn longest_increasing_path"], say: `Odgovor je <b>${best}</b>, posle ${total} ${plural(total, "pitanja", "pitanja", "pitanja")} za ${fields(a.length)}. ${asked[top] > 1 ? `Polje ${spot(top)} je pitano ${asked[top]} puta, i svaki put je odgovor bio ${L[top]}.` : "Ovde se nijedno nije ponovilo, jer rastućih koraka nema."}` });
      return f;
    },
    draw(f, input) { const t = read(input), top = Math.max(...f.asked); return [...table(t, f.st, f.es), ...notes(t, "koliko puta pitano", f.asked.map((v) => v || null), f.done ? all(range(t.a.length).filter((i) => f.asked[i] === top), "compare") : f.hot == null ? {} : { [f.hot]: "active" }), note(f.note)]; },
    article: [
      ["Ideja", `
        <p>Pravilo je kratko: najduži put od polja je 1 plus najduži put od nekog većeg suseda, i to najboljeg. Kad većeg suseda nema, put je samo to polje. ${concept("rekurzija", "Rekurzija")} to prepisuje reč po reč.</p>`],
      ["Zašto je tačno, i zašto staje", `
        <p>Svaki put od polja prvo pređe na nekog većeg suseda, pa nastavi odatle. Zato je dovoljno probati sve i uzeti najbolji. Broj na kom se stoji u svakom pozivu poraste, a različitih brojeva je konačno mnogo, pa rekurzija mora da se završi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n · 3<sup>L</sup>)</b>, gde je L dužina najdužeg puta. Posle prvog koraka ostaju najviše tri smera, jer se nazad ne može. To je gornja granica. U tabeli u kojoj je broj zbir reda i kolone vode samo dva smera, a i to je dovoljno: od ugla do ugla tabele 10 × 10 ima 48.620 najdužih puteva.</p>
        <p><b>Memorija, O(L)</b>: koliko je poziva otvoreno, toliko je i put dugačak.</p>`],
      ["Šta se radi uzalud", `
        <p>Desna tabela pokazuje koliko je puta koje polje pitano. Odgovor ne zavisi od toga ko pita ni kojim putem se došlo. Zato je svako pitanje posle prvog čist gubitak, i naredno rešenje ga izbacuje jednim dodatnim nizom.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Za red 0 ${code("r.wrapping_sub(1)")} daje najveći mogući ${code("usize")}. Tog reda nema, pa ${concept("get", "get")} vrati ${code("None")}. Obično oduzimanje bi u razvojnoj verziji prekinulo program.</li>
        <li>${code("matrix.get(y).and_then(|row| row.get(x))")} proverava obe ivice u jednom izrazu.</li>
        <li>${concept("is-some-and-i-is-none-or", "is_some_and")} odgovara potvrdno samo ako sused postoji <b>i</b> veći je.</li></ul>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Pamćenje", name: "Rekurzija sa pamćenjem", file: "memo", technique: ["Memoization", "Dynamic programming", "Depth-first search", "Recursion"], title: "Svako polje se izračuna jednom", height: H,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Ista rekurzija, ali se odgovor za polje zapiše čim je poznat. Kad ga neko drugo polje zatraži, samo se pročita.",
    pro: "Od spore rekurzije se razlikuje u tri reda, i lako se piše iz glave", con: "Rekurzija ide duboko koliko je put dug, u najgorem slučaju 40.000 poziva",
    why: [["Prednost", "Redosled računanja se sam namesti: ko je potreban, izračuna se pre."], ["Mana", "Na dugačkom putu troši nekoliko megabajta stack-a, a prepunjen stack obara ceo program."]],
    frames(input) {
      const t = read(input), { a, up, spot } = t, known = a.map(() => null), f = [], open = [];
      let best = 0, reads = 0, hinted = false, deepest = 0;
      const snap = (o) => f.push({ known: [...known], open: [...open], ...o });
      snap({ note: "poznato: 0", hl: ["let mut known = vec![vec![0; matrix[0].len()]; matrix.len()];"], say: "Desna tabela čuva najduži put <b>od</b> svakog polja. Prazno mesto znači da se odgovor još ne zna. U kodu je to nula, a prava dužina nikad nije nula." });
      const done = () => known.filter((v) => v != null).length;
      const go = (i) => {
        open.push(i); deepest = Math.max(deepest, open.length);
        if (up[i].length) snap({ at: i, note: `poznato: ${done()}, otvorenih poziva: ${open.length}`, hl: ["best = best.max(from(matrix, known, y, x));"], say: `${open.length === 1 ? `Polje ${spot(i)}, broj ${a[i]}, još nema odgovor.` : `${a[i]} takođe nema odgovor.`} Veći ${up[i].length === 1 ? "sused je" : "susedi su"} ${join(up[i].map((x) => a[x]))}${open.length === 1 ? ", i prvo treba znati koliko se može odatle" : ""}.` });
        const old = up[i].filter((x) => known[x] != null);
        for (const x of up[i]) { if (known[x] == null) go(x); else reads++; }
        open.pop();
        known[i] = 1 + Math.max(0, ...up[i].map((x) => known[x]));
        snap({ fresh: i, used: up[i], note: `poznato: ${done()}, otvorenih poziva: ${open.length}`, hl: ["known[r][c] = best + 1;"], say: up[i].length ? `Za ${a[i]} na ${spot(i)}: ${up[i].length === 1 ? "odgovor većeg suseda je" : "odgovori većih suseda su"} ${join(up[i].map((x) => known[x]))}${up[i].length > 1 ? `, najbolji je ${known[i] - 1}` : ""}, pa se upisuje <b>${known[i]}</b>.${old.length && !hinted ? (hinted = true, ` Za ${join(old.map((x) => a[x]))} je odgovor već stajao u tabeli, i nije ponovo računat.`) : ""}` : `${a[i]} na ${spot(i)} nema većeg suseda, pa je odgovor <b>1</b>.` });
      };
      let skipped = [];
      a.forEach((_, i) => { if (known[i] == null) go(i); else skipped.push(i); best = Math.max(best, known[i]); });
      const p = longest(t);
      snap({ answer: best, done: true, st: all(p, "found"), es: all(steps(p), "found"), note: `odgovor: ${best}`, hl: ["return known[r][c];", "longest = longest.max(from(&matrix, &mut known, r, c));"], say: `Sva polja imaju odgovor, a najveći je <b>${best}</b>. Izračunato je ${fields(a.length)}, svako jednom, a ${plural(reads + skipped.length, "gotov odgovor je pročitan", "gotova odgovora su pročitana", "gotovih odgovora je pročitano")} ${reads + skipped.length} ${plural(reads + skipped.length, "put", "puta", "puta")}. Najviše otvorenih poziva: ${deepest}.` });
      return f;
    },
    draw(f, input) {
      const t = read(input), st = f.st ?? { ...all(range(t.a.length).filter((i) => f.known[i] != null), "seen"), ...all(f.open, "compare"), ...(f.at == null ? {} : { [f.at]: "active" }), ...(f.fresh == null ? {} : { [f.fresh]: "found" }) };
      const es = f.es ?? (f.fresh == null ? all(steps(f.open), "compare") : all(f.used.map((x) => `${f.fresh}>${x}`), "active"));
      return [...table(t, st, es), ...notes(t, "known: najduže odavde", f.known, f.done ? all(range(t.a.length).filter((i) => f.known[i] === f.answer), "found") : f.fresh == null ? {} : { ...all(f.used, "active"), [f.fresh]: "found" }), note(f.note)];
    },
    article: [
      ["Ideja", `
        <p>${concept("memoizacija", "Memoizacija")}: pre računanja pogledaj da li odgovor već stoji, a posle računanja ga upiši. Sme zato što odgovor zavisi samo od polja, a ne od puta kojim se do njega stiglo. Da su krugovi mogući, to ne bi važilo.</p>`],
      ["Zašto je tačno", `
        <p>Kad se odgovor upisuje, svi veći susedi su završeni, jer se na svakog čekalo. Pravilo „najbolji veći sused plus jedan“ je zato primenjeno na konačne brojeve. Ko prvi pita, sam pokrene računanje svega što mu treba, pa redosled polja ne mora da se smišlja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Svako polje se računa jednom i pritom gleda najviše četiri suseda. Za 40.000 polja je to najviše 160.000 pogleda.</p>
        <p><b>Memorija, O(m · n)</b>: tabela odgovora, i otvoreni pozivi.</p>`],
      ["Dubina rekurzije", `
        <p>Otvorenih poziva ima koliko i polja na trenutnom putu. Na nasumičnoj tabeli 200 × 200 je to petnaestak. Na zmiji 200 × 200 je svih 40.000. U merenju je za to bilo potrebno između 3 i 3,5 MB stack-a u brzom izdanju, a u razvojnom više od 20 MB.</p>
        <p>Nova nit u Rustu dobija 2 MB, pa ovo rešenje u njoj na takvoj tabeli <b>obara program</b>. Glavna nit na Linux-u obično ima 8 MB, i tamo brzo izdanje prolazi. Primer ${code("examples/stack_depth.rs")} pušta baš tu tabelu sa zadatom veličinom stack-a.</p>`],
      ["Zamka: nula kao „ne zna se“", `
        <p>Ovde je bezbedna, jer svaki put ima bar jedno polje. Kad bi nula mogla da bude i pravi odgovor, takva polja bi se računala iznova svaki put, i to bi se videlo samo po sporosti. Tada ide ${code("Option")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Unutrašnja funkcija ne vidi promenljive spoljašnje, pa ${code("matrix")} i ${code("known")} idu kao parametri. Prvi samo za čitanje, drugi za izmenu.</li>
        <li>Tip parametra je ${code("&mut [Vec<i32>]")}, isečak, jer se redovi ne dodaju i ne brišu, samo se menjaju brojevi u njima.</li></ul>`],
    ],
  };

  // ---------- 3. po veličini ----------
  const sorted = {
    id: "po_velicini", tab: "3. Po veličini", name: "Redom po veličini", file: "by_value", technique: ["Sorting", "Dynamic programming"], title: "Manji susedi su uvek već gotovi", height: H,
    time: "O(m · n log(m · n))", space: "O(m · n)",
    lead: "Polja se urede od najmanjeg broja ka najvećem i obrađuju tim redom. Kad neko dođe na red, svi manji susedi već imaju odgovor, pa je dovoljan jedan pogled na njih.",
    pro: "Bez rekurzije i bez brojanja ko koga čeka; redosled daje samo sortiranje", con: "Sortiranje je najskuplji deo, a daje više nego što treba: potpun redosled",
    why: [["Prednost", "Najlakše se proverava: jedna petlja, i svaki broj se upiše jednom."], ["Mana", "Jedino od tri brza rešenja sa logaritmom u složenosti."]],
    frames(input) {
      const t = read(input), { a, down, near, spot } = t, order = range(a.length).sort((x, y) => a[x] - a[y] || x - y), ending = a.map(() => null), f = [];
      let best = 0, same = false, told = false;
      const snap = (o) => f.push({ ending: [...ending], ...o });
      snap({ note: `uređeno: ${order.slice(0, 12).map((i) => a[i]).join(", ")}${order.length > 12 ? "…" : ""}`, hl: ["order.sort_unstable();"], say: "Polja se urede po broju, od najmanjeg. Desna tabela će čuvati najduži put koji se u polju <b>završava</b>, dakle obrnuto nego kod rekurzije." });
      order.forEach((i, k) => {
        const eq = near[i].filter((x) => a[x] === a[i] && ending[x] != null);
        ending[i] = 1 + Math.max(0, ...down[i].map((x) => ending[x]));
        const better = ending[i] > best; best = Math.max(best, ending[i]);
        let say = down[i].length ? `${a[i]} na ${spot(i)}: manji ${down[i].length === 1 ? "sused je" : "susedi su"} ${join(down[i].map((x) => a[x]))}, sa ${down[i].length === 1 ? "dužinom" : "dužinama"} ${join(down[i].map((x) => ending[x]))}. Upisuje se <b>${ending[i]}</b>.` : `${a[i]} na ${spot(i)} nema manjeg suseda, pa put tu tek počinje: <b>1</b>.`;
        if (k === 0) say += " Najmanji broj je uvek takav.";
        if (down[i].length && !told) { told = true; say += " Ti brojevi su konačni, jer sve manje je već obrađeno."; }
        if (eq.length && !same) { same = true; say += ` Sused sa istim brojem ${a[i]} već ima upisanu dužinu, ali se <b>preskače</b>, jer nije manji.`; }
        snap({ at: i, from: down[i], eq, note: `obrađeno: ${k + 1} od ${a.length}, najduže: ${best}`, hl: down[i].length ? ["best = best.max(ending[y][x]);", "ending[r][c] = best + 1;"] : ["ending[r][c] = best + 1;"], better, say });
      });
      const p = longest(t);
      snap({ answer: best, done: true, p, note: `odgovor: ${best}`, hl: ["longest = longest.max(best + 1);"], say: `Najveća upisana dužina je <b>${best}</b>. ${answerSay(t, p)}` });
      return f;
    },
    draw(f, input) {
      const t = read(input), have = range(t.a.length).filter((i) => f.ending[i] != null);
      const st = f.done ? all(f.p, "found") : { ...all(have, "seen"), ...(f.at == null ? {} : { ...all(f.from, "active"), ...all(f.eq, "compare"), [f.at]: "found" }) };
      const es = f.done ? all(steps(f.p), "found") : f.at == null ? {} : all(f.from.map((x) => `${x}>${f.at}`), "active");
      return [...table(t, st, es), ...notes(t, "ending: najduže dovde", f.ending, f.done ? all(have.filter((i) => f.ending[i] === f.answer), "found") : f.at == null ? {} : { ...all(f.from, "active"), [f.at]: "found" }), note(f.note)];
    },
    article: [
      ["Ideja", `
        <p>${concept("dinamicko-programiranje", "Dinamičko programiranje")} traži redosled u kom su manji zadaci gotovi pre većih. Ovde ga daju sami brojevi: strelica ide od manjeg ka većem, pa je uređen spisak ujedno i ${concept("topolosko-sortiranje", "topološki redosled")}.</p>`],
      ["Zašto je tačno", `
        <p>Put koji se završava u polju dolazi iz nekog manjeg suseda. Svi manji su u spisku ranije, dakle njihove dužine su konačne. Redosled među jednakima je proizvoljan i ne smeta, jer između njih nema koraka.</p>`],
      ["Zamka sa jednakima", `
        <p>Primamljivo je preskočiti poređenje i uzeti svakog suseda koji već ima upisanu dužinu: „ako je obrađen, manji je“. Nije. Jednak sused može biti obrađen pre, i tada bi se na put dodao korak koji ne raste. Zato uslov ${code("value < matrix[r][c]")} ostaje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n log(m · n))</b> zbog sortiranja. Za 40.000 polja je logaritam oko 15. Sama petlja je linearna. <b>Memorija, O(m · n)</b>: spisak od 8 bajtova po polju i tabela dužina, za najveću tabelu oko 480 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Vrednost i mesto stoje u jednom ${code("u64")}: vrednost u gornja 32 bita, mesto u donja. Poređenje takvih brojeva prvo gleda vrednost, pa se sortira niz običnih brojeva, bez funkcije za poređenje. Vidi ${concept("pakovanje-u-bite", "Pakovanje u bite")}.</li>
        <li>${code("key as u32")} odbaci gornju polovinu i ostavi mesto.</li>
        <li>Pretvaranje je bezbedno zato što su vrednosti nenegativne. Negativan ${code("i32")} bi kao ${code("u64")} postao ogroman.</li></ul>`],
    ],
  };

  // ---------- 4. slojevi ----------
  const peel = {
    id: "slojevi", tab: "4. Skidanje slojeva", name: "Skidanje slojeva", file: "peel_layers", best: true, technique: ["Kahn's algorithm", "Level-order traversal"], title: "Slojeva je koliko i polja na najdužem putu", height: H,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Prvo se skinu sva polja bez manjeg suseda. Time neka nova ostanu bez manjeg suseda, pa se skinu i ona, i tako dalje. Koliko puta je skidano, toliko je dugačak najduži put.",
    pro: "Linearno i bez rekurzije, pa oblik tabele ne može da obori program", con: "Odgovor se zna tek na kraju, a sam put se ne vidi bez dodatnog zapisa",
    why: [["Zašto je izabrano", "Najbolja složenost, a memorija je ista za svaki oblik tabele i ne ide na stack."], ["Ključ", "Polje ide u sloj odmah iza svog poslednjeg manjeg suseda."]],
    frames(input) {
      const t = read(input), { a, up, down } = t, waits = down.map((d) => d.length), layerOf = a.map(() => null), f = [];
      const snap = (o) => f.push({ waits: [...waits], layerOf: [...layerOf], now: [], next: [], ...o });
      snap({ note: "koliko manjih suseda ima svako polje", hl: ["waits[at] += u8::from(smaller);"], say: `Za svako polje se prebroji koliko ima manjih suseda, dakle koliko strelica u njega ulazi. To je broj onih na koje <b>čeka</b>.` });
      let layer = range(a.length).filter((i) => !waits[i]), k = 0;
      snap({ now: layer, note: `prvi sloj: ${fields(layer.length)}`, hl: ["if waits[at] == 0 {", "order.push(at);"], say: `Ko ima nulu, ne čeka nikoga: ${join(layer.slice(0, 8).map((i) => a[i]))}${layer.length > 8 ? " i ostali" : ""}. Put kroz takvo polje može samo da <b>počne</b>. To je prvi sloj.` });
      while (layer.length) {
        k++;
        const next = [];
        for (const i of layer) { layerOf[i] = k; for (const x of up[i]) if (--waits[x] === 0) next.push(x); }
        const still = [...new Set(layer.flatMap((i) => up[i]))].filter((x) => waits[x]);
        snap({ now: layer, next, k, note: `skinuto slojeva: ${k}`, hl: ["layers += 1;", ...(layer.some((i) => up[i].length) ? ["waits[to] -= 1;"] : []), ...(next.length ? ["order.push(to);"] : [])],
          say: `Skida se ${k}. sloj: ${join(layer.map((i) => a[i]))}. ${next.length ? `Svaki veći sused čeka jednog manje${k === 1 ? " za svaku strelicu iz ovog sloja" : ""}. Na nulu ${next.length === 1 ? "pada" : "padaju"} ${join(next.map((i) => a[i]))}, i to je naredni sloj.` : "Nijedno novo polje nije palo na nulu, pa slojeva više nema."}${still.length && k === 1 ? ` ${join(still.map((i) => a[i]))} još ${still.length === 1 ? "čeka, jer ima" : "čekaju, jer imaju"} manjeg suseda koji nije skinut.` : ""}` });
        layer = next;
      }
      const p = longest(t);
      snap({ answer: k, done: true, p, note: `odgovor: ${k}`, hl: ["while start < order.len() {"], say: `Skinuto je sve, u <b>${k}</b> ${plural(k, "sloju", "sloja", "slojeva")}. ${p.length > 1 ? `Put ${text(t, p)} ima po jedno polje iz svakog sloja. Duži ne postoji, jer svaki korak prelazi bar u naredni sloj.` : answerSay(t, p)}` });
      return f;
    },
    draw(f, input) {
      const t = read(input), gone = range(t.a.length).filter((i) => f.layerOf[i] != null), n = f.now;
      const st = f.done ? { ...all(gone, "seen"), ...all(f.p, "found") } : { ...all(gone, "dim"), ...all(n, "active"), ...all(f.next, "found") };
      const es = f.done ? all(steps(f.p), "found") : f.k ? all(n.flatMap((i) => t.up[i].map((x) => `${i}>${x}`)), "active") : {};
      const right = f.done ? notes(t, "broj sloja", f.layerOf, all(f.p, "found")) : notes(t, "waits: koliko manjih još čeka", f.waits, { ...all(range(t.a.length), "idle"), ...all(gone, "dim"), ...all(n, "active"), ...all(f.next, "found") });
      return [...table(t, st, es), ...right, note(f.note)];
    },
    article: [
      ["Ideja", `
        <p>${concept("kanov-algoritam", "Kanov algoritam")} skida iz grafa čvorove koji nikoga ne čekaju. Obično se koristi za redosled poslova. Kad se skida sloj po sloj, kao kod ${concept("obilazak-po-nivoima", "obilaska po nivoima")}, broj slojeva kaže još nešto: koliko je dugačak najduži lanac.</p>`],
      ["Zašto je broj slojeva baš najduži put", `
        <p>Tvrdnja: polje je u sloju k tačno kad najduži put koji se u njemu završava ima k polja.</p>
        <ul><li>U prvom sloju su polja bez manjeg suseda, i tu put može samo da počne. Dužina je 1.</li>
        <li>Svako drugo polje padne na nulu u trenutku kad mu se skine <b>poslednji</b> manji sused. Ako je taj u sloju k − 1, polje ide u sloj k. Po pretpostavci do tog suseda vodi put od k − 1 polja, a ni do jednog drugog manjeg suseda ne vodi duži.</li></ul>
        <p>Zato je broj slojeva jednak dužini najdužeg puta. I ne može da se zaglavi: kruga nema, pa među preostalim poljima uvek postoji ono sa najmanjim brojem, a ono nikoga ne čeka.</p>`],
      ["Okvir oko tabele", `
        <p>Tabela se prepiše u jedan niz, sa dodatnim redom i kolonom sa svake strane, popunjenim brojem −1. Tada svako pravo polje ima sva četiri suseda, i provera ivice nestaje. Pri skidanju se traži <b>veći</b> sused, a −1 to nikad nije. Pri brojanju se traži manji, pa tu okvir mora da se izuzme uslovom ${code("value[to] >= 0")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Svako polje se jednom prebroji i jednom skine, i oba puta gleda četiri suseda: za 40.000 polja 320.000 pogleda.</p>
        <p><b>Memorija, O(m · n)</b>: vrednosti sa okvirom, po jedan bajt za brojač i spisak skinutih. Za najveću tabelu oko 520 KB, bez obzira na to kako brojevi stoje. Ništa od toga nije na stack-u.</p>`],
      ["Zamke", `
        <ul><li><b>Granica sloja mora da se zapamti pre petlje.</b> Nova polja se dopisuju u isti spisak. Ko petlju pusti do trenutnog kraja spiska, pomeša slojeve, i broj ispadne manji.</li>
        <li><b>Smer je svejedno koji</b>, ali mora da bude isti u oba koraka. Može se krenuti i od polja bez većeg suseda, i dobija se isti broj slojeva.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Vec::with_capacity(rows * cols)")} zauzme mesto jednom. Svako polje uđe tačno jednom, pa se niz nikad ne premešta. Vidi ${concept("with-capacity", "with_capacity")}.</li>
        <li>${code("for i in start..end")} ide po indeksima, a ne po ${code("&order")}, jer se u petlji u isti niz dopisuje.</li>
        <li>${code("u8::from(smaller)")} pretvara logičku vrednost u 0 ili 1, pa brojanje nema grananja.</li>
        <li>Prvi član niza ${code("around")} je ${code("at - width")}. Zbog okvira je ${code("at")} uvek bar ${code("width + 1")}, pa oduzimanje ne može da ode ispod nule.</li></ul>`],
    ],
  };

  LC.start({
    number: 329, title: "Longest Increasing Path in a Matrix", difficulty: "Teško", url: "https://leetcode.com/problems/longest-increasing-path-in-a-matrix/", strict: true,
    meta: {
      date: "2026-12-25",
      card: "redosled-zavisnosti",
      summary: "Dužina najdužeg puta kroz tabelu po kom brojevi strogo rastu, u četiri smera.",
      topics: ["Dynamic programming", "Graph", "Matrix", "Recursion", "Topological sort"],
      techniques: ["Bit packing", "Brute force", "Depth-first search", "Dynamic programming", "Grid traversal", "Kahn's algorithm", "Level-order traversal", "Memoization", "Recursion", "Sorting"],
      structures: ["Directed acyclic graph", "Vec"],
      rust: ["copy_from_slice", "get", "is_some_and and is_none_or", "with_capacity", "wrapping_add"],
    },
    input: {
      fields: [{ id: "g", label: "tabela, redovi razdvojeni sa /", size: 40 }],
      presets: [
        { label: "Najmanji broj nije početak", values: { g: "4 6 8 9 / 3 7 5 5 / 2 3 5 1" } },
        { label: "LeetCode 1", values: { g: "9 9 4 / 6 6 8 / 2 1 1" } },
        { label: "LeetCode 2", values: { g: "3 4 5 / 3 2 6 / 2 2 1" } },
        { label: "Zmija: jedan put kroz sva polja", values: { g: "1 6 7 / 2 5 8 / 3 4 9" } },
        { label: "Kosina: mnogo jednako dugih puteva", values: { g: "0 1 2 / 1 2 3 / 2 3 4" } },
        { label: "Sve jednako", values: { g: "7 7 7 / 7 7 7" } },
        { label: "Jedno polje", values: { g: "1" } },
      ],
      parse(q) {
        const g = q.g.split("/").map((row) => row.split(/[\s,;[\]]+/).filter(Boolean).map((s) => { if (!/^\d{1,3}$/.test(s)) throw new Error(`tabela: „${s}“ nije ceo broj od 0 do 999.`); return Number(s); })).filter((row) => row.length);
        if (!g.length) throw new Error("tabela: treba bar jedno polje.");
        if (g.some((row) => row.length !== g[0].length)) throw new Error("tabela: svi redovi moraju da budu iste dužine.");
        if (g.length > MAX_R || g[0].length > MAX_C) throw new Error(`tabela: za prikaz najviše ${MAX_R} reda i ${MAX_C} kolona.`);
        return { g };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), R = 1 + pick(MAX_R), C = 1 + pick(MAX_C), top = [2, 5, 10, 1000][pick(4)];
        return { g: range(R).map(() => range(C).map(() => pick(top))) };
      },
      valid: (input, ans) => ans === Math.max(...lengths(read(input))),
    },
    scenes: [task, every, memo, sorted, peel],
    compare: {
      nLabel: "strana tabele",
      layouts: [["random", "nasumični brojevi"], ["digits", "cifre 0–9"], ["slope", "red + kolona"], ["snake", "zmija"]],
      race: [3, 5],
      benchNote: "Tabela je kvadratna, n × n, dakle do 40.000 polja. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u grupi dobija drugačiju tabelu, osim kod kosine i zmije, koje su za datu veličinu samo jedne. U vreme ulazi i oslobađanje ulaza. Sve je mereno u niti sa 256 MB stack-a, jer pamćenje na zmiji ne staje u običnu nit. Svi putevi nisu mereni tamo gde se ne bi završili.",
      verdictTitle: "Izabrano: skidanje slojeva",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const kinds = { random: "nasumično", digits: "cifre", slope: "red + kolona", snake: "zmija" }, names = { every_path: "svi putevi", memo: "pamćenje", by_value: "po veličini" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.peel_layers * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.peel_layers)}`)));
        const N = 200, r = at("random", N), z = at("snake", N), s = at("slope", N), b = at("slope", 10), d = at("digits", N);
        return `<p>Pamćenje i skidanje slojeva imaju istu složenost, O(m · n). Skidanje je izabrano jer nema rekurziju: na zmiji 200 × 200 pamćenje otvori 40.000 poziva i u niti sa uobičajenih 2 MB stack-a obara program.</p>
        <ul><li><b>Vreme na najvećoj tabeli:</b> nasumično ${t(r.peel_layers)} prema ${t(r.memo)} za pamćenje. Kad su putevi dugi, skidanje je brže: red + kolona ${t(s.peel_layers)} prema ${t(s.memo)}, zmija ${t(z.peel_layers)} prema ${t(z.memo)}.</li>
        <li><b>Zašto ne po veličini:</b> sortiranje. Nasumično ${t(r.by_value)}, ${x(r.by_value, r.peel_layers)} puta sporije, na zmiji ${x(z.by_value, z.peel_layers)} puta.</li>
        <li><b>Zašto ne svi putevi:</b> na nasumičnoj tabeli 200 × 200 završi za ${t(r.every_path)}, jer su tamo putevi kratki. Kad je broj zbir reda i kolone, već 10 × 10 traje ${t(b.every_path)} prema ${t(b.peel_layers)}.</li>
        <li><b>Pamćenje sa okvirom</b> u jednom nizu, kao kod skidanja, na nasumičnoj tabeli traži ${t(r.padded_memo)} prema ${t(r.peel_layers)} za izabrano, a na ciframa ${t(d.padded_memo)} prema ${t(d.peel_layers)}. Dubina rekurzije ostaje ista, pa nije uzeto.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 % od rešenja sa stranice: ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj tabeli."}</li></ul>`;
      },
      article: [
        ["Isti graf, tri redosleda", `
          <table><thead><tr><th>rešenje</th><th>kojim redom računa</th><th>šta piše uz polje</th></tr></thead><tbody>
          <tr><td>svi putevi</td><td>ponavlja za svakog ko pita</td><td>ništa</td></tr>
          <tr><td>pamćenje</td><td>kako ko zatreba, u dubinu</td><td>najduže odavde</td></tr>
          <tr><td>po veličini</td><td>od najmanjeg broja</td><td>najduže dovde</td></tr>
          <tr><td>skidanje slojeva</td><td>čim su svi manji gotovi</td><td>koliko manjih još čeka</td></tr></tbody></table>
          <p>Sva tri brza rešenja rade isto: obrade svako polje kad su mu susedi sa jedne strane gotovi. Razlikuju se samo po tome kako se do tog reda dolazi.</p>`],
        ["Kada koje", `
          <ul><li><b>Veličina ulaza nije pod kontrolom:</b> skidanje slojeva. Ne može da prepuni stack.</li>
          <li><b>Tabela je mala, ili se zna da su putevi kratki:</b> pamćenje. Najmanje je koda i najmanje mesta za grešku.</li>
          <li><b>Polja su već uređena</b> ili se ionako sortiraju zbog nečeg drugog: po veličini.</li>
          <li><b>Treba i sam put:</b> pamćenje ili po veličini. Kreni od najveće dužine i idi na suseda čija je dužina za jedan manja.</li></ul>`],
        ["Van tabela", `
          <p>Isto pitanje se javlja kod poslova sa zavisnostima. Slojevi su tada grupe koje mogu uporedo, a njihov broj je najmanji mogući broj krugova, ma koliko radnika bilo. Kad poslovi traju različito, umesto „plus jedan“ dodaje se trajanje, i dobija se kritični put: najkraće vreme za koje sve može da bude gotovo. Više o tome je na stranici ${concept("usmeren-graf-bez-krugova", "Directed acyclic graph")}, a sam redosled poslova je zadatak ${problem("0210", "course_schedule_2", "Course Schedule II")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pamćenje sa sopstvenim stekom.</b> Uklanja opasnost od prepunjenog stack-a, ali za svako otvoreno polje mora da pamti i dokle se stiglo sa susedima. Skidanje slojeva isto postiže jednostavnije.</li>
          <li><b>Ponavljanje prolaza</b> kroz celu tabelu dok se nešto menja. Na zmiji može da bude potrebno mnogo prolaza, pa je u najgorem slučaju daleko sporije.</li>
          <li><b>Pamćenje sa okvirom.</b> Ista ideja kao drugo rešenje, samo drugačije složena tabela; izmereno je i navedeno iznad.</li></ul>`],
      ],
    },
  });
})();
