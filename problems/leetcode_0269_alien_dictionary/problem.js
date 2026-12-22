// Alien Dictionary: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const all = (xs, state) => Object.fromEntries(xs.map((v) => [v, state]));
  const ruleCount = (n) => `${n} ${plural(n, "pravilo", "pravila", "pravila")}`;
  const letterCount = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;

  // ---------- reči i pravila ----------
  const MAX_W = 6, MAX_L = 5, MAX_C = 8;
  const lettersOf = (words) => [...new Set(words.join(""))].sort();
  /** Šta par reči govori: { at, a, b } je pravilo „a pre b“, bad znači da je duža ispred svog početka. */
  function compare(x, y) {
    const at = range(Math.min(x.length, y.length)).find((k) => x[k] !== y[k]);
    return at == null ? { bad: x.length > y.length, same: x === y } : { at, a: x[at], b: y[at] };
  }
  const neighbours = (words) => range(words.length - 1).map((i) => ({ i, j: i + 1, ...compare(words[i], words[i + 1]) }));
  const name = (r) => `${r.a}>${r.b}`;
  const distinct = (rules) => [...new Map(rules.filter((r) => r.a).map((r) => [name(r), [r.a, r.b]])).values()];

  /** Broj ispravnih redova: za svaki skup već poređanih slova, na koliko se načina do njega stiže. Nula: nema ga. */
  function countOrders(words) {
    const pairs = range(words.length).flatMap((j) => range(j).map((i) => compare(words[i], words[j])));
    if (pairs.some((r) => r.bad)) return 0;
    const letters = lettersOf(words), n = letters.length, rules = distinct(pairs).map((r) => r.map((c) => letters.indexOf(c))), ways = Array(1 << n).fill(0);
    ways[0] = 1;
    for (let set = 0; set < 1 << n; set++) for (let c = 0; c < n; c++) if (!(set >> c & 1) && rules.every(([a, b]) => b !== c || set >> a & 1)) ways[set | 1 << c] += ways[set];
    return ways.at(-1);
  }

  // ---------- graf ----------
  function cost(at, arrows) {
    let sum = 0;
    const side = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    arrows.forEach(([b, a], i) => {
      const p = at[b], q = at[a], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
      sum += len / 60 + (dx <= 0 ? 14 : 0);
      at.forEach((c, v) => {
        if (v === a || v === b) return;
        const t = Math.max(0, Math.min(1, ((c[0] - p[0]) * dx + (c[1] - p[1]) * dy) / (len * len)));
        if (Math.hypot(p[0] + t * dx - c[0], p[1] + t * dy - c[1]) < 34) sum += 1000;
      });
      for (const [d, c] of arrows.slice(i + 1)) {
        if ([d, c].includes(a) || [d, c].includes(b)) continue;
        if (side(p, q, at[d]) !== side(p, q, at[c]) && side(at[d], at[c], p) !== side(at[d], at[c], q)) sum += 25;
      }
    });
    return sum;
  }
  /** Mesta slova desno od reči: nasumične zamene dok se raspored popravlja. Isti ulaz uvek daje istu sliku. */
  const placed = new Map(), MX = 500, MY = 136;
  function place(letters, rules) {
    const id = JSON.stringify([letters, rules]);
    if (placed.has(id)) return placed.get(id);
    const n = letters.length, arrows = rules.map((r) => r.map((c) => letters.indexOf(c))), spots = [];
    for (let c = 0; c < 5; c++) for (let r = 0; r < 4; r++) spots.push([290 + c * 105, 40 + r * 54 + (c % 2) * 27]);
    let seed = 7, best = null, low = Infinity;
    const rnd = (k) => (seed = (seed * 48271) % 2147483647) % k;
    for (let round = 0; round < 3; round++) {
      const taken = Array(spots.length).fill(-1), where = [];
      for (let v = 0; v < n; v++) { let s = round ? rnd(spots.length) : v * 2 + 1; while (taken[s] >= 0) s = (s + 1) % spots.length; taken[s] = v; where[v] = s; }
      const score = () => cost(where.map((s) => spots[s]), arrows) + where.reduce((sum, s) => sum + Math.abs(spots[s][1] - MY) / 400 + Math.abs(spots[s][0] - MX) / 900, 0);
      let now = score();
      for (let k = 0; k < 450; k++) {
        const v = rnd(n), s = rnd(spots.length), old = where[v], other = taken[s];
        if (s === old) continue;
        const move = (x, y) => { taken[old] = x; taken[s] = y; if (x >= 0) where[x] = old; where[y] = s; };
        move(other, v);
        const next = score();
        if (next <= now) now = next; else { taken[old] = v; taken[s] = other; where[v] = old; if (other >= 0) where[other] = s; }
      }
      if (now < low) { low = now; best = where.map((s) => spots[s]); }
    }
    // Krug kao krajnja mera: kod osam temena nijedna tetiva ne prolazi kroz treće.
    if (low >= 1000) best = best.map((_, v) => [MX + 106 * Math.cos((2 * Math.PI * v) / n), MY + 106 * Math.sin((2 * Math.PI * v) / n)]);
    placed.set(id, best);
    return best;
  }
  /** Graf slova. `known` su pravila za crtanje, `es["a>b"]` njihovo stanje, a raspored je uvek za sva pravila. */
  function graph(letters, rules, known, st = {}, es = {}) {
    const at = place(letters, rules), has = new Set(known.map((r) => r.join(">"))), out = [];
    for (const [a, b] of known) {
      const [x1, y1] = at[letters.indexOf(a)], [x2, y2] = at[letters.indexOf(b)], len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      // Dva suprotna pravila: dve uporedne strelice, a ne jedna preko druge.
      const s = has.has(`${b}>${a}`) ? 7 : 0, r = Math.sqrt(23 * 23 - s * s);
      out.push(mark.link(`e${a}>${b}`, x1 + ux * r - uy * s, y1 + uy * r + ux * s, x2 - ux * r - uy * s, y2 - uy * r + ux * s, { arrow: true, state: es[`${a}>${b}`] ?? "idle" }));
    }
    letters.forEach((c, v) => out.push(mark.cell("n" + c, at[v][0] - 20, at[v][1] - 20, 40, 40, c, { round: true, size: 18, state: st[c] ?? "idle" })));
    return out;
  }
  /** Reči jedna ispod druge. `look(i, k)` je stanje slova k u reči i. */
  const wordRows = (words, look = () => "idle") => words.flatMap((w, i) => [...w].map((c, k) => mark.cell(`w${i}_${k}`, 40 + k * 32, 24 + i * 38, 30, 30, c, { size: 16, state: look(i, k) ?? "idle" })));
  /** Istakni dve reči: zajednički početak, pa slova na kojima se razlikuju; ostatak ne govori ništa. */
  const pairLook = (r) => (i, k) => (!r || (i !== r.i && i !== r.j) ? "dim" : r.at == null ? (r.bad ? "compare" : "seen") : k < r.at ? "seen" : k === r.at ? "active" : "ghost");
  const SX = 240;
  /** Red polja sa natpisom levo. Ključ polja je slovo, pa se isto polje seli kroz kadrove. */
  const strip = (key, y, label, items, empty = "prazno") => [mark.text("t" + key, SX - 16, y + 21, label, { anchor: "end", cls: "label", size: 14 }),
    ...(items.length ? items.map(([c, state], i) => mark.cell(key + c, SX + i * 48, y, 42, 32, c, { size: 16, state })) : [mark.text("x" + key, SX, y + 21, empty, { cls: "label", size: 13 })])];
  const note = (y, t) => mark.text("note", 380, y, t, { anchor: "middle", cls: "strong", size: 16 });
  const tell = (words, r) => (r.at != null ? `„${words[r.i]}“ je ispred „${words[r.j]}“, a prvi put se razlikuju na ${r.at + 1}. mestu: <b>${r.a} pre ${r.b}</b>.` : r.bad ? `„${words[r.j]}“ je početak reči „${words[r.i]}“, a stoji posle nje.` : r.same ? `Reč „${words[r.i]}“ se ponavlja, pa ne govori ništa.` : `„${words[r.i]}“ je početak reči „${words[r.j]}“ i stoji ispred nje, kako i treba. O slovima to ne govori ništa.`);

  /** Red slova: uvek najmanje (ili najveće) slobodno slovo. */
  function greedy(letters, rules, last = false) {
    const left = [...letters], order = [];
    for (;;) {
      const free = left.filter((c) => !rules.some(([a, b]) => b === c && left.includes(a)));
      if (!free.length) return { order, left };
      const c = free.at(last ? -1 : 0);
      left.splice(left.indexOf(c), 1); order.push(c);
    }
  }
  /** Jedan krug među preostalim slovima, redom strelica. */
  function ringIn(left, rules) {
    const way = [left[0]];
    for (;;) { const [a] = rules.find(([x, y]) => y === way.at(-1) && left.includes(x)); if (way.includes(a)) return way.slice(way.indexOf(a)).reverse(); way.push(a); }
  }
  const around = (ring) => Object.fromEntries(ring.map((c, i) => [`${c}>${ring[(i + 1) % ring.length]}`, "compare"]));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dve susedne reči daju najviše jedno pravilo", height: 350,
    lead: "Reči su uređene kao u rečniku, ali po nepoznatoj azbuci. Treba vratiti bilo koji red slova koji se slaže sa tim spiskom, ili prazan tekst ako takvog nema.",
    frames({ words }) {
      const letters = lettersOf(words), near = neighbours(words), rules = distinct(near), f = [], total = countOrders(words), bad = near.find((r) => r.bad);
      const snap = (o) => f.push({ known: [], st: {}, es: {}, order: null, ...o });
      snap({ note: `reči: ${words.length}, različitih slova: ${letters.length}`, say: `${words.length === 1 ? "Data je jedna reč" : `Odozgo nadole su reči koje bi trebalo da su uređene`}. Sadrže ${letterCount(letters.length)}: ${letters.join(", ")}. Red kojim su ovde nabrojana je naš, a ne njihov.` });
      const first = near.find((r) => r.at != null);
      if (first) {
        snap({ pair: first, known: [[first.a, first.b]], es: { [name(first)]: "active" }, st: { [first.a]: "active", [first.b]: "active" }, note: `${first.a} pre ${first.b}`, say: `${tell(words, first)} ${first.at ? "Slova ispred tog mesta su ista, pa red reči od njih ne zavisi." : ""} Slova <b>iza</b> tog mesta takođe ne govore ništa: poređenje se završilo pre njih.` });
      }
      if (bad) {
        snap({ pair: bad, known: rules, answer: "", note: "red ne postoji", say: `${tell(words, bad)} U svakom rečniku kraća reč ide ispred duže koja njome počinje, bez obzira na azbuku. <b>Nijedan red slova ovo ne može da opravda</b>, pa se vraća prazan tekst. Kruga među pravilima pri tome ne mora da bude.` });
        return f;
      }
      const twice = near.filter((r) => r.a).length - rules.length;
      if (words.length > 1) snap({ marks: near, known: rules, note: `susednih parova: ${near.length}, različitih pravila: ${rules.length}`, say: `Isto se uradi za svaki par susednih reči. ${near.length} ${plural(near.length, "par daje", "para daju", "parova daje")} ${ruleCount(rules.length)}${twice ? `, jer se ${plural(twice, "jedno ponavlja", "neka ponavljaju", "neka ponavljaju")}` : ""}. Strelica ide od slova koje je ranije. Tako je od rečnika ostao ${concept("graf", "graf")}.` });
      if (!total) {
        const { left } = greedy(letters, rules), ring = ringIn(left, rules);
        snap({ known: rules, st: all(ring, "compare"), es: around(ring), answer: "", note: `krug: ${[...ring, ring[0]].join(" → ")}`, say: `${[...ring, ring[0]].join(" pre ")}: slovo bi moralo da bude ispred samog sebe. Reči protivreče jedna drugoj, i vraća se <b>prazan tekst</b>.` });
        return f;
      }
      const { order } = greedy(letters, rules), other = greedy(letters, rules, true).order, alone = letters.filter((c) => !rules.flat().includes(c));
      if (alone.length) snap({ known: rules, st: all(alone, "compare"), note: `bez pravila: ${alone.join(", ")}`, say: `${alone.length === 1 ? `Slovo ${alone[0]} nije ni u jednom pravilu` : `Slova ${join(alone)} nisu ni u jednom pravilu`}. ${alone.length === 1 ? "Može da stoji bilo gde, ali u odgovoru <b>mora da bude</b>" : "Mogu da stoje bilo gde, ali u odgovoru <b>moraju da budu</b>"}. Ko slova skuplja samo iz pravila, ovde pogreši.` });
      snap({ known: rules, order, st: all(letters, "found"), note: total === 1 ? "jedini ispravan red" : "jedan ispravan red", ...(total === 1 ? { answer: order.join("") } : {}), say: `Red ${order.join(", ")} poštuje svako pravilo${rules.length ? ": svaka strelica u njemu ide udesno" : ", jer ih nema"}. ${total === 1 ? "Drugog takvog nema, i to je odgovor." : ""}` });
      if (total > 1) snap({ known: rules, order: other, st: all(letters, "found"), note: `ispravnih redova: ${total.toLocaleString("sr-Latn")}`, answer: other.join(""), say: `I ${other.join(", ")} je dobar. Ispravnih redova je ${total.toLocaleString("sr-Latn")}, a zadatak prihvata svaki. Zato rešenja ispod smeju da vrate različite odgovore.` });
      return f;
    },
    draw(f, { words }) {
      const letters = lettersOf(words), look = f.marks ? (i, k) => (f.marks.some((r) => r.at === k && (r.i === i || r.j === i)) ? "active" : "idle") : f.pair ? pairLook(f.pair) : undefined;
      return [...wordRows(words, look), ...graph(letters, distinct(neighbours(words)), f.known, f.st, f.es), ...(f.order ? strip("o", 272, "red slova", f.order.map((c) => [c, "found"])) : []), note(332, f.note)];
    },
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>["wrt", "wrf", "er", "ett", "rftt"]  -> "wertf"
["z", "x"]                           -> "zx"
["z", "x", "z"]                      -> ""</pre>
        <p>U trećem primeru prve dve reči kažu da je z pre x, a druge dve da je x pre z.</p>`],
      ["Kako se porede dve reči", `
        <p>Uređenje je ${concept("leksikografski-poredak", "leksikografsko")}: traži se prvo mesto na kom se reči razlikuju, i samo ono odlučuje. Ako takvog mesta nema, jedna je početak druge, i kraća ide prva.</p>
        <p>Zato par reči daje <b>najviše jedno</b> pravilo o slovima. Iz „wrt“ pre „wrf“ sledi t pre f, i ništa o w i r.</p>`],
      ["Zašto su dovoljne susedne reči", `
        <p>Ako je prva reč ispred druge, a druga ispred treće, onda je i prva ispred treće. Red slova uz koji je svaki susedni par ispravan zato uređuje ceo spisak, i svaki udaljeni par. Udaljeni par može da da pravilo koje među susednima nije zapisano, ali ono uvek već sledi iz njih.</p>
        <p>Isto važi i za reč koja stoji posle svog produžetka. Ako se to dogodi kod udaljenih reči, na primer „abc“, „x“, „ab“, susedni parovi daju krug.</p>`],
      ["Od pravila do odgovora", `
        <p>Pravilo „a pre b“ je strelica. Traži se red u kom sve strelice idu udesno, dakle ${concept("topolosko-sortiranje", "topološki redosled")}. To je zadatak ${problem("0210", "course_schedule_2", "Course Schedule II")}. Novo je samo to što strelice niko ne daje, nego treba da se pročitaju iz reči.</p>`],
      ["Zamke", `
        <ul><li><b>Reč iza koje dolazi njen početak</b>, kao „abc“ pa „ab“. Pravila nema, kruga nema, a odgovor je ipak prazan tekst.</li>
        <li><b>Slova bez ijednog pravila</b> moraju u odgovor. Kod jedne jedine reči su takva sva.</li>
        <li><b>Više pravila iz istog para.</b> Posle prve razlike se staje. Iz „ba“ pre „ad“ sledi b pre a, a ne i a pre d.</li>
        <li><b>Isto pravilo više puta.</b> Ako se broji koliko slova neko čeka, ponovljeno pravilo ne sme da se uračuna dvaput, osim ako se dvaput i skida.</li>
        <li><b>Više ispravnih odgovora.</b> Test ne sme da poredi sa jednim tekstom.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Reči je od 1 do 100, a svaka ima od 1 do 100 malih engleskih slova.</li>
        <li>Da je spisak zaista uređen po nekoj azbuci se <b>ne</b> obećava. Tada se vraća prazan tekst.</li></ul>`],
    ],
  };

  // ---------- 1. svaki par ----------
  const allPairs = {
    id: "svi-parovi", tab: "1. Svaki par reči", name: "Svaki par reči", file: "all_pairs", title: "Uporedi svaku reč sa svim ranijim", height: 350,
    time: "O(n² · L)", space: "O(σ)",
    lead: "Bez razmišljanja o tome koji su parovi potrebni: uporedi svake dve reči i zapiši pravilo. Zatim ređaj slova tako što se svaki put uzme prvo koje ne čeka nijedno preostalo.",
    pro: "Ne traži zaključak da su susedne reči dovoljne, a ređanje slova je samo jedna petlja", con: "Parova ima skoro n²/2, a pravila koja donesu već slede iz susednih",
    why: [["Prednost", "Od više mogućih daje uvek onaj koji je prvi po našoj azbuci, pa je odgovor predvidiv."], ["Mana", "Za 100 reči poredi 4.950 parova umesto 99."]],
    frames({ words }) {
      const letters = lettersOf(words), f = [], known = [], sure = new Set(distinct(neighbours(words)).map((r) => r.join(">")));
      let compared = 0;
      const snap = (o) => f.push({ known: known.map((r) => [...r]), st: {}, es: {}, order: [], compared, ...o });
      snap({ note: `slova: ${letters.join(", ")}`, hl: ["letters |= 1 << (byte - b'a');"], say: `Prvo se skupe sva slova iz svih reči. Skup je jedan broj od 32 bita, po jedan bit za svako slovo. Tako ni slovo bez pravila neće nedostajati.` });
      let extra = 0;
      for (let j = 1; j < words.length; j++) {
        const fresh = [], lines = [], hot = new Map();
        for (let i = 0; i < j; i++) {
          const r = { i, j, ...compare(words[i], words[j]) };
          compared++;
          if (r.bad) {
            snap({ pair: r, note: `parova: ${compared}`, answer: "", hl: ["None if earlier.len() > later.len() => return String::new(),"], say: `${tell(words, r)} Kraća bi morala da bude ispred, kakva god da je azbuka. Vraća se <b>prazan tekst</b>.` });
            return f;
          }
          if (r.at == null) { lines.push(`„${words[i]}“ ništa`); continue; }
          hot.set(`${i}_${r.at}`, true); hot.set(`${j}_${r.at}`, true);
          lines.push(`„${words[i]}“ ${r.a} pre ${r.b}`);
          if (!known.some((x) => x.join(">") === name(r))) { known.push([r.a, r.b]); fresh.push(name(r)); }
        }
        const more = fresh.filter((x) => !sure.has(x));
        snap({ row: j, hot: [...hot.keys()], es: all(fresh, "active"), note: `parova: ${compared}, pravila: ${known.length}`, hl: ["for earlier in &words[..i] {", "before[usize::from(b - b'a')] |= 1 << (a - b'a');"],
          say: `Reč „${words[j]}“ prema ${j === 1 ? "prethodnoj" : "svim ranijim"}: ${lines.join("; ")}. ${fresh.length ? `${plural(fresh.length, "Novo je", "Nova su", "Novih je")} ${fresh.length}.` : "Ništa novo."} ${more.length && !extra++ ? `Pravilo ${more[0].replace(">", " pre ")} daju samo reči koje nisu susedne. Ipak ne donosi ništa: <b>već sledi iz ostalih</b>.` : ""}` });
      }
      const order = [], left = [...letters];
      while (left.length) {
        const free = left.filter((c) => !known.some(([a, b]) => b === c && left.includes(a)));
        if (!free.length) {
          const ring = ringIn(left, known);
          snap({ order: [...order], picking: true, dead: true, st: { ...all(order, "dim"), ...all(left, "seen"), ...all(ring, "compare") }, es: around(ring), note: `krug: ${[...ring, ring[0]].join(" → ")}`, answer: "", hl: ["let Some(c) = free else {"], say: `Svako od preostalih slova (${left.join(", ")}) čeka neko koje je takođe preostalo. Pravila su u krugu, i vraća se <b>prazan tekst</b>, a ne ono što je dotle poređano.` });
          return f;
        }
        const c = free[0];
        snap({ order: [...order, c], picking: true, now: c, st: { ...all(order, "dim"), ...all(free, "compare"), [c]: "active" }, es: Object.fromEntries(known.filter(([a]) => order.includes(a)).map((r) => [r.join(">"), "ghost"])), note: `slobodna: ${free.join(", ")}`, hl: ["let free = rest.find(|&c| before[usize::from(c)] & waiting == 0);", "order.push(char::from(b'a' + c));"],
          say: `${free.length === 1 ? `Od preostalih je slobodno samo ${c}` : `Slobodna su ${join(free)}: ne čekaju nijedno preostalo. Uzima se prvo, ${c}`}.${order.length ? "" : " Provera je jedna operacija nad dva skupa: ko mora pre njega, i ko još nije poređan."}` });
        order.push(c); left.splice(left.indexOf(c), 1);
      }
      snap({ order: [...order], picking: true, over: true, st: all(letters, "found"), note: `parova: ${compared}, a susednih je ${words.length - 1}`, answer: order.join(""), hl: ["while waiting != 0 {"], say: `Poređana su sva slova: <b>${order.join("")}</b>. ${compared > words.length - 1 ? `Za to je upoređeno ${compared} ${plural(compared, "par", "para", "parova")} reči, a ${plural(words.length - 1, "bio je dovoljan", "bila su dovoljna", "bilo je dovoljno")} ${words.length - 1}.` : ""}` });
      return f;
    },
    draw(f, { words }) {
      const letters = lettersOf(words), rules = distinct(range(words.length).flatMap((j) => range(j).map((i) => compare(words[i], words[j]))));
      const look = f.pair ? pairLook(f.pair) : f.row != null ? (i, k) => (f.hot.includes(`${i}_${k}`) ? (i === f.row ? "active" : "compare") : i > f.row ? "dim" : "idle") : f.picking ? () => "dim" : undefined;
      return [...wordRows(words, look), ...graph(letters, rules, f.known, f.st, f.es), ...strip("o", 272, f.dead ? "odbačeno" : "red slova", f.order.map((c) => [c, f.dead ? "dim" : f.over || c === f.now ? "found" : "seen"])), note(332, f.note)];
    },
    article: [
      ["Ideja", `
        <p>${concept("gruba-sila", "Gruba sila")} u prvom delu: svaki par reči je jedan podatak, pa neka se pročitaju svi. Drugi deo je ${concept("ponavljanje-prolaza", "ponavljanje prolaza")} kroz azbuku.</p>`],
      ["Zašto je tačno", `
        <p>Svaki red slova koji se slaže sa spiskom mora da poštuje svako od ovih pravila. Obrnuto, ako red poštuje sva, onda je svaki par reči ispravno poređan, pa je i ceo spisak uređen.</p>
        <p>Kad slobodnog slova nema, svako preostalo čeka neko drugo preostalo. Slova je konačno mnogo, pa se to čekanje negde zatvara u krug.</p>`],
      ["Odgovor je uvek isti", `
        <p>Traženje svaki put kreće od slova a, pa se od slobodnih uzima prvo po našoj azbuci. To je najmanji ispravan red. Zadatak to ne traži, ali je zgodno kad rezultat treba da bude predvidiv.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n² · L)</b>, gde je L najduža reč. Za 100 reči je 4.950 parova. Kad reči dele dugačak početak, svako poređenje mora da ga prođe celog, i tada razlika prema susednim parovima najviše boli.</p>
        <p>Ređanje slova je najviše 26 puta po 26 provera, bez obzira na broj reči.</p>
        <p><b>Memorija, O(σ)</b>, gde je σ broj slova azbuke: 26 skupova po 4 bajta. Broj pravila je ne povećava.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("&words[..i]")} su sve reči ispred i-te, kao ${concept("isecak", "isečak")}, bez kopiranja.</li>
        <li>${code("both.find(|(a, b)| a != b)")} staje na prvoj razlici. ${concept("zip", "zip")} sam staje kod kraće reči.</li>
        <li>${concept("let-else", "let else")} odvaja slučaj bez slobodnog slova, pa glavni tok ostaje ravan.</li></ul>`],
    ],
  };

  // ---------- zajedničko čitanje pravila iz susednih reči ----------
  const PREFIX = "None if pair[0].len() > pair[1].len() => return String::new(),";

  // ---------- 2. obrnut završni red ----------
  const finishOrder = {
    id: "zavrsni-red", tab: "2. Obrnut završni red", name: "Obrnut završni red", file: "finish_order", title: "Zapiši slovo kad su zapisana sva iza njega", height: 400,
    time: "O(n · L)", space: "O(σ)",
    lead: "Pravila daju samo susedne reči. Obilazak u dubinu ide od slova ka onima koja moraju posle njega, i zapisuje slovo tek na povratku. Okrenut zapis je odgovor.",
    pro: "Ne broji ko koga čeka, pa mu ponovljena pravila ne smetaju", con: "Rekurzija sa tri stanja za svako slovo, a red nastaje naopako",
    why: [["Prednost", "Na krug naiđe odmah, i put na kom je tada jeste taj krug."], ["Mana", "Teže se vidi zašto je red ispravan, a za malo reči je sporije."]],
    frames({ words }) {
      const letters = lettersOf(words), near = neighbours(words), bad = near.findIndex((r) => r.bad), f = [];
      const rules = distinct(bad < 0 ? near : near.slice(0, bad)), after = (c) => letters.filter((b) => rules.some(([x, y]) => x === c && y === b)), way = [], done = [];
      const along = (xs, state) => Object.fromEntries(xs.slice(1).map((b, i) => [`${xs[i]}>${b}`, state]));
      const snap = (o) => f.push({ known: rules, way: [...way], done: [...done], es: along(way, "active"), ...o });
      snap({ known: [], note: `slova: ${letters.join(", ")}`, hl: ["letters |= 1 << (byte - b'a');"], say: "Skupe se sva slova. Obilazak će kasnije krenuti iz svakog koje do tada nije zapisano, pa ni slovo bez pravila neće biti izostavljeno." });
      if (bad >= 0) { snap({ pair: near[bad], note: "red ne postoji", answer: "", hl: [PREFIX], say: `${tell(words, near[bad])} To nijedan red slova ne može da opravda. Vraća se <b>prazan tekst</b> pre ikakvog obilaska.` }); return f; }
      if (words.length > 1) snap({ marks: near, note: `susednih parova: ${near.length}, različitih pravila: ${rules.length}`, hl: ["for pair in words.windows(2) {", "Some((a, b)) => after[usize::from(a - b'a')] |= 1 << (b - b'a'),"], say: `Svaki susedni par da najviše jedno pravilo: ${near.map((r) => (r.a ? `${r.a} pre ${r.b}` : "ništa")).join(", ")}. ${near.filter((r) => r.a).length > rules.length ? "Ponovljeno pravilo upiše bit koji je već upisan, pa se ništa ne promeni." : ""}` });
      let told = false;
      const visit = (c) => {
        const from = way.at(-1);
        way.push(c);
        snap({ note: `na putu: ${way.join(" → ")}`, hl: from ? ["if !self.finish(next.trailing_zeros() as usize) {", "self.on_path |= 1 << c;"] : ["if new && !walk.finish(c) {", "self.on_path |= 1 << c;"], say: from ? `Iza ${from} mora ${c}, a ${c} još nije zapisano. Prvo se završava ono.` : `${done.length ? `${c} još nije zapisano, pa odatle kreće nov obilazak.` : `Kreće se od slova ${c}. Još se <b>ne zapisuje</b>: prvo moraju sva koja idu posle njega.`}` });
        for (;;) {
          const next = after(c).filter((b) => !done.includes(b)), back = next.find((b) => way.includes(b));
          if (back) {
            const ring = way.slice(way.indexOf(back));
            snap({ ring, es: { ...along(way, "seen"), ...around(ring) }, note: `krug: ${[...ring, back].join(" → ")}`, answer: "", hl: ["if next & self.on_path != 0 {"], say: `Posle ${c} mora ${back}, a ${back} je na putu kojim se upravo došlo: ${[...ring, back].join(" → ")}. To je krug, i vraća se <b>prazan tekst</b>.` });
            return false;
          }
          if (!next.length) break;
          if (!visit(next[0])) return false;
        }
        way.pop(); done.push(c);
        const later = after(c);
        snap({ fresh: c, note: `zapis: ${done.join(", ")}`, hl: ["self.done |= 1 << c;", "self.order.push(b'a' + c as u8);"], say: `${later.length ? `${plural(later.length, "Slovo", "Slova", "Slova")} posle ${c} (${later.join(", ")}) ${later.length === 1 ? "je već zapisano" : "su već zapisana"}` : `Posle ${c} ne mora nijedno`}, pa se ${c} zapisuje. ${told ? "" : "Prvo zapisano biće poslednje u odgovoru."}` });
        told = true;
        return true;
      };
      for (const c of letters) if (!done.includes(c) && !visit(c)) return f;
      const order = [...done].reverse();
      snap({ done: order, over: true, note: `okrenut zapis: ${order.join("")}`, answer: order.join(""), hl: ["walk.order.into_iter().rev().map(char::from).collect()"], say: `Zapis se okrene: <b>${order.join("")}</b>. Za svako pravilo je kasnije slovo zapisano pre ranijeg, pa posle okretanja stoje kako treba.` });
      return f;
    },
    draw(f, { words }) {
      const letters = lettersOf(words), look = f.marks ? (i, k) => (f.marks.some((r) => r.at === k && (r.i === i || r.j === i)) ? "active" : "idle") : f.pair ? pairLook(f.pair) : f.way.length || f.done.length ? () => "dim" : undefined;
      const st = { ...all(f.done, f.over ? "found" : "seen"), ...all(f.way, "active"), ...(f.ring ? all(f.ring, "compare") : {}), ...(f.fresh ? { [f.fresh]: "found" } : {}) };
      return [...wordRows(words, look), ...graph(letters, distinct(neighbours(words)), f.known, st, f.es),
        ...strip("p", 272, "na putu", f.way.map((c) => [c, f.ring?.includes(c) ? "compare" : "active"])), ...strip("d", 316, f.over ? "okrenut zapis" : "zapis, redom", f.done.map((c) => [c, f.over || c === f.fresh ? "found" : f.ring ? "dim" : "seen"])), note(382, f.note)];
    },
    article: [
      ["Ideja", `
        <p>Lako je znati ko sme na <b>poslednje</b> mesto: slovo posle kog ne mora nijedno. ${concept("pretraga-u-dubinu", "Obilazak u dubinu")} ide pravo ka takvima, i zapisuje slova pri povratku. Red zato nastaje od kraja.</p>
        <p>Isti postupak, sa više objašnjenja o tome zašto se čeka završetak, a ne ulazak, je u zadatku ${problem("0210", "course_schedule_2", "Course Schedule II")}.</p>`],
      ["Zašto je tačno", `
        <p>Uzmi pravilo „a pre b“. Slovo a se zapisuje tek kad među slovima iza njega nema nijednog nezapisanog, dakle posle b. Posle okretanja je a ispred b.</p>
        <p>Ako je b u tom trenutku na putu, onda se od b već stiglo do a, a sada iz a treba nazad u b. To je krug, i ${concept("dfs-sa-tri-boje", "tri stanja slova")} ga razlikuju od običnog ponovnog susreta.</p>`],
      ["Stanja kao skupovi", `
        <p>Umesto oznake za svako slovo stoje dva skupa, ${code("on_path")} i ${code("done")}, svaki u jednom broju od 32 bita. Pitanje „vodi li iz c neka strelica nazad na put“ je tada jedna operacija ${code("&")} nad celim skupom, bez petlje po susedima. Vidi ${concept("bitmaska", "Bitmask")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · L).</b> Sva slova se pročitaju jednom, najviše 10.000. Susedni parovi još jednom prođu zajedničke početke. Obilazak je najviše 26 slova i najviše 99 pravila.</p>
        <p><b>Memorija, O(σ)</b>: 26 skupova, zapis i najviše 26 otvorenih poziva. Zato rekurzija ovde ne može da prepuni stack, koliko god reči bilo.</p>`],
      ["Zamke", `
        <ul><li><b>Samo „viđeno“ nije dovoljno.</b> Slovo na putu i završeno slovo su oba viđena, a samo prvo znači krug.</li>
        <li><b>Obilazak iz jednog slova nije dovoljan.</b> Slova iz drugih delova grafa, i ona bez pravila, moraju da dobiju svoj početak.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Struktura ${code("Walk")} drži sve što rekurzija menja. Zatvorena funkcija u Rustu ne može sama sebe da pozove, a obična bi imala pet parametara.</li>
        <li>${code("next.trailing_zeros()")} daje redni broj najnižeg bita, dakle prvo slovo iz skupa. Vidi ${concept("trailing-zeros-i-count-ones", "trailing_zeros")}.</li>
        <li>${code("words.windows(2)")} daje svaki par susednih reči. Za jednu reč ne da nijedan. Vidi ${concept("windows", "windows")}.</li></ul>`],
    ],
  };

  // ---------- 3. Kanov algoritam ----------
  const kahn = {
    id: "kan", tab: "3. Kanov algoritam", name: "Kanov algoritam", file: "kahn", title: "Na red ide slovo koje više nijedno ne čeka", height: 424, best: true, technique: ["Kahn's algorithm", "Bitmask"],
    time: "O(n · L)", space: "O(σ)",
    lead: "Susedne reči daju pravila, a uz svako slovo se broji koliko ih još čeka. Na kraj odgovora ide svako koje padne na nulu, i ono onda smanji broj onima iza sebe.",
    pro: "Red nastaje sleva nadesno, bez rekurzije, i vidi se zašto je ispravan", con: "Mora da pazi da isto pravilo ne uračuna dvaput",
    why: [["Zašto ovo", "Najbolja složenost, bez rekurzije, i najbrže kad reči nema mnogo."], ["Kada ne", "Kad treba ispisati koja slova prave krug: ostanu i ona koja na krug samo čekaju."]],
    frames({ words }) {
      const letters = lettersOf(words), f = [], known = [], waiting = Object.fromEntries(letters.map((c) => [c, 0])), order = [];
      const snap = (o) => f.push({ known: known.map((r) => [...r]), waiting: { ...waiting }, order: [...order], head: 0, st: {}, es: {}, mark: {}, ...o });
      snap({ note: `slova: ${letters.join(", ")}`, hl: ["letters |= 1 << (byte - b'a');"], say: "Skupe se sva slova. Dok nema pravila, nijedno nikoga ne čeka." });
      let seen = false;
      for (const r of neighbours(words)) {
        if (r.bad) { snap({ pair: r, note: "red ne postoji", answer: "", hl: [PREFIX], say: `${tell(words, r)} Kraća mora da bude ispred, kakva god da je azbuka. Vraća se <b>prazan tekst</b>.` }); return f; }
        if (r.at == null) { snap({ pair: r, note: `„${words[r.i]}“ i „${words[r.j]}“: bez pravila`, hl: ["None => {}"], say: tell(words, r) }); continue; }
        const again = known.some((x) => x.join(">") === name(r));
        if (!again) { known.push([r.a, r.b]); waiting[r.b]++; }
        snap({ pair: r, es: { [name(r)]: again ? "compare" : "active" }, st: { [r.a]: "active", [r.b]: again ? "compare" : "active" }, mark: { [r.b]: again ? "compare" : "active" }, note: again ? `${r.a} pre ${r.b}: već poznato` : `${r.a} pre ${r.b}`, hl: ["let known = after[a] >> b & 1 == 1;", "waiting[b] += u8::from(!known);"],
          say: `${tell(words, r)} ${again ? `To pravilo je već tu, pa se broj uz ${r.b} <b>ne menja</b>. Strelica je jedna i skinuće se jednom, pa bi dvaput uračunata ostavila ${r.b} da čeka zauvek.` : `${r.b} sada čeka ${waiting[r.b]}.${seen ? "" : " Dalje od prve razlike se ne gleda."}`}` });
        seen = true;
      }
      order.push(...letters.filter((c) => !waiting[c]));
      const alone = order.filter((c) => !known.flat().includes(c));
      snap({ st: all(order, "compare"), mark: all(order, "compare"), note: order.length ? `ne čekaju nikoga: ${order.join(", ")}` : "svako slovo nekoga čeka", hl: ["len += usize::from(letters >> c & 1 == 1 && before == 0);"], say: order.length ? `${join(order)} ${order.length === 1 ? "ne čeka" : "ne čekaju"} nijedno, pa ${order.length === 1 ? "ide" : "idu"} u odgovor. ${alone.length && alone.length < order.length ? `Tu ${alone.length === 1 ? "je i" : "su i"} ${join(alone)}, bez ijednog pravila. ` : ""}<b>Odgovor je ujedno i red čekanja</b>: ta slova tek treba obraditi.` : "Svako slovo čeka bar jedno drugo, pa odgovor nema ni prvo slovo." });
      for (let head = 0; head < order.length; head++) {
        const c = order[head], next = letters.filter((b) => known.some(([x, y]) => x === c && y === b)), opened = [], still = [];
        for (const b of next) { waiting[b]--; if (waiting[b]) still.push(b); else { opened.push(b); order.push(b); } }
        snap({ head: head + 1, now: c, st: { ...all(order.slice(head + 1), "compare"), ...all(still, "active"), ...all(opened, "found"), [c]: "active" }, mark: { ...all(still, "compare"), ...all(opened, "found") }, opened, note: `obrađeno: ${head + 1} od ${letters.length}`, hl: ["let mut next = after[usize::from(order[head])];", ...(next.length ? ["waiting[b] -= 1;"] : []), ...(opened.length ? ["len += usize::from(waiting[b] == 0);"] : [])],
          say: `Na redu je ${c}. ${!next.length ? "Posle njega ne mora nijedno." : `${opened.length ? `${join(opened)} ${opened.length === 1 ? "pada" : "padaju"} na nulu i ${opened.length === 1 ? "ide" : "idu"} na kraj odgovora. ` : ""}${still.length ? `${join(still)} ${still.length === 1 ? "pada" : "padaju"} na ${join(still.map((b) => waiting[b]))}, pa još ${still.length === 1 ? "čeka" : "čekaju"}.` : ""}`}` });
      }
      const rest = letters.filter((c) => !order.includes(c));
      if (rest.length) snap({ head: order.length, dead: true, st: { ...all(order, "dim"), ...all(rest, "compare") }, mark: all(rest, "compare"), note: `u odgovoru je ${order.length} od ${letters.length}`, answer: "", hl: ["if len < letters.count_ones() as usize {"], say: `${join(rest)} ${rest.length === 1 ? "nikad nije palo" : "nikad nisu pala"} na nulu: među njima je krug. Deo reda nije odgovor, pa se vraća <b>prazan tekst</b>.` });
      else snap({ head: order.length, over: true, st: all(letters, "found"), note: `odgovor: ${order.join("")}`, answer: order.join(""), hl: ["order[..len].iter().map(|&c| char::from(b'a' + c)).collect()"], say: `Obrađena su sva slova. Odgovor je <b>${order.join("")}</b>: svako je upisano tek posle poslednjeg koje je čekalo.` });
      return f;
    },
    draw(f, { words }) {
      const letters = lettersOf(words), gone = f.order.slice(0, f.head), look = f.pair ? pairLook(f.pair) : f.order.length || f.dead ? () => "dim" : undefined;
      const st = { ...all(gone, "dim"), ...f.st }, es = { ...Object.fromEntries(f.known.filter(([a]) => gone.includes(a)).map((r) => [r.join(">"), r[0] === f.now ? "active" : "ghost"])), ...f.es };
      return [...wordRows(words, look), ...graph(letters, distinct(neighbours(words)), f.known, st, es),
        ...letters.flatMap((c, i) => [mark.text("h" + c, SX + 21 + i * 48, 286, c, { anchor: "middle", cls: "label", size: 13 }), mark.cell("c" + c, SX + i * 48, 294, 42, 32, f.waiting[c], { size: 16, state: f.mark[c] ?? (gone.includes(c) ? "dim" : "idle") })]),
        mark.text("tw", SX - 16, 315, "koliko ih čeka", { anchor: "end", cls: "label", size: 14 }),
        ...strip("o", 344, f.dead ? "odbačeno" : "odgovor", f.order.map((c) => [c, f.dead ? "dim" : f.over || f.opened?.includes(c) ? "found" : c === f.now ? "active" : gone.includes(c) ? "seen" : "compare"])), note(406, f.note)];
    },
    article: [
      ["Ideja", `
        <p>Dva posla, jedan za drugim. Prvi čita pravila iz susednih reči. Drugi je ${concept("kanov-algoritam", "Kanov algoritam")} nad slovima: u svakom trenutku se zna ko više nikoga ne čeka, i svako takvo sme na sledeće mesto.</p>`],
      ["Zašto je tačno", `
        <p>Uzmi pravilo „a pre b“. Broj uz b se zbog njega uveća, a smanji tek kad se obradi a, koje je tada već u odgovoru. Slovo b ulazi kad broj padne na nulu, dakle posle a.</p>
        <p>Slova koja ne uđu čekaju neko koje takođe nije ušlo. Idući tako unazad, slova moraju da se ponove, i to je krug.</p>`],
      ["Zašto se isto pravilo broji jednom", `
        <p>Pravila stoje u skupu, pa je ponovljeno pravilo i dalje jedan bit. Kad se a obradi, broj uz b se smanji jednom. Da je pri čitanju uvećan dvaput, nikad ne bi pao na nulu, i ispravan spisak bi dobio prazan odgovor. Zato se pre brojanja proverava da li bit već postoji.</p>
        <p>Sa spiskom suseda umesto skupa bi ponovljeno pravilo bilo upisano dvaput i skinuto dvaput, i to bi se poklopilo samo od sebe.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · L).</b> Najviše 10.000 pročitanih slova, i još jednom zajednički počeci susednih reči. Ređanje je najviše 26 slova i 99 pravila, dakle sitnica prema čitanju.</p>
        <p><b>Memorija, O(σ)</b>: 26 skupova po 4 bajta, 26 brojeva po jedan i 27 mesta za odgovor, ukupno 157 bajtova na stack-u. Na heap-u je samo tekst koji se vraća.</p>`],
      ["Upis bez grananja", `
        <p>Da li će broj baš sada pasti na nulu zavisi od reči, pa procesor to teško pogađa. Zato se slovo uvek upiše na mesto ${code("len")}, a ${code("len")} se poveća za 0 ili 1. Ako se nije povećao, sledeće slovo piše preko njega. Vidi ${concept("pretraga-bez-grananja", "Branchless search")} za istu zamisao.</p>
        <p>Niz zato ima 27 mesta. Posle 26 primljenih slova je ${code("len")} jednak 26, i upis koji se ne prima mora negde da ode.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("u8::from(!known)")} pretvara logičku vrednost u 0 ili 1.</li>
        <li>${code("next &= next - 1")} ${concept("brisanje-najnizeg-bita", "briše najniži bit")}, pa petlja prođe samo kroz slova koja su zaista u skupu.</li>
        <li>${concept("char-from", "char::from")} od bajta uvek uspe, pa ne treba ni ${code("unwrap")} ni provera da je tekst ispravan.</li></ul>`],
    ],
  };

  LC.start({
    number: 269, title: "Alien Dictionary", difficulty: "Teško", url: "https://leetcode.com/problems/alien-dictionary/", strict: true,
    meta: {
      date: "2026-12-22",
      card: "redosled-zavisnosti",
      summary: "Red slova nepoznate azbuke, pročitan iz spiska reči koje su po njoj uređene.",
      topics: ["Graph", "Lexicographic order", "Strings", "Topological sort"],
      techniques: ["Bitmask", "Brute force", "Depth-first search", "Kahn's algorithm", "Recursion", "Repeated passes", "Three-color DFS"],
      structures: ["Bitmask", "Graph", "String"],
      rust: ["Bit shifts", "char::from", "impl and methods", "let else", "match guards", "trailing_zeros and count_ones", "windows", "zip"],
    },
    input: {
      fields: [{ id: "words", label: "reči, redom", size: 46 }],
      presets: [
        { label: "Ponovljeno pravilo i slobodno slovo", values: { words: "ba, be, ad, ed, eef, cd" } },
        { label: "LeetCode 1", values: { words: "wrt, wrf, er, ett, rftt" } },
        { label: "LeetCode 2", values: { words: "z, x" } },
        { label: "LeetCode 3: krug", values: { words: "z, x, z" } },
        { label: "Reč iza koje dolazi njen početak", values: { words: "ca, abc, ab" } },
        { label: "Jedna reč", values: { words: "sova" } },
        { label: "Krug na kraju", values: { words: "ab, ac, ca, cb, bd, ad" } },
      ],
      parse(q) {
        const words = q.words.toLowerCase().split(/[\s,"'[\]]+/).filter(Boolean);
        if (!words.length) throw new Error("reči: treba bar jedna.");
        if (words.length > MAX_W) throw new Error(`reči: za prikaz ih treba najviše ${MAX_W}.`);
        if (words.some((w) => !/^[a-z]+$/.test(w))) throw new Error("reči: samo mala slova od a do z.");
        if (words.some((w) => w.length > MAX_L)) throw new Error(`reči: za prikaz svaka ima najviše ${MAX_L} slova.`);
        if (lettersOf(words).length > MAX_C) throw new Error(`reči: za prikaz najviše ${MAX_C} različitih slova.`);
        return { words };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), abc = [..."abcdefgh"].slice(0, 1 + pick(MAX_C));
        for (let i = abc.length - 1; i > 0; i--) { const j = pick(i + 1); [abc[i], abc[j]] = [abc[j], abc[i]]; }
        const words = range(1 + pick(MAX_W)).map(() => range(1 + pick(4)).map(() => abc[pick(abc.length)]).join(""));
        const key = (w) => [...w].map((c) => String.fromCharCode(97 + abc.indexOf(c))).join("");
        if (rnd() < 0.7) words.sort((x, y) => (key(x) < key(y) ? -1 : key(x) > key(y) ? 1 : 0));
        return { words };
      },
      /** Prazan tekst samo kad reda nema; inače svako slovo jednom, a reči prevedene u mesta slova su uređene. */
      valid({ words }, ans) {
        if (!countOrders(words)) return ans === "";
        const key = (w) => [...w].map((c) => String.fromCharCode(97 + ans.indexOf(c))).join("");
        return [...ans].sort().join("") === lettersOf(words).join("") && words.every((w, i) => !i || key(words[i - 1]) <= key(w));
      },
    },
    scenes: [task, allPairs, finishOrder, kahn],
    compare: {
      nLabel: "broj reči",
      layouts: [["short", "reči od 3 do 8 slova"], ["long", "slučajne reči od 100 slova"], ["shared", "100 slova, isti početak"], ["broken", "kratke, red ne postoji"]],
      race: [3, 10, 30, 100],
      benchNote: "Azbuka je za svaki ulaz nasumična. Kod istog početka je prvih 95 slova svima jednako. Kad red ne postoji, zamenjene su prva i poslednja reč. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u grupi dobija drugačije reči. U merenje ulazi i oslobađanje reči, svima jednako.",
      verdictTitle: "Izabrano: Kanov algoritam",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const kinds = { short: "kratke reči", long: "dugačke reči", shared: "isti početak", broken: "red ne postoji" }, names = { all_pairs: "svaki par reči", finish_order: "obrnut završni red" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((s) => { const rows = bench[l].filter((b) => b[s] < b.kahn * 0.97); return rows.length ? [`${names[s]}, ${kinds[l]}: ${rows.map((b) => `${t(b[s])} prema ${t(b.kahn)} za n = ${num(b.n)}`).join(", ")}`] : []; }));
        const few = at("short", 10), many = at("short", 100), s = at("shared", 100), l = at("long", 100);
        return `<p>Dva rešenja imaju istu složenost i blizu su po vremenu. Za 10 kratkih reči Kanovom algoritmu treba ${t(few.kahn)}, a obrnutom završnom redu ${t(few.finish_order)}. Za 100 reči je ${t(many.kahn)} prema ${t(many.finish_order)}. Kad je razlika tolika, odlučuje jednostavnost: nema rekurzije, nema tri stanja, a red nastaje onako kako se i čita.</p>
        <ul><li><b>Zašto ne svaki par reči:</b> za 100 kratkih reči je ${x(many.all_pairs, many.kahn)} puta sporije. Kad reči dele dugačak početak, ${x(s.all_pairs, s.kahn)} puta: ${t(s.all_pairs)} prema ${t(s.kahn)}, jer svaki od 4.950 parova iznova čita taj početak.</li>
        <li><b>Najveći ulaz,</b> 100 slučajnih reči od 100 slova: ${t(l.kahn)} prema ${t(l.finish_order)}. Za čitanje je tu 10.000 slova, a za ređanje najviše 26.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom ulazu."}</li></ul>`;
      },
      article: [
        ["Dva posla koja ne zavise jedan od drugog", `
          <table><thead><tr><th>rešenje</th><th>odakle pravila</th><th>kako se ređa</th></tr></thead><tbody>
          <tr><td>svaki par reči</td><td>svake dve reči</td><td>prvo slobodno, traži se iznova</td></tr>
          <tr><td>obrnut završni red</td><td>susedne reči</td><td>od poslednjeg slova ka prvom</td></tr>
          <tr><td>Kanov algoritam</td><td>susedne reči</td><td>od prvog ka poslednjem, uz brojače</td></tr></tbody></table>
          <p>Bilo koji red u prvoj koloni može da se spoji sa bilo kojim u drugoj. Razlika od n² do n potiče samo od izvora pravila. Način ređanja vreme menja mnogo manje, jer je azbuka mala.</p>`],
        ["Tri odgovora na isti ulaz", `
          <p>Za početni primer rešenja daju:</p>
          <table><thead><tr><th>rešenje</th><th>odgovor</th></tr></thead><tbody>
          <tr><td>svaki par reči</td><td>badecf</td></tr><tr><td>obrnut završni red</td><td>fdbaec</td></tr><tr><td>Kanov algoritam</td><td>bdfaec</td></tr></tbody></table>
          <p>Sva tri su ispravna. U svakom je b pre a, a pre e, d pre e i e pre c, a slovo f je svaki put na drugom mestu.</p>`],
        ["U stvarnom programu", `
          <p>Red koji niko nije zapisao, a vidi se iz primera, sreće se kad treba spojiti kolone iz više izvoza ili pogoditi redosled statusa iz istorije naloga. Tada primeri nisu reči nego spiskovi, i svaki susedni par u spisku je pravilo.</p>
          <p>Ako je u nekom trenutku slobodno više slova, red nije jednoznačan. Zadatak tada prihvata bilo koji, a program bi trebalo da kaže da primeri nisu dovoljni.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Isprobavanje svih azbuka.</b> 26 slova ima oko 4 · 10<sup>26</sup> redova. Testovi to rade, ali samo za najviše pet slova.</li>
          <li><b>Skupovi i mape umesto bitova.</b> ${code("HashMap<char, HashSet<char>>")} je uobičajen zapis istog Kanovog algoritma, i potreban je kad stavki ima više od 128. Za 26 slova skup staje u jedan broj.</li>
          <li><b>Upoređivanje bez izvlačenja pravila.</b> ${concept("sortiranje", "Sortiranje")} slova poređenjem ne radi: za dva slova bez zajedničkog pravila ne može da se kaže koje je manje, a „jednaka“ se ne prenosi dalje.</li></ul>`],
      ],
    },
  });
})();
