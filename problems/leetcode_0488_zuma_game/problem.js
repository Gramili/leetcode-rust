// Zuma Game: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const states = (n) => `${n} ${plural(n, "stanje", "stanja", "stanja")}`;
  const balls = (n) => `${n} ${plural(n, "kuglica", "kuglice", "kuglica")}`;
  const COLORS = "RYBGW", MAX_BOARD = 10, MAX_HAND = 5, NEVER = 99, DETAIL = 10;
  const name = { R: "crvena", Y: "žuta", B: "plava", G: "zelena", W: "bela" };

  // ---------- račun ----------
  /** Deonica oko mesta `at`: [početak, kraj). Radi i nad tekstom i nad spiskom kuglica. */
  const runAt = (row, at, c = (x) => x) => { let a = at, b = at + 1; while (a > 0 && c(row[a - 1]) === c(row[at])) a--; while (b < row.length && c(row[b]) === c(row[at])) b++; return [a, b]; };
  /** Tabla (tekst) posle ubacivanja kuglice i celog lanca. */
  function shoot(row, at, ball) {
    row = row.slice(0, at) + ball + row.slice(at);
    while (row) { const [a, b] = runAt(row, at); if (b - a < 3) break; row = row.slice(0, a) + row.slice(b); if (!a) break; at = a - 1; }
    return row;
  }
  const without = (hand, ball) => hand.replace(ball, "");
  const colorsOf = (hand) => [...COLORS].filter((c) => hand.includes(c));
  /** Mesto koje obe strože pretrage preskaču: iza kuglice iste boje. */
  const worth = (row, at, ball) => row[at - 1] !== ball && (row[at] === ball || (at > 0 && at < row.length && row[at - 1] === row[at]));
  const cache = new Map();
  const once = (key, make) => { if (!cache.has(key)) { if (cache.size > 200) cache.clear(); cache.set(key, make()); } return cache.get(key); };
  /** Pretraga u širinu: nivoi stanja i jedan najkraći niz poteza. */
  const bfs = (board, hand, allowed) => once(`${allowed ? "p" : "b"}|${board}|${hand}`, () => {
    const start = { row: board, hand: [...hand].sort().join(""), from: null }, seen = new Set([`${start.row}|${start.hand}`]), levels = [[start]];
    let tried = 0;
    while (levels.at(-1).length) {
      const next = [];
      for (const s of levels.at(-1)) for (const ball of [...new Set(s.hand)]) for (const at of range(0, s.row.length + 1)) {
        if (allowed && !allowed(s.row, at, ball)) continue;
        tried++;
        const t = { row: shoot(s.row, at, ball), hand: without(s.hand, ball), from: s, move: { at, ball } };
        if (!t.row) { const path = []; for (let q = t; q.from; q = q.from) path.unshift(q.move); return { answer: path.length, levels, path, tried, seen: seen.size }; }
        const key = `${t.row}|${t.hand}`;
        if (!t.hand || seen.has(key)) continue;
        seen.add(key);
        next.push(t);
      }
      levels.push(next);
    }
    return { answer: -1, levels, path: null, tried, seen: seen.size };
  });
  /** Donja granica kao u Rustu, i podela na grupe koja je daje. */
  const missing = (row, hand) => once(`m|${row}|${[...hand].sort().join("")}`, () => {
    const runs = [], memo = new Map();
    [...row].forEach((c, i) => { if (runs.at(-1)?.c === c) runs.at(-1).at.push(i); else runs.push({ c, at: [i] }); });
    const have = (c) => [...hand].filter((h) => h === c).length;
    const go = (l, r, k) => {
      if (l >= r) return { cost: 0, groups: [] };
      const key = `${l},${r},${k}`;
      if (memo.has(key)) return memo.get(key);
      const { c, at } = runs[l], group = Math.min(3, k + at.length), short = 3 - group;
      let best = { cost: NEVER, groups: [] };
      if (short <= have(c)) { const rest = go(l + 1, r, 0); best = { cost: short + rest.cost, groups: [{ c, at, short }, ...rest.groups] }; }
      for (let m = l + 2; m < r; m++) if (runs[m].c === c) {
        const a = go(l + 1, m, 0), b = go(m, r, Math.min(2, group)), cost = a.cost + b.cost;
        if (cost < best.cost) best = { cost, groups: [{ ...b.groups[0], at: [...at, ...b.groups[0].at] }, ...a.groups, ...b.groups.slice(1)] };
      }
      memo.set(key, best);
      return best;
    };
    return go(0, runs.length, 0);
  });
  /** Izabrano rešenje: krugovi, a u svakom stanja redom kojim se obilaze. */
  const bounded = (board, hand) => once(`d|${board}|${hand}`, () => {
    const first = Math.max(1, missing(board, hand).cost), rounds = [];
    for (let used = first; used <= hand.length; used++) {
      const failed = new Set(), events = [], path = [];
      const go = (row, hand, left) => {
        if (!row) return true;
        const key = `${row}|${[...hand].sort().join("")}`;
        if (!left) { events.push({ row, left, why: "spent" }); return false; }
        if (failed.has(key)) { events.push({ row, left, why: "known" }); return false; }
        const need = missing(row, hand).cost;
        events.push({ row, left, need, why: need > left ? "cut" : "open" });
        if (need <= left) for (let at = row.length; at >= 0; at--) for (const ball of colorsOf(hand)) {
          if (row[at] === ball) continue;
          path.push({ at, ball });
          if (go(shoot(row, at, ball), without(hand, ball), left - 1)) return true;
          path.pop();
        }
        failed.add(key);
        return false;
      };
      const found = go(board, hand, used);
      rounds.push({ used, events, found });
      if (found) return { answer: used, rounds, path, first };
    }
    return { answer: -1, rounds, path: null, first };
  });
  /** Samo dopunjavanje deonica do tri: niz poteza posle kog ostaje najmanje kuglica. */
  const filling = (board, hand) => once(`g|${board}|${hand}`, () => {
    let best = { left: board.length, moves: [] };
    const seen = new Set();
    const go = (row, hand, moves) => {
      if (row.length < best.left || (row.length === best.left && moves.length < best.moves.length)) best = { left: row.length, moves };
      if (!row || seen.has(`${row}|${hand}`)) return;
      seen.add(`${row}|${hand}`);
      for (let a = 0, b; a < row.length; a = b) {
        b = runAt(row, a)[1];
        const c = row[a], need = 3 - (b - a);
        if ([...hand].filter((h) => h === c).length < need) continue;
        let next = row, rest = hand;
        const more = [];
        for (let k = 0; k < need; k++) { next = shoot(next, a, c); rest = without(rest, c); more.push({ at: a, ball: c }); }
        go(next, rest, [...moves, ...more]);
      }
    };
    go(board, [...hand].sort().join(""), []);
    return best;
  });

  // ---------- kuglice sa imenom, da se na slici zna koja je koja ----------
  const named = (board) => [...board].map((c, i) => ({ id: "b" + i, c }));
  /** Kadrovi za niz poteza: ubacivanje, pa svako nestajanje. */
  function replay(board, hand, moves, base) {
    let row = named(board), left = hand;
    const out = [];
    moves.forEach(({ at, ball }, k) => {
      const id = "h" + k, l = row[at - 1]?.c, r = row[at]?.c;
      row = [...row.slice(0, at), { id, c: ball }, ...row.slice(at)];
      left = without(left, ball);
      let spot = at, [a, b] = runAt(row, spot, (x) => x.c), chain = 0;
      const split = l != null && l === r && l !== ball;
      out.push({ ...base, row, hand: left, fresh: id, gone: null, title: `potez ${k + 1}: ${ball}`, say: `Potez ${k + 1}: ${name[ball]} (${ball}) ${split ? `ide <b>između dve ${l}</b>. Ništa ne nestaje, ali te dve više nisu zajedno, pa ih kasnije spajanje neće odneti pre vremena.` : b - a >= 3 ? `se dodaje uz ${b - a === 3 ? "dve iste" : "iste"}, i sada ih je ${b - a} zaredom.` : b - a === 2 ? `se dodaje uz jednu istu. Dve zaredom još ne nestaju.` : "ide na mesto gde nema iste, i zasad samo čeka."}` });
      while (b - a >= 3) {
        const c = row[a].c, going = row.slice(a, b).map((x) => x.id), after = [...row.slice(0, a), ...row.slice(b)];
        const meet = a > 0 && a < after.length && after[a - 1].c === after[a].c;
        out.push({ ...base, row, hand: left, fresh: null, gone: going, title: `${chain++ ? "lanac se nastavlja: " : ""}nestaje ${c} × ${b - a}`, say: `${c} × ${b - a} nestaje. ${!after.length ? "Tabla je prazna." : meet ? `Na spoju se sretnu dve strane sa istom bojom, ${after[a].c}.` : a > 0 && a < after.length ? `Na spoju su ${after[a - 1].c} i ${after[a].c}, različite, pa se lanac završava.` : "Bile su na ivici, pa spoja nema."}` });
        row = after;
        if (!row.length || a === 0) break;
        spot = a - 1;
        [a, b] = runAt(row, spot, (x) => x.c);
        if (b - a < 3) break;
      }
    });
    return { out, row, hand: left };
  }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const STEP = 48, SIZE = 42, X = (i, n) => W / 2 - (n * STEP - (STEP - SIZE)) / 2 + i * STEP;
  const ROW_Y = 66;
  const drawRow = (row, look = () => "idle", y = ROW_Y) => (row.length ? row.map((b, i) => mark.cell(b.id, X(i, row.length), y, SIZE, SIZE, b.c, { round: true, size: 19, state: look(b, i) })) : [label("empty", W / 2, y + 27, "tabla je prazna", { anchor: "middle", size: 16 })]);
  const drawHand = (hand, y) => [label("hl", 24, y + 20, hand ? "u ruci:" : "ruka je prazna"), ...[...hand].map((c, i) => mark.cell("hand" + i, 84 + i * 34, y, 28, 28, c, { round: true, size: 14, state: "seen" }))];
  /** Table kao kratki tekstovi u redovima, najviše 24. */
  function chips(y, list, look = () => "seen") {
    const max = list.length > 24 ? 23 : list.length, at = (i) => [22 + (i % 6) * 120, y + Math.floor(i / 6) * 36];
    return [...list.slice(0, max).map((t, i) => mark.cell("ch" + i, ...at(i), 114, 29, t || "prazna", { size: 12, state: look(i) })), ...(list.length > max ? [mark.cell("chm", ...at(max), 114, 29, `još ${list.length - max}`, { size: 12, state: "dim" })] : [])];
  }
  const drawPlay = (f) => [center("t", 34, f.title), ...drawRow(f.row, (b) => (f.done ? "found" : f.gone?.includes(b.id) ? "compare" : b.id === f.fresh ? "active" : "idle")), ...drawHand(f.hand, 134)];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dopunjavanje do tri nije dovoljno", height: 190,
    lead: "Na tabli je red kuglica u pet boja, a u ruci ih je još nekoliko. Svaka iz ruke može da se ubaci <b>na bilo koje mesto</b>. Tri ili više istih zaredom nestaju, a ako se na spoju opet nađu bar tri iste, nestaju i one. Sa koliko najmanje kuglica se tabla isprazni?",
    frames({ board, hand }) {
      const best = bounded(board, hand), greedy = filling(board, hand), f = [{ row: named(board), hand, title: `tabla: ${balls(board.length)}`, say: `Tabla je ${code(board)}, a u ruci ${plural(hand.length, "je", "su", "je")} ${code(hand)}. Boje su slova: R crvena, Y žuta, B plava, G zelena, W bela. Na početku nigde nema tri iste zaredom.` }];
      if (greedy.left > 0 && greedy.moves.length) {
        const { out, row, hand: rest } = replay(board, hand, greedy.moves, {});
        out[0].say = `Prva ideja: kuglicu dodavati samo uz istu boju, dok ih ne bude tri. ${out[0].say}`;
        f.push(...out, { row, hand: rest, stuck: true, title: `ostaje ${balls(row.length)}`, say: `Dalje ovako ne može: ostalo je ${code(row.map((b) => b.c).join(""))}. Ni drugi redosled dopunjavanja ne isprazni tablu${best.answer > 0 ? ". A rešenje <b>postoji</b>, samo treba i potez koji ništa ne uklanja" : ""}.` });
      }
      if (best.answer > 0) {
        const { out } = replay(board, hand, bfs(board, hand, worth).path, {});
        if (f.length > 1) out[0].say = `Ispočetka, drugačije. ${out[0].say}`;
        f.push(...out);
      }
      f.push({ row: best.answer > 0 ? [] : named(board), hand: best.answer > 0 ? "" : hand, end: true, title: `odgovor: ${best.answer}`, answer: best.answer, say: best.answer > 0 ? `Odgovor je <b>${best.answer}</b>: sa manje kuglica ne može.${greedy.left === 0 && greedy.moves.length === best.answer ? " Ovde je bilo dovoljno dopunjavati deonice do tri, ali to nije uvek tako." : ""}` : `Nijedan raspored poteza ne isprazni tablu, pa je odgovor <b>−1</b>.` });
      return f;
    },
    draw: (f) => (f.end && f.answer > 0 ? [center("t", 34, f.title), ...drawRow([])] : [center("t", 34, f.title.replace("-1", "−1")), ...drawRow(f.row, (b) => (f.stuck ? "dim" : f.gone?.includes(b.id) ? "compare" : b.id === f.fresh ? "active" : "idle")), ...drawHand(f.hand, 134)]),
    article: [
      ["Zadatak svojim rečima", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>WRRBBW     ruka RB      ->  -1
WWRRBBWW   ruka WRBRW   ->   2
G          ruka GGGGG   ->   2</pre>
        <p>U drugom primeru jedna R skine RRR, pa ostane WWBBWW. Jedna B skine BBB, a na spoju se sretnu četiri W i nestanu bez nove kuglice. Taj lanac je razlog što dve kuglice skinu osam.</p>`],
      ["Šta je potez", `
        <ul><li>Kuglica ide na početak, na kraj ili između bilo koje dve.</li>
        <li>Ako posle toga negde stoje bar tri iste zaredom, cela ta deonica nestaje, a strane se spoje.</li>
        <li>Spajanje može da napravi novu takvu deonicu, i tako dok ima šta. Nestajanje se ne može odbiti ni odložiti.</li></ul>
        <p>Poslednja rečenica pravi zadatak teškim. Kad bi se nestajanje moglo odložiti, rešio bi ga ${concept("dp-po-intervalima", "intervalni DP")}.</p>`],
      ["Zamka: samo dopunjavanje do tri", `
        <p>Čest predlog je: izaberi deonicu, dopuni je do tri, i ponovi za ono što ostane. Radi na sva tri primera gore, a ipak nije tačno. Za ${code("RRWWRRBBRR")} i ruku ${code("WB")} tako uvek ostane RR: kad nestane WWW ili BBB, četiri susedne R nestanu odmah, i poslednji par ostane sam.</p>
        <p>Odgovor je 2. Jedna kuglica se prvo stavi <b>između dve R</b>, kao pregrada, i time spreči da nestanu prerano. Isti par boja, iste dve kuglice, samo drugačiji red.</p>`],
      ["Šta je stanje", `
        <p>Od prošlih poteza ostaje samo ono što je na tabli i ono što je u ruci. Redosled u ruci nije važan. Dve partije sa istom tablom i istom rukom imaju isti nastavak, pa se takvo stanje rešava jednom.</p>`],
      ["Granice iz zadatka", `
        <p>Na tabli je od 1 do 16 kuglica, u ruci od 1 do 5, a boja ima pet. Na početnoj tabli nema tri iste zaredom. Granice su male jer se efikasno rešenje za proizvoljne veličine ovde i ne očekuje: sva tri rešenja su pretraga, a razlikuju se po tome koliko mogućnosti preskoče.</p>`],
    ],
  };

  // ---------- zajednički završetak pretraga u širinu ----------
  const STOP = "return used; // prvi put na cilju: manje ne može";
  const ending = (board, hand, r, f, hl, none) => {
    if (r.answer > 0) {
      const { out } = replay(board, hand, r.path, { play: true, hl });
      out[0].say = `Na nivou ${r.answer} se prvi put pojavi prazna tabla. Put do nje: ${out[0].say.charAt(0).toLowerCase()}${out[0].say.slice(1)}`;
      f.push(...out);
    }
    f.push({ end: true, answer: r.answer, hl: r.answer > 0 ? hl : none, title: `odgovor: ${r.answer}`.replace("-1", "−1") });
    return f.at(-1);
  };
  const drawEnd = (f) => [center("t", 34, f.title), ...(f.answer > 0 ? drawRow([]) : []), center("e", 160, f.note, 16)];

  // ---------- 1. pretraga u širinu ----------
  const wide = {
    id: "sirina", tab: "1. Sve mogućnosti", name: "Pretraga u širinu", file: "breadth_first", technique: ["Breadth-first search"], title: "Svaka kuglica na svako mesto", height: 350,
    time: "O(k · nᵏ⁺¹)", space: "O(k · nᵏ)",
    lead: "Prvi nivo su sve table do kojih se stiže jednom kuglicom, drugi sve do kojih se stiže sa dve, i tako dalje. Prvi nivo na kom se pojavi prazna tabla je odgovor. Ovde je n broj kuglica na tabli, a k broj kuglica u ruci.",
    pro: "Ne oslanja se ni na kakvo zapažanje, pa njime mogu da se provere ostala", con: "Kad rešenja nema, prođe kroz stotine hiljada stanja",
    why: [["Prednost", "Tačnost se vidi odmah: ništa nije izostavljeno."], ["Mana", "Većina isprobanih mesta ničemu ne služi: kuglica stoji sama između dve različite boje."]],
    frames({ board, hand }) {
      const r = bfs(board, hand), f = [], PLACES = "for at in 0..=row.len() {", start = [...hand].sort().join("");
      f.push({ row: board, hand: start, list: [], title: "nivo 0: početno stanje", hl: ["let start = (board.into_bytes(), hand);"], say: `Početno stanje je par: tabla ${code(board)} i ruka ${code(start)}. Ruka se drži uređena, da isti sadržaj uvek bude zapisan isto.` });
      let told = false;
      for (const ball of [...new Set(start)]) {
        const all = range(0, board.length + 1).map((at) => shoot(board, at, ball)), list = [...new Set(all)];
        f.push({ row: board, hand: without(start, ball), list, ball, title: `nivo 1: ${ball} na svako mesto`, hl: [PLACES], say: `Kuglica ${ball} može na ${all.length} ${plural(all.length, "mesto", "mesta", "mesta")}, a različitih tabli je ${list.length}.${told || list.length === all.length ? "" : ` Levo, u sredini i desno od istih ${ball} daje isti red.`}` });
        told = true;
      }
      r.levels.slice(1).forEach((level, i) => {
        if (!level.length) return;
        const sent = level.length;
        f.push({ row: null, hand: "", list: level.map((s) => s.row), title: `nivo ${i + 1}: ${states(sent)}`, hl: ["level = next;"], say: `Posle ${i + 1} ${plural(i + 1, "kuglice", "kuglice", "kuglica")} ima ${sent} ${plural(sent, "novo stanje", "nova stanja", "novih stanja")}, i nijedna tabla nije prazna. Svako ide na sledeći nivo.` });
      });
      const last = ending(board, hand, r, f, [STOP], ["while !level.is_empty() {"]);
      last.note = `isprobano poteza: ${r.tried}`;
      last.say = r.answer > 0 ? `Odgovor je <b>${r.answer}</b>. Pre toga je isprobano ${r.tried} ${plural(r.tried, "potez", "poteza", "poteza")} i zapamćeno ${states(r.seen)}. Nivoi se obilaze redom, pa kraći put ne postoji.` : `Ruka se potrošila na svim putevima, a prazne table nema: <b>−1</b>. Isprobano je ${r.tried} ${plural(r.tried, "potez", "poteza", "poteza")}.`;
      return f;
    },
    draw(f) {
      if (f.play) return drawPlay(f);
      if (f.end) return drawEnd(f);
      return [center("t", 34, f.title), ...(f.row ? [...drawRow(named(f.row)), ...drawHand(f.hand, 134), ...chips(186, f.list)] : chips(66, f.list))];
    },
    article: [
      ["Ideja", `
        <p>Stanja su čvorovi grafa, a potezi grane. Svaki potez troši tačno jednu kuglicu, pa sve grane vrede isto, a traži se najkraći put do prazne table. To je ${concept("pretraga-u-sirinu", "pretraga u širinu")}, isti oblik kao u zadatku ${problem("0127_word_ladder", "Word Ladder")}, gde je potez zamena jednog slova.</p>`],
      ["Zašto je tačno", `
        <p>Na svakom nivou su isprobani svaka boja iz ruke i svako mesto, pa nijedan potez nije izostavljen. Nivoi idu po broju potrošenih kuglica. Kad se prazna tabla prvi put pojavi, kraći put bi je pokazao na ranijem nivou.</p>`],
      ["Kako se računa lanac", `
        <p>Na početku table nema tri iste, pa jedina deonica koja može da nestane sadrži novu kuglicu. Kad ona nestane, jedino novo mesto je spoj. Zato nije potrebno svaki put pregledati ceo red: prati se jedno mesto, dok oko njega ima bar tri iste.</p>`],
      ["Šta se pamti", `
        <p>Skup ${code("seen")} čuva parove (tabla, ruka). Ista tabla sa drugačijom rukom je drugo stanje. Stanja sa praznom rukom se ne čuvaju: ako tabla tada nije prazna, odatle se ne može dalje.</p>`],
      ["Složenost", `
        <p>Uz ruku od k različitih kuglica, stanja na poslednjem čuvanom nivou je najviše oko k · nᵏ⁻¹. Svako ima oko n nastavaka, a svaki košta O(n), jer se pravi nova tabla. Zato je vreme O(k · nᵏ⁺¹), a memorija O(k · nᵏ).</p>
        <p>Za tablu ${code("RYBGWRYBGWRYBGWR")} i ruku ${code("RYBGW")} to je 280.351 stanje, a odgovor je −1.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("row.drain(from..to)")} uklanja deonicu iz sredine vektora i spaja strane; vidi ${concept("drain", "Vec::drain")}.</li>
        <li>${code("sort_unstable")} sređuje ruku jednom, pa ${code("remove")} čuva taj red.</li>
        <li>Prvo ${code("contains")}, pa tek onda ${code("insert")}: tako se stanje kopira samo kad je novo.</li></ul>`],
    ],
  };

  // ---------- 2. odsecanje ----------
  const pruned = {
    id: "odsecanje", tab: "2. Samo korisna mesta", name: "Širina sa pravilom za mesta", file: "pruned_breadth_first", technique: ["Breadth-first search", "Pruning"], title: "Uz istu boju, ili usred tuđeg para", height: 350,
    time: "O(k · nᵏ⁺¹)", space: "O(k · nᵏ)",
    lead: "Ista pretraga, ali se kuglica stavlja samo na dve vrste mesta: na početak deonice svoje boje, ili između dve iste kuglice druge boje, kao pregrada. Ostala mesta se preskaču.",
    pro: "Tri uslova u kodu, a na merenim tablama bez rešenja višestruko manje vremena", con: "Drugi deo pravila je proveren na velikom broju tabli, ali nije dokazan",
    why: [["Prednost", "Najkraći put od običnog rešenja do prihvatljivo brzog."], ["Mana", "Tačnost počiva na pravilu za koje ovde nema dokaza, samo provera."]],
    frames({ board, hand }) {
      const r = bfs(board, hand, worth), full = bfs(board, hand), f = [], start = [...hand].sort().join("");
      f.push({ row: board, hand: start, list: [], title: `mesta ima ${board.length + 1}, a korisnih je malo`, hl: ["let start = (board.into_bytes(), hand);"], say: `Isto početno stanje. Pre svakog poteza funkcija ${code("worth")} pita da li mesto uopšte vredi probati.` });
      let told = false;
      for (const ball of [...new Set(start)]) {
        const ok = range(0, board.length + 1).filter((at) => worth(board, at, ball)), same = ok.filter((at) => board[at] === ball).length;
        f.push({ row: board, hand: without(start, ball), ok, list: [...new Set(ok.map((at) => shoot(board, at, ball)))], title: `${ball}: ${ok.length} od ${board.length + 1} mesta`, hl: ["right == Some(ball) || left.is_some() && left == right"], say: `Kuglica ${ball}: na početku deonice iste boje ${plural(same, "je", "su", "je")} ${same} ${plural(same, "mesto", "mesta", "mesta")}, a usred tuđeg para ${ok.length - same}.${told ? "" : " Označena su ispod reda."} ${ok.length ? "" : "Ova boja sada ne može da pomogne."}`.trim() });
        told = true;
      }
      r.levels.slice(1).forEach((level, i) => {
        if (!level.length) return;
        const all = full.levels[i + 1]?.length;
        f.push({ row: null, hand: "", list: level.map((s) => s.row), title: `nivo ${i + 1}: ${states(level.length)}`, hl: ["level = next;"], say: `Nivo ${i + 1} ima ${states(level.length)}.${all ? ` Bez pravila ih je bilo ${all}.` : ""}` });
      });
      const last = ending(board, hand, r, f, [STOP], ["while !level.is_empty() {"]);
      last.note = `isprobano poteza: ${r.tried}, a bez pravila ${full.tried}`;
      last.say = r.answer > 0 ? `Odgovor je <b>${r.answer}</b>, isti kao bez pravila. Isprobano je ${r.tried} ${plural(r.tried, "potez", "poteza", "poteza")} umesto ${full.tried}.` : `Nema više stanja, pa je odgovor <b>−1</b>. Isprobano je ${r.tried} ${plural(r.tried, "potez", "poteza", "poteza")} umesto ${full.tried}.`;
      return f;
    },
    draw(f) {
      if (f.play) return drawPlay(f);
      if (f.end) return drawEnd(f);
      if (!f.row) return [center("t", 34, f.title), ...chips(66, f.list)];
      const n = f.row.length, gaps = f.ok ? range(0, n + 1).map((i) => mark.cell("gap" + i, X(i, n) - 8, ROW_Y + 48, 10, 10, "", { state: f.ok.includes(i) ? "found" : "ghost" })) : [];
      return [center("t", 34, f.title), ...drawRow(named(f.row)), ...gaps, ...drawHand(f.hand, 134), ...chips(186, f.list)];
    },
    article: [
      ["Ideja", `
        <p>Kuglica na tabli može da uradi samo dve stvari: da uđe u grupu svoje boje, ili da razdvoji dve kuglice koje bi se inače spojile. Pravilo dozvoljava mesta na kojima se jedno od toga vidi odmah.</p>`],
      ["Deo koji je dokazan", `
        <p>Uz deonicu iste boje je svejedno gde se kuglica stavi: ${code("RR")} i još jedna R daju ${code("RRR")} i kad je nova levo, i u sredini, i desno. Zato je dovoljan početak deonice, a mesto iza iste boje se preskače. Ovo koristi i izabrano rešenje.</p>`],
      ["Deo koji je samo proveren", `
        <p>Pravilo zabranjuje da kuglica stane sama između dve <b>različite</b> boje, ili na ivicu table. Zvuči razumno: tu ništa ne dopunjava i ništa ne razdvaja. Ali posle nekog nestajanja bi baš tu mogla da postane pregrada, pa to nije dokaz.</p>
        <p>Zato je provereno računanjem, poređenjem sa rešenjem koje takva mesta ne preskače:</p>
        <ul><li><b>iscrpno</b> za sve table do 12 kuglica i sve ruke do 5 (454.939.276 parova, do na imena boja, od toga 346.967 sa rešenjem);</li>
        <li>na 7.757 slučajnih tabli od 12 do 16 kuglica, uz sve ruke od 5 kuglica (80.390 parova sa rešenjem).</li></ul>
        <p>Razlika nije nađena nijednom. Za duže table to <b>nije dokaz</b>, i zato izabrano rešenje ovaj deo pravila ne koristi.</p>`],
      ["Zašto pregrada mora da ostane", `
        <p>Bez drugog uslova bi ostalo samo dodavanje uz istu boju. Za ${code("RRWWRRBBRR")} i ruku ${code("WB")} bi odgovor bio −1 umesto 2. To je ista greška kao kod dopunjavanja do tri.</p>`],
      ["Složenost", `
        <p>U najgorem slučaju ista kao bez pravila, jer sve kuglice mogu da stoje u parovima. U praksi zavisi od table. Za ${code("RYBGWRYBGWRYBGWR")}, gde parova nema, broj stanja pada sa 280.351 na 3.327. Za ${code("RRGGBBYYWWRRGGBB")}, gde su sve sami parovi, sa 260.768 na 22.308.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("at.checked_sub(1).map(|i| row[i])")} daje levog suseda ili ${code("None")} na početku reda, bez posebnog uslova.</li>
        <li>${code("row.get(at).copied()")} isto to radi za desnog; vidi ${concept("get", "get")}.</li>
        <li>Mora ${code("left.is_some()")}: bez toga bi na praznoj tabli ${code("None == None")} prošlo kao par.</li></ul>`],
    ],
  };

  // ---------- 3. donja granica ----------
  const WHY = { cut: "odsečeno", open: "nastavlja se", known: "već poznato", spent: "nema više kuglica" };
  const deep = {
    id: "granica", tab: "3. Donja granica", name: "Dubina sa donjom granicom", file: "bounded_search", best: true, technique: ["Bit packing", "Depth-first search", "Interval DP", "Iterative deepening", "Memoization", "Pruning"], title: "Koliko kuglica sigurno nedostaje", height: 400,
    time: "O(k · nᵏ⁺²)", space: "O(k · nᵏ⁻¹)",
    lead: "Za svaku tablu se izračuna koliko bi kuglica nedostajalo <b>kad bi se nestajanje moglo odlagati</b>. Pravo igranje ne može da prođe sa manje. Ako je to više nego što je preostalo, tabla se odbaci bez isprobavanja.",
    pro: "Odsecanje je dokazano, a na svakom merenom rasporedu je brže i od pravila iz prethodnog rešenja", con: "Najduži kod, i dva različita postupka u jednom rešenju",
    why: [["Zašto je izabrano", "Jedino spaja dokazanu tačnost sa malim brojem stanja. Formalno je za činilac n iznad pretrage u širinu, jer se u svakom stanju računa granica, ali se zbog nje obiđe mnogo manje stanja."], ["Ključ", "Laka verzija zadatka, sa odlaganjem, rešava se tačno i brzo, a njen odgovor nikad nije veći od pravog."]],
    frames({ board, hand }) {
      const r = bounded(board, hand), low = missing(board, hand), f = [], enough = low.cost <= hand.length;
      const LOOP = "for used in missing(row, hand).max(1)..=most {", CUT = "if missing(row, hand) <= left {";
      f.push({ row: board, title: `u ruci: ${hand}`, hl: ["let row = board"], say: `Tabla se zapiše u jedan broj, po tri bita za kuglicu, a ruka u drugi, po tri bita za broj kuglica svake boje. Na slici su i dalje slova.` });
      f.push({ row: board, groups: enough ? low.groups : [], title: enough ? `nedostaje bar ${low.cost}` : "neka grupa ne može da se dopuni", hl: ["cost[0][n][0]"], say: enough ? `Prvo granica. Kuglice se podele u grupe iste boje, tako da se grupe ne ukrštaju. ${low.groups.map((g) => `${g.c} × ${g.at.length}${g.short ? ` traži još ${g.short}` : " je dovoljno"}`).join(", ")}. Zbir je ${low.cost}, i <b>manje od toga ne može</b>.` : `Prvo granica. I kad bi nestajanje moglo da čeka, sa rukom ${code(hand)} se sve grupe ne mogu dopuniti do tri.` });
      for (const round of r.rounds) {
        const { events, used } = round, cut = events.filter((e) => e.why === "cut").length, list = events.map((e) => e.row);
        f.push({ row: board, list: [], events, upto: 0, title: `krug: najviše ${balls(used)}`, hl: [LOOP], say: `${used === r.first ? `Kreće se odmah od ${used}, jer za manje nema svrhe pokušavati.` : `Sa ${used - 1} nije moglo, pa se pokušava sa ${used}.`} Mesta se probaju zdesna, jer je poslednja kuglica na najnižim bitovima.` });
        const show = used === r.first ? Math.min(DETAIL, events.length) : 0;
        for (let i = 1; i < show; i++) {
          const e = events[i];
          f.push({ row: e.row, list, events, upto: i + 1, title: WHY[e.why], hl: [e.why === "cut" || e.why === "open" ? CUT : "if left == 0 || failed.contains(&(row, hand)) {"], say: `Posle poteza je na tabli ${code(e.row)}. ${e.why === "cut" ? `Nedostaje ${e.need >= NEVER ? "više nego što ruka ima" : `bar ${e.need}`}, a sme još ${e.left}: <b>odbacuje se odmah</b>.` : e.why === "open" ? `Nedostaje bar ${e.need}, sme još ${e.left}, pa se nastavlja odavde.` : e.why === "known" ? "Odavde se već pokušavalo i nije uspelo." : "Dozvoljene kuglice su potrošene, a tabla nije prazna."}` });
        }
        if (events.length > Math.max(show, 1) || !round.found) f.push({ row: null, list, events, upto: events.length, title: `krug sa ${balls(used)}: ${states(events.length)}`, hl: round.found ? ["return used as i32;"] : ["failed.insert((row, hand));"], say: `Ceo krug je pogledao ${events.length} ${plural(events.length, "tablu", "table", "tabli")}, a donja granica je odmah odbacila ${cut}. ${round.found ? "Poslednja vodi do cilja." : "Prazna tabla nije nađena."}` });
      }
      if (r.answer > 0) { const { out } = replay(board, hand, r.path, { play: true, hl: ["if clears(after, rest, left - 1, failed) {"] }); out[0].say = `Nađeni put: ${out[0].say.charAt(0).toLowerCase()}${out[0].say.slice(1)}`; f.push(...out); }
      const seen = r.rounds.reduce((s, x) => s + x.events.length, 0), all = bfs(board, hand);
      f.push({ end: true, answer: r.answer, title: `odgovor: ${r.answer}`.replace("-1", "−1"), note: `pogledano tabli: ${seen}, a u širinu bez pravila poteza: ${all.tried}`, hl: r.answer > 0 ? ["return used as i32;"] : [LOOP], say: r.answer > 0 ? `Odgovor je <b>${r.answer}</b>. Prvi krug koji uspe daje najmanji broj, jer su manji već isključeni, granicom ili pretragom.` : `${r.rounds.length ? "Nijedan krug nije uspeo" : "Granica je veća od broja kuglica u ruci, pa nijedan krug i ne počne"}: <b>−1</b>.` });
      return f;
    },
    draw(f) {
      if (f.play) return drawPlay(f);
      if (f.end) return drawEnd(f);
      const state = (e) => ({ cut: "compare", open: "found", known: "dim", spent: "dim" })[e.why];
      if (!f.row) return [center("t", 34, f.title), ...chips(66, f.list, (i) => state(f.events[i]))];
      const m = [center("t", 34, f.title), ...(f.groups ? [] : drawRow(named(f.row)))], n = f.row.length;
      if (f.groups) {
        m.push(...drawRow(named(f.row), undefined, 110));
        f.groups.forEach((g, k) => { for (let i = 1; i < g.at.length; i++) if (g.at[i] > g.at[i - 1] + 1) m.push(mark.arc(`a${k}_${i}`, X(g.at[i - 1], n) + SIZE / 2, X(g.at[i], n) + SIZE / 2, 108, { state: "active", lift: 16 + 5 * (g.at[i] - g.at[i - 1]) })); });
        f.groups.forEach((g, k) => m.push(mark.cell("gr" + k, 22 + (k % 5) * 144, 190 + Math.floor(k / 5) * 40, 138, 32, `${g.c} × ${g.at.length}${g.short ? ` + ${g.short}` : ""}`, { size: 15, state: g.short ? "compare" : "seen" })));
      }
      if (f.events) m.push(label("cl", 22, 146, "pogledano u ovom krugu; zeleno se nastavlja, narandžasto je odbacila granica"), ...chips(160, f.list.slice(0, f.upto), (i) => (i === f.upto - 1 ? "active" : state(f.events[i]))));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pravila igre su neugodna zato što nestajanje ne čeka. Zamisli lakšu igru, u kojoj grupa od tri ili više istih nestaje tek kad igrač to dozvoli. Za nju se najmanji broj kuglica računa tačno i brzo. Pošto je lakša, njen odgovor nikad nije veći od pravog, i služi kao <b>donja granica</b>.</p>`],
      ["Zašto granica važi", `
        <p>Uzmi bilo koju uspešnu pravu partiju. Svaka kuglica nestaje u tačno jednoj grupi iste boje, sa bar tri člana. Kad grupa nestaje, njeni članovi stoje jedan do drugog, pa je sve što je bilo između njih nestalo ranije. Zato se grupe <b>ne ukrštaju</b>.</p>
        <p>Grupa koja ima g kuglica sa table mora da dobije bar 3 − g iz ruke. Zbir toga po svim grupama je najmanje onoliko koliko daje najbolja podela bez ukrštanja, a nju tabela računa. Dakle nijedna prava partija ne prolazi sa manje.</p>`],
      ["Kako se granica računa", `
        <p>${code("cost[l][r][k]")} je cena deonica od l do r, kad uz prvu već čeka k istih. Dva su izbora: grupa se zatvori i dopuni do tri, ili sačeka sledeću deonicu iste boje, a ono između se očisti zasebno. To je ${concept("dp-po-intervalima", "Interval DP")}, isti obrazac kao u zadatku ${problem("0312_burst_balloons", "Burst Balloons")}.</p>
        <p>Računa se nad deonicama, a ne nad kuglicama. Dve iste koje stoje zajedno uvek mogu u istu grupu: spajanje njihovih grupa ne pravi ukrštanje i ne povećava broj kuglica koje nedostaju.</p>`],
      ["Zašto granica nije odgovor", `
        <p>Lakša igra ume da prođe sa manje. Za ${code("RRYGGYYRRYYGGYRR")} i ruku ${code("GGBBB")} granica je 2, a pravi odgovor 5: tri plave služe samo kao pregrada. Zato pretraga ostaje, a granica joj kaže gde ne vredi ulaziti.</p>`],
      ["Krugovi", `
        <p>${concept("iterativno-produbljivanje", "Iterativno produbljivanje")} prvo pita da li može sa najmanjim brojem, pa sa jednom više. Tako pretraga u dubinu nađe najkraće rešenje, a ne prvo na koje naiđe. Skup ${code("failed")} se prazni između krugova, jer neuspeh sa dve kuglice ne znači neuspeh sa tri.</p>
        <p>U istom krugu je broj preostalih poteza određen rukom, pa je (tabla, ruka) dovoljan ključ.</p>`],
      ["Složenost", `
        <p>Stanja je u najgorem slučaju isto kao u širini, a granica za svako košta O(n³), pa je vreme O(k · nᵏ⁺²). Tabla je jedan broj, zato je memorija O(k · nᵏ⁻¹). Ta gornja ocena ne govori mnogo: za ${code("RYBGWRYBGWRYBGWR")} i ${code("RYBGW")} granica odmah kaže da rešenja nema, i nijedan potez se ne proba.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Najviše 16 + 5 kuglica po tri bita je <b>63 bita</b>, pa red uvek staje u ${code("u64")}. Pomeranje za 63 je još dozvoljeno, a za 64 ne bi bilo. Vidi ${concept("pakovanje-u-bite", "Bit packing")}.</li>
        <li>Nijedna boja nema kod 0, pa su nule iza poslednje kuglice znak za kraj, i dužina ne mora da se čuva.</li>
        <li>${code("group.min(2)")}: grupi koja već ima tri je svejedno koliko ih je, jer je uz bar još jednu sigurno puna.</li>
        <li>${code("type Failed")} daje kratko ime skupu; važi samo unutar funkcije.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 488, title: "Zuma Game", difficulty: "Teško", url: "https://leetcode.com/problems/zuma-game/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: igra sa posebnim pravilom nestajanja; opšti deo, najmanje koraka između dva stanja, već pokriva kartica najmanje-koraka, a donja granica važi samo za ova pravila",
      summary: "Najmanje kuglica iz ruke kojima se red kuglica isprazni, kad tri ili više istih zaredom nestaju u lancu.",
      topics: ["Dynamic programming", "Graph", "Strings"],
      techniques: ["Bit packing", "Breadth-first search", "Depth-first search", "Interval DP", "Iterative deepening", "Memoization", "Pruning"],
      structures: ["HashSet", "String", "Vec"],
      rust: ["Bit shifts", "fold", "get", "match", "Vec::drain"],
    },
    input: {
      fields: [{ id: "board", label: "tabla", size: 14 }, { id: "hand", label: "ruka", size: 7 }],
      presets: [
        { label: "Treba pregrada", values: { board: "RRWWRRBBRR", hand: "WB" } },
        { label: "LeetCode 1: ne može", values: { board: "WRRBBW", hand: "RB" } },
        { label: "LeetCode 2: lanac", values: { board: "WWRRBBWW", hand: "WRBRW" } },
        { label: "LeetCode 3: jedna kuglica", values: { board: "G", hand: "GGGGG" } },
        { label: "Granica odmah kaže ne", values: { board: "RYBRYB", hand: "RYB" } },
        { label: "Jedna kuglica skine sve", values: { board: "RRYYRR", hand: "Y" } },
      ],
      parse(q) {
        const board = q.board.trim().toUpperCase(), hand = q.hand.trim().toUpperCase();
        if (!/^[RYBGW]+$/.test(board) || board.length > MAX_BOARD) throw new Error(`tabla: za prikaz od 1 do ${MAX_BOARD} slova R, Y, B, G, W; zadatak dozvoljava do 16.`);
        if (/(.)\1\1/.test(board)) throw new Error("tabla: na početku ne sme da ima tri iste zaredom.");
        if (!/^[RYBGW]+$/.test(hand) || hand.length > MAX_HAND) throw new Error(`ruka: od 1 do ${MAX_HAND} slova R, Y, B, G, W.`);
        return { board, hand };
      },
      random: (rnd) => {
        const colors = 1 + Math.floor(rnd() * 4), pick = () => COLORS[Math.floor(rnd() * colors)], n = 1 + Math.floor(rnd() * 8);
        let board = "";
        for (let tries = 0; tries < 40 && board.length < n; tries++) { const c = pick(); if (!board.endsWith(c + c)) board += c; }
        return { board, hand: range(0, 1 + Math.floor(rnd() * 3)).map(pick).join("") };
      },
      /** Nezavisno od scena: svaka kuglica na svako mesto, a lanac se briše zamenom u tekstu. */
      valid({ board, hand }, ans) {
        return ans === once(`v|${board}|${hand}`, () => {
          let level = new Set([`${board}|${[...hand].sort().join("")}`]);
          for (let used = 1; used <= hand.length; used++) {
            const next = new Set();
            for (const s of level) {
              const [row, rest] = s.split("|");
              for (let k = 0; k < rest.length; k++) for (let at = 0; at <= row.length; at++) {
                let t = row.slice(0, at) + rest[k] + row.slice(at), before;
                do { before = t; t = t.replace(/(.)\1\1+/, ""); } while (t !== before);
                if (!t) return used;
                next.add(`${t}|${rest.slice(0, k)}${rest.slice(k + 1)}`);
              }
            }
            level = next;
          }
          return -1;
        });
      },
    },
    scenes: [task, wide, pruned, deep],
    compare: {
      nLabel: "kuglica na tabli",
      race: [4, 8, 12, 16],
      layouts: [["pairs", "sami parovi, bez rešenja"], ["mixed", "pojedinačne, bez rešenja"], ["solvable", "ima rešenje"]],
      benchNote: "Medijana do 9 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki broj je prosek za 8 slučajnih ulaza, a u ruci je uvek 5 kuglica. „Sami parovi“ su u tri boje i tu donja granica najmanje pomaže, „pojedinačne“ su u pet boja, a table sa rešenjem su u tri boje.",
      verdictTitle: "Izabrano: dubina sa donjom granicom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const k = "bounded_search", names = { breadth_first: "sve mogućnosti", pruned_breadth_first: "pravilo za mesta" }, kinds = { solvable: "ima rešenje", pairs: "sami parovi", mixed: "pojedinačne" };
        const p = at("pairs", 16), m = at("mixed", 16), s = at("solvable", 16);
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((q) => r[q] < r[k] * 0.97).map((q) => `${names[q]}, ${kinds[l]}, n = ${r.n}: ${t(r[q])} prema ${t(r[k])}`)));
        return `<p>Najteži mereni slučaj, 16 kuglica u parovima bez rešenja, traje prosečno ${t(p[k])}. Pri tome je svako odsecanje dokazano.</p>
        <ul><li><b>Zašto ne sve mogućnosti:</b> za 16 kuglica traju ${t(p.breadth_first)} kod samih parova i ${t(m.breadth_first)} kod pojedinačnih, a izabrano ${t(p[k])} i ${t(m[k])}.</li>
        <li><b>Zašto ne pravilo za mesta:</b> za 16 kuglica je sporije ${x(p.pruned_breadth_first, p[k])} puta kod samih parova, ${x(m.pruned_breadth_first, m[k])} puta kod pojedinačnih i ${x(s.pruned_breadth_first, s[k])} puta kad rešenje postoji. Važnije od toga: deo pravila nije dokazan. Ako se traži što kraći kod za ova ograničenja, i ono je dobar izbor.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni u jednom redu merenja, a u ruci je tu uvek 5 kuglica. Na sasvim malom ulazu ipak gubi: u zasebnoj probi je za <code>RRYYRR</code> i jednu <code>Y</code> trajalo oko 1 µs, a druga dva oko 0,7 i 0,8 µs. Jedan potez rešava sve, pa računanje granice samo smeta."}</li>
        <li><b>Šta u brojkama nije samo odsecanje:</b> izabrano čuva tablu u jednom broju, a druga dva u vektoru. Deo razlike je zato u zapisu, i nije meren odvojeno.</li></ul>`;
      },
      article: [
        ["Koliko se stanja pogleda", `
          <table><thead><tr><th>tabla i ruka</th><th>odgovor</th><th>sve mogućnosti</th><th>pravilo za mesta</th><th>donja granica</th></tr></thead><tbody>
          <tr><td><code>RRYGGYYRRYYGGYRR, GGBBB</code></td><td>5</td><td>34.939</td><td>1.830</td><td>135</td></tr>
          <tr><td><code>RRYYBBRRYYBBRRYY, RYBRY</code></td><td>−1</td><td>29.855</td><td>7.619</td><td>5.475</td></tr>
          <tr><td><code>RRGGBBYYWWRRGGBB, RGBYW</code></td><td>−1</td><td>260.768</td><td>22.308</td><td>0</td></tr>
          <tr><td><code>RYBGWRYBGWRYBGWR, RYBGW</code></td><td>−1</td><td>280.351</td><td>3.327</td><td>0</td></tr></tbody></table>
          <p>U prva dva rešenja su to stanja zapamćena u ${code("seen")}, a u trećem sve table koje su u krugovima pogledane, i one odmah odbačene. U poslednja dva reda granica presudi bez ijednog poteza. Kod parova u samo tri boje je slabija: svakom paru nedostaje samo jedna, pa često izgleda da bi moglo.</p>`],
        ["Dokazano i provereno nije isto", `
          <p>Oba brža rešenja preskaču poteze, ali iz različitih razloga. Donja granica preskače tablu za koju postoji dokaz da ne može da se isprazni preostalim kuglicama. Pravilo za mesta preskače potez za koji nije nađen primer da je potreban, iako je tražen na desetinama miliona ulaza.</p>
          <p>Prvo rešenje je sporo, ali je najjednostavnije, i zato služi za proveru. Izabrano je sa njim upoređeno na svim tablama do 6 kuglica i svim rukama do 5, a zatim je ono poslužilo kao mera za pravilo na dužim tablama.</p>`],
        ["Srodni zadaci", `
          <ul><li>${problem("0127_word_ladder", "Word Ladder")}: takođe najmanje koraka između dva stanja. Tamo se svaki korak može i vratiti, pa pomaže pretraga sa oba kraja. Ovde nestajanje ne može da se vrati.</li>
          <li>${problem("0301_remove_invalid_parentheses", "Remove Invalid Parentheses")}: pretraga teksta po nivoima, uz isto pitanje kako izbeći poteze koji daju isti tekst.</li>
          <li>${problem("0312_burst_balloons", "Burst Balloons")}: brisanje iz sredine reda, ali bez lanca, pa je intervalni DP celo rešenje, a ne samo granica.</li>
          <li>${problem("0464_can_i_win", "Can I Win")}: pretraga sa pamćenjem u kojoj je stanje takođe upakovano u bitove.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dopunjavanje deonica do tri.</b> Kratko i brzo, ali netačno; primer je na prvom tabu.</li>
          <li><b>Dubina sa pamćenjem bez granice i bez krugova.</b> Mora da obiđe i grane duže od odgovora. U probi je na tabli ${code("WWRRBBWW")} i ruci ${code("WRBRW")} bila sporija od obične pretrage u širinu.</li>
          <li><b>Donja granica zajedno sa pravilom za mesta.</b> Bilo bi još manje stanja, ali bi se izgubila dokazana tačnost (nije mereno).</li>
          <li><b>Pretraga sa oba kraja.</b> Cilj je prazna tabla, a unazad iz nje vodi previše tabli, jer nestajanje briše trag o tome šta je bilo.</li></ul>`],
      ],
    },
  });
})();
