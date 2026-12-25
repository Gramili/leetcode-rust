// Shortest Distance from All Buildings: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const homes = (n) => `${n} ${plural(n, "zgrada", "zgrade", "zgrada")}`;
  const searches = (n) => `${n} ${plural(n, "pretraga", "pretrage", "pretraga")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const spot = ([r, c]) => `(${r}, ${c})`;
  const has = (list, r, c) => !!list?.some((p) => p[0] === r && p[1] === c);

  // ---------- račun ----------
  const MAX_R = 5, MAX_C = 7, LAND = 0, HOME = 1, WALL = 2;
  const cells = (g, v) => g.flatMap((row, r) => row.flatMap((x, c) => (x === v ? [[r, c]] : [])));
  const around = ([r, c]) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
  const table = (g, f) => g.map((row, r) => row.map((v, c) => f(v, r, c)));
  /** Pretraga u širinu iz jednog polja, bilo zgrade bilo praznog. Kroz zgradu se ne prolazi. */
  function walk(g, start, all = Infinity) {
    const seen = [start], order = [[start, 0]], out = { order: [], homes: [], total: 0 };
    for (const [p, d] of order) {
      out.order.push([p, d]);
      if (d && g[p[0]][p[1]] === HOME) { out.homes.push([p, d]); out.total += d; if (out.homes.length === all) break; continue; }
      for (const n of around(p)) if ((g[n[0]]?.[n[1]] ?? WALL) !== WALL && !has(seen, ...n)) { seen.push(n); order.push([n, d + 1]); }
    }
    return out;
  }
  /** Zbir kao da prepreka nema. */
  const straight = (g, [r, c]) => cells(g, HOME).reduce((s, [y, x]) => s + Math.abs(y - r) + Math.abs(x - c), 0);
  /** Pravi zbirovi za sva prazna polja, null gde se ne stiže svuda; nezavisno od scena i od reda čekanja. */
  function sums(g) {
    const total = table(g, (v) => (v === LAND ? 0 : null));
    for (const [hr, hc] of cells(g, HOME)) {
      const far = table(g, () => Infinity);
      for (let changed = true; changed;) {
        changed = false;
        for (const [r, c] of cells(g, LAND)) for (const [y, x] of around([r, c])) { const via = y === hr && x === hc ? 0 : g[y]?.[x] === LAND ? far[y][x] : Infinity; if (via + 1 < far[r][c]) { far[r][c] = via + 1; changed = true; } }
      }
      for (const [r, c] of cells(g, LAND)) total[r][c] = total[r][c] == null || far[r][c] === Infinity ? null : total[r][c] + far[r][c];
    }
    return total;
  }
  const smallest = (a) => { const all = a.flat().filter((v) => v != null); return all.length ? Math.min(...all) : -1; };

  // ---------- crtanje ----------
  const S = 40, P = 50, X = 60, Y = 60, PANEL = 595, H = 340;
  /** Tabela. `text(r, c)` je broj u praznom polju, `look(r, c)` stanje bilo kog polja. */
  function grid(g, text, look) {
    const out = [];
    for (let c = 0; c < g[0].length; c++) out.push(mark.text("c" + c, X + c * P + S / 2, Y - 10, c, { anchor: "middle", cls: "label", size: 12 }));
    for (let r = 0; r < g.length; r++) out.push(mark.text("r" + r, X - 10, Y + r * P + S / 2 + 4, r, { anchor: "end", cls: "label", size: 12 }));
    g.forEach((row, r) => row.forEach((v, c) => out.push(mark.cell(`g${r}_${c}`, X + c * P, Y + r * P, S, S, v === WALL ? "#" : v === HOME ? "Z" : text(r, c) ?? "", { size: 16, state: look(r, c) ?? (v === WALL ? "dim" : v === HOME ? "compare" : "idle") }))));
    return out;
  }
  const panel = (lines) => lines.map((t, i) => mark.text("p" + i, PANEL, 110 + i * 30, t, { anchor: "middle", cls: i ? "label" : "strong", size: i ? 14 : 19 }));
  const verdictSay = (ans, g) => (ans === -1 ? "Nijedno prazno polje ne stiže do svih zgrada, pa je odgovor −1." : `Najmanji zbir je <b>${ans}</b>, na ${cells(g, LAND).filter(([r, c]) => sums(g)[r][c] === ans).length === 1 ? "polju" : "poljima"} ${join(cells(g, LAND).filter(([r, c]) => sums(g)[r][c] === ans).map(spot))}.`);
  const bestLook = (g) => { const a = sums(g), m = smallest(a); return (r, c) => (m !== -1 && a[r][c] === m ? "found" : g[r][c] === LAND ? (a[r][c] == null ? "ghost" : "seen") : undefined); };

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Polje sa kog je najbliže svim zgradama zajedno", height: H,
    lead: "Z je zgrada, # je prepreka, a ostala polja su prazna. Treba naći prazno polje sa kog je <b>zbir</b> najkraćih puteva do svih zgrada najmanji. Ide se gore, dole, levo i desno, samo kroz prazna polja.",
    frames({ g }) {
      const f = [], a = sums(g), land = cells(g, LAND), all = cells(g, HOME), ans = smallest(a);
      f.push({ lines: [homes(all.length), `praznih polja: ${land.length}`], say: `U tabeli su ${homes(all.length)} i ${fields(land.length)} na kojima bi mogla da bude kuća. ${land.length ? "Za svako važi isto pitanje: koliko je ukupno koraka do svih zgrada?" : "Praznih polja nema, pa nema ni gde."}` });
      const ok = land.filter(([r, c]) => a[r][c] != null);
      if (ok.length) {
        const p = ok[0], w = walk(g, p);
        f.push({ at: p, lines: [`polje ${spot(p)}`, ...w.homes.slice(0, 5).map(([h, d]) => `do zgrade ${spot(h)}: ${d}`)], say: `Uzmi polje ${spot(p)}. ${w.homes.length === 1 ? `Do jedine zgrade je ${steps(w.total)}.` : `Putevi do zgrada su dugi ${join(w.homes.map((h) => h[1]))}, ukupno ${w.total}.`} Poslednji korak ulazi u zgradu i računa se.` });
      }
      if (land.length) {
        const order = land.map((p) => [straight(g, p), p]).sort((x, y) => x[0] - y[0]), bad = order.filter(([d]) => d === order[0][0]).find(([d, [r, c]]) => a[r][c] !== d);
        if (bad) {
          const [d, [r, c]] = bad, real = a[r][c];
          f.push({ trap: true, at: [r, c], lines: [`polje ${spot([r, c])}`, `bez prepreka: ${d}`, real == null ? "stvarno: ne stiže se svuda" : `stvarno: ${real}`], say: `<b>Zamka: rastojanje pravo preko tabele.</b> Kad bi se išlo kroz sve, najbolje bi bilo polje ${spot([r, c])}, sa zbirom ${d}. ${real == null ? "Ali odatle se do neke zgrade uopšte ne stiže" : `Zbog prepreka je stvarni zbir ${real}`}. I same zgrade su prepreke: u zgradu se ulazi, ali se kroz nju ne prolazi.` });
        }
        const off = land.filter(([r, c]) => a[r][c] == null);
        if (off.length) f.push({ off, lines: ["ne dolaze u obzir", fields(off.length)], say: `${off.length === 1 ? `Sa polja ${spot(off[0])} se ne stiže` : `Sa ${off.length === land.length ? "nijednog polja" : `polja ${join(off.map(spot))}`} se ne stiže`} do svih zgrada. ${off.length === land.length ? "Zato odgovora nema." : "Takvo polje ne može da bude odgovor, ma koliko bilo blizu nekoj od njih."}` });
      }
      f.push({ done: true, a, answer: ans, lines: [`odgovor: ${ans === -1 ? "−1" : ans}`], say: `${verdictSay(ans, g)}${ans === -1 ? "" : " Vraća se samo zbir, a ne i polje."} Rešenja se razlikuju po tome <b>odakle pretrage kreću</b> i koliko ih je.` });
      return f;
    },
    draw: (f, { g }) => [...grid(g, (r, c) => (f.done ? f.a[r][c] : null), (r, c) => (f.done ? bestLook(g)(r, c) : f.at && f.at[0] === r && f.at[1] === c ? "active" : has(f.off, r, c) ? "ghost" : undefined)), ...panel(f.lines)],
    article: [
      ["Šta se traži", `
        <p>Primer sa LeetCode-a:</p>
        <pre>1 0 2 0 1
