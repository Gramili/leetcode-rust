// The Maze: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const rolls = (n) => `${n} ${plural(n, "kotrljanje", "kotrljanja", "kotrljanja")}`;
  const listed = (xs) => (xs.length < 2 ? xs.join() : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);

  // ---------- kotrljanje ----------
  const MAX_R = 6, MAX_C = 7;
  // Isti redosled kao u Rust rešenjima: gore, desno, dole, levo.
  const WAYS = [{ name: "gore", sign: "↑", d: [-1, 0] }, { name: "desno", sign: "→", d: [0, 1] }, { name: "dole", sign: "↓", d: [1, 0] }, { name: "levo", sign: "←", d: [0, -1] }];
  const id = (p) => p.join();
  const at = (p) => `(${p[0]}, ${p[1]})`;
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const open = (g, r, c) => g[r]?.[c] === 0;
  /** Polja preko kojih kuglica pređe, od prvog posle polaska do mesta gde staje. */
  function roll(g, from, way) {
    const out = [];
    let [r, c] = from;
    while (open(g, r + way.d[0], c + way.d[1])) { r += way.d[0]; c += way.d[1]; out.push([r, c]); }
    return { path: out, stop: [r, c] };
  }
  /** Sva mesta zaustavljanja; nezavisno od scena, ponavljanjem dok se skup menja. */
  function allStops({ g, start }) {
    const stops = new Set(), stand = new Set([id(start)]);
    for (let size = -1; size !== stand.size;) {
      size = stand.size;
      for (const k of [...stand]) for (const w of WAYS) { const s = id(roll(g, k.split(",").map(Number), w).stop); stops.add(s); stand.add(s); }
    }
    return stops;
  }
  const truth = (input) => allStops(input).has(id(input.goal));
  const freeCount = (g) => g.flat().filter((v) => !v).length;

  // ---------- crtanje ----------
  const S = 46, P = 51, X = 50, Y = 44, PX = 448, H = 370;
  /** `text(k)` je natpis polja, `look(k)` stanje; kuglica i cilj imaju prednost u natpisu. */
  function maze({ g, goal }, f, text = () => "", look = () => undefined) {
    const out = [];
    for (let c = 0; c < g[0].length; c++) out.push(mark.text("c" + c, X + c * P + S / 2, Y - 10, c, { anchor: "middle", cls: "label", size: 12 }));
    g.forEach((row, r) => {
      out.push(mark.text("r" + r, X - 10, Y + r * P + S / 2 + 4, r, { anchor: "end", cls: "label", size: 12 }));
      row.forEach((v, c) => {
        const k = id([r, c]), ball = f.ball && same(f.ball, [r, c]), on = f.on?.has(k), t = v ? "#" : ball ? "●" : text(k) || (same(goal, [r, c]) ? "cilj" : "");
        out.push(mark.cell(`g${r}_${c}`, X + c * P, Y + r * P, S, S, t, { size: ball ? 24 : String(t).length > 2 ? 13 : 17, state: look(k) ?? (v ? "dim" : ball ? "active" : f.cut?.has(k) ? "compare" : on ? "active" : f.seen?.has(k) ? "seen" : "idle") }));
      });
    });
    return out;
  }
  const panel = (title, rows, lines = []) => [mark.text("pt", PX, 62, title, { cls: "strong", size: 17 }),
    ...rows.flatMap(([k, v, name], i) => [mark.cell("n" + k, PX, 80 + i * 46, 60, 36, v, { size: 17 }), mark.text("t" + k, PX + 72, 103 + i * 46, name, { cls: "label", size: 15 })]),
    ...lines.map((t, i) => mark.text("l" + i, PX, 100 + rows.length * 46 + i * 26, t, { cls: "label", size: 15 }))];
  const pending = (name, list) => `${name}: ${list.length ? list.slice(0, 4).map(at).join(" ") + (list.length > 4 ? " …" : "") : "prazan"}`;
  const verdict = (ans, { goal }) => (ans ? `Kuglica može da se zaustavi na ${at(goal)}: odgovor je <b>true</b>.` : `Na ${at(goal)} kuglica ne može da stane: odgovor je <b>false</b>.`);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kuglica koja ne ume da stane", height: H,
    lead: "Kuglica se gurne gore, dole, levo ili desno, i kotrlja se <b>dok ne udari u zid</b>. Tek tada može da se gurne ponovo. Može li da se zaustavi na zadatom polju?",
    frames(input) {
      const { g, start, goal } = input, f = [], all = WAYS.map((w) => ({ w, ...roll(g, start, w) })), long = all.filter((x) => x.path.length).sort((a, b) => b.path.length - a.path.length);
      f.push({ ball: start, lines: ["# je zid", "ivica tabele je isto zid"], say: `Kuglica je na ${at(start)}, a treba da se zaustavi na ${at(goal)}. Praznih polja je ${freeCount(g)}.` });
      if (long.length) {
        const x = long[0];
        f.push({ ball: x.stop, on: new Set([start, ...x.path].map(id)), lines: [`gurnuta: ${x.w.name}`, `prešla: ${fields(x.path.length)}`], say: `Gurnuta ${x.w.name}, prelazi ${fields(x.path.length)} i staje na ${at(x.stop)}, jer je dalje zid. Usput <b>ne može</b> ni da stane ni da skrene.` });
      }
      const ends = [...new Map(all.filter((x) => x.path.length).map((x) => [id(x.stop), x.stop])).values()];
      f.push({ ball: start, seen: new Set(ends.map(id)), lines: [`mogućih mesta: ${ends.length}`], say: `${ends.length ? `Sa polaznog polja se jednim guranjem stiže samo na ${listed(ends.map(at))}. To su susedi u ovom zadatku, a ne polja koja se dodiruju.` : "Oko polaznog polja su samo zidovi, pa kuglica ne može nikud."}` });
      const stops = allStops(input), ans = stops.has(id(goal));
      // Zamka: negde se prelazi preko cilja, a ne staje se.
      const stand = [start, ...[...stops].map((k) => k.split(",").map(Number))];
      const over = stand.flatMap((p) => WAYS.map((w) => ({ p, w, ...roll(g, p, w) }))).find((x) => !same(x.stop, goal) && x.path.some((q) => same(q, goal)));
      if (over) f.push({ ball: over.stop, on: new Set([over.p, ...over.path].map(id)), cut: new Set([id(goal)]), lines: ["preko cilja, a ne na njemu"], say: `<b>Zamka.</b> Sa ${at(over.p)}, gurnuta ${over.w.name}, kuglica pređe preko cilja i stane tek na ${at(over.stop)}. To se <b>ne računa</b>. ${ans ? "Mora da se nađe drugi prilaz, kod kog je iza cilja zid." : "A prilaz kod kog bi iza cilja bio zid odavde ne postoji."}` });
      f.push({ done: true, ans, seen: stops, answer: ans, lines: [`mesta zaustavljanja: ${stops.size}`, `odgovor: ${ans}`], say: `Obojena su sva polja na kojima kuglica ikad može da stane, ${stops.size} od ${freeCount(g)}. ${verdict(ans, input)}` });
      return f;
    },
    draw: (f, input) => [...maze(input, f, undefined, (k) => (f.done && k === id(input.goal) ? (f.ans ? "found" : "compare") : undefined)), ...panel("pravilo kotrljanja", [], f.lines)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Tabela ima prazna polja (0) i zidove (1). Dati su polazak i odredište. Kuglica bira smer samo dok miruje. Vraća se ${code("true")} ako postoji niz guranja posle kog kuglica <b>miruje</b> na odredištu.</p>
        <p>Primer sa LeetCode-a:</p>
        <pre>0 0 1 0 0
0 0 0 0 0
0 0 0 1 0
1 1 0 1 1
0 0 0 0 0</pre>
        <p>Iz (0, 4) se na (4, 4) stiže: levo, dole, levo, dole, desno. Na (3, 2) ne može da se stane, iako se preko njega prelazi u svakom silasku.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabela ima od 1 do 100 redova i isto toliko kolona.</li>
        <li>Polazak i odredište su prazna i različita polja.</li>
        <li>Oko tabele se zamišlja zid, pa kuglica ne može da ispadne.</li></ul>`],
      ["Ključno zapažanje", `
        <p>Kad se pitanje postavi kao ${concept("graf", "graf")}, čvorovi nisu sva prazna polja, nego samo <b>mesta gde kuglica miruje</b>. Iz svakog vode najviše četiri veze, po jedna za svaki smer, a svaka vodi tamo gde se kotrljanje završi. Dalje je to obična pretraga: šta je dostižno iz polaska.</p>
        <p>Veze su <b>jednosmerne</b>. Kuglica iz sredine sobe stigne do zida, a nazad do sredine često ne može. Zato pretraga ide od polaska, a ne od odredišta.</p>`],
      ["Zašto obična poplava daje pogrešan odgovor", `
        <p>U zadatku ${problem("0200", "number_of_islands", "poplava", "Number of Islands")} se sa polja prelazi na susedno. Ovde bi to reklo „može“ za svako polje koje je povezano sa polaskom. Greška u drugom smeru je česta i kad se kotrljanje napiše tačno: ako se cilj proverava <b>usput</b>, prelazak preko njega se pogrešno prizna.</p>`],
      ["Šta dolazi posle", `
        <p>Postoje i teže verzije istog lavirinta. U jednoj se traži najkraći put, meren brojem pređenih polja. U drugoj, ${problem("0499", "the_maze_3", "zadatak", "The Maze III")}, u odredištu je rupa u koju kuglica upadne i usput, a vraća se zapis guranja za najkraći put. Tu kotrljanja nemaju istu dužinu, pa pretraga po guranjima ne važi. Pomaže ${concept("dajkstrin-algoritam", "Dajkstrin algoritam")}, ili pretraga u širinu u kojoj je korak jedno polje.</p>`],
    ],
  };

  // ---------- zajednički hod za 1. i 4. rešenje ----------
  /**
   * Pretraga u dubinu. Kadar nastaje kad se nađe novo mesto, kad se prvi put pređe preko cilja, i kad polje ne da
   * ništa novo. `marked`: preko polja se u istom smeru ide samo jednom.
   */
  function depth(input, marked, hl) {
    const { g, start, goal } = input, f = [], seen = new Set([id(start)]), stack = [start], marks = new Map();
    let count = 0, crossed = 0, cuts = 0, notes = [], toldOver = false, toldCut = false, toldNew = false, toldDead = false;
    const snap = (o) => f.push({ seen: new Set(seen), stack: [...stack].reverse(), count, crossed, cuts, marks: new Map([...marks].map(([k, v]) => [k, v.join("")])), ...o });
    snap({ ball: start, hl: hl.start, say: marked ? "Uz svako polje stoji mali spisak smerova. Kad kuglica pređe preko polja, upiše se smer u kom je išla. Na početku su svi spiskovi prazni." : "Na steku je samo polazak. Sa steka se skida jedno mesto, i kuglica se odatle gura u sva četiri smera." });
    while (stack.length) {
      const from = stack.pop(), flush = () => { const t = told(notes); notes = []; return t; };
      let any = false;
      for (const w of WAYS) {
        const whole = roll(g, from, w);
        let path = whole.path, cut = null;
        if (marked) {
          // Od polaznog polja redom; staje se pred poljem koje već ima ovaj smer.
          const line = [from, ...whole.path], stopAt = line.findIndex((p) => marks.get(id(p))?.includes(w.sign));
          const upTo = stopAt < 0 ? line : line.slice(0, stopAt);
          for (const p of upTo) marks.set(id(p), [...(marks.get(id(p)) ?? []), w.sign]);
          if (stopAt >= 0) { cut = line[stopAt]; path = whole.path.slice(0, stopAt); cuts++; }
        }
        count++; crossed += path.length;
        const on = new Set([from, ...path].map(id));
        const over = !cut && !same(whole.stop, goal) && whole.path.some((p) => same(p, goal));
        if (cut) {
          if (!toldCut) { toldCut = true; any = true; snap({ ball: from, on, cut: new Set([id(cut)]), hl: hl.cut, say: `${flush()}Sa ${at(from)} ${w.name}: polje ${at(cut)} već ima oznaku ${w.sign}. <b>Kotrljanje se tu prekida.</b> Kuglica je odatle istim smerom već išla, i mesto gde bi stala je već na spisku.` }); }
          else notes.push({ from: at(from), way: w.name, kind: "cut" });
          continue;
        }
        if (same(whole.stop, goal)) {
          snap({ ball: goal, on, done: true, answer: true, hl: hl.goal, say: `${flush()}Sa ${at(from)} ${w.name}: kuglica staje baš na cilju. ${verdict(true, input)} Ukupno ${rolls(count)}, preko ${crossed} ${plural(crossed, "polja", "polja", "polja")}${marked ? `, a ${cuts} je prekinuto` : ""}.` });
          return f;
        }
        if (!seen.has(id(whole.stop))) {
          seen.add(id(whole.stop)); stack.push(whole.stop); any = true;
          snap({ ball: whole.stop, on, hl: hl.fresh, say: `${flush()}Sa ${at(from)} ${w.name}: staje na ${at(whole.stop)}, i to je novo mesto.${toldNew ? "" : " Ide na stek, da se kasnije gura i odatle."}${over && !toldOver ? ` Usput je prešla <b>preko cilja</b>, ali to ne vredi.` : ""}` });
          toldNew = true; if (over) toldOver = true;
        } else if (over && !toldOver) {
          toldOver = true; any = true;
          snap({ ball: whole.stop, on, cut: new Set([id(goal)]), hl: hl.over, say: `${flush()}Sa ${at(from)} ${w.name}: kuglica pređe <b>preko cilja</b> i stane na ${at(whole.stop)}. Provera je tek posle petlje, pa se to ne računa.` });
        } else notes.push({ from: at(from), way: w.name, stop: at(whole.stop), kind: whole.path.length ? "old" : "wall" });
      }
      if (!any) { const t = flush(); snap({ ball: from, hl: hl.dead, say: `${t}${toldDead ? "" : "Odavde nema ničeg novog, pa se uzima sledeće sa steka."}` }); toldDead = true; }
    }
    snap({ done: true, answer: false, hl: hl.none, say: `${told(notes)}Stek je prazan, i sva dostižna mesta su probana. ${verdict(false, input)} Ukupno ${rolls(count)}, preko ${crossed} ${plural(crossed, "polja", "polja", "polja")}${marked ? `, a ${cuts} je prekinuto` : ""}.` });
    return f;
  }
  /** Smerovi bez novog mesta, skupljeni po polju: „Sa (5, 0): gore na poznato (0, 0); desno i levo je zid.“ */
  function told(notes) {
    const by = new Map();
    for (const n of notes) by.set(n.from, [...(by.get(n.from) ?? []), n]);
    return [...by].map(([from, list]) => {
      const names = (kind) => list.filter((n) => n.kind === kind).map((n) => n.way), wall = names("wall"), cut = names("cut");
      const parts = [...list.filter((n) => n.kind === "old").map((n) => `${n.way} na poznato ${n.stop}`), ...(wall.length ? [`${listed(wall)} je odmah zid`] : []), ...(cut.length ? [`${listed(cut)} prekinuto na oznaci`] : [])];
      return `Sa ${from}: ${parts.join("; ")}. `;
    }).join("");
  }
  const endLook = (f, input) => (k) => (f.done && k === id(input.goal) ? (f.answer ? "found" : "compare") : undefined);

  // ---------- 1. u dubinu ----------
  const inDepth = {
    id: "dubina", tab: "1. U dubinu", name: "Mesta zaustavljanja, u dubinu", file: "stops_in_depth", technique: ["Depth-first search"], title: "Od mesta do mesta, sa stekom", height: H,
    time: "O(m · n · (m + n))", space: "O(m · n)",
    lead: "Pamte se samo mesta na kojima je kuglica stajala. Sa svakog se gurne u sva četiri smera, i svako novo mesto ide na stek.",
    pro: "Kratko, i doslovno prati pravilo iz zadatka", con: "Isto polje se prelazi iznova, za svako mesto iz kog se tuda kotrlja",
    why: [["Prednost", "Nema pripreme: ako je odgovor blizu, gotovo je odmah."], ["Mana", "Dugačak hodnik sa mnogo mesta zaustavljanja se od svakog od njih prelazi ceo."]],
    frames: (input) => depth(input, false, { start: ["let mut stack = vec![start];"], fresh: ["at = at.wrapping_add_signed(step);", "stack.push(at);"], over: ["if at == goal {"], goal: ["if at == goal {", "return true;"], dead: ["if !seen[at] {"], none: ["while let Some(from) = stack.pop() {"], cut: [] }),
    draw: (f, input) => [...maze(input, f, undefined, endLook(f, input)), ...panel("pretraga u dubinu", [["r", f.count, "kotrljanja"], ["p", f.crossed, "pređenih polja"], ["s", f.seen.size, "mesta (sa polaskom)"]], [pending("stek", f.stack)])],
    article: [
      ["Ideja", `
        <p>Obična ${concept("pretraga-u-dubinu", "pretraga u dubinu")}, samo što se sused ne čita iz tabele, nego se do njega dokotrlja. ${code("seen")} se upisuje za mesto zaustavljanja, a ne za polja preko kojih se prešlo. Kad bi se upisivala i ona, kuglica koja kasnije stvarno stane na takvom polju bila bi preskočena, i odgovor bi bio pogrešan.</p>`],
      ["Zašto je tačno", `
        <p>Na steku su samo mesta do kojih postoji niz guranja, jer se svako dobija jednim guranjem sa prethodnog. Obrnuto, uzmi bilo koji niz guranja. Prvo mesto u njemu je polazak, i on je na steku. Ako je neko mesto iz niza bilo na steku, sa njega su probana sva četiri smera, pa je tamo bilo i sledeće. Dakle nijedno dostižno mesto nije propušteno.</p>`],
      ["Gde se proverava cilj", `
        <p>Provera ${code("at == goal")} stoji <b>posle</b> petlje kotrljanja. U petlji bi priznala i prelazak preko cilja. To je jedina razlika između tačnog i pogrešnog rešenja, i lako se previdi.</p>`],
      ["Složenost, gornja granica", `
        <p>Mesta zaustavljanja ima najviše m · n. Sa svakog idu četiri kotrljanja: gore i dole zajedno pređu najviše m polja, a levo i desno najviše n. Ukupno <b>O(m · n · (m + n))</b>.</p>`],
      ["Da li je ta granica stvarno dostignuta", `
        <p>Jeste, i to nije očigledno. Mesto zaustavljanja mora da bude uz zid, a dugačka kotrljanja traže prostor bez zidova. Da bi važilo oboje, lavirint u merenju (${code("comb")} u ${code("lib.rs")}) ima trake od pet kolona: prva je hodnik kroz celu visinu, a pored njega su stepenice.</p>
        <pre>. . . . #
. # # . #
. # . . #
. # . # #
. . . . #   i tako dalje, na svaka 4 reda</pre>
        <p>Stepenice na svaka četiri reda izbace kuglicu u hodnik, na drugu visinu. Sa svakog tog mesta ona se kotrlja do vrha i do dna. U tabeli 100 × 100 je tako 2.500 mesta zaustavljanja i 60.453 pređena polja, a kad se strana udvostruči, pređenih polja je više od sedam puta više. To raste kao n³, i test to proverava do strane 400.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela je prepisana u jedan niz sa okvirom od zidova. Korak je tada jedan broj, na primer ${code("width")} za dole, i provera ivice nestaje.</li>
        <li>Korak nagore je negativan, a indeks je ${code("usize")}. ${code("wrapping_add_signed")} sabira to dvoje; preko granice se nikad ne ide, jer je oko tabele zid.</li></ul>`],
    ],
  };

  // ---------- 2. u širinu ----------
  const inBreadth = {
    id: "sirina", tab: "2. U širinu", name: "Mesta zaustavljanja, u širinu", file: "stops_in_breadth", technique: ["Breadth-first search"], title: "Prvo sve što je na jedno guranje", height: H,
    time: "O(m · n · (m + n))", space: "O(m · n)",
    lead: "Isto kao prvo rešenje, sa redom umesto steka. Mesta se obrađuju po broju guranja, pa prvi dolazak na cilj ima najmanje guranja.",
    pro: "Usput se zna i najmanji broj guranja do cilja", con: "Za sam odgovor da ili ne to nije potrebno, a posao je isti",
    why: [["Prednost", "Ako se traži i najmanji broj guranja, dovoljno je uz mesto upisati jedan broj."], ["Mana", "I ovde se isti hodnik prelazi iznova sa svakog mesta."]],
    frames(input) {
      const { g, start, goal } = input, f = [], dist = new Map([[id(start), 0]]), queue = [start];
      let count = 0, crossed = 0, head = 0;
      const snap = (o) => f.push({ seen: new Set(dist.keys()), dist: new Map(dist), queue: queue.slice(head), count, crossed, ...o });
      snap({ ball: start, hl: ["let mut queue = vec![start];"], say: "U polju piše broj guranja do njega. Polazak ima 0, i jedini je u redu." });
      while (head < queue.length) {
        const from = queue[head++], d = dist.get(id(from)) + 1, fresh = [], on = new Set([id(from)]), over = [];
        for (const w of WAYS) {
          const x = roll(g, from, w);
          count++; crossed += x.path.length;
          for (const p of x.path) on.add(id(p));
          if (same(x.stop, goal)) {
            dist.set(id(goal), d);
            snap({ ball: goal, on: new Set([from, ...x.path].map(id)), done: true, answer: true, hl: ["if at == goal {", "return true;"], say: `Sa ${at(from)} ${w.name}: kuglica staje na cilju, posle najmanje ${d} ${plural(d, "guranja", "guranja", "guranja")}. ${verdict(true, input)} Ukupno ${rolls(count)}, preko ${crossed} polja.` });
            return f;
          }
          if (x.path.some((p) => same(p, goal))) over.push(w.name);
          if (!dist.has(id(x.stop))) { dist.set(id(x.stop), d); queue.push(x.stop); fresh.push(x.stop); }
        }
        snap({ ball: from, on, hl: fresh.length ? ["queue.push(at);"] : ["if !seen[at] {"], say: `Na redu je ${at(from)}, na ${d - 1} ${plural(d - 1, "guranje", "guranja", "guranja")} od polaska. ${fresh.length ? `Novo na ${d}: ${listed(fresh.map(at))}.` : "Sva četiri smera vode na već poznata mesta."}${over.length ? ` Guranje ${listed(over)} pređe preko cilja, ali ne stane.` : ""}` });
      }
      snap({ done: true, answer: false, hl: ["while let Some(&from) = queue.get(head) {"], say: `Red je prazan. ${verdict(false, input)} Ukupno ${rolls(count)}, preko ${crossed} polja.` });
      return f;
    },
    draw: (f, input) => [...maze(input, f, (k) => (f.dist.has(k) ? String(f.dist.get(k)) : ""), endLook(f, input)), ...panel("pretraga u širinu", [["r", f.count, "kotrljanja"], ["p", f.crossed, "pređenih polja"], ["s", f.seen.size, "mesta (sa polaskom)"]], [pending("red", f.queue)])],
    article: [
      ["Ideja", `
        <p>${concept("pretraga-u-sirinu", "Pretraga u širinu")} uzima najstarije mesto, a ne najnovije. Zato se prvo obrade sva mesta na jedno guranje, pa sva na dva, i tako dalje. Skup mesta koji se na kraju dobije je isti kao u prvom rešenju; razlikuje se samo redosled.</p>`],
      ["Zašto je prvi dolazak najkraći", `
        <p>U redu su u svakom trenutku samo mesta na d i na d + 1 guranja, i to tim redom. Mesto na d + 1 guranja je sused nekog mesta na d, a sva takva se obrade pre bilo kog na d + 1. Zato u trenutku kad se cilj prvi put pojavi, kraćeg niza guranja nema.</p>`],
      ["Najmanje guranja nije najkraći put", `
        <p>Jedno guranje može da pređe celu tabelu, a tri kratka samo nekoliko polja. Kad se traži najmanje pređenih polja, prvi dolazak više nije najbolji, i umesto reda mesta treba gomila (${concept("dajkstrin-algoritam", "Dajkstrin algoritam")}), ili red u kom se kuglica pomera ${problem("0499", "the_maze_3", "polje_po_polje", "polje po polje")}.</p>`],
      ["Složenost", `
        <p>Ista kao u dubinu, <b>O(m · n · (m + n))</b>, i isti lavirint je najgori. Kad je odgovor „ne može“, oba rešenja odigraju tačno ista kotrljanja, samo drugim redom. Kad je „može“, zavisi od sreće: dubina ume da naleti na cilj ranije, a širina je bolja kad je cilj na malo guranja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Red je običan ${concept("vec", "Vec")} i broj ${code("head")}. Obrađena mesta ostaju u njemu, a pošto svako mesto uđe najviše jednom, nije veći od broja polja.</li>
        <li>${code("queue.get(head)")} vraća ${code("None")} kad se red potroši, pa je i uslov petlje i čitanje u jednom redu (${concept("while-let", "while let")}).</li></ul>`],
    ],
  };

  // ---------- 3. unapred ----------
  const READY = [WAYS[0], WAYS[3], WAYS[1], WAYS[2]];
  const ready = {
    id: "unapred", tab: "3. Mesta unapred", name: "Mesta zaustavljanja unapred", file: "ready_stops", technique: ["Dynamic programming", "Depth-first search"], title: "Za svako polje i smer se zna gde kuglica staje", height: H,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Dva prolaza kroz tabelu upišu, za svako polje i svaki smer, mesto zaustavljanja. Posle toga je kotrljanje jedno čitanje, ma koliko dugačko bilo.",
    pro: "Za mnogo pitanja nad istim lavirintom priprema se radi samo jednom", con: "Za jedno pitanje sprema i polja koja nikome ne trebaju",
    why: [["Prednost", "Kad pitanja ima mnogo, svako sledeće je pretraga bez ijednog kotrljanja."], ["Mana", "Priprema prođe celu tabelu i kad je odgovor na prvom guranju."]],
    frames(input) {
      const { g, start, goal } = input, f = [], total = freeCount(g);
      let looked = 0;
      f.push({ kind: "fill", filled: 0, text: new Map(), hl: ["let mut stops = vec![[0; 4]; (maze.len() + 2) * width];"], say: `Praznih polja je ${total}, a smerova četiri, pa treba upisati ${4 * total} ${plural(4 * total, "mesto", "mesta", "mesta")} zaustavljanja. Nijedno se neće tražiti kotrljanjem.` });
      const LINES = [["let (up, left)", "stops[at][0] = up;"], ["let (up, left)", "stops[at][1] = left;"], ["let (right, down)", "stops[at][2] = right;"], ["let (right, down)", "stops[at][3] = down;"]];
      const SAY = [
        "<b>Gore.</b> U polju piše red u kom kuglica staje. Ako je iznad zid, staje tu gde je. Inače staje <b>tamo gde i polje iznad</b>, a za njega je već upisano, jer se ide odozgo nadole.",
        "<b>Levo.</b> Sada u polju piše kolona. Isto pravilo, sa poljem levo: ako je tu zid, svoja kolona, inače njegova. U kodu se oba smera popune u istom prolazu.",
        "<b>Desno.</b> Ovde se čita polje desno od sebe, pa mora da se ide zdesna nalevo. Zato postoji i drugi prolaz, unazad.",
        "<b>Dole.</b> Čita se polje ispod, u istom prolazu unazad. Time je tabela gotova, a svako polje je pročitalo samo četiri suseda.",
      ];
      READY.forEach((w, i) => {
        const text = new Map();
        g.forEach((row, r) => row.forEach((v, c) => { if (!v) text.set(id([r, c]), `${w.sign}${roll(g, [r, c], w).stop[w.d[0] ? 0 : 1]}`); }));
        f.push({ kind: "fill", filled: (i + 1) * total, text, hl: LINES[i], say: SAY[i] });
      });
      const seen = new Set([id(start)]), stack = [start];
      const snap = (o) => f.push({ kind: "ask", filled: 4 * total, looked, seen: new Set(seen), stack: [...stack].reverse(), ...o });
      snap({ ball: start, hl: ["let mut stack = vec![start];"], say: "Sada pitanje. Pretraga je ista kao u prvom rešenju, ali se sused čita iz tabele." });
      while (stack.length) {
        const from = stack.pop(), fresh = [];
        for (const w of READY) {
          const x = roll(g, from, w);
          looked++;
          if (same(x.stop, goal)) {
            snap({ ball: goal, on: new Set([id(from)]), done: true, answer: true, hl: ["if at == goal {", "return true;"], say: `Sa ${at(from)} ${w.name} piše baš ${at(goal)}. ${verdict(true, input)} Za pitanje je bilo dovoljno ${looked} ${plural(looked, "čitanje", "čitanja", "čitanja")}, uz ${4 * total} upisa u pripremi.` });
            return f;
          }
          if (!seen.has(id(x.stop))) { seen.add(id(x.stop)); stack.push(x.stop); fresh.push(x.stop); }
        }
        snap({ ball: from, on: new Set(fresh.map(id)), hl: ["for at in self.stops[from] {"], say: `Sa ${at(from)} četiri čitanja. ${fresh.length ? `Novo: ${listed(fresh.map(at))}.` : "Ništa novo."}` });
      }
      snap({ done: true, answer: false, hl: ["while let Some(from) = stack.pop() {"], say: `Stek je prazan. ${verdict(false, input)} Za pitanje je bilo dovoljno ${looked} ${plural(looked, "čitanje", "čitanja", "čitanja")}, uz ${4 * total} upisa u pripremi. Sledeće pitanje nad istim lavirintom nema pripremu.` });
      return f;
    },
    draw: (f, input) => (f.kind === "fill"
      ? [...maze(input, f, (k) => f.text.get(k) ?? "", (k) => (f.text.has(k) ? "seen" : undefined)), ...panel("priprema", [["f", f.filled, "upisanih mesta"]], ["strelica je smer,", "broj je red ili kolona gde staje"])]
      : [...maze(input, f, undefined, endLook(f, input)), ...panel("pitanje", [["f", f.filled, "upisanih mesta"], ["l", f.looked, "čitanja iz tabele"], ["s", f.seen.size, "mesta (sa polaskom)"]], [pending("stek", f.stack)])]),
    article: [
      ["Ideja", `
        <p>Dva susedna prazna polja u istom redu imaju <b>isto</b> mesto zaustavljanja nalevo. Zato ga ne treba tražiti za svako posebno. Dovoljno je pravilo: ako je levo zid, staje se ovde, inače tamo gde staje i levi sused. To je mala ${concept("dinamicko-programiranje", "tabela")} u kojoj svaki odgovor zavisi samo od prethodnog.</p>`],
      ["Redosled popunjavanja", `
        <p>Za gore i levo prethodnik je iznad ili levo, pa se ide odozgo nadole i sleva nadesno. Za dole i desno je obrnuto. Zato su dovoljna tačno dva prolaza, svaki popuni po dva smera (${concept("dva-prolaza-u-suprotnim-smerovima", "dva prolaza u suprotnim smerovima")}).</p>`],
      ["Dokaz da je mesto tačno", `
        <p>Indukcijom duž smera. Polje uz zid: kuglica ne može da se pomeri, i upisano je ono samo. Polje čiji sused u tom smeru nije zid: kuglica prvo pređe na suseda, i odatle nastavlja <b>istim smerom</b>, dakle tačno kao kuglica gurnuta sa suseda. Staje na istom mestu, a ono je po pretpostavci tačno upisano.</p>`],
      ["Složenost", `
        <p>Priprema upiše četiri broja po polju, i svaki se dobije jednim čitanjem: O(m · n). Pretraga obradi najviše m · n mesta, sa po četiri čitanja, dakle opet O(m · n). Dužina kotrljanja se više nigde ne pojavljuje, i zato nestaje činilac m + n.</p>
        <p>Za q pitanja je to O(q · m · n), a pripreme je i dalje samo jedna. Kad bi pitanja bilo još više nego polja, isplatilo bi se unapred izračunati i sama dostižna mesta za svaki polazak.</p>`],
      ["Čemu služi u praksi", `
        <p>Isti trag se vidi svuda gde se često pita „dokle se ide ovim smerom“: vidno polje figure na tabli, zrak do prve prepreke, kursor koji skače do kraja popunjenog bloka u tabeli.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Stops")} je odvojen od funkcije ${code("has_path")}, da bi ista priprema mogla da odgovori na više pitanja. ${code("Solution")} samo spaja ta dva koraka u oblik koji LeetCode traži.</li>
        <li>Nula znači „polje okvira“, pa ista vrednost služi i kao zid i kao „nije upisano“.</li>
        <li>${code("[u32; 4]")} po polju je 16 bajtova: 160 kB za tabelu 100 × 100. Prva dva rešenja imaju dva niza od po jednog bajta.</li></ul>`],
    ],
  };

  // ---------- 4. oznake smera ----------
  const marked = {
    id: "oznake", tab: "4. Oznake smera", name: "Prekini već viđeno kotrljanje", file: "marked_rolls", best: true, technique: ["Bitmask", "Depth-first search", "Pruning"], title: "Istim smerom se preko polja ide samo jednom", height: H,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Svako polje pamti u kojim je smerovima kuglica već prešla preko njega. Kad naiđe na polje sa oznakom istog smera, kotrljanje se prekida: ostatak puta i mesto zaustavljanja su već poznati.",
    pro: "Linearno, bez pripreme, i sve je u jednom bajtu po polju", con: "Oznake važe za jedan polazak, pa svako novo pitanje kreće ispočetka",
    why: [["Zašto je izabrano", "Ima najbolju granicu, a ne plaća pripremu: dira samo polja kroz koja se stvarno prođe."], ["Kada ne", "Za mnogo pitanja nad istim lavirintom: tada se tabela iz trećeg rešenja napravi jednom."]],
    frames: (input) => depth(input, true, { start: ["let mut marks = vec![WALL;"], fresh: ["marks[at] |= 1 << way;", "stack.push(at);"], cut: ["while marks[at] & (1 << way) == 0 {"], over: ["if marks[next] & WALL != 0 {"], goal: ["if at == goal {", "return true;"], dead: ["for (way, step) in steps"], none: ["while let Some(from) = stack.pop() {"] }),
    draw: (f, input) => [...maze(input, f, (k) => f.marks.get(k) ?? "", endLook(f, input)), ...panel("oznake smera", [["r", f.count, "guranja"], ["p", f.crossed, "pređenih polja"], ["x", f.cuts, "prekinuto"], ["s", f.seen.size, "mesta (sa polaskom)"]], [pending("stek", f.stack)])],
    article: [
      ["Ideja", `
        <p>Kuglica nema izbor dok se kotrlja: polje i smer potpuno određuju ostatak puta. Ako je preko istog polja već prošla u istom smeru, završiće na istom mestu. To mesto je tada već stavljeno na stek, pa nastavak ne može da donese ništa novo.</p>`],
      ["Zašto je tačno", `
        <p>Neka se kotrljanje prekine na polju p sa smerom d. Oznaku d je ostavilo ranije kotrljanje kroz p, ili ono koje je sa p krenulo. Ono je ili stiglo do zida i upisalo mesto zaustavljanja, ili je i samo prekinuto dalje niz isti pravac, na oznaci koju je ostavilo još ranije. Taj niz ne može da ide u nedogled, jer svako sledeće kotrljanje je starije, a najstarije nije imalo na čemu da se prekine. Ono je stiglo do zida, na istom pravcu i u istom smeru, dakle baš tamo gde bi i ovo.</p>
        <p>Zato se obrade tačno ista mesta kao u prvom rešenju.</p>`],
      ["Dokaz složenosti", `
        <p>Svaki korak petlje postavi jednu oznaku koje do tada nije bilo. Polja je najviše m · n, a smerova četiri, pa koraka za sve vreme ima najviše <b>4 · m · n</b>. Uz to ide po jedno prekinuto ili završeno kotrljanje, a njih je četiri za svako mesto. Sve zajedno O(m · n), bez obzira na to koliko su hodnici dugački.</p>
        <p>U lavirintu iz prvog rešenja, strane 100, granica je 21.916 oznaka. Bez oznaka se pređe 60.453 polja, a razlika raste sa stranom.</p>`],
      ["Zašto oznaka mora da ima smer", `
        <p>Jedna oznaka „ovuda se prošlo“ nije dovoljna. Kuglica koja prelazi hodnik popreko ne sme da se zaustavi na tragu one koja je išla uzduž: završavaju na različitim mestima. Zato svako polje ima četiri nezavisna bita (${concept("bitmaska", "bitmaska")}).</p>`],
      ["Veza sa trećim rešenjem", `
        <p>Oba koriste isto zapažanje, da polje i smer određuju kraj. Treće ga upiše unapred za sve, a ovo se seti tek kad ponovo naiđe. Zato ovo dira samo ono što treba, ali se posle jednog pitanja oznake bacaju: one kažu „tuda je iz ovog polaska već prošla“, a ne gde se staje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Jedan bajt po polju nosi sve: četiri smera, zid i „ovde je već stajala“. Prva dva rešenja za zid i posećena mesta imaju dva odvojena niza.</li>
        <li>${code("while marks[at] & (1 << way) == 0")} je i zaštita: kad je oznaka već na polaznom polju, petlja se ne izvrši nijednom.</li>
        <li>${code("break")} izlazi samo iz unutrašnje petlje, dakle iz jednog kotrljanja, a ${code("for")} prelazi na sledeći smer.</li></ul>`],
    ],
  };

  // ---------- stranica ----------
  LC.start({
    strict: true,
    number: 490, title: "The Maze", difficulty: "Srednje", url: "https://leetcode.com/problems/the-maze/",
    meta: {
      date: "2026-12-30",
      card: "povezane-oblasti",
      summary: "Može li kuglica, koja staje tek pred zidom, da se zaustavi na zadatom polju lavirinta.",
      topics: ["Graph", "Grid traversal", "Matrix"],
      techniques: ["Bitmask", "Breadth-first search", "Depth-first search", "Dynamic programming", "Forward and backward passes", "Pruning", "Simulation"],
      structures: ["Bitmask", "Graph", "Matrix", "Stack", "Vec"],
      rust: ["Bit shifts", "const", "enumerate", "impl and methods", "push and pop", "rev", "while let", "wrapping_add"],
    },
    input: {
      fields: [{ id: "g", label: "redovi: . prazno, # zid, S polazak, C cilj", size: 42 }],
      presets: [
        { label: "Prvo preko cilja, pa na njega", values: { g: "..... ..... .#... ....# S.#C. .#..." } },
        { label: "LeetCode 1", values: { g: "..#.S ..... ...#. ##.## ....C" } },
        { label: "LeetCode 2: samo se prelazi", values: { g: "..#.S ..... ...#. ##C## ....." } },
        { label: "Prazna soba", values: { g: "...... ..C... ...... ..S..." } },
        { label: "Stepenice i dugačak hodnik", values: { g: "S...# C##.# .#..# .#.## ....#" } },
        { label: "Zid između", values: { g: "S.#.C" } },
      ],
      parse(q) {
        const rows = q.g.trim().toUpperCase().split(/[\s,;/]+/).filter(Boolean);
        if (!rows.length) throw new Error("lavirint: treba bar jedan red.");
        if (rows.some((r) => !/^[.#SC]+$/.test(r))) throw new Error("lavirint: svaki red je niz znakova . (prazno), # (zid), S (polazak) i C (cilj).");
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("lavirint: svi redovi moraju da budu jednako dugi.");
        if (rows.length > MAX_R || rows[0].length > MAX_C) throw new Error(`lavirint: za prikaz treba najviše ${MAX_R} redova i ${MAX_C} kolona.`);
        const find = (x) => { const all = rows.flatMap((row, r) => [...row].flatMap((v, c) => (v === x ? [[r, c]] : []))); if (all.length !== 1) throw new Error(`lavirint: treba tačno jedno ${x}.`); return all[0]; };
        return { g: rows.map((r) => [...r].map((x) => (x === "#" ? 1 : 0))), start: find("S"), goal: find("C") };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), rows = 1 + r(MAX_R), cols = 2 + r(MAX_C - 1), walls = rnd() * 0.5;
        const g = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (rnd() < walls ? 1 : 0))), start = [r(rows), r(cols)];
        let goal = start;
        while (same(goal, start)) goal = [r(rows), r(cols)];
        g[start[0]][start[1]] = g[goal[0]][goal[1]] = 0;
        return { g, start, goal };
      },
      valid: (input, ans) => ans === truth(input),
    },
    scenes: [task, inDepth, inBreadth, ready, marked],
    compare: {
      nLabel: "strana lavirinta",
      layouts: [["random", "25 % zidova"], ["open", "prazna soba"], ["comb", "stepenice i hodnici"], ["questions", "100 pitanja"]],
      race: [10, 30, 100, 400],
      benchNote: "Lavirint je n × n. Zadatak dozvoljava do 100, a 400 je dodato da se vidi rast. Medijana 9 merenja, <code>cargo run --release</code>, Intel i7-3930K. Kod 25 % zidova svaki poziv u grupi dobija drugačiji lavirint i slučajno odredište. U praznoj sobi i u stepenicama se na odredištu ne može stati, pa se obiđe sve što je dostižno. <b>100 pitanja</b> je vreme za sva pitanja zajedno, nad istim lavirintom; treće rešenje tu pripremu radi jednom, a ostala nemaju šta da sačuvaju.",
      verdictTitle: "Izabrano: prekini već viđeno kotrljanje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const names = { stops_in_depth: "u dubinu", stops_in_breadth: "u širinu", ready_stops: "mesta unapred" }, kinds = { random: "25 % zidova", open: "prazna soba", comb: "stepenice", questions: "100 pitanja" };
        const loses = (ls) => ls.flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.marked_rolls * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.marked_rolls)}`)));
        const one = loses(["random", "open", "comb"]), many = loses(["questions"]);
        const c = at("comb", 100), c4 = at("comb", 400), r = at("random", 100), o = at("open", 100), q = at("questions", 100);
        return `<p>Jedino je linearno bez pripreme. Za najveći dozvoljen lavirint, 100 × 100, sa slučajnim zidovima traje ${t(r.marked_rolls)}, prema ${t(r.stops_in_depth)} u dubinu, ${t(r.stops_in_breadth)} u širinu i ${t(r.ready_stops)} sa pripremom.</p>
        <ul><li><b>Zašto ne obična pretraga:</b> u stepenicama 100 × 100 traje ${t(c.stops_in_depth)} u dubinu, ${x(c.stops_in_depth, c.marked_rolls)} puta duže od izabranog, a za 400 × 400 već ${x(c4.stops_in_depth, c4.marked_rolls)} puta. To je onaj činilac m + n.</li>
        <li><b>Zašto ne mesta unapred:</b> za jedno pitanje se priprema ne isplati. U praznoj sobi 100 × 100 je ${t(o.ready_stops)} prema ${t(o.marked_rolls)}, jer kuglica tu stane na samo nekoliko mesta, a priprema obiđe sva polja.</li>
        <li><b>Kad pitanja ima mnogo:</b> sto pitanja nad istim lavirintom 100 × 100 pripremljena tabela reši za ${t(q.ready_stops)}, a izabrano za ${t(q.marked_rolls)}, dakle ${x(q.marked_rolls, q.ready_stops)} puta sporije.</li>
        <li><b>Gde izabrano gubi za više od 3 %, na jednom pitanju:</b> ${one.length ? `${one.join("; ")}.` : "ni na jednom merenom ulazu."}</li>
        <li><b>Gde gubi na sto pitanja:</b> ${many.length ? `${many.join("; ")}.` : "ni na jednom merenom ulazu."}</li></ul>`;
      },
      article: [
        ["Šta se kome ponavlja", `
          <table><thead><tr><th>rešenje</th><th>koliko puta se pređe isto polje</th><th>šta se pamti</th></tr></thead><tbody>
          <tr><td>u dubinu, u širinu</td><td>jednom sa svakog mesta čiji hodnik tuda vodi, najviše oko m + n puta</td><td>mesta zaustavljanja</td></tr>
          <tr><td>mesta unapred</td><td>dvaput u pripremi, posle nijednom</td><td>kraj za svako polje i smer</td></tr>
          <tr><td>oznake smera</td><td>najviše četiri puta, po jednom u svakom smeru</td><td>smerovi u kojima se već prošlo</td></tr></tbody></table>`],
        ["Kada koje rešenje", `
          <ul><li><b>Jedno pitanje, bilo kakav lavirint:</b> oznake smera.</li>
          <li><b>Mnogo pitanja, a lavirint se ne menja:</b> mesta unapred.</li>
          <li><b>Treba i najmanji broj guranja:</b> u širinu. Oznake smera se mogu dodati i tu: prekida se isto, a prvi dolazak na mesto je i dalje onaj sa najmanje guranja, jer je ranije kotrljanje krenulo sa mesta koje nije dalje.</li>
          <li><b>Lavirint do nekoliko desetina polja:</b> svejedno je, uzmi najkraće napisano.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzivna pretraga u dubinu.</b> Isto kao prvo rešenje, samo je stek skriven. Mesta zaustavljanja može da bude nekoliko hiljada u nizu, pa je eksplicitan stek sigurniji.</li>
          <li><b>Pretraga unazad, od cilja.</b> Sa cilja bi trebalo naći sva polja sa kojih se do njega dokotrlja, a to je ceo hodnik, i to samo iz smera u kom je iza cilja zid. Moguće je, ali nije kraće ni brže u najgorem slučaju.</li>
          <li><b>Dvosmerna pretraga.</b> Iz istog razloga: veze nisu obostrane.</li>
          <li><b>Union-Find.</b> Spaja samo obostrane veze, a ovde bi pomešao „sa a se stiže na b“ i „sa b se stiže na a“.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0286", "walls_and_gates", "sva_vrata", "Walls and Gates")} i ${problem("0317", "shortest_distance_from_all_buildings", "od_zgrada", "Shortest Distance from All Buildings")} idu kroz istu vrstu tabele, ali korak po korak, pa su tamo susedi ona četiri polja okolo. ${problem("0407", "trapping_rain_water_2", "gomila", "Trapping Rain Water II")} takođe kreće od zida, a red bira po visini. Ovde je novo samo to što je prelaz <b>dugačak</b>, i što se mesto prolaska razlikuje od mesta zaustavljanja.</p>`],
      ],
    },
  });
})();
