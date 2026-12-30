// The Maze III: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  /** Posle „posle“ i „preko“: jednog polja, 4 polja. */
  const after = (n) => (n === 1 ? "jednog polja" : `${n} polja`);
  const written = (n) => `${plural(n, "Upisano je", "Upisana su", "Upisano je")} ${fields(n)}`;
  const listed = (xs) => (xs.length < 2 ? xs.join() : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const NONE = "impossible";

  // ---------- kotrljanje ----------
  const MAX_R = 6, MAX_C = 7;
  // Abecedni red, isti kao u Rust rešenjima.
  const WAYS = [{ l: "d", name: "dole", sign: "↓", d: [1, 0] }, { l: "l", name: "levo", sign: "←", d: [0, -1] }, { l: "r", name: "desno", sign: "→", d: [0, 1] }, { l: "u", name: "gore", sign: "↑", d: [-1, 0] }];
  const id = (p) => p.join();
  const at = (p) => `(${p[0]}, ${p[1]})`;
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const open = (g, r, c) => g[r]?.[c] === 0;
  /** Poredak parova (dužina, zapis). */
  const less = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
  /** Polja preko kojih kuglica pređe, od prvog posle polaska; staje pred zidom ili u rupi. */
  function roll({ g, hole }, from, way) {
    const path = [];
    let p = from;
    while (!same(p, hole) && open(g, p[0] + way.d[0], p[1] + way.d[1])) { p = [p[0] + way.d[0], p[1] + way.d[1]]; path.push(p); }
    return { path, stop: p };
  }
  const freeCells = (g) => g.flatMap((row, r) => row.flatMap((v, c) => (v ? [] : [[r, c]])));
  /** Za svako polje najbolji (dužina, zapis) do rupe. Ponavlja se dok se išta menja, nezavisno od scena. */
  function toHole(input) {
    const best = new Map([[id(input.hole), [0, ""]]]);
    for (let changed = true; changed;) {
      changed = false;
      for (const p of freeCells(input.g)) for (const w of WAYS) {
        const x = roll(input, p, w), rest = best.get(id(x.stop));
        if (!x.path.length || !rest) continue;
        const pair = [rest[0] + x.path.length, w.l + rest[1]], old = best.get(id(p));
        if (!old || less(pair, old)) { best.set(id(p), pair); changed = true; }
      }
    }
    return best;
  }
  const truth = (input) => toHole(input).get(id(input.ball))?.[1] ?? NONE;
  /** Sva polja preko kojih vodi zapis, sa polaskom. */
  function trail(input, path) {
    let p = input.ball;
    const out = [p];
    for (const l of path) { const x = roll(input, p, WAYS.find((w) => w.l === l)); out.push(...x.path); p = x.stop; }
    return out;
  }
  const keys = (list) => new Set(list.map(id));

  // ---------- crtanje ----------
  const S = 46, P = 51, X = 50, Y = 44, PX = 448, H = 370;
  /** `text(k)` je natpis polja; kuglica i rupa imaju prednost. Stanje: on > cut > seen. */
  function maze({ g, hole }, f, text = () => "") {
    const out = [];
    for (let c = 0; c < g[0].length; c++) out.push(mark.text("c" + c, X + c * P + S / 2, Y - 10, c, { anchor: "middle", cls: "label", size: 12 }));
    g.forEach((row, r) => {
      out.push(mark.text("r" + r, X - 10, Y + r * P + S / 2 + 4, r, { anchor: "end", cls: "label", size: 12 }));
      row.forEach((v, c) => {
        const k = id([r, c]), isHole = same(hole, [r, c]), ball = f.at && same(f.at, [r, c]) && !isHole, t = v ? "#" : ball ? "●" : text(k) || (isHole ? "rupa" : "");
        const state = v ? "dim" : f.done && isHole ? (f.answer === NONE ? "compare" : "found") : ball || f.on?.has(k) ? "active" : isHole || f.cut?.has(k) ? "compare" : f.seen?.has(k) ? "seen" : "idle";
        out.push(mark.cell(`g${r}_${c}`, X + c * P, Y + r * P, S, S, t, { size: ball ? 24 : String(t).length > 2 ? 13 : 17, state }));
      });
    });
    return out;
  }
  const panel = (title, rows, lines = []) => [mark.text("pt", PX, 62, title, { cls: "strong", size: 17 }),
    ...rows.flatMap(([k, v, name], i) => [mark.cell("n" + k, PX, 80 + i * 46, 60, 36, v, { size: 17 }), mark.text("t" + k, PX + 72, 103 + i * 46, name, { cls: "label", size: 15 })]),
    ...lines.map((t, i) => mark.text("l" + i, PX, 100 + rows.length * 46 + i * 26, t, { cls: "label", size: 15 }))];
  /** Spisak od najviše `most` redova, sa napomenom koliko ih još ima. */
  const short = (list, most) => (list.length <= most ? list : [...list.slice(0, most - 1), `i još ${list.length - most + 1}`]);
  const shown = (path) => path || "(prazan)";
  const verdict = (answer, input) => (answer === NONE ? `Do rupe se ne stiže: odgovor je <b>impossible</b>.` : `Odgovor je <b>${answer}</b>, preko ${after(trail(input, answer).length - 1)}.`);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kuglica, zidovi i rupa", height: H,
    lead: "Kuglica se kotrlja <b>dok ne udari u zid</b>, ali kad naiđe na rupu, <b>upadne</b> i usred kotrljanja. Traži se zapis guranja sa najmanje pređenih polja, a među jednakima onaj koji je prvi po abecedi.",
    frames(input) {
      const { ball, hole, g } = input, f = [], best = toHole(input), answer = truth(input);
      f.push({ at: ball, lines: ["# je zid, ivica tabele takođe", "slova: d dole, l levo, r desno, u gore"], say: `Kuglica je na ${at(ball)}, a rupa na ${at(hole)}. Guranja se zapisuju slovima engleskih reči: <b>d</b> (down), <b>l</b> (left), <b>r</b> (right), <b>u</b> (up). To je ujedno i njihov abecedni red.` });
      const moves = WAYS.map((w) => ({ w, ...roll(input, ball, w) })), alive = moves.filter((x) => x.path.length), dead = moves.filter((x) => !x.path.length);
      f.push({ at: ball, on: keys(alive.map((x) => x.stop)), lines: moves.map((x) => `${x.w.l}: ${x.path.length ? `${at(x.stop)}, ${fields(x.path.length)}` : "zid, nije potez"}`), say: `${alive.length ? `Prvo guranje može da se završi na ${listed([...new Set(alive.map((x) => at(x.stop)))])}.` : "Sa svih strana je zid, pa kuglica ne može nikud."}${dead.length ? ` ${dead.length === 1 ? "Guranje" : "Guranja"} ${listed(dead.map((x) => x.w.name))} ne ${dead.length === 1 ? "pomera" : "pomeraju"} kuglicu. ${dead.length === 1 ? "To nije potez, i njegovo" : "To nisu potezi, i njihovo"} slovo ne sme u zapis: inače bi ${code("d")} u zid moglo da se dodaje besplatno i kvari redosled.` : ""}` });
      // Rupa usred hodnika: iza nje, istim smerom, nema zida.
      const falls = freeCells(g).filter((p) => !same(p, hole)).flatMap((p) => WAYS.map((w) => ({ p, w, ...roll(input, p, w) }))).filter((x) => same(x.stop, hole) && x.path.length && open(g, hole[0] + x.w.d[0], hole[1] + x.w.d[1])).sort((a, b) => b.path.length - a.path.length)[0];
      if (falls) f.push({ at: falls.p, on: keys(falls.path), lines: ["u rupu se upadne i usput", "zid iza nje nije potreban"], say: `<b>Razlika prema prvom lavirintu.</b> Sa ${at(falls.p)}, gurnuta ${falls.w.name}, kuglica bi bez rupe otišla dalje. Ovako upadne, i tu je kraj. U dužinu ulazi samo deo do rupe: ${fields(falls.path.length)}.` });
      if (answer !== NONE) {
        const first = moves.map((x) => ({ ...x, rest: x.path.length ? best.get(id(x.stop)) : undefined })).map((x) => ({ ...x, all: x.rest && [x.rest[0] + x.path.length, x.w.l + x.rest[1]] }));
        const good = first.filter((x) => x.all), least = best.get(id(ball))[0], ties = good.filter((x) => x.all[0] === least), worse = good.filter((x) => x.all[0] > least).sort((a, b) => a.all[1].length - b.all[1].length)[0];
        if (worse) f.push({ at: ball, on: keys(trail(input, worse.all[1])), lines: [`${worse.all[1]}: ${fields(worse.all[0])}`, `${ties[0].all[1]}: ${fields(least)}`], say: `Put ${code(worse.all[1])} ima ${worse.all[1].length} ${plural(worse.all[1].length, "guranje", "guranja", "guranja")} i prelazi ${fields(worse.all[0])}. Najbolji ima ${ties[0].all[1].length}, a prelazi ${fields(least)}. ${worse.all[1].length < ties[0].all[1].length ? "<b>Broj guranja nije merilo</b>; računaju se samo pređena polja." : "Računaju se pređena polja."}` });
        if (ties.length > 1) f.push({ at: ball, on: keys(trail(input, ties[1].all[1])), cut: keys(trail(input, ties[0].all[1])), lines: ties.map((x) => `${x.all[1]}: ${fields(x.all[0])}`), say: `${listed(ties.map((x) => code(x.all[1])))} prelaze jednako mnogo, po ${fields(least)}. Odlučuje abeceda, kao u rečniku: gleda se prvo slovo na kom se razlikuju, a <b>ne dužina zapisa</b>. Prvi je ${code(ties[0].all[1])}.` });
      }
      f.push({ done: true, answer, at: ball, on: answer === NONE ? undefined : keys(trail(input, answer)), lines: [`odgovor: ${answer}`], say: `${answer === NONE ? "Nijedan niz guranja ne vodi preko rupe. " : ""}${verdict(answer, input)}` });
      return f;
    },
    draw: (f, input) => [...maze(input, f), ...panel("pravila", [], f.lines)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Lavirint je isti kao u zadatku ${problem("0490", "the_maze", "zadatak", "The Maze")}: 0 je prazno polje, 1 je zid, a kuglica bira smer samo dok miruje. Novo je dvoje. Umesto mesta na kom treba stati, data je <b>rupa</b>, u koju kuglica upadne čim naiđe na nju. I ne pita se da li može, nego <b>kojim putem</b>: vraća se zapis guranja, ili ${code('"impossible"')}.</p>
        <p>Dužina puta je broj pređenih polja. Polazno polje se ne broji, a rupa se broji. Među najkraćim putevima bira se onaj čiji je zapis ${concept("leksikografski-poredak", "leksikografski")} najmanji.</p>
        <p>Primer sa LeetCode-a, kuglica je na (4, 3), a rupa na (0, 1):</p>
        <pre>0 0 0 0 0
1 1 0 0 1
0 0 0 0 0
0 1 0 0 1
0 1 0 0 0</pre>
        <p>I ${code("ul")} i ${code("lul")} prelaze 6 polja. Odgovor je ${code("lul")}, iako ima slovo više.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabela ima od 1 do 100 redova i isto toliko kolona.</li>
        <li>Kuglica i rupa su na praznim i različitim poljima, i rupa je jedna.</li>
        <li>Oko tabele se zamišlja zid.</li></ul>`],
      ["Šta rupa menja", `
        <p>U prvom lavirintu je prelazak preko cilja bio zamka: nije se računao. Ovde je obrnuto. Provera zato mora da bude <b>u petlji kotrljanja</b>, kod svakog polja. Ko je ostavi posle petlje, promaši rupu usred hodnika.</p>
        <p>Rupa je i prepreka: sa druge strane rupe se kroz nju ne može proći.</p>`],
      ["Dva zapisa iste dužine puta", `
        <p>Putevi sa jednakim brojem polja mogu da imaju zapise <b>različite dužine</b>. Kod poređenja reči postoji pravilo „ako je jedna početak druge, kraća je manja“. Da li se ovde ikad primeni?</p>
        <p>Ne. Kad je zapis P početak zapisa Q, onda Q sadrži sva guranja iz P i još bar jedno, a svako pravo guranje prelazi bar jedno polje. Q je zato strogo duži put. <b>Među putevima jednake dužine nijedan zapis nije početak drugog</b>, pa uvek postoji mesto na kom se razlikuju. Na tome počivaju sva četiri rešenja.</p>`],
      ["Zašto je dovoljno pamtiti jedan par po mestu", `
        <p>Neka su P i Q dva puta do istog mesta, i neka je P bolji po paru (dužina, zapis). Ma koji nastavak s da se doda, P + s je bolji od Q + s:</p>
        <ul><li>Ako je P kraći, i P + s je kraći za isto toliko.</li>
        <li>Ako su jednako dugi, zapisi se razlikuju na nekom mestu (vidi gore). Dodavanje istog nastavka to mesto ne menja, pa P + s i dalje ide pre.</li></ul>
        <p>Nastavak zavisi samo od mesta, a ne od toga kako se do njega stiglo. Zato lošiji put do istog mesta nikad ne može da postane deo odgovora, i sme da se zaboravi.</p>
        <p>To je provereno i iscrpno: za <b>svaki</b> lavirint 3 × 3, 1 × 9, 2 × 5, 3 × 4 i 4 × 3, svaki polazak i svaku rupu, 311.808 pitanja, sva rešenja se slažu sa nabrajanjem svih puteva koje ništa ne odbacuje.</p>`],
    ],
  };

  // ---------- 1. u dubinu ----------
  const inDepth = {
    id: "dubina", tab: "1. U dubinu", name: "Najbolji par po mestu, u dubinu", file: "depth_best_pair", technique: ["Depth-first search", "Memoization"], title: "Vraća se na mesto kad nađe bolji put do njega", height: H,
    time: "O(m³ · n³)", space: "O(m² · n²)",
    lead: "Za svako mesto se pamti najbolji par (dužina, zapis). Kad kuglica na isto mesto stigne boljim putem, par se menja i sa mesta se kreće ponovo.",
    pro: "Kratko, i nije potrebna nijedna struktura osim steka", con: "Isto mesto se obrađuje iznova, a u velikom lavirintu to bude i preko sto puta",
    why: [["Prednost", "Tačno je i bez ijedne pretpostavke o redosledu obilaska."], ["Mana", "Prvi put do mesta je često dugačak, pa se sve iza njega računa više puta."]],
    frames(input) {
      const { ball, hole } = input, f = [], best = new Map(), stack = [[ball, 0, ""]];
      let handled = 0, better = 0, skipped = [], toldBetter = false, toldSkip = false;
      const top = () => short([...stack].reverse().map(([p, d, q]) => `${d} ${shown(q)} ${at(p)}`), 5);
      const snap = (o) => f.push({ handled, better, stack: top(), text: new Map([...best].map(([k, v]) => [k, String(v[0])])), seen: new Set(best.keys()), ...o });
      const flush = () => { const t = skipped.length ? `Sa steka ${skipped.length === 1 ? "je skinut" : "su skinuti"} i ${listed(skipped)}, i ${skipped.length === 1 ? "odbačen" : "odbačeni"}.${toldSkip ? "" : " Do istog mesta već vodi bolji par, a ovaj ni uz koji nastavak ne može da ga stigne."} ` : ""; if (skipped.length) toldSkip = true; skipped = []; return t; };
      snap({ at: ball, hl: ["let mut stack = vec![(ball, (0, String::new()))];"], say: "Na steku je polazak, sa dužinom 0 i praznim zapisom. U poljima će pisati najmanja do sada poznata dužina." });
      while (stack.length) {
        const [p, d, q] = stack.pop(), old = best.get(id(p));
        if (old && !less([d, q], old)) { skipped.push(`${code(q)} (${d})`); continue; }
        best.set(id(p), [d, q]); handled++;
        if (old) better++;
        const isHole = same(p, hole), fresh = [];
        if (!isHole) for (const w of [...WAYS].reverse()) {
          const x = roll(input, p, w), total = d + x.path.length, known = best.get(id(x.stop));
          if (!x.path.length || (known && known[0] < total)) continue;
          stack.push([x.stop, total, q + w.l]); fresh.unshift(w.name);
        }
        const more = isHole ? "Iz rupe se ne ide dalje." : fresh.length ? `Na stek ${fresh.length === 1 ? "ide" : "idu"}: ${listed(fresh)}.` : "Nijedan smer ne vodi na mesto do kog bi ovo bio bolji put.";
        const what = isHole ? `Zapis ${code(q)} upada u rupu, posle ${after(d)}.${old ? ` Dosad je bilo ${old[0]}.` : " To je put, ali još se ne zna da li je najbolji."}` : old ? `Na ${at(p)} se stiglo ponovo, zapisom ${code(q)}, za ${d} umesto ${old[0]}. ${toldBetter ? "Mesto se obrađuje iznova." : "Par se menja, i <b>mesto se obrađuje iznova</b>, jer su sada i svi nastavci sa njega kraći."}` : q ? `Zapisom ${code(q)} se stiže na ${at(p)}, posle ${after(d)}.` : `Obrađuje se polazak. Smerovi se stavljaju obrnutim redom, da bi <b>d</b> bio na vrhu.`;
        if (old && !isHole) toldBetter = true;
        snap({ at: p, on: keys(trail(input, q)), hl: isHole ? ["best[from] = Some(pair);"] : fresh.length ? ["stack.push((at, (length, path)));", "best[from] = Some(pair);"] : ["old.0 < length"], say: `${flush()}${what} ${more}` });
      }
      const answer = best.get(id(hole))?.[1] ?? NONE;
      snap({ done: true, answer, at: ball, on: answer === NONE ? undefined : keys(trail(input, answer)), hl: ["match best[hole].take() {"], say: `${flush()}Stek je prazan. ${verdict(answer, input)} Obrađeno je ${handled}, a različitih mesta ima ${best.size}.` });
      return f;
    },
    draw: (f, input) => [...maze(input, f, (k) => f.text.get(k)), ...panel("pretraga u dubinu", [["h", f.handled, "obrađenih"], ["b", f.better, "popravljenih parova"]], f.done ? ["stek je prazan", `odgovor: ${f.answer}`] : ["stek, od vrha:", ...(f.stack.length ? f.stack : ["prazan"])])],
    article: [
      ["Ideja", `
        <p>U zadatku ${problem("0490", "the_maze", "dubina", "The Maze")} je bilo dovoljno upisati „ovde je već stajala“. Sada to nije dovoljno: prvi dolazak ne mora da bude najbolji. Zato se uz mesto pamti <b>par</b> (dužina, zapis), i mesto se ponovo obrađuje svaki put kad stigne bolji.</p>`],
      ["Zašto se završava, i zašto je tačno", `
        <p>Svako ponovno obrađivanje strogo popravi par, a mogućih dužina je konačno mnogo, pa se jednom mora stati. Kad se stek isprazni, sa svakog mesta su probani svi smerovi sa njegovim konačnim parom. Zato nijedan par ne može da se popravi jednim guranjem.</p>
        <p>Najbolji put do rupe se tada čita redom: polazak ima tačan par, pa ga ima i prvo mesto na najboljem putu, pa sledeće, sve do rupe. Korak dokaza je ono iz prvog taba: početak najboljeg puta je i sam najbolji do svog mesta.</p>`],
      ["Kad se obilazi po abecedi, zapisi se i ne porede", `
        <p>Smerovi se na stek stavljaju obrnutim redom, pa se prvo ide na d, zatim l, r i u. Obilazak u dubinu tada zapise nabraja <b>baš po abecedi</b>. Kad na isto mesto kasnije stigne put iste dužine, njegov zapis je sigurno veći, pa se odbacuje.</p>
        <p>Dovoljno bi bilo pamtiti samo dužinu i zahtevati da je nova strogo manja. Test i to proverava na svim malim lavirintima. Ovde je ostavljen ceo par, jer tako rešenje ostaje tačno i kad neko promeni redosled smerova.</p>`],
      ["Složenost", `
        <p>Najkraći i svaki drugi put bez ponovljenog mesta preko istog polja u istom smeru prelazi najviše jednom, pa mu je dužina najviše 4 · m · n. Mesto se po dužini može popraviti najviše toliko puta. Mesta je do m · n, a kopiranje zapisa do m · n slova, pa je gornja granica <b>O(m³ · n³)</b>. Nije dokazano da se ona stvarno dostiže.</p>
        <p>Da je loše i u praksi, vidi se u stepenicama iz prethodnog lavirinta (${code("comb")}): za stranu 30 se 177 mesta obradi 5.322 puta, a za stranu 60 njih 827 čak 126.557 puta.</p>`],
      ["Memorija", `
        <p>Svako mesto čuva svoj zapis, a čuvaju ih i unosi na steku. Zapis može da ima oko m · n / 4 slova, kad jedan hodnik vijuga kroz celu tabelu. Zato je granica O(m² · n²), a ne O(m · n).</p>`],
      ["Detalji u Rustu", `
        <ul><li>Torke se porede redom po članovima, pa ${code("*old <= pair")} znači baš „prvo dužina, pa zapis“.</li>
        <li>Obilazak je sa ${code("Vec")} umesto rekurzije: put može da ima hiljade mesta.</li>
        <li>${code("best[hole].take()")} uzima zapis iz tabele bez kopiranja.</li></ul>`],
    ],
  };

  // ---------- 2. gomila sa zapisom ----------
  const heapPath = {
    id: "gomila", tab: "2. Gomila sa zapisom", name: "Dijkstra, zapis u ključu", file: "heap_with_path", technique: ["Dijkstra's algorithm", "Lexicographic order"], title: "Iz gomile izlazi najmanji par (dužina, zapis)", height: H,
    time: "O(m² · n² log(m · n))", space: "O(m² · n²)",
    lead: "Mesta čekaju u gomili, poređana po dužini, a kod iste dužine po zapisu. Prvi izlazak svakog mesta je konačan, pa se ništa ne obrađuje dvaput.",
    pro: "Svako mesto se obradi jednom, a pravilo iz zadatka stoji doslovno u ključu", con: "Uz svako mesto se kopira ceo zapis, a on ume da bude dugačak",
    why: [["Prednost", "Najlakše se proverava: ključ gomile je baš merilo iz zadatka."], ["Mana", "Kopiranje zapisa košta više od same pretrage kad put ima mnogo skretanja."]],
    frames(input) {
      const { ball, hole } = input, f = [], short_ = new Map(), done = new Set();
      let heap = [[0, "", ball]], skipped = [], copied = 0, toldTie = false, toldSkip = false;
      const sort = () => heap.sort((a, b) => (less(a, b) ? -1 : less(b, a) ? 1 : 0));
      const snap = (o) => f.push({ heap: short(heap.map(([d, q, p]) => `${d} ${shown(q)} ${at(p)}`), 5), ready: done.size, copied, text: new Map([...short_].map(([k, v]) => [k, String(v)])), seen: new Set(done), ...o });
      const flush = () => { const t = skipped.length ? `${listed(skipped)} ${skipped.length === 1 ? "izlazi, ali se preskače" : "izlaze, ali se preskaču"}${toldSkip ? "" : ": to mesto je već izašlo sa manjim parom"}. ` : ""; if (skipped.length) toldSkip = true; skipped = []; return t; };
      snap({ at: ball, hl: ["let mut heap = BinaryHeap::from("], say: "U gomili je samo polazak: dužina 0, prazan zapis. Napred je uvek najmanji par." });
      while (heap.length) {
        sort();
        const [d, q, p] = heap.shift();
        if (same(p, hole)) {
          snap({ done: true, answer: q, at: ball, on: keys(trail(input, q)), hl: ["return path;"], say: `${flush()}Izlazi rupa, sa parom (${d}, ${q}). Sve što je još u gomili je veće, pa je ovo konačno. ${verdict(q, input)}` });
          return f;
        }
        if (done.has(id(p))) { skipped.push(`${code(q)} (${d})`); continue; }
        done.add(id(p));
        const fresh = [], ties = [];
        for (const w of WAYS) {
          const x = roll(input, p, w), total = d + x.path.length, k = id(x.stop);
          if (!x.path.length || done.has(k) || total > (short_.get(k) ?? Infinity)) continue;
          if (total === short_.get(k)) ties.push([q + w.l, x.stop]);
          short_.set(k, total); heap.push([total, q + w.l, x.stop]); copied += q.length + 1; fresh.push(`${code(q + w.l)} (${total})`);
        }
        sort();
        const tie = ties.length ? ` ${ties.map(([z, s]) => `Do ${same(s, hole) ? "rupe" : at(s)} već postoji put iste dužine, a ${code(z)} ipak ulazi.`).join(" ")}${toldTie ? "" : " Koji je bolji <b>odlučuje zapis u ključu</b>, i on će izaći prvi."}` : "";
        if (ties.length) toldTie = true;
        snap({ at: p, on: keys(trail(input, q)), hl: fresh.length ? ["heap.push(Reverse((total, longer, at)));"] : ["if at == from || done[at]"], say: `${flush()}${q ? `Izlazi ${at(p)} sa parom (${d}, ${q}).` : "Izlazi polazak."} ${done.size === 2 ? "Taj par je <b>konačan</b>: svaki drugi put do ovog mesta tek treba da se produži iz nečeg što je u gomili, a to je već veće. " : ""}${fresh.length ? `${fresh.length === 1 ? "Ulazi" : "Ulaze"} ${listed(fresh)}.` : "Ništa novo ne ulazi."}${tie}` });
      }
      snap({ done: true, answer: NONE, at: ball, hl: ['"impossible".to_string()'], say: `${flush()}Gomila je prazna, a rupa nije izašla. ${verdict(NONE, input)}` });
      return f;
    },
    draw: (f, input) => [...maze(input, f, (k) => f.text.get(k)), ...panel("Dijkstra, od kuglice", [["d", f.ready, "konačnih mesta"], ["c", f.copied, "upisanih slova"]], f.done ? [`odgovor: ${f.answer}`] : ["gomila, od najmanjeg:", ...(f.heap.length ? f.heap : ["prazna"])])],
    article: [
      ["Ideja", `
        <p>${concept("dajkstrin-algoritam", "Dajkstrin algoritam")} uvek obrađuje mesto sa najmanjom cenom. Cena ovde nije broj nego par (dužina, zapis). Algoritmu je dovoljno dvoje: da parovi mogu da se porede, i da produžen put nikad nije manji od polaznog.</p>`],
      ["Zašto par sme da bude cena", `
        <ul><li><b>Produžavanje povećava par.</b> Svako guranje doda bar jedno polje, pa je dužina strogo veća.</li>
        <li><b>Produžavanje čuva poredak.</b> Ako je P manji od Q, i P + slovo je manji od Q + slovo. To važi zato što među jednako dugim putevima nijedan zapis nije početak drugog.</li></ul>
        <p>Druga tačka ne bi važila za bilo koje reči: ${code('"l"')} je pre ${code('"ld"')}, ali je ${code('"lu"')} <b>posle</b> ${code('"ldu"')}. Ovde takav par ne može da se pojavi sa istom dužinom. Čim bi se dozvolilo guranje u zid, koje ne prelazi nijedno polje, dokaz bi pao.</p>`],
      ["Zašto jednaka dužina mora da uđe", `
        <p>Provera je ${code("total > shortest[at]")}, a ne ${code(">=")}. Uobičajen oblik Dajkstre odbacuje i jednake, i tada zapis zavisi od toga ko je prvi naišao. U primeru sa LeetCode-a ${code("lul")} i ${code("ul")} stižu do rupe sa istih 6 polja, sa dva različita mesta. Ako se drugi odbaci, odgovor zavisi od sreće.</p>`],
      ["Složenost", `
        <p>U gomilu uđe najviše četiri unosa po mestu. Svaki nosi svoj zapis, do m · n slova, a poređenje dva zapisa čita ih samo kad su dužine jednake. U najgorem slučaju je to O(m² · n² log(m · n)). Kad su zapisi kratki, kao u većini lavirinata, ostaje O(m · n · (m + n)) za kotrljanja.</p>`],
      ["Koliko košta nošenje zapisa", `
        <p>To je izmereno posebno: ista pretraga, jednom sa zapisom u ključu, a jednom samo sa dužinom. Brojke su u poređenju. Presudan je broj skretanja: u praznoj sobi zapis ima nekoliko slova, a u vijugavom hodniku 100 × 100 čak 2.401, i svako mesto na putu kopira sve do sebe.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("binaryheap", "BinaryHeap")} daje najveći element, pa je ceo unos u ${concept("reverse", "Reverse")}. Redosled članova torke je redosled poređenja.</li>
        <li>${code("String::with_capacity")} odmah uzme tačno mesta koliko treba, pa dodavanje slova ne seli zapis.</li></ul>`],
    ],
  };

  // ---------- 3. od rupe ----------
  const fromHole = {
    id: "od_rupe", tab: "3. Od rupe, slovo po slovo", name: "Dijkstra od rupe, jedno slovo po polju", file: "letters_from_hole", technique: ["Dijkstra's algorithm", "Greedy"], title: "Unazad je za izbor dovoljno prvo slovo", height: H,
    time: "O(m · n log(m · n))", space: "O(m · n)",
    lead: "Računa se od rupe ka kuglici. Svako polje pamti dužinu do rupe i <b>prvo slovo</b> najboljeg nastavka. Zapis se na kraju pročita: slovo, kotrljanje, slovo, kotrljanje.",
    pro: "Nijedan zapis se ne kopira, a isti račun važi za svaki polazak", con: "Kotrljanje unazad je teže za razumevanje, i lako se pogreši kod rupe",
    why: [["Prednost", "Kad se rupa ne menja, a polazaka ima mnogo, jedan račun daje sve odgovore."], ["Mana", "I dalje je potrebna gomila, a obrađuju se i polja sa kojih kuglica nikad ne kreće."]],
    frames(input) {
      const { g, ball, hole } = input, f = [], best = new Map([[id(hole), [0, ""]]]);
      let heap = [[0, hole]], pops = 0, quiet = 0, toldQuiet = false, toldTie = false, toldBack = false;
      const snap = (o) => f.push({ pops, waits: heap.length, text: new Map([...best].filter(([k]) => k !== id(hole)).map(([k, v]) => [k, v[1] + v[0]])), seen: new Set(best.keys()), lines: ["slovo i broj u polju:", "kuda se gura, i koliko", "polja ostaje do rupe"], ...o });
      const flush = () => { const t = quiet ? `${quiet === 1 ? "Jedno polje je samo skinuto" : `Samo ${plural(quiet, "je skinuto", "su skinuta", "je skinuto")} ${fields(quiet)}`}${toldQuiet ? "" : ", jer se unazad odatle ne dobija ništa novo ni bolje"}. ` : ""; if (quiet) toldQuiet = true; quiet = 0; return t; };
      snap({ at: undefined, hl: ["best[hole] = (0, 0);"], say: "Polazi se od rupe, sa dužinom 0. Pitanje je sada obrnuto: sa kojih polja se jednim guranjem stiže baš ovde?" });
      while (heap.length) {
        // Isti redosled kao u Rustu: dužina, pa redni broj polja.
        heap.sort((a, b) => a[0] - b[0] || a[1][0] - b[1][0] || a[1][1] - b[1][1]);
        const [d, p] = heap.shift();
        if (same(p, ball)) { snap({ at: ball, on: new Set([id(p)]), hl: ["if at == ball {"], say: `${flush()}Iz gomile izlazi polje kuglice, sa dužinom ${d}. Sva polja na najboljem putu su bliža rupi, pa su i njihova slova konačna. Računanje staje.` }); break; }
        if (d > best.get(id(p))[0]) continue;
        pops++;
        const changed = [], ties = [], ways = [];
        for (const w of WAYS) {
          if (!same(p, hole) && open(g, p[0] + w.d[0], p[1] + w.d[1])) continue;
          let q = [p[0] - w.d[0], p[1] - w.d[1]], total = d;
          while (open(g, q[0], q[1]) && !same(q, hole)) {
            total++;
            const old = best.get(id(q));
            if (!old || total < old[0]) heap.push([total, q]);
            if (old && total === old[0]) ties.push([q, old[1], w.l]);
            if (!old || total < old[0] || (total === old[0] && w.l < old[1])) { best.set(id(q), [total, w.l]); changed.push(q); if (!ways.includes(w.name)) ways.push(w.name); }
            q = [q[0] - w.d[0], q[1] - w.d[1]];
          }
        }
        if (!changed.length && !ties.length) { quiet++; continue; }
        const tie = ties.map(([q, a, b]) => `Sa ${at(q)} su ${code(a)} i ${code(b)} jednako dugi, pa ostaje <b>${a < b ? a : b}</b>.`).join(" ") + (ties.length && !toldTie ? " Ostatak zapisa ne treba gledati: različito prvo slovo već odlučuje." : "");
        if (ties.length) toldTie = true;
        const head = same(p, hole) ? "U rupu se upada iz sva četiri smera, bez obzira na zid iza nje." : `Izlazi ${at(p)}, sa dužinom ${d}.${toldBack ? "" : " Tu se staje samo onim smerom iza kog je zid, pa se unazad ide samo suprotno od takvih."}`;
        if (!same(p, hole)) toldBack = true;
        snap({ at: same(p, hole) ? undefined : p, on: keys(changed), cut: keys(ties.map((x) => x[0])), hl: same(p, hole) ? ["best[from] = best[from].min((total, way));"] : ties.length ? ["best[from] = best[from].min((total, way));"] : ["heap.push(Reverse((total, from)));", "from = from.wrapping_add_signed(-step);"], say: `${flush()}${head} ${changed.length ? `${changed.length === 1 ? `Upisano je polje ${at(changed[0])}` : written(changed.length)}, guranjem ${listed(ways)}.` : ""} ${tie}`.trim() });
      }
      if (!best.has(id(ball))) { snap({ done: true, answer: NONE, at: ball, hl: ['return "impossible".to_string();'], lines: [`odgovor: ${NONE}`], say: `${flush()}Gomila je prazna, a do kuglice se nije stiglo. ${verdict(NONE, input)}` }); return f; }
      let p = ball, path = "";
      const walked = [ball];
      while (!same(p, hole)) {
        const l = best.get(id(p))[1], x = roll(input, p, WAYS.find((w) => w.l === l)), from = p;
        path += l; walked.push(...x.path); p = x.stop;
        const end = same(p, hole);
        snap({ at: end ? undefined : p, on: keys(walked), ...(end ? { done: true, answer: path } : {}), lines: ["zapis:", path], hl: ["path.push(letter);"], say: `Na ${at(from)} piše <b>${l}</b>. Kuglica se kotrlja ${WAYS.find((w) => w.l === l).name} i ${end ? "upada u rupu" : `staje na ${at(p)}`}. ${end ? verdict(path, input) : ""}`.trim() });
      }
      return f;
    },
    draw: (f, input) => [...maze(input, f, (k) => f.text.get(k)), ...panel("Dijkstra, od rupe", [["p", f.pops, "obrađenih polja"], ["w", f.waits, "čeka u gomili"]], f.lines)],
    article: [
      ["Ideja", `
        <p>Kad se ide od kuglice, dva puta do istog mesta se razlikuju u <b>početku</b>, i ceo zapis mora da se pamti. Kad se ide od rupe, sa istog polja se razlikuju u <b>nastavku</b>, a u nastavku odlučuje prvo slovo. Zato je dovoljno jedno slovo po polju.</p>`],
      ["Zašto je jedno slovo dovoljno", `
        <p>Posmatraj polje p i dva najkraća puta od njega do rupe.</p>
        <ul><li>Ako počinju različitim slovom, manji je onaj sa manjim slovom, ma šta bilo dalje.</li>
        <li>Ako počinju istim slovom, oba vode na isto mesto, i tamo je ista odluka već doneta.</li></ul>
        <p>Od mesta dalje nema trećeg slučaja, jer jednako dugi putevi nisu početak jedan drugog. To je ${concept("pohlepni-izbor", "pohlepni izbor")} koji je tačan: uvek najmanje slovo koje još vodi na najkraći put.</p>`],
      ["Kotrljanje unazad", `
        <p>Na polju p se guranjem nadole staje samo ako je ispod njega zid. Ako jeste, ovde stiže kuglica gurnuta nadole sa <b>svakog</b> praznog polja iznad, redom do prvog zida ili rupe. Dužina je broj koraka naviše.</p>
        <p>Rupa je izuzetak u oba smisla. U nju se upada i bez zida iza nje, a polja sa druge strane rupe ne mogu kroz nju, pa se unazad kod rupe staje.</p>`],
      ["Kada su slova konačna", `
        <p>Polje sa dužinom D dobija svoje slovo od mesta čija je dužina manja od D, jer guranje prelazi bar jedno polje. Sva takva izađu iz gomile pre njega. Zato u trenutku kad izađe kuglica više nema ko da ponudi manje slovo, i sme da se stane.</p>`],
      ["Složenost", `
        <p>Polje se za jedan smer upisuje najviše jednom, sa mesta na kom se tim smerom staje. Upisa je zato najviše 4 · m · n, ma koliko hodnici bili dugački. Uz gomilu je to <b>O(m · n log(m · n))</b>, a memorija O(m · n).</p>
        <p>Dužine su celi brojevi do 4 · m · n, pa bi umesto gomile mogle i ${concept("kante-po-vrednosti", "kante")}. Tada nestaje i logaritam. Sledeće rešenje to postiže bez kanti.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("best[from].min((total, way))")} radi oba pravila odjednom: prvo dužina, pa smer. Smerovi su zato poređani po abecedi.</li>
        <li>Polje sa zastarelom dužinom se preskoči po izlasku. Kad se promeni samo slovo, nov unos nije potreban, jer su dužine ostale iste.</li></ul>`],
    ],
  };

  // ---------- 4. polje po polje ----------
  const wave = {
    id: "polje_po_polje", tab: "4. Polje po polje", name: "U širinu, polje po polje", file: "one_cell_at_a_time", best: true, technique: ["Breadth-first search", "Bitmask", "Simulation"], title: "Sve kuglice idu istom brzinom, a red čuva abecedu", height: H,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Zamisli da se sve mogućnosti kotrljaju istovremeno, po jedno polje. Ko prvi upadne u rupu ima najkraći put. A pošto kuglice u red ulaze po abecedi, prvi ima i najmanji zapis.",
    pro: "Linearno, bez gomile i bez ijednog poređenja zapisa", con: "Tačnost zavisi od redosleda smerova u kodu, i to se iz samog koda ne vidi",
    why: [["Zašto je izabrano", "Ima najbolju granicu, a zapis se sastavlja samo jednom, na kraju."], ["Kada ne", "Kad su dužine veza velike u odnosu na broj mesta: tada je korak po korak skup, i treba gomila."]],
    frames(input) {
      const { g, ball, hole } = input, f = [], marks = new Set(), touched = new Set();
      let queue = [], step = 0, pushes = 0, toldSplit = false, toldCut = false;
      const free = (p, w) => open(g, p[0] + w.d[0], p[1] + w.d[1]), key = (p, w) => id(p) + w.l;
      const launch = (p, path) => { const out = []; for (const w of WAYS) if (free(p, w) && !marks.has(key(p, w))) { marks.add(key(p, w)); pushes++; out.push({ p, w, path: path + w.l }); } return out; };
      const snap = (o) => { const text = new Map(); queue.forEach((b, i) => { const k = id(b.p); if (!text.has(k)) text.set(k, `${i + 1}`); }); f.push({ step, pushes, on: new Set(text.keys()), text, seen: new Set(touched), lines: queue.length ? ["red, od početka:", ...short(queue.map((b, i) => `${i + 1}. ${b.path} ${at(b.p)} ${b.w.sign}`), 6)] : ["red je prazan"], ...o }); };
      touched.add(id(ball));
      snap({ at: ball, hl: ["let mut stopped = Some((ball, 0));"], say: "Kuglica miruje na polasku. Red kuglica koje se kotrljaju je prazan." });
      queue = launch(ball, "");
      if (queue.length) snap({ hl: ["pushes.push((push, way));"], say: `Sa polaska ${queue.length === 1 ? "kreće jedna mogućnost" : `kreću ${queue.length} mogućnosti`}, <b>po abecedi</b>: ${listed(queue.map((b) => code(b.path)))}. Broj u polju je mesto u redu. Zapisi su na slici samo da se vidi redosled; program ih ne čuva, nego za svako guranje pamti iz kog je nastalo.` });
      while (queue.length) {
        const next = [], split = [], cut = [];
        step++;
        for (const b of queue) {
          const p = [b.p[0] + b.w.d[0], b.p[1] + b.w.d[1]];
          touched.add(id(p));
          if (same(p, hole)) {
            queue = [];
            snap({ done: true, answer: b.path, on: keys(trail(input, b.path)), text: new Map(), lines: ["prvi upada u rupu:", b.path], hl: ["let (before, way) = pushes[push as usize];", "return path.into_iter().rev().collect();"], say: `Korak ${step}: prva kuglica koja upada u rupu je ${code(b.path)}. Niko nije stigao ranije, a ko bi stigao u ovom istom koraku, u redu je iza nje. Zapis se sastavlja unazad, od guranja do guranja. ${verdict(b.path, input)}` });
            return f;
          }
          if (!free(p, b.w)) { const out = launch(p, b.path); if (out.length) split.push([b, p, out]); else cut.push([b, p, true]); next.push(...out); } else if (!marks.has(key(p, b.w))) { marks.add(key(p, b.w)); next.push({ ...b, p }); } else cut.push([b, p, false]);
        }
        const moved = queue.length;
        queue = next;
        const parts = [split.length ? `${split.map(([b, p, out]) => `${code(b.path)} staje na ${at(p)} i nastavlja kao ${listed(out.map((x) => code(x.path)))}`).join("; ")}.${toldSplit ? "" : " Nastavci dolaze <b>na njeno mesto u redu</b>, opet po abecedi, pa red ostaje uređen."}` : "", cut.length ? `${cut.map(([b, p, stop]) => `${code(b.path)} ispada na ${at(p)}`).join("; ")}.${toldCut ? "" : " Tuda je istim smerom već prošla kuglica koja je ranije u redu ili je stigla ranije, a dalji put im je isti."}` : ""].filter(Boolean);
        if (split.length) toldSplit = true;
        if (cut.length) toldCut = true;
        snap({ hl: split.length ? ["stopped = Some((at, push));"] : cut.length ? ["} else if marks[at] & (1 << way) == 0 {"] : ["let at = (from as usize)"], say: `Korak ${step}: ${moved === 1 ? "kuglica iz reda se pomera" : `sve kuglice iz reda (${moved}) se pomere`} za jedno polje. ${parts.length ? parts.join(" ") : "Nijedna još ne staje."}` });
      }
      snap({ done: true, answer: NONE, at: ball, lines: ["red je prazan", `odgovor: ${NONE}`], hl: ['return "impossible".to_string();'], say: `Red je prazan, a u rupu niko nije upao. ${verdict(NONE, input)}` });
      return f;
    },
    draw: (f, input) => [...maze(input, f, (k) => f.text.get(k)), ...panel("pretraga u širinu", [["s", f.step, "pređenih polja"], ["p", f.pushes, "guranja"]], f.lines)],
    article: [
      ["Ideja", `
        <p>${concept("pretraga-u-sirinu", "Pretraga u širinu")} po <i>guranjima</i> ne valja, jer guranja nisu jednako duga. Ali jedno kotrljanje od pet polja je isto što i pet koraka od po jednog polja, bez izbora usput. Kad je korak <b>jedno polje</b>, svi koraci vrede isto, i gomila više nije potrebna.</p>
        <p>U redu zato nisu mesta, nego kuglice u pokretu: polje i smer. Red prvo potroši sve kuglice posle t polja, pa tek onda one posle t + 1.</p>`],
      ["Zašto red ostaje uređen po abecedi", `
        <p>Tvrdnja: kuglice koje su prešle isti broj polja stoje u redu po abecedi svojih zapisa. Na početku je to tačno, jer smerovi kreću redom d, l, r, u. Jedan korak čuva redosled:</p>
        <ul><li>Kuglica koja nastavlja zadržava zapis, pa i svoje mesto.</li>
        <li>Kuglica koja stane zameni se svojim nastavcima, na istom mestu. Neka je njen zapis P, a iza nje u redu stoji Q. P i Q su jednako dugi putevi, pa se razlikuju na nekom slovu, i tu je P manji. Zato je i svako P + slovo manje od Q i od svega što od Q nastane.</li></ul>
        <p>Uslov „nijedan nije početak drugog“ je opet presudan. Važi i za kuglicu u pokretu, jer je sa svojim poslednjim guranjem već prešla bar jedno polje.</p>`],
      ["Zašto sme da se odbaci druga kuglica", `
        <p>Polje i smer potpuno određuju dalji put. Druga kuglica na istom polju, u istom smeru, ima sve iste nastavke, a stigla je kasnije ili je iza po abecedi. To su ${problem("0490", "the_maze", "oznake", "oznake smera")} iz zadatka The Maze. Tamo su samo štedele posao, a ovde i čuvaju tačnost, jer prva koja prođe mora da bude najbolja.</p>
        <p>Posebna oznaka „ovde je već stajala“ nije potrebna. Kad kuglica stane, zauzme sva četiri smera. Druga koja tu stane zatekne ih zauzete i ne ostavi ništa.</p>`],
      ["Složenost", `
        <p>Svaka stavka u redu zauzme jednu oznaku (polje, smer), a njih je najviše <b>4 · m · n</b>. Svaka se obradi u stalnom vremenu. Ukupno O(m · n), i za 100 × 100 najviše 40.000 stavki, bez obzira na oblik lavirinta i dužinu zapisa.</p>`],
      ["Kako se dobija zapis", `
        <p>Svako guranje pamti iz kog je nastalo i u kom smeru. Od poslednjeg guranja se tim vezama vrati do polaska, a slova se na kraju okrenu. Zapis se tako napiše jednom, umesto da se kopira na svakom mestu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("stopped")} služi da isti kod pokrene i prva i sva kasnija guranja. ${code("take()")} ga isprazni dok ga čita.</li>
        <li>Guranja su u jednom nizu, a veza je redni broj, ne pokazivač. Nulto guranje je polazak, pa petlja zna gde da stane.</li>
        <li>Zid i četiri oznake smera su u jednom bajtu po polju (${concept("bitmaska", "bitmaska")}).</li></ul>`],
    ],
  };

  // ---------- stranica ----------
  LC.start({
    strict: true,
    number: 499, title: "The Maze III", difficulty: "Teško", url: "https://leetcode.com/problems/the-maze-iii/",
    meta: {
      date: "2026-12-30",
      card: "najjeftiniji-put",
      summary: "Najkraći put kuglice do rupe u lavirintu, a među jednakima onaj čiji je zapis guranja prvi po abecedi.",
      topics: ["Graph", "Grid traversal", "Lexicographic order", "Matrix"],
      techniques: ["Bitmask", "Breadth-first search", "Depth-first search", "Dijkstra's algorithm", "Greedy", "Lexicographic order", "Memoization", "Simulation"],
      structures: ["BinaryHeap", "Bitmask", "Graph", "Matrix", "Queue", "Stack", "String", "VecDeque"],
      rust: ["BinaryHeap", "Bit shifts", "clone", "enumerate", "is_some_and and is_none_or", "let else", "match", "Reverse", "while let", "with_capacity", "wrapping_add"],
    },
    input: {
      fields: [{ id: "g", label: "redovi: . prazno, # zid, S kuglica, O rupa", size: 42 }],
      presets: [
        { label: "Manje guranja, a duži put", values: { g: ".....# .....# ..#..# S.#.O. ......" } },
        { label: "LeetCode 1: lul pre ul", values: { g: ".O... ##..# ..... .#..# .#.S." } },
        { label: "LeetCode 2: rupa nedostižna", values: { g: "..... ##..# ..... O#..# .#.S." } },
        { label: "LeetCode 3", values: { g: "....S.. ..#..#. ....#.. .....O#" } },
        { label: "Isti put, drugi red guranja", values: { g: "..... ..... ..S.. ..... ....O" } },
        { label: "Rupa usred hodnika", values: { g: "S..O..." } },
        { label: "Polazak pored rupe", values: { g: "..... .SO.. ....." } },
      ],
      parse(q) {
        const rows = q.g.trim().toUpperCase().split(/[\s,;/]+/).filter(Boolean);
        if (!rows.length) throw new Error("lavirint: treba bar jedan red.");
        if (rows.some((r) => !/^[.#SO]+$/.test(r))) throw new Error("lavirint: svaki red je niz znakova . (prazno), # (zid), S (kuglica) i O (rupa).");
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("lavirint: svi redovi moraju da budu jednako dugi.");
        if (rows.length > MAX_R || rows[0].length > MAX_C) throw new Error(`lavirint: za prikaz treba najviše ${MAX_R} redova i ${MAX_C} kolona.`);
        const find = (x) => { const all = rows.flatMap((row, r) => [...row].flatMap((v, c) => (v === x ? [[r, c]] : []))); if (all.length !== 1) throw new Error(`lavirint: treba tačno jedno ${x}.`); return all[0]; };
        return { g: rows.map((r) => [...r].map((x) => (x === "#" ? 1 : 0))), ball: find("S"), hole: find("O") };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), rows = 1 + r(MAX_R), cols = 2 + r(MAX_C - 1), walls = rnd() * 0.5;
        const g = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (rnd() < walls ? 1 : 0))), ball = [r(rows), r(cols)];
        let hole = ball;
        while (same(hole, ball)) hole = [r(rows), r(cols)];
        g[ball[0]][ball[1]] = g[hole[0]][hole[1]] = 0;
        return { g, ball, hole };
      },
      valid: (input, ans) => ans === truth(input),
    },
    scenes: [task, inDepth, heapPath, fromHole, wave],
    compare: {
      nLabel: "strana lavirinta",
      layouts: [["random", "25 % zidova"], ["open", "prazna soba"], ["comb", "stepenice i hodnici"], ["zigzag", "vijugav hodnik"]],
      race: [10, 30, 100],
      benchNote: "Lavirint je n × n. Zadatak dozvoljava do 100, a 200 je dodato da se vidi rast. Medijana 9 merenja (3 za najsporija), <code>cargo run --release</code>, Intel i7-3930K. Kod 25 % zidova svaki poziv u grupi dobija drugačiji lavirint, polazak i rupu, pa put nekad i ne postoji. U praznoj sobi rupa je na polju preko kog nijedno kotrljanje ne prelazi. Vijugav hodnik skreće posle svaka dva polja, i ima samo jedan put. Pretraga u dubinu za n = 200 nije merena kod slučajnih zidova i kod stepenica, jer traje sekundama.",
      verdictTitle: "Izabrano: u širinu, polje po polje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), W = "one_cell_at_a_time";
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const names = { depth_best_pair: "u dubinu", heap_with_path: "gomila sa zapisom", letters_from_hole: "od rupe" }, kinds = { random: "25 % zidova", open: "prazna soba", comb: "stepenice", zigzag: "vijugav hodnik" };
        const lost = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r[W] * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r[W])}`)));
        const r = at("random", 100), c = at("comb", 100), z = at("zigzag", 100), z2 = at("zigzag", 200);
        return `<p>Jedino je linearno, i zapise uopšte ne poredi. Za 100 × 100 sa slučajnim zidovima traje ${t(r[W])}, prema ${t(r.heap_with_path)} sa zapisom u gomili, ${t(r.letters_from_hole)} od rupe i ${t(r.depth_best_pair)} u dubinu.</p>
        <ul><li><b>Zašto ne u dubinu:</b> ista mesta se obrađuju iznova. U stepenicama 100 × 100 traje ${t(c.depth_best_pair)}, a izabrano ${t(c[W])}.</li>
        <li><b>Zašto ne gomila sa zapisom:</b> u vijugavom hodniku 100 × 100 traje ${t(z.heap_with_path)}, ${x(z.heap_with_path, z[W])} puta duže od izabranog, a za 200 × 200 ${x(z2.heap_with_path, z2[W])} puta.</li>
        <li><b>Koliko od toga nosi sam zapis:</b> ista Dajkstra 100 × 100, sa zapisom i samo sa dužinom: ${bench.key.map((k) => `${kinds[k.layout]} ${t(k.with_path)} prema ${t(k.length_only)} (${x(k.with_path, k.length_only)} puta)`).join("; ")}.</li>
        <li><b>Šta to znači:</b> u vijugavom hodniku je Dajkstra bez zapisa na ${t(bench.key.find((k) => k.layout === "zigzag").length_only)}, a izabrano na ${t(z[W])}. Ona ne vraća zapis i ne ume da razreši jednake puteve, ali pokazuje da gomila nije ono što je tu skupo.</li>
        <li><b>Zašto ne od rupe:</b> sa 25 % zidova 100 × 100 je ${t(r.letters_from_hole)} prema ${t(r[W])}, a u vijugavom hodniku ${t(z.letters_from_hole)} prema ${t(z[W])}. Vredi kad jedna rupa ima mnogo polazaka, jer jedan račun, bez ranog zaustavljanja, daje sve.</li>
        <li><b>Gde izabrano gubi za više od 3 %:</b> ${lost.length ? `${lost.join("; ")}.` : "ni na jednom merenom ulazu."}</li></ul>`;
      },
      article: [
        ["Šta se pamti, i ko odlučuje kad je dužina ista", `
          <table><thead><tr><th>rešenje</th><th>uz mesto se pamti</th><th>izbor među jednakima</th></tr></thead><tbody>
          <tr><td>u dubinu</td><td>ceo zapis</td><td>poređenje zapisa</td></tr>
          <tr><td>gomila sa zapisom</td><td>ceo zapis u gomili</td><td>poređenje zapisa u ključu</td></tr>
          <tr><td>od rupe</td><td>jedno slovo</td><td>manje slovo</td></tr>
          <tr><td>polje po polje</td><td>redni broj guranja</td><td>mesto u redu, bez poređenja</td></tr></tbody></table>`],
        ["Kada koje rešenje", `
          <ul><li><b>Jedan polazak, jedna rupa:</b> polje po polje.</li>
          <li><b>Ista rupa, mnogo polazaka:</b> od rupe, bez ranog zaustavljanja. Posle toga se svaki zapis samo pročita.</li>
          <li><b>Veze imaju velike ili necele dužine:</b> korak po korak ne dolazi u obzir. Ide se od cilja, sa slovom, ili sa zapisom u ključu dok su putevi kratki.</li>
          <li><b>Bitna je samo dužina, a ne zapis:</b> i dalje polje po polje, samo bez pamćenja guranja.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dajkstra od kuglice bez zapisa, pa čitanje napred.</b> Prvo se nađu dužine, zatim se unazad od rupe obeleže mesta na najkraćim putevima, pa se od kuglice uzima najmanje slovo među obeleženima. Tačno je, ali je to treće rešenje sa jednim prolazom više.</li>
          <li><b>Dajkstra od kuglice sa vezama unazad.</b> Uz mesto se pamti samo odakle se došlo, a zapisi se sastave i uporede tek kad su dužine jednake. Bez izjednačenja bi trebalo da bude blizu Dajkstre samo sa dužinom, čije su brojke gore, a ona je u vijugavom hodniku brža od izabranog. Sam ovaj oblik nije meren. Ali svako izjednačenje može da pročita ceo zapis, pa je granica lošija, a kod duži.</li>
          <li><b>Redni broj izlaska umesto zapisa.</b> Privlačna greška. Mesta iz gomile izlaze po dužini, pa tek onda po zapisu. Dva puta do istog mesta često dolaze sa mesta <i>različite</i> dužine, i tada redosled izlaska ne kaže koji je zapis manji. Kad je korak jedno polje, prethodnici su jednako daleko, i red čuva baš taj redosled.</li>
          <li><b>Kante po dužini umesto gomile.</b> Uklanjaju logaritam, ali red po poljima postiže isto sa manje koda.</li>
          <li><b>Pretraga u širinu po guranjima.</b> Nalazi najmanje guranja, što je drugo pitanje. U početnom primeru to daje pogrešan put.</li></ul>`],
        ["Zamke", `
          <ul><li>Guranje u zid ne sme da uđe u zapis.</li>
          <li>Rupa se proverava kod svakog polja, a ne posle kotrljanja.</li>
          <li>Kod jednake dužine kraći zapis <b>nije</b> automatski bolji: ${code("lul")} ide pre ${code("ul")}.</li>
          <li>Redosled smerova u trećem i četvrtom rešenju nije ukus nego deo dokaza. Ako neko „sredi“ spisak smerova, dužina ostaje tačna, a zapis postane pogrešan.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0490", "the_maze", "zadatak", "The Maze")} je isti lavirint bez rupe i bez dužine. ${problem("0407", "trapping_rain_water_2", "gomila", "Trapping Rain Water II")} takođe širi granicu iz gomile, a cena puta je tamo njegova najviša tačka. Opšti oblik algoritma je na stranicama <a href="../../algorithms/dijkstra/index.html">Dijkstra's algorithm</a> i <a href="../../algorithms/bfs/index.html">Breadth-first search</a>.</p>`],
      ],
    },
  });
})();