0 0 0 0 0   ->   7
0 0 1 0 0</pre>
        <p>Tu je 0 prazno polje, 1 zgrada, a 2 prepreka. Najbolje je polje (1, 2): do zgrada je 3, 3 i 1 korak. Kad takvog polja nema, vraća se −1.</p>`],
      ["Ključno zapažanje", `
        <p>Put od polja do zgrade i put od zgrade do polja su isti put. Zato je svejedno odakle se kreće, i sme da se krene od onih kojih je manje. Od 4 zgrade su potrebne 4 pretrage, a od 2.400 praznih polja 2.400.</p>`],
      ["Zašto ne važi medijana", `
        <p>U zadatku ${problem("0296", "best_meeting_point", "Best Meeting Point")} se traži isto, ali bez prepreka. Tamo se red i kolona rešavaju odvojeno, medijanom. Čim postoji i jedna prepreka, put može da mora naokolo, i to rastojanje više nije ono pravo. A ovde su prepreke i same zgrade.</p>`],
      ["Zašto ne jedan zajednički talas", `
        <p>Zadatak ${problem("0286", "walls_and_gates", "Walls and Gates")} stavi sve izvore u red odjednom i sve reši jednom pretragom. Taj talas u svakom polju zna samo udaljenost do <b>najbližeg</b> izvora. Ovde treba zbir do <b>svih</b>, pa svaka zgrada mora da ima svoj talas.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabela ima od 1 do 50 redova i isto toliko kolona, dakle najviše 2.500 polja.</li>
        <li>Svako polje je 0, 1 ili 2, i bar jedna zgrada postoji.</li>
        <li>Da se do zgrada može stići, ne garantuje se.</li></ul>`],
    ],
  };

  // ---------- 1. iz svakog polja ----------
  const fromLand = {
    id: "iz_polja", tab: "1. Iz svakog polja", name: "Iz svakog praznog polja", file: "from_land", technique: ["Brute force", "Breadth-first search"], title: "Svako prazno polje samo traži sve zgrade", height: H,
    time: "O(m² · n²)", space: "O(m · n)",
    lead: "Iz svakog praznog polja kreće pretraga u širinu. Kad naiđe na zgradu, sabere korake, a staje kad nađe sve. Najmanji zbir je odgovor.",
    pro: "Doslovno ono što se pita, i odmah daje i samo polje", con: "Pretraga ima koliko i praznih polja, čak i kad je zgrada samo jedna",
    why: [["Prednost", "Dobro je kad je praznih polja malo, a zgrada mnogo."], ["Mana", "Susedna polja imaju skoro iste puteve, a svako ih traži iznova."]],
    frames({ g }) {
      const f = [], land = cells(g, LAND), all = cells(g, HOME).length, out = table(g, () => null);
      let looked = 0, best = Infinity;
      const snap = (o) => f.push({ out: out.map((r) => [...r]), ...o });
      snap({ lines: ["pregledano: 0"], hl: ["filter(|&&cell| cell == 1).count();"], say: `Zgrada ima ${all}. Pretraga iz nekog polja je gotova kad ih nađe toliko. ${land.length ? `Praznih polja je ${land.length}, pa će toliko biti i pretraga.` : "Praznih polja nema, pa ni pretraga."}` });
      let missed = false;
      land.forEach((p, i) => {
        const w = walk(g, p, all), reach = w.homes.length === all;
        if (i === 0) for (let d = 0; d < Math.min(3, w.order.at(-1)[1]); d++) {
          const now = w.order.filter((x) => x[1] === d).map((x) => x[0]), hit = now.filter(([r, c]) => g[r][c] === HOME);
          snap({ at: p, seen: w.order.filter((x) => x[1] <= d).map((x) => x[0]), lines: [`polje ${spot(p)}`, `na ${steps(d)}: ${fields(now.length)}`], hl: d ? ["queue.push((y, x, steps + 1));", ...(hit.length ? ["found += 1;"] : [])] : ["queue.push((r, c, 0));"],
            say: d === 0 ? `Prvo je polje ${spot(p)}, na nula koraka od samog sebe.` : `Na ${steps(d)} ${now.length === 1 ? "je" : "su"} ${join(now.map(spot))}.${hit.length ? ` ${hit.length === 1 ? `Zgrada ${spot(hit[0])} je nađena` : `Zgrade ${join(hit.map(spot))} su nađene`}, i kroz ${hit.length === 1 ? "nju" : "njih"} se dalje ne ide.` : " Zgrade tu nema."}` });
        }
        looked += w.order.length;
        out[p[0]][p[1]] = reach ? w.total : "–";
        const better = reach && w.total < best;
        if (better) best = w.total;
        const say = !reach ? `Iz polja ${spot(p)} ${w.homes.length ? `se stiže samo do ${homes(w.homes.length).replace("zgrada", w.homes.length === 1 ? "zgrade" : "zgrada")} od ${all}` : "se ne stiže ni do jedne zgrade"}. ${missed ? "Ni ono" : "Red se ispraznio, i ovo polje"} ne može da bude odgovor.`
          : i === 0 ? `Sve zgrade su nađene, zbir je ${w.total}. Za taj jedan broj ${plural(w.order.length, "pregledano je", "pregledana su", "pregledano je")} ${fields(w.order.length)}.`
          : `Polje ${spot(p)}: ${all === 1 ? "" : `${w.homes.map((h) => h[1]).join(" + ")} = `}${w.total}.${better ? " To je najmanje do sada." : ""}${i === 1 ? " Pretraga je krenula ispočetka, iako je susedno polje iste puteve već našlo." : ""}`;
        if (!reach) missed = true;
        snap({ at: p, seen: w.order.map((x) => x[0]), hit: better, lines: [`pregledano: ${looked}`, `polje ${spot(p)}: ${reach ? w.total : "ne stiže svuda"}`, `najmanje: ${best === Infinity ? "još nema" : best}`], hl: reach ? ["total += steps;", "best = best.min(total);"] : ["while let Some(&(y, x, steps)) = queue.get(head) {"], say });
      });
      const ans = best === Infinity ? -1 : best;
      snap({ done: true, answer: ans, lines: [`odgovor: ${ans === -1 ? "−1" : ans}`, searches(land.length), `pregledano: ${looked}`], hl: ["if best == i32::MAX { -1 } else { best }"], say: `${verdictSay(ans, g)} ${land.length ? `Za to je ${plural(looked, "pregledano", "pregledana", "pregledano")} ${fields(looked)}, u tabeli koja ih ima ${g.length * g[0].length}.` : ""}` });
      return f;
    },
    draw: (f, { g }) => [...grid(g, (r, c) => f.out[r][c], (r, c) => (f.done ? bestLook(g)(r, c) : f.at?.[0] === r && f.at[1] === c ? (f.hit ? "found" : "active") : has(f.seen, r, c) ? (g[r][c] === HOME ? "found" : "active") : undefined)), ...panel(f.lines)],
    article: [
      ["Ideja", `
        <p>${concept("pretraga-u-sirinu", "Pretraga u širinu")} obilazi polja po udaljenosti, pa je prvi dolazak do zgrade ujedno i najkraći. Jedna pretraga zato da tačan zbir za jedno polje. Ponovi se za sva, i uzme se najmanji.</p>`],
      ["Zašto se kroz zgradu ne ide", `
        <p>Kad se zgrada skine sa reda, sabere se i preskoči: njeni susedi se ne dodaju. Zato zgrada iza zgrade mora da se nađe drugim putem, ili se ne nađe uopšte.</p>`],
      ["Šta se radi uzalud", `
        <p>Dva susedna polja imaju putanje koje se razlikuju za najviše jedan korak. Ovo rešenje to ne koristi. Kad je zgrada samo jedna, odgovor je uvek 1 ili −1, a ono ipak pusti pretragu iz svakog polja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m² · n²)</b>: do m · n pretraga, svaka preko cele tabele. Za praznu tabelu 50 × 50 sa zgradama u uglovima to je oko 2.500 · 2.500, preko šest miliona skidanja sa reda.</p>
        <p><b>Memorija, O(m · n)</b>: red i spisak viđenih.</p>`],
      ["Detalji u Rustu", `
        <ul><li>U spisak viđenih se upisuje <b>redni broj pretrage</b>. Oznake prethodne pretrage time same prestanu da važe, pa se spisak ne briše.</li>
        <li>${code("y.wrapping_sub(1)")} na redu 0 daje ogroman broj, koji odbije ista provera kao i donju ivicu. Vidi ${concept("wrapping-add", "wrapping_add")}.</li>
        <li>Red je ${code("Vec")} i broj ${code("head")}. Između pretraga se samo isprazni, a memorija ostaje.</li></ul>`],
    ],
  };

  // ---------- 2. od svake zgrade ----------
  const fromHomes = {
    id: "od_zgrada", tab: "2. Od svake zgrade", name: "Od svake zgrade", file: "from_buildings", best: true, technique: ["Breadth-first search", "Pruning"], title: "Svaka zgrada pusti talas, a polja sabiraju", height: H,
    time: "O(m² · n²)", space: "O(m · n)",
    lead: "Pretraga kreće od zgrade i na svako polje doda broj koraka. Posle svih zgrada u polju stoji ceo zbir. Svaka sledeća zgrada ide samo kroz polja do kojih su stigle sve pre nje.",
    pro: "Pretraga ima samo koliko i zgrada, a odsečena polja ispadnu usput", con: "Kad zgrada ima na stotine, svaka ipak prelazi celu tabelu",
    why: [["Zašto je izabrano", "Posao je tačno broj zgrada puta broj polja, bez iznenađenja, i najkraće traje u najgorem slučaju."], ["Kada ne", "Kad je zgrada mnogo, a prepreka malo: tada je donja granica brža."]],
    frames({ g }) {
      const f = [], all = cells(g, HOME), land = cells(g, LAND), total = table(g, () => null), reached = table(g, (v) => (v === LAND ? 0 : -1));
      let best = null;
      const snap = (o) => f.push({ total: total.map((r) => [...r]), reached: reached.map((r) => [...r]), ...o });
      snap({ round: 0, lines: [homes(all.length), "talasa: 0"], hl: ["0 => reached[at] = 0,", "1 => buildings.push(at),"], say: `${all.length === 1 ? "Zgrada je jedna, pa će i pretraga biti jedna." : `Zgrada ima ${all.length}, pa će toliko biti i pretraga.`} Uz svako prazno polje se pamte dva broja: zbir koraka i <b>koliko je zgrada do njega stiglo</b>.` });
      let lostSaid = false;
      for (let i = 0; i < all.length; i++) {
        const home = all[i], brief = i > 2, waves = [];
        let layer = [home], count = 0;
        best = null;
        if (!brief) snap({ round: i, home, lines: [`${i + 1}. zgrada, ${spot(home)}`, "korak 0"], hl: ["queue.push(building);", "best = i32::MAX;"], say: `${i + 1}. zgrada je ${spot(home)}. ${i === 0 ? "Talas sme na svako prazno polje." : `Talas sme samo na polja do kojih ${i === 1 ? "je stigla prva" : `su stigle sve ${i} pre nje`}.`}${i === 1 ? " Najmanji zbir se traži ispočetka, jer dosadašnji zbirovi nisu potpuni." : ""}` });
        for (let d = 1; layer.length; d++) {
          const next = [];
          for (const p of layer) for (const [y, x] of around(p)) if (reached[y]?.[x] === i) { reached[y][x]++; total[y][x] = (total[y][x] ?? 0) + d; best = Math.min(best ?? Infinity, total[y][x]); next.push([y, x]); }
          count += next.length;
          if (next.length) {
            waves.push(...next);
            if (!brief) {
              const [r, c] = next[0], was = total[r][c] - d;
              snap({ round: i, home, on: next, lines: [`${i + 1}. zgrada, ${spot(home)}`, `korak ${d}`, `najmanji zbir: ${best}`], hl: ["if reached[next] == round {", "total[next] += steps;", "best = best.min(total[next]);"], say: i === 0 ? `Na ${steps(d)}: ${join(next.map(spot))}. ${next.length === 1 ? "Polje dobija" : "Polja dobijaju"} ${d}.` : `Na ${steps(d)}: ${join(next.map(spot))}. ${d === 1 ? `U polju ${spot([r, c])} je pisalo ${was}, a sada je ${was} + ${d} = ${total[r][c]}.` : `${next.length === 1 ? "Dodaje se" : "Svakom se dodaje"} ${d}.`}` });
            }
          }
          layer = next;
        }
        const lost = land.filter(([r, c]) => reached[r][c] === i);
        if (!count) {
          snap({ round: i, home, stuck: true, done: true, none: true, answer: -1, lines: ["odgovor: −1", `zgrada ${spot(home)} je odsečena`], hl: ["if queue.len() == 1 {", "return -1;"], say: `Talas zgrade ${spot(home)} nije stigao ni do jednog dozvoljenog polja. ${i ? "Nema dakle polja do kog stižu i ona i sve pre nje." : "Oko nje nema praznih polja."} Odgovor je −1, i ostale zgrade se ni ne gledaju.` });
          return f;
        }
        const tail = lost.length ? ` ${lost.length === 1 ? `Do polja ${spot(lost[0])} ova zgrada nije stigla` : `Do ${lost.length} polja ova zgrada nije stigla`}.${lostSaid ? "" : " <b>Takvo polje otpada zauvek</b>, i sledeći talasi ga ne diraju."}` : "";
        if (lost.length) lostSaid = true;
        if (brief) snap({ round: i + 1, home, on: waves, lines: [`${i + 1}. zgrada, ${spot(home)}`, `polja: ${count}`, `najmanji zbir: ${best}`], hl: ["for (round, &building) in (0..).zip(&buildings) {"], say: `${i + 1}. zgrada, ${spot(home)}: isti postupak, ${fields(count)}.${tail}` });
        else if (lost.length) snap({ round: i + 1, home, lines: [`${i + 1}. zgrada, ${spot(home)}`, `polja: ${count}`, `otpalo: ${lost.length}`], hl: ["reached[next] += 1;"], say: `Talas je obišao ${fields(count)}.${tail}` });
      }
      snap({ round: all.length, done: true, answer: best, lines: [`odgovor: ${best}`, searches(all.length)], hl: ["for (round, &building) in (0..).zip(&buildings) {"], say: `Svi zbirovi su potpuni. ${verdictSay(best, g)} Poseban prolaz kroz tabelu nije potreban: najmanji zbir je zapamćen tokom poslednjeg talasa.` });
      return f;
    },
    draw: (f, { g }) => [...grid(g, (r, c) => f.total[r][c], (r, c) => {
      if (f.home && f.home[0] === r && f.home[1] === c) return "active";
      if (g[r][c] !== LAND) return undefined;
      if (f.done && !f.none) return bestLook(g)(r, c);
      return has(f.on, r, c) ? "active" : f.reached[r][c] < f.round ? "ghost" : f.reached[r][c] > f.round || (f.round && f.reached[r][c] === f.round) ? "seen" : undefined;
    }), ...panel(f.lines)],
    article: [
      ["Ideja", `
        <p>Umesto da polje traži zgrade, zgrade traže polja. Jedna pretraga od zgrade daje udaljenost do <b>svih</b> polja odjednom. Svako polje je doda svom zbiru, i posle poslednje zgrade zbirovi su gotovi.</p>`],
      ["Zašto se sme ići samo kroz polja do kojih su svi stigli", `
        <p>Neka zgrada A nije stigla do polja p. Tada A nije stigla ni do jednog praznog polja iz kog se dolazi u p, jer bi odatle nastavila. Oko p je dakle cela oblast u kojoj odgovora nema, i sledeći talas u njoj nema šta da traži.</p>
        <p>Obrnuto, nijedan put koji treba ne prolazi kroz takvo polje: početak i kraj bi mu bili povezani sa p. Zato se preskakanjem nijedna udaljenost ne produži. To je ${concept("odsecanje", "odsecanje")} koje ne menja rezultat.</p>`],
      ["Jedan broj umesto dva spiska", `
        <p>Uobičajeno je da svaka pretraga ima svoj spisak viđenih, a da se posebno broji koliko je zgrada stiglo do polja. Ovde oba posla radi ${code("reached")}. Pre talasa zgrade broj k dozvoljena polja imaju baš vrednost k. Kad talas stigne, vrednost postane k + 1, pa drugi put više ne odgovara: polje je viđeno.</p>`],
      ["Zašto se pamti samo najmanji iz poslednjeg talasa", `
        <p>Zbir je potpun tek kad ga dopune sve zgrade. ${code("best")} se zato na početku svakog talasa vraća na najveći broj. Vrednost koja ostane posle poslednjeg gledala je samo polja do kojih su stigle sve.</p>`],
      ["Složenost", `
        <p><b>Vreme</b>: broj zgrada puta broj praznih polja. Kad je zgrada malo, to je skoro linearno. Najgore je kad je i jednih i drugih oko polovine, pa je granica <b>O(m² · n²)</b>. Za 50 × 50 to je najviše 1.250 · 1.250, oko 1,6 miliona polja.</p>
        <p><b>Memorija, O(m · n)</b>: zbirovi, brojači i red, tri niza od po najviše 52 · 51 člana.</p>`],
      ["Zamke", `
        <ul><li><b>Korak se broji po sloju.</b> Unutrašnja petlja ide do dužine reda <b>zatečene</b> na početku sloja. Polja dodata u međuvremenu pripadaju sledećem.</li>
        <li><b>Odsečena zgrada.</b> Ako talas ne stigne nikuda, odgovor je odmah −1. Bez te provere bi ostao najveći broj.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Okvir od −1 oko tabele zamenjuje proveru ivica, isto kao u zadatku ${problem("0286", "walls_and_gates", "286")}. Vrednost −1 nikad nije jednaka rednom broju zgrade.</li>
        <li>${code("let end = queue.len();")} zapamti kraj sloja pre nego što se u red išta doda. Red se ne prazni, nego ${code("head")} ide napred, pa je ${concept("while-let", "while let")} zamenjen sa dve obične petlje: spoljna ide po slojevima, a unutrašnja po poljima.</li>
        <li>${code("(0..).zip(&buildings)")} daje redni broj tipa ${code("i32")}, istog kao u ${code("reached")}. Sa ${concept("enumerate", "enumerate")} bi bio ${code("usize")}, pa bi trebalo pretvaranje. Vidi ${concept("zip", "zip")}.</li></ul>`],
    ],
  };

  // ---------- 3. donja granica ----------
  const lowerBound = {
    id: "granica", tab: "3. Donja granica", name: "Donja granica", file: "lower_bound", technique: ["Breadth-first search", "Pruning", "Counting"], title: "Prvo polje koje najviše obećava, i stani kad obećanja presahnu", height: H,
    time: "O(m² · n²)", space: "O(m · n)",
    lead: "Zbir bez prepreka se izračuna odmah, i pravi zbir nikad nije manji. Pretraga kreće iz polja sa najmanjom takvom granicom. Kad najmanja granica dostigne najbolji nađen zbir, ostala polja ne moraju ni da se gledaju.",
    pro: "Kad je zgrada mnogo, dovoljno je malo pretraga, i tada ubedljivo najbrže", con: "Kad prepreke teraju na zaobilazak, granica je preniska i skoro svako polje dođe na red",
    why: [["Prednost", "Broj pretraga ne zavisi od broja zgrada, nego od toga koliko granica pogađa."], ["Mana", "Brzina zavisi od rasporeda, i ne može se unapred obećati."]],
    frames({ g }) {
      const f = [], all = cells(g, HOME).length, land = cells(g, LAND), bound = table(g, (v, r, c) => (v === LAND ? straight(g, [r, c]) : Infinity)), out = table(g, () => null);
      let best = Infinity, round = 0;
      const snap = (o) => f.push({ bound: bound.map((r) => [...r]), out: out.map((r) => [...r]), ...o });
      snap({ lines: ["donje granice"], hl: ["bound[at] = row + col;"], say: `${land.length ? "U svakom praznom polju je zbir rastojanja do zgrada <b>kao da prepreka nema</b>. Pravi zbir je isti ili veći, jer prepreka put može samo da produži." : "Praznih polja nema, pa nema ni granica."}` });
      let raisedSaid = false, lostSaid = false;
      for (;;) {
        const [low, p] = land.map((q) => [bound[q[0]][q[1]], q]).reduce((x, y) => (y[0] < x[0] ? y : x), [Infinity, null]);
        if (low >= best) {
          const left = land.filter(([r, c]) => bound[r][c] < Infinity).length, ans = best === Infinity ? -1 : best;
          snap({ done: true, answer: ans, lines: [`odgovor: ${ans === -1 ? "−1" : ans}`, searches(round), `bez pretrage: ${left}`], hl: ["if low >= best {"], say: `${ans === -1 ? "Nijedno polje više ne dolazi u obzir. " : left ? `Najmanja preostala granica je ${low}, a najbolji zbir ${best}. Nijedno od ${left} ${plural(left, "preostalog polja", "preostala polja", "preostalih polja")} ne može da bude bolje, i <b>tu se staje</b>. ` : "Polja bez pretrage više nema. "}${verdictSay(ans, g)} ${plural(round, "Bila je", "Bile su", "Bilo je")} ${searches(round)}, a praznih polja ima ${land.length}.` });
          return f;
        }
        round++;
        if (round <= 2) snap({ at: p, lines: [`${round}. pretraga: ${spot(p)}`, `granica: ${low}`, `najbolje: ${best === Infinity ? "još nema" : best}`], hl: ["let (low, start) = (0..size).map(|at| (bound[at], at)).min().unwrap();"], say: `Najmanja granica je ${low}, u polju ${spot(p)}. ${round === 1 ? "Ako igde može da bude dobro, onda je to tu, pa pretraga kreće odatle." : best === Infinity ? "Nijedan pravi zbir još nije poznat, pa se nastavlja odatle." : `To je manje od najboljeg zbira, ${best}, pa mora da se proveri.`}` });
        const w = walk(g, p);
        if (w.homes.length < all) {
          const off = w.order.map((x) => x[0]).filter(([r, c]) => g[r][c] === LAND);
          for (const [r, c] of off) { bound[r][c] = Infinity; out[r][c] = "–"; }
          snap({ at: p, lines: [`${round}. pretraga: ${spot(p)}`, `zgrada nađeno: ${w.homes.length} od ${all}`, `otpalo: ${fields(off.length)}`], hl: ["if found < buildings {"], say: `Iz polja ${spot(p)} se ne stiže do svih zgrada. ${lostSaid ? "" : "Isto važi za svako polje do kog se odatle stiglo, jer su povezana. "}${off.length === 1 ? "Otpada samo ono." : `Otpada ih ${off.length} odjednom.`}` });
          lostSaid = true;
          continue;
        }
        const better = w.total < best, raised = [];
        best = Math.min(best, w.total);
        for (const [[r, c], d] of w.order) if (g[r][c] === LAND) { const v = w.total - all * d; if (v > bound[r][c] && bound[r][c] < Infinity && d) raised.push([[r, c], bound[r][c], v]); if (bound[r][c] < Infinity) bound[r][c] = Math.max(bound[r][c], v); }
        bound[p[0]][p[1]] = Infinity; out[p[0]][p[1]] = w.total;
        const [q, was, now] = raised[0] ?? [];
        snap({ at: p, hit: better, raised: raised.map((x) => x[0]), lines: [`${round}. pretraga: ${spot(p)}`, `pravi zbir: ${w.total}`, `najbolje: ${best}`, ...(raised.length ? [`podignutih granica: ${raised.length}`] : [])], hl: ["best = best.min(total);", ...(raised.length ? ["bound[at] = bound[at].max(total - buildings * steps);"] : [])],
          say: `Pravi zbir za ${spot(p)} je ${w.total}${w.total === low ? ", tačno koliko je granica i rekla" : `, a granica je bila ${low}`}.${better ? " To je najbolje do sada." : ""}${raised.length ? ` ${raised.length === 1 ? "Uz to se podiže jedna granica" : `Uz to se podiže ${raised.length} ${plural(raised.length, "granica", "granice", "granica")}`}: u ${spot(q)} sa ${was} na ${now}.${raisedSaid ? "" : ` Jedan korak može da smanji udaljenost do svake zgrade najviše za 1, dakle zbir najviše za ${all}.`}` : ""}` });
        if (raised.length) raisedSaid = true;
      }
    },
    draw: (f, { g }) => [...grid(g, (r, c) => f.out[r][c] ?? (f.bound[r][c] === Infinity ? null : f.bound[r][c]), (r, c) => {
      if (g[r][c] !== LAND) return undefined;
      if (f.at && f.at[0] === r && f.at[1] === c) return f.hit ? "found" : "active";
      if (f.done && f.out[r][c] === f.answer) return "found";
      return has(f.raised, r, c) ? "compare" : f.out[r][c] === "–" ? "ghost" : f.out[r][c] != null ? "seen" : undefined;
    }), ...panel(f.lines), mark.text("legend", X, Y + 5 * P + 20, "prazno polje: donja granica; posle pretrage: pravi zbir", { cls: "label", size: 13 })],
    article: [
      ["Ideja", `
        <p>Prvo rešenje pusti pretragu iz svakog polja. Mnoga od njih su očigledno loša: ćošak tabele daleko od svih zgrada ne može da bude odgovor. Da bi se to znalo bez pretrage, treba broj koji sigurno nije veći od pravog zbira.</p>
        <p>Takav broj je zbir bez prepreka, isti kao u zadatku ${problem("0296", "best_meeting_point", "Best Meeting Point")}. On se rastavlja na redove i kolone, pa se za celu tabelu izračuna odjednom.</p>`],
      ["Zašto je tačno", `
        <p>Polja se uzimaju po granici, od najmanje. Kad je najmanja preostala granica bar jednaka najboljem nađenom zbiru, pravi zbirovi svih preostalih su takođe bar toliki. Zato se staje, a nijedno bolje polje nije promaklo.</p>`],
      ["Druga granica, iz već urađene pretrage", `
        <p>Neka je zbir u polju p jednak T, a polje q je na d koraka od njega. Iz p se do svake zgrade stiže za najviše d koraka više nego iz q: prvo do q, pa odatle. Zato je zbir u q bar T − d · b, gde je b broj zgrada. To važi i kad su prepreke velike, pa popravi granicu baš tamo gde je prva slaba.</p>`],
      ["Kada je loše", `
        <p>Zgrade u dva suprotna ugla, a između njih dva zida koja teraju s jednog kraja na drugi. Zbir bez prepreka je tada isti za sva polja i ne razlikuje ništa. Druga granica sa samo dve zgrade popušta za 2 po koraku, pa ne pomaže ni ona. Pretraga krene skoro iz svakog polja, kao u prvom rešenju. Taj raspored je u merenju nazvan „zaobilazak“, a manji je među ponuđenim primerima.</p>`],
      ["Složenost", `
        <p><b>Vreme</b>: broj pretraga puta broj polja, u najgorem slučaju <b>O(m² · n²)</b>. Na slučajnim tabelama 50 × 50 je prebrojano, u proseku: sa 100 zgrada i 10 % prepreka 46 pretraga, dakle manje nego zgrada, a sa 4 zgrade i 20 % prepreka 80, dvadeset puta više nego zgrada.</p>
        <p><b>Memorija, O(m · n).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Najmanja granica se traži običnim prolazom kroz niz. ${concept("binaryheap", "Hip")} se ne isplati: prolaz je mali prema pretrazi koja za njim sledi, a granice se uz to menjaju.</li>
        <li>${code("(bound[at], at)")} je par, pa ${code("min()")} poredi prvo granicu, a jednake razdvoji mesto.</li>
        <li>${code("for round in 1..")} je petlja bez kraja koja usput broji. Izlazi se samo kroz ${code("break")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 317, title: "Shortest Distance from All Buildings", difficulty: "Teško", url: "https://leetcode.com/problems/shortest-distance-from-all-buildings/",
    meta: {
      date: "2026-12-25",
      card: "najmanje-koraka",
      summary: "Nađi prazno polje sa najmanjim zbirom najkraćih puteva do svih zgrada, zaobilazeći prepreke.",
      topics: ["Graph", "Grid traversal", "Matrix"],
      techniques: ["Breadth-first search", "Brute force", "Counting", "Pruning"],
      structures: ["Matrix", "Vec"],
      rust: ["enumerate", "i32::MIN and i32::MAX", "match", "sum and product", "while let", "with_capacity", "wrapping_add", "zip"],
    },
    input: {
      fields: [{ id: "g", label: "redovi: . prazno, Z zgrada, # prepreka", size: 40 }],
      presets: [
        { label: "Prepreke i odsečeno polje", values: { g: "..Z## .#... ...#. ..##. .Z.Z." } },
        { label: "LeetCode 1", values: { g: "Z.#.Z ..... ..Z.." } },
        { label: "Zaobilazak: granica ne pomaže", values: { g: "Z...... ######. ....... .###### ......Z" } },
        { label: "Mnogo zgrada, prava ulica", values: { g: "ZZZZZZZ ....... ZZZZZZZ" } },
        { label: "Zgrada zatvara put", values: { g: ".Z.Z." } },
        { label: "Nema odgovora", values: { g: "Z.#.Z ..#.." } },
        { label: "Samo zgrada", values: { g: "Z" } },
      ],
      parse(q) {
        const rows = q.g.trim().toUpperCase().split(/[\s,;/]+/).filter(Boolean);
        if (!rows.length) throw new Error("tabela: treba bar jedan red.");
        if (rows.some((r) => !/^[.#Z]+$/.test(r))) throw new Error("tabela: svaki red je niz znakova . (prazno), Z (zgrada) i # (prepreka).");
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("tabela: svi redovi moraju da budu jednako dugi.");
        if (rows.length > MAX_R || rows[0].length > MAX_C) throw new Error(`tabela: za prikaz treba najviše ${MAX_R} redova i ${MAX_C} kolona.`);
        if (!rows.some((r) => r.includes("Z"))) throw new Error("tabela: treba bar jedna zgrada.");
        return { g: rows.map((r) => [...r].map((x) => ({ ".": LAND, Z: HOME, "#": WALL })[x])) };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), rows = 1 + r(MAX_R), cols = 1 + r(MAX_C), wall = rnd() * 0.35, home = rnd() * 0.35;
        const g = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (rnd() < wall ? WALL : rnd() < home ? HOME : LAND)));
        g[r(rows)][r(cols)] = HOME;
        return { g };
      },
      valid: ({ g }, ans) => ans === smallest(sums(g)),
    },
    scenes: [task, fromLand, fromHomes, lowerBound],
    compare: {
      nLabel: "strana tabele",
      layouts: [["few", "4 zgrade, 20 % prepreka"], ["many", "20 % zgrada, 10 % prepreka"], ["streets", "ulice između zgrada"], ["detour", "zaobilazak, 2 zgrade"]],
      race: [5, 10, 25, 50],
      benchNote: "Tabela je n × n. Medijana 9 merenja, <code>cargo run --release</code>, Intel i7-3930K. Prva dva rasporeda su slučajna, i svaki poziv u grupi dobija drugačiju tabelu; druga dva su za svako n po jedna. Kod slučajnih je sve van najveće povezane oblasti pretvoreno u prepreke, pa odgovor uvek postoji. Pravljenje tabele se ne meri.",
      verdictTitle: "Izabrano: od svake zgrade",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { from_land: "iz svakog polja", lower_bound: "donja granica" }, kinds = { few: "4 zgrade", many: "20 % zgrada", streets: "ulice", detour: "zaobilazak" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.from_buildings * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.from_buildings)}`)));
        const worst = (k) => Math.max(...Object.keys(kinds).map((l) => at(l, 50)[k]));
        const w = at("few", 50), s = at("streets", 50), d = at("detour", 50), m = at("many", 50);
        return `<p>Sva tri rešenja imaju istu granicu u najgorem slučaju, pa odlučuje merenje. Za tabelu 50 × 50, najveću po zadatku, najgori od četiri rasporeda izabranom uzme ${t(worst("from_buildings"))}, donjoj granici ${t(worst("lower_bound"))}, a pretrazi iz svakog polja ${t(worst("from_land"))}.</p>
        <ul><li><b>Zašto ne iz svakog polja:</b> sa 4 zgrade traje ${t(w.from_land)} prema ${t(w.from_buildings)}, dakle ${x(w.from_land, w.from_buildings)} puta duže. Sporije je i kad je zgrada mnogo: ${x(m.from_land, m.from_buildings)} puta.</li>
        <li><b>Zašto ne donja granica:</b> sa 4 zgrade je ${x(w.lower_bound, w.from_buildings)} puta sporija, a kod zaobilaska, gde granica ništa ne odbaci, ${t(d.lower_bound)} prema ${t(d.from_buildings)}, ili ${x(d.lower_bound, d.from_buildings)} puta.</li>
        <li><b>Gde donja granica pobeđuje:</b> kad je zgrada mnogo. Sa 20 % zgrada je ${x(m.from_buildings, m.lower_bound)} puta brža, a na ulicama ${x(s.from_buildings, s.lower_bound)} puta.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Koliko pretraga", `
          <table><thead><tr><th>rešenje</th><th>broj pretraga</th><th>od čega zavisi</th></tr></thead><tbody>
          <tr><td>iz svakog polja</td><td>koliko i praznih polja</td><td>od veličine tabele</td></tr>
          <tr><td>od svake zgrade</td><td>koliko i zgrada</td><td>od ulaza, i zna se unapred</td></tr>
          <tr><td>donja granica</td><td>od jedne do svih praznih polja</td><td>od toga koliko prepreke kvare granicu</td></tr></tbody></table>
          <p>Jedna pretraga u sva tri košta približno isto, jednu tabelu. Zato je broj pretraga skoro cela priča.</p>`],
        ["Zašto je izabrano ono koje ponekad gubi", `
          <p>Donja granica ume da bude mnogo brža, ali ume da bude i mnogo sporija. Izabrano ima posao koji je tačno proizvod broja zgrada i broja polja, i nijedan raspored ga ne može iznenaditi. Kad zgrada ima malo, a to je obično i smisao ovakvog pitanja, ono je i najbrže. Uz to je znatno kraće od donje granice.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Malo zgrada, bilo kakve prepreke:</b> od svake zgrade.</li>
          <li><b>Na stotine zgrada, a prepreka malo:</b> donja granica.</li>
          <li><b>Raspored se ne zna:</b> može i oboje. Ako je zgrada malo, kreni od njih; inače od polja, po granici. Kod je dvaput duži, pa se ovde nije isplatio.</li>
          <li><b>Bez ijedne prepreke, i kroz zgrade sme da se ide:</b> nijedno, nego medijana po redovima i kolonama.</li>
          <li><b>Koraci nemaju istu cenu:</b> umesto pretrage u širinu ide ${concept("dajkstrin-algoritam", "Dajkstrin algoritam")}, a sve ostalo je isto.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Od svake zgrade, sa posebnim spiskom viđenih i brojem zgrada po polju.</b> Najčešći oblik ovog rešenja. Radi isto, ali svaki talas ide i kroz polja koja su već otpala.</li>
          <li><b>Do 64 zgrade u jednoj pretrazi</b>, svaka sa svojim bitom u jednom broju. Talasi koji idu istim poljem spoje se u jednu operaciju. U probnom merenju je bilo malo brže samo kad je zgrada mnogo i razbacane su, a sporije kad ih je malo i u dugačkim hodnicima, jer se tada talasi ne poklapaju.</li>
          <li><b>Pretraga u dubinu.</b> Ne daje najkraće puteve, pa bi isto polje morala da popravlja više puta.</li>
          <li><b>Najkraći putevi između svih parova</b> (${concept("graf", "graf")} sa 2.500 čvorova). Računa mnogo više nego što se pita, a za vreme n³ po broju polja bi trebalo preko petnaest milijardi koraka.</li></ul>`],
      ],
    },
  });
})();
