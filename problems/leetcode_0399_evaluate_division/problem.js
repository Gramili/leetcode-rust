// Evaluate Division: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const all = (xs, state) => Object.fromEntries(xs.map((v) => [v, state]));
  /** Broj sa najviše pet značajnih cifara; u tabeli kraće, da stane u polje. */
  const full = (v) => String(Number(v.toPrecision(5)));
  const show = (v) => full(v).replace("-", "−");
  const short = (v) => { const t = String(Number(v.toPrecision(4))); return t.length > 7 ? v.toExponential(1).replace("+", "") : t; };
  const div = (a, b) => `${a}/${b}`;

  // ---------- graf ----------
  const MAX_NAMES = 7, MAX_EQ = 7, MAX_Q = 6, SIZE = 40;
  /** Da li duž prolazi kroz pravougaonik. */
  function through(p, q, r) {
    let lo = 0, hi = 1;
    for (const [d, e] of [[p[0] - q[0], p[0] - r.x], [q[0] - p[0], r.x + r.w - p[0]], [p[1] - q[1], p[1] - r.y], [q[1] - p[1], r.y + r.h - p[1]]]) {
      if (d === 0) { if (e < 0) return false; } else if (d < 0) lo = Math.max(lo, e / d); else hi = Math.min(hi, e / d);
    }
    return hi > lo;
  }
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  /** Mesto broja uz svaku strelicu: prvo slobodno uz sredinu, sa jedne ili druge strane. null kad slobodnog nema. */
  function labels(at, eqs) {
    const nodes = at.map(([x, y]) => ({ x: x - 23, y: y - 23, w: 46, h: 46 })), used = [];
    return eqs.map(({ a, b, v }) => {
      const p = at[a], q = at[b], len = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / len, uy = (q[1] - p[1]) / len, w = String(v).length * 8 + 4, h = 15;
      for (const t of [0.5, 0.4, 0.6, 0.32, 0.68]) for (const side of [1, -1]) {
        const off = side * (Math.abs(uy) * (w / 2) + Math.abs(ux) * (h / 2) + 3), cx = p[0] + ux * len * t + uy * off, cy = p[1] + uy * len * t - ux * off, r = { x: cx - w / 2, y: cy - h / 2, w, h };
        if (nodes.some((n) => hit(n, r)) || used.some((u) => hit(u, r)) || eqs.some((e) => through(at[e.a], at[e.b], r))) continue;
        used.push(r);
        return [cx, cy + 4.5];
      }
      return null;
    });
  }
  /** Koliko je raspored loš: strelica kroz tuđi krug, broj bez mesta, ukrštanja, dužina. */
  function cost(at, eqs) {
    let sum = 0;
    const side = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    eqs.forEach(({ a, b }, i) => {
      const p = at[a], q = at[b], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
      sum += len / 40 + (len < 90 ? 20 : 0);
      at.forEach((c, v) => {
        if (v === a || v === b) return;
        const t = Math.max(0, Math.min(1, ((c[0] - p[0]) * dx + (c[1] - p[1]) * dy) / (len * len)));
        if (Math.hypot(p[0] + t * dx - c[0], p[1] + t * dy - c[1]) < 32) sum += 1000;
      });
      for (const { a: c, b: d } of eqs.slice(i + 1)) {
        if ([c, d].includes(a) || [c, d].includes(b)) continue;
        if (side(p, q, at[c]) !== side(p, q, at[d]) && side(at[c], at[d], p) !== side(at[c], at[d], q)) sum += 25;
      }
    });
    return sum + 300 * labels(at, eqs).filter((l) => !l).length;
  }
  /** Mesta imena: zamene dok se raspored popravlja. Isti ulaz uvek daje istu sliku. */
  const placed = new Map();
  function place({ names, eqs }) {
    const id = JSON.stringify(eqs), n = names.length;
    if (placed.has(id)) return placed.get(id);
    const spots = [];
    for (let c = 0; c < 6; c++) for (let r = 0; r < 4; r++) spots.push([130 + c * 100, 76 + r * 50 + (c % 2) * 25]);
    let seed = 7, best = null, low = Infinity;
    const rnd = (k) => (seed = (seed * 48271) % 2147483647) % k;
    for (let round = 0; round < 3; round++) {
      const taken = Array(spots.length).fill(-1), where = [];
      for (let v = 0; v < n; v++) { let s = round ? rnd(spots.length) : v * 3 + 1; while (taken[s] >= 0) s = (s + 1) % spots.length; taken[s] = v; where[v] = s; }
      const score = () => cost(where.map((s) => spots[s]), eqs) + where.reduce((sum, s) => sum + Math.abs(spots[s][1] - 164) / 500 + Math.abs(spots[s][0] - 380) / 500, 0);
      let now = score();
      for (let k = 0; k < 400; k++) {
        const v = rnd(n), s = rnd(spots.length), old = where[v], other = taken[s];
        if (s === old) continue;
        taken[old] = other; taken[s] = v; where[v] = s; if (other >= 0) where[other] = old;
        const next = score();
        if (next <= now) now = next; else { taken[old] = v; taken[s] = other; where[v] = old; if (other >= 0) where[other] = s; }
      }
      if (now < low) { low = now; best = where.map((s) => spots[s]); }
    }
    const xs = best.map((p) => p[0]), shift = W / 2 - (Math.min(...xs) + Math.max(...xs)) / 2;
    best = best.map(([x, y]) => [x + shift, y]);
    placed.set(id, best);
    return best;
  }
  /** Graf: strelica a → b sa brojem v znači a = v · b. */
  function graph(input, st = {}, es = {}) {
    const at = place(input), tags = labels(at, input.eqs), out = [];
    input.eqs.forEach(({ a, b, v }, i) => {
      const [x1, y1] = at[a], [x2, y2] = at[b], len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      out.push(mark.link("e" + i, x1 + ux * 22, y1 + uy * 22, x2 - ux * 23, y2 - uy * 23, { state: es[i] ?? "idle", arrow: true }));
      if (tags[i]) out.push(mark.text("v" + i, tags[i][0], tags[i][1], v, { anchor: "middle", size: 13, state: es[i] ?? "idle" }));
    });
    at.forEach(([x, y], v) => out.push(mark.cell("n" + v, x - SIZE / 2, y - SIZE / 2, SIZE, SIZE, input.names[v], { round: true, size: 17, state: st[v] ?? "idle" })));
    return out;
  }
  const note = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 16 });
  /** Red jednačina i red pitanja: polja jednake širine, na sredini. */
  const STEP = 106, boxes = (key, y, texts, look, sub) => texts.map((t, i) => mark.cell(key + i, (W - texts.length * STEP + 6) / 2 + i * STEP, y, STEP - 6, 28, t, { size: 13, state: look[i] ?? "idle", ...(sub?.[i] != null ? { sub: sub[i] } : {}) }));
  const eqRow = (input, f) => boxes("q", 10, input.eqs.map((e) => `${div(input.names[e.a], input.names[e.b])} = ${e.v}`), f.es ?? {});
  const askRow = (y, input, f) => boxes("r", y, input.queries.map(([a, b]) => `${div(a, b)} = ?`), f.qs ?? {}, (f.res ?? []).map(show));
  /** Po jedno polje za svako ime. */
  const COL = 66, CX = 210;
  const row = (key, y, title, values, look) => [mark.text("t" + key, CX - 14, y + 19, title, { anchor: "end", cls: "label", size: 14 }),
    ...values.map((t, v) => mark.cell(key + v, CX + v * COL, y, 60, 28, t ?? "", { size: 13, state: t == null ? "ghost" : look?.[v] ?? "idle" }))];
  const heads = (input, y) => input.names.map((t, v) => mark.text("h" + v, CX + v * COL + 30, y, t, { anchor: "middle", cls: "label", size: 13 }));

  // ---------- račun ----------
  const nextTo = ({ names, eqs }) => { const out = names.map(() => []); eqs.forEach(({ a, b, v }, i) => { out[a].push({ to: b, r: v, i }); out[b].push({ to: a, r: 1 / v, i }); }); return out; };
  /** Najkraći put kao spisak koraka { from, to, r, i }, ili null. */
  function path(input, from, to) {
    const next = nextTo(input), by = { [from]: null }, queue = [from];
    for (const v of queue) for (const e of next[v]) if (!(e.to in by)) { by[e.to] = { from: v, ...e }; queue.push(e.to); }
    if (!(to in by)) return null;
    const out = [];
    for (let v = to; by[v]; v = by[v].from) out.unshift(by[v]);
    return out;
  }
  const teams = (input) => { const out = []; input.names.forEach((_, v) => { const t = out.find((x) => path(input, x[0], v)); if (t) t.push(v); else out.push([v]); }); return out; };
  /** Ulaz spreman za scene, ili greška kad se jednačine protivreče. */
  function make(list, queries) {
    const names = [...new Set(list.flatMap((e) => [e[0], e[1]]))], eqs = list.map(([a, b, v]) => ({ a: names.indexOf(a), b: names.indexOf(b), v }));
    for (const [i, e] of eqs.entries()) {
      const before = path({ names, eqs: eqs.slice(0, i) }, e.a, e.b);
      if (before) { const r = before.reduce((p, s) => p * s.r, 1); if (Math.abs(r / e.v - 1) > 1e-9) throw new Error(`jednačine: iz prethodnih sledi ${div(names[e.a], names[e.b])} = ${full(r)}, a piše ${e.v}.`); }
    }
    return { names, eqs, queries };
  }
  const idsOf = (input, [a, b]) => [input.names.indexOf(a), input.names.indexOf(b)];
  const missing = (input, q) => [...new Set(q.filter((t) => !input.names.includes(t)))];
  const missText = (input, q) => { const m = missing(input, q); return `${join(m.map(code))} ${m.length > 1 ? "nisu" : "nije"} ni u jednoj jednačini, pa je odgovor −1.${q[0] === q[1] ? " <b>Ni x/x nije 1</b> kad se o x ništa ne zna." : ""}`; };
  const answerOf = (res) => `[${res.map(full).join(", ")}]`;
  const last = (res) => `Odgovor je ${code(answerOf(res))}.`;
  const factor = (names, s) => `${div(names[s.from], names[s.to])} = ${show(s.r)}`;

  // ---------- zadatak ----------
  const TY = 294, TH = 376;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Neki odnosi su poznati, a pita se za druge", height: TH,
    lead: "Svaka jednačina kaže koliko je puta jedna nepoznata veća od druge. Za svako pitanje treba izračunati količnik, ili vratiti −1 kad se on ne može odrediti.",
    frames(input) {
      const { names, eqs, queries } = input, f = [], res = [], groups = teams(input), e = eqs[0], n = eqs.length;
      const snap = (o) => f.push({ res: [...res], ...o });
      snap({ note: `${n} ${plural(n, "jednačina", "jednačine", "jednačina")}, ${names.length} ${plural(names.length, "ime", "imena", "imena")}`, say: `Gore su jednačine, dole pitanja, a između je ista stvar nacrtana kao graf. Koliko vrede sama imena ne zna se, i ne može se saznati. Poznati su samo njihovi odnosi.` });
      snap({ es: { 0: "active" }, st: { [e.a]: "active", [e.b]: "compare" }, note: `${names[e.a]} = ${e.v} · ${names[e.b]}`, say: `Strelica od ${code(names[e.a])} ka ${code(names[e.b])} sa brojem ${e.v} znači ${code(`${div(names[e.a], names[e.b])} = ${e.v}`)}. Ko ide niz strelicu množi sa ${e.v}, a ko ide uz nju deli, jer je ${code(`${div(names[e.b], names[e.a])} = ${show(1 / e.v)}`)}. Zato jedna jednačina vredi u oba smera.` });
      if (groups.length > 1) {
        const colors = ["active", "compare", "found"], st = Object.assign({}, ...groups.map((t, k) => all(t, colors[k % 3]))), es = Object.fromEntries(eqs.map((x, i) => [i, st[x.a]]));
        snap({ st, es, note: `odvojenih grupa: ${groups.length}`, say: `Jednačine dele imena na grupe: ${groups.map((t) => `{${t.map((v) => names[v]).join(", ")}}`).join(" i ")}. Između njih ne vodi nijedna strelica, pa odnos imena iz dve grupe <b>može da bude bilo koji</b>.` });
      }
      queries.forEach((q, i) => {
        const [a, b] = idsOf(input, q), t = div(...q);
        if (a < 0 || b < 0) { res.push(-1); snap({ qs: { [i]: "compare" }, st: all([a, b].filter((v) => v >= 0), "active"), note: `${t}: nepoznato ime`, say: `Pitanje ${code(t)}. ${missText(input, q)}` }); return; }
        const p = path(input, a, b);
        if (!p) { res.push(-1); snap({ qs: { [i]: "compare" }, st: { [a]: "active", [b]: "compare" }, note: `${t}: nema puta`, say: `Pitanje ${code(t)}. Oba imena su poznata, ali su u različitim grupama. Kad bi se sva imena jedne grupe udvostručila, sve jednačine bi i dalje važile, a ovaj količnik ne bi. Zato je odgovor −1.` }); return; }
        const r = p.reduce((x, s) => x * s.r, 1);
        res.push(r);
        snap({ qs: { [i]: "found" }, st: { ...all(p.map((s) => s.to), "seen"), [a]: "active", [b]: "found" }, es: all(p.map((s) => s.i), "active"), note: p.length ? `${t} = ${p.map((s) => show(s.r)).join(" · ")} = ${show(r)}` : `${t} = 1`,
          say: p.length ? `Pitanje ${code(t)}. ${p.length > 1 ? `Put od ${code(q[0])} do ${code(q[1])} ima ${p.length} ${plural(p.length, "korak", "koraka", "koraka")}: ${p.map((s) => code(factor(names, s))).join(", ")}. ${p.length > 2 ? "Imena između se u proizvodu skrate" : "Ime između se u proizvodu skrati"}, pa ostane ${code(`${t} = ${show(r)}`)}.` : `${eqs[p[0].i].a === a ? "To piše u jednačini" : "To je jednačina pročitana naopako"}: ${code(`${t} = ${show(r)}`)}.`}` : `Pitanje ${code(t)}. Ime je poznato, a svaka vrednost podeljena samom sobom je 1. Put ima nula koraka.` });
      });
      snap({ qs: all(range(queries.length), "found"), done: true, answer: answerOf(res), note: "svi odgovori", say: `${last(res)} Rešenja se razlikuju po tome koliko se od ovog množenja ponavlja za svako pitanje.` });
      return f;
    },
    draw: (f, input) => [...eqRow(input, f), ...graph(input, f.st, f.es), ...askRow(TY, input, f), note(364, f.note)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Dati su parovi imena i količnik svakog para. Dat je i spisak pitanja istog oblika. Odgovori su decimalni brojevi, redom kao pitanja.</p>
        <pre>a/b = 2, b/c = 3
a/c -> 6    b/a -> 0.5    a/e -> -1    a/a -> 1    x/x -> -1</pre>
        <p>To je u stvari preračunavanje jedinica: koliko milja ima u metru, ako se zna odnos milje i kilometra, i kilometra i metra.</p>`],
      ["Ključno zapažanje", `
        <p>U proizvodu ${code("a/b · b/c")} se ${code("b")} skrati. Zato lanac jednačina daje odnos krajeva, a jednačine postaju grane ${concept("graf", "grafa")}. Pitanje „koliko je a/d“ postaje „nađi bilo koji put od a do d i pomnoži brojeve na njemu“.</p>
        <p>Svejedno je koji put. Zadatak garantuje da se jednačine ne protivreče, pa svi putevi daju isti proizvod, osim možda u poslednjim ciframa.</p>`],
      ["Kada odgovora nema", `
        <ul><li><b>Ime nije ni u jednoj jednačini.</b> Tada je −1 i za ${code("x/x")}. Matematički bi bilo 1, ali zadatak traži −1, jer o x ne zna ništa.</li>
        <li><b>Imena su u različitim grupama.</b> Oba su poznata, ali ih ništa ne povezuje.</li></ul>
        <p>−1 ne može da se pomeša sa pravim odgovorom, jer su sve vrednosti pozitivne.</p>`],
      ["Zaokruživanje i poređenje", `
        <p>Rezultat je ${concept("f64", "f64")}, i skoro nijedan nije potpuno tačan: ${code("1/3")} ili ${code("0.1")} nemaju konačan binarni zapis. Zato se odgovori ne porede znak po znak, nego se dozvoljava mala razlika. LeetCode kod decimalnih rezultata po pravilu prihvata odstupanje do 10⁻⁵, a testovi uz ovu stranicu traže da razlika bude ispod 10⁻¹² vrednosti.</p>
        <p>Ovo nije sitnica: četiri rešenja množe iste brojeve različitim redom, pa im se poslednje cifre razlikuju iako su sva ispravna. Primeri su u poređenju.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Jednačina i pitanja ima od 1 do 20.</li>
        <li>Vrednosti su veće od 0 i najviše 20, pa deljenja nulom nema.</li>
        <li>Imena imaju od 1 do 5 znakova, malih slova ili cifara. ${code("ab")} je jedno ime, a ne a puta b.</li>
        <li>Jednačine se ne protivreče.</li></ul>`],
      ["Srodni zadaci", `
        <p>${problem("0323", "number_of_connected_components", "Number of Connected Components")} traži samo grupe, bez brojeva. ${problem("0261", "graph_valid_tree", "Graph Valid Tree")} pita da li negde postoji krug, a ovde bi baš krug mogao da donese protivrečnost. ${problem("0133", "clone_graph", "Clone Graph")} je obilazak istog oblika.</p>`],
    ],
  };

  // ---------- 1. obilazak ----------
  const AY = 350, AH = 434;
  const walk = {
    id: "obilazak", tab: "1. Obilazak", name: "Obilazak za svako pitanje", file: "walk", technique: ["Depth-first search"], title: "Od prvog imena do drugog, množeći usput", height: AH,
    time: "O(n · q)", space: "O(n)",
    lead: "Za svako pitanje se kreće od prvog imena. Uz svako dosegnuto ime piše koliko puta je polazno veće od njega. Kad se sa steka skine drugo ime, taj broj je odgovor.",
    pro: "Ništa ne priprema osim spiska suseda, i staje čim nađe cilj", con: "Svako pitanje kreće od početka, i kad je sličan put već pređen",
    why: [["Prednost", "Najbliže tome kako bi se računalo na papiru."], ["Mana", "Za −1 obiđe celu grupu, a za mnogo pitanja istu grupu mnogo puta."]],
    frames(input) {
      const { names, eqs, queries } = input, next = nextTo(input), f = [], res = [];
      let told = false, steps = 0;
      const blank = names.map(() => null);
      f.push({ res: [], vals: blank, title: "", es: all(range(eqs.length), "active"), note: `upisano veza: ${2 * eqs.length}`, hl: ["next[a].push((b, value));", "next[b].push((a, 1.0 / value));"], say: `Svaka jednačina se upiše kod oba imena: kod prvog količnik, a kod drugog njegova recipročna vrednost. Imena usput dobijaju redne brojeve, pa se dalje radi sa nizovima.` });
      queries.forEach((q, i) => {
        const [a, b] = idsOf(input, q), t = div(...q), vals = [...blank];
        const snap = (o) => f.push({ res: [...res], vals: [...vals], title: a >= 0 ? `${q[0]} / ime` : "", ...o });
        if (a < 0 || b < 0) { res.push(-1); snap({ qs: { [i]: "compare" }, note: `${t}: nepoznato ime`, hl: ["_ => -1.0,"], say: `Pitanje ${code(t)}. ${missText(input, q)} Obilazak se i ne pokreće.` }); return; }
        const seen = new Set([a]), stack = [a], used = [];
        vals[a] = 1;
        snap({ qs: { [i]: "active" }, st: { [a]: "active", [b]: "compare" }, look: { [a]: "active" }, note: `${t}: kreće se od ${q[0]}`, hl: ["let mut stack = vec![(from, 1.0)];"], say: `Pitanje ${code(t)}. Kreće se od ${code(q[0])} sa brojem 1, jer je ${code(div(q[0], q[0]))} = 1.${a === b ? " Cilj je isto ime." : ""}` });
        while (stack.length) {
          const v = stack.pop();
          steps++;
          if (v === b) {
            res.push(vals[v]);
            snap({ qs: { [i]: "found" }, st: { ...all([...seen], "seen"), [v]: "found" }, es: all(used, "seen"), look: { [v]: "found" }, note: `${t} = ${show(vals[v])}`, hl: ["if here == to {", "return so_far;"], say: `Skinuto je ${code(q[1])}, a to je cilj. Uz njega piše ${show(vals[v])}, i to je ${code(t)}.${a === b ? " Pošto je ime poznato, odgovor je tačno 1." : ""}` });
            return;
          }
          const fresh = next[v].filter((e) => !seen.has(e.to));
          for (const e of fresh) { seen.add(e.to); stack.push(e.to); vals[e.to] = vals[v] * e.r; used.push(e.i); }
          snap({ qs: { [i]: "active" }, st: { ...all([...seen], "seen"), [v]: "active", ...all(fresh.map((e) => e.to), "found") }, es: { ...all(used, "seen"), ...all(fresh.map((e) => e.i), "active") }, look: { [v]: "active", ...all(fresh.map((e) => e.to), "found") }, note: `${t}: ${stack.length ? `na steku ${stack.map((x) => names[x]).join(", ")}` : "stek je prazan"}`, hl: fresh.length ? ["stack.push((there, so_far * value));"] : ["while let Some((here, so_far)) = stack.pop() {"],
            say: fresh.length ? `Od ${code(names[v])} se stiže do ${join(fresh.map((e) => code(names[e.to])))}. ${fresh.map((e) => `${code(div(q[0], names[e.to]))} = ${show(vals[v])} · ${show(e.r)} = ${show(vals[e.to])}`).join(", ")}.${told ? "" : " U tabeli je uvek odnos <b>polaznog</b> imena prema viđenom, a ime preko kog se došlo se skrati."}` : `Od ${code(names[v])} nema novih imena.${stack.length ? " Nastavlja se od sledećeg na steku." : ""}` });
          if (fresh.length) told = true;
        }
        res.push(-1);
        snap({ qs: { [i]: "compare" }, st: { ...all([...seen], "seen"), [b]: "compare" }, es: all(used, "seen"), note: `${t}: cela grupa obiđena, cilja nema`, hl: ["while let Some((here, so_far)) = stack.pop() {"], say: `Stek je prazan, a ${code(q[1])} nije viđeno. Do njega ne vodi nijedan put, pa je odgovor −1. Da bi se to utvrdilo, morala je da se obiđe cela grupa.` });
      });
      f.push({ res: [...res], vals: blank, title: "", qs: all(range(queries.length), "found"), done: true, answer: answerOf(res), note: `skinuto sa steka ukupno: ${steps}`, hl: ["queries.iter().map(answer).collect()"], say: `${last(res)} Sa steka je ukupno skinuto ${steps} ${plural(steps, "ime", "imena", "imena")}, a ${plural(names.length, "različito je", "različita su", "različitih je")} samo ${names.length}.` });
      return f;
    },
    draw: (f, input) => [...eqRow(input, f), ...graph(input, f.st, f.es), ...heads(input, 294), ...row("w", 300, f.title, f.vals.map((v) => (v == null ? null : short(v))), f.look), ...askRow(AY, input, f), note(422, f.note)],
    article: [
      ["Ideja", `
        <p>${concept("pretraga-u-dubinu", "Obilazak grafa")} nalazi put ako on postoji. Uz ime na steku se nosi i proizvod dotadašnjih količnika, pa se na cilju ne mora vraćati po putu.</p>`],
      ["Zašto je tačno", `
        <p>Uz svako ime na steku piše tačno ${code("from / ime")}. Za polazno je to 1. Kad se od ${code("here")} pređe na suseda ${code("there")}, novi broj je ${code("from/here · here/there")}, a to je ${code("from/there")}. Obilazak vidi sve do čega vodi neki put, pa −1 znači da puta zaista nema.</p>
        <p>Do istog imena može da vodi više puteva, a uzima se prvi. Pošto se jednačine ne protivreče, drugi bi dao isti broj.</p>`],
      ["Složenost", `
        <p>n je broj jednačina, a q broj pitanja. Imena ima najviše 2 · n, a svaka jednačina se pogleda sa obe strane, pa jedan obilazak košta O(n), a svi <b>O(n · q)</b>. Za 20 i 20 je to najviše nekoliko stotina koraka.</p>
        <p><b>Memorija, O(n)</b>: spisak suseda, i oznake viđenih imena koje se prave za svako pitanje.</p>`],
      ["Zamke", `
        <ul><li><b>Oznake viđenih imena.</b> Bez njih se obilazak vraća granom kojom je došao, i nikad se ne završi.</li>
        <li><b>Nepoznato ime se proverava pre obilaska.</b> Inače bi za ${code("x/x")} polazak bio odmah i cilj, pa bi odgovor bio 1.</li>
        <li><b>Smer.</b> ${code("a/b = 2")} kod imena a znači „puta 2“, a kod imena b „puta 0,5“. Zamena ova dva daje recipročne odgovore, i to se na simetričnim primerima ne primeti.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("HashMap<&str, usize>")} pozajmljuje imena iz ulaza, pa se nijedan tekst ne kopira. ${concept("entry", "entry")} u jednom traženju nađe broj ili ga dodeli.</li>
        <li>${code("ids.len()")} se čita pre poziva ${code("entry")}, jer ${code("entry")} drži mapu pozajmljenu.</li>
        <li>${code("ratio")} je zatvaranje koje vidi ${code("next")}, pa se spisak suseda ne prosleđuje.</li></ul>`],
    ],
  };

  // ---------- 2. svi parovi ----------
  const MX = 150, MY = 78, MC = 72, MR = 32, PY = MY + MAX_NAMES * MR + 14, PH = PY + 84;
  const allPairs = {
    id: "parovi", tab: "2. Svi parovi", name: "Svi parovi unapred", file: "all_pairs", technique: ["Dynamic programming"], title: "Tabela u kojoj je svaki odgovor već spreman", height: PH,
    time: "O(n³ + q)", space: "O(n²)",
    lead: "U redu a i koloni b stoji <code>a/b</code>. Na početku su popunjene samo jednačine. Zatim svako ime redom dobije priliku da bude posrednik: ako se znaju <code>a/k</code> i <code>k/b</code>, zna se i <code>a/b</code>.",
    pro: "Pitanje je jedno čitanje iz tabele, a jezgro su tri petlje", con: "Računa sve odnose, i one za koje niko neće pitati",
    why: [["Prednost", "Nema ni steka ni obilaska, samo tabela."], ["Mana", "Kubno vreme i kvadratna memorija, bez obzira na broj pitanja."]],
    frames(input) {
      const { names, eqs, queries } = input, n = names.length, f = [], res = [], t = names.map((_, a) => names.map((_, b) => (a === b ? 1 : null)));
      const snap = (o) => f.push({ t: t.map((r) => [...r]), res: [...res], look: {}, ...o });
      eqs.forEach(({ a, b, v }) => { t[a][b] = v; t[b][a] = 1 / v; });
      const known = () => t.flat().filter((v) => v != null).length;
      snap({ look: Object.assign({}, ...eqs.map(({ a, b }) => ({ [`${a}_${b}`]: "active", [`${b}_${a}`]: "compare" })), ...names.map((_, v) => ({ [`${v}_${v}`]: "seen" }))), es: all(range(eqs.length), "active"), note: `popunjeno polja: ${known()} od ${n * n}`, hl: ["table[a * size + b] = value;", "table[b * size + a] = 1.0 / value;", "table[v * size + v] = 1.0;"], say: "Plava polja su jednačine, narandžasta iste jednačine naopako, a na dijagonali je svuda 1: poznato ime podeljeno samim sobom. Prazno polje znači da se odnos još ne zna." });
      let told = false;
      for (let k = 0; k < n; k++) {
        const old = t.map((r) => [...r]), fresh = [];
        for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (t[a][k] != null && t[k][b] != null && t[a][b] == null) { t[a][b] = t[a][k] * t[k][b]; fresh.push([a, b]); }
        const [a, b] = fresh[0] ?? [];
        snap({ look: { ...Object.assign({}, ...names.map((_, v) => ({ ...(old[v][k] != null ? { [`${v}_${k}`]: "compare" } : {}), ...(old[k][v] != null ? { [`${k}_${v}`]: "compare" } : {}) }))), ...Object.fromEntries(fresh.map(([x, y]) => [`${x}_${y}`, "found"])) }, k, note: `posrednik ${names[k]}, popunjeno: ${known()} od ${n * n}`, hl: fresh.length ? ["for k in 0..size {", "table[a * size + b] = first * second;"] : ["for k in 0..size {"],
          say: fresh.length ? `Posrednik je ${code(names[k])}. ${told ? "Novo:" : "Spaja se svako polje iz njegove kolone sa svakim iz njegovog reda:"} ${code(div(names[a], names[b]))} = ${show(t[a][k])} · ${show(t[k][b])} = ${show(t[a][b])}${fresh.length > 1 ? `, i još ${fresh.length - 1}` : ""}.${told ? "" : " Dva poznata odnosa preko istog imena daju treći."}` : `Posrednik je ${code(names[k])}. Sve što se preko njega može saznati već piše u tabeli.` });
        if (fresh.length) told = true;
      }
      queries.forEach((q, i) => {
        const [a, b] = idsOf(input, q), s = div(...q);
        if (a < 0 || b < 0) { res.push(-1); snap({ qs: { [i]: "compare" }, note: `${s}: nepoznato ime`, hl: ["_ => 0.0,", "if known == 0.0 { -1.0 } else { known }"], say: `Pitanje ${code(s)}. ${missText(input, q)} U tabeli nema ni red ni kolonu.` }); return; }
        const v = t[a][b];
        res.push(v ?? -1);
        snap({ qs: { [i]: v == null ? "compare" : "found" }, look: { [`${a}_${b}`]: v == null ? "compare" : "found" }, note: `${s} = ${show(v ?? -1)}`, hl: ["(Some(a), Some(b)) => table[a * size + b],", ...(v == null ? ["if known == 0.0 { -1.0 } else { known }"] : [])], say: v == null ? `Pitanje ${code(s)}. Polje je ostalo prazno i pošto su svi bili posrednici, dakle imena ništa ne povezuje. Odgovor je −1.` : `Pitanje ${code(s)}: red ${code(q[0])}, kolona ${code(q[1])}. Piše ${show(v)}.` });
      });
      snap({ qs: all(range(queries.length), "found"), done: true, answer: answerOf(res), note: `koraka u petljama: ${n}³ = ${n ** 3}`, hl: ["queries.iter().map(answer).collect()"], say: `${last(res)} Za to je popunjeno ${known()} polja, a pročitano najviše ${queries.length}.` });
      return f;
    },
    draw(f, input) {
      const n = input.names.length, x0 = MX + ((MAX_NAMES - n) * MC) / 2, out = [...eqRow(input, f)];
      input.names.forEach((t, v) => {
        out.push(mark.text("mh" + v, x0 + v * MC + 33, MY - 10, t, { anchor: "middle", cls: v === f.k ? "strong" : "label", size: 14 }), mark.text("mr" + v, x0 - 12, MY + v * MR + 19, t, { anchor: "end", cls: v === f.k ? "strong" : "label", size: 14 }));
        f.t[v].forEach((r, b) => out.push(mark.cell(`m${v}_${b}`, x0 + b * MC, MY + v * MR, 66, 28, r == null ? "" : short(r), { size: 13, state: f.look[`${v}_${b}`] ?? (r == null ? "ghost" : "idle") })));
      });
      return [...out, ...askRow(PY, input, f), note(PH - 12, f.note)];
    },
    article: [
      ["Ideja", `
        <p>Ako će pitanja biti mnogo, isplati se odgovore pripremiti. Tabela ima polje za svaki par, a popunjava se postupkom ${`<a href="../../algorithms/floyd_warshall/index.html">Floyd-Warshall</a>`}. On se obično koristi za najkraće puteve, sa sabiranjem dužina i biranjem manje. Ovde se količnici množe, a birati ne treba, jer svi putevi daju isto.</p>`],
      ["Zašto je dovoljno da svako jednom bude posrednik", `
        <p>Posle kruga k u tabeli su svi odnosi do kojih se stiže preko prvih k + 1 imena kao posrednika. Put koji koristi i ime k rasecanjem na njemu daje dva dela, a oba koriste samo ranije posrednike, pa su im odnosi već upisani. Posle poslednjeg kruga nema ograničenja, i popunjena su sva polja koja mogu da budu. To je ${concept("dinamicko-programiranje", "dinamičko programiranje")} po skupu dozvoljenih posrednika.</p>`],
      ["Redosled petlji", `
        <p>${code("k")} mora da bude <b>spoljna</b> petlja. Ako je unutrašnja, par (a, b) se obradi samo jednom, dok neki od potrebnih odnosa još nisu poznati, pa duži lanci ostanu prazni.</p>`],
      ["Složenost", `
        <p>Imena ima najviše 2 · n, pa je <b>vreme O(n³ + q)</b>. Za 20 jednačina to može da bude 40³ = 64.000 koraka unutrašnje petlje, ako nema zajedničkih imena; prazni redovi se preskaču, pa ih je stvarno manje. <b>Memorija, O(n²)</b>.</p>`],
      ["Zamke", `
        <ul><li><b>Dijagonala.</b> ${code("a/a")} se ne pojavljuje u jednačinama. Postavlja se posebno, i samo za poznata imena.</li>
        <li><b>Oznaka za prazno.</b> Nula je bezbedna jer su količnici pozitivni. Kod dugih lanaca bi proizvod mogao da postane toliko mali da se zaokruži na nulu, ali za 20 jednačina nije manji od 20⁻²⁰.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela je jedan ravan ${code("Vec<f64>")}, sa poljem na ${code("a * size + b")}. ${code("Vec<Vec<f64>>")} bi svaki red držao na drugom mestu u memoriji.</li>
        <li>${code("equations.iter().flatten()")} daje sva imena redom, bez obzira na par iz kog dolaze.</li></ul>`],
    ],
  };

  // ---------- 3. jedinica grupe ----------
  const UY = 388, UH = 472;
  const twoRows = (f, input, first, second) => [...eqRow(input, f), ...graph(input, f.st, f.es), ...heads(input, 294), ...row("p", 300, first, f.root.map((v) => (v == null ? null : input.names[v])), f.lookRoot ?? f.look), ...row("w", 338, second, f.vals.map((v) => (v == null ? null : short(v))), f.look), ...askRow(UY, input, f), note(UH - 12, f.note)];
  const oneUnit = {
    id: "jedinica", tab: "3. Jedinica grupe", name: "Jedan obilazak, sve u istoj jedinici", file: "one_unit", technique: ["Depth-first search"], title: "Izaberi jedinicu, pa sve izrazi u njoj", height: UH,
    time: "O(n + q)", space: "O(n)",
    lead: "Prvo ime svake grupe je njena jedinica i vredi 1. Jedan obilazak svakom drugom imenu upiše koliko jedinica vredi. Pitanje je onda deljenje dva upisana broja.",
    pro: "Svaka jednačina se koristi jednom, a pitanje je jedno deljenje", con: "Radi tek kad su sve jednačine poznate, i pravi spisak suseda",
    why: [["Prednost", "Najbolja složenost: posle pripreme je svako pitanje stalno vreme."], ["Mana", "Nova jednačina koja spoji dve grupe traži nov obilazak."]],
    frames(input) {
      const { names, eqs, queries } = input, next = nextTo(input).map((l) => l.map((e) => ({ ...e, r: 1 / e.r }))), f = [], res = [], root = names.map(() => null), vals = names.map(() => null), used = [];
      const snap = (o) => f.push({ root: [...root], vals: [...vals], res: [...res], es: all(used, "seen"), ...o });
      snap({ es: all(range(eqs.length), "active"), note: `upisano veza: ${2 * eqs.length}`, hl: ["next[a].push((b, 1.0 / value));", "next[b].push((a, value));"], say: `Spisak suseda je isti kao kod obilaska, samo su brojevi okrenuti: uz suseda piše koliko je <b>on</b> puta veći od imena kod kog stoji.` });
      let told = false, groups = 0;
      names.forEach((_, u) => {
        if (root[u] != null) return;
        root[u] = u; vals[u] = 1; groups++;
        const team = [u], stack = [u];
        snap({ st: { ...all(range(names.length).filter((v) => root[v] != null), "seen"), [u]: "active" }, look: { [u]: "active" }, note: `jedinica ${groups}. grupe: ${names[u]}`, hl: ["known[unit] = Some((unit, 1.0));"], say: groups === 1 ? `Vrednosti se ne znaju, pa se jedna izmisli: ${code(names[u])} = 1. To ne kvari nijedan odgovor, jer se u količniku jedinica skrati.` : `${code(names[u])} još nema vrednost, znači da ga dosadašnji obilazak nije dosegao. To je nova grupa, sa svojom jedinicom.` });
        while (stack.length) {
          const v = stack.pop(), fresh = next[v].filter((e) => root[e.to] == null);
          if (!fresh.length) continue;
          for (const e of fresh) { root[e.to] = u; vals[e.to] = vals[v] * e.r; stack.push(e.to); used.push(e.i); team.push(e.to); }
          snap({ st: { ...all(range(names.length).filter((x) => root[x] != null), "seen"), [v]: "active", ...all(fresh.map((e) => e.to), "found") }, es: { ...all(used, "seen"), ...all(fresh.map((e) => e.i), "active") }, look: { [v]: "active", ...all(fresh.map((e) => e.to), "found") }, note: fresh.map((e) => `${names[e.to]} = ${show(vals[e.to])} ${names[u]}`).join(", "), hl: ["known[there] = Some((unit, size));"], say: `${fresh.map((e) => `${code(names[e.to])} je ${show(e.r)} puta ${code(names[v])}, dakle ${show(vals[v])} · ${show(e.r)} = ${show(vals[e.to])}`).join("; ")}.${told ? "" : ` Sve vrednosti ove grupe su izražene u ${code(names[u])}.`}` });
          told = true;
        }
      });
      queries.forEach((q, i) => {
        const [a, b] = idsOf(input, q), s = div(...q);
        if (a < 0 || b < 0) { res.push(-1); snap({ qs: { [i]: "compare" }, note: `${s}: nepoznato ime`, hl: ["_ => -1.0,"], say: `Pitanje ${code(s)}. ${missText(input, q)}` }); return; }
        const same = root[a] === root[b];
        res.push(same ? vals[a] / vals[b] : -1);
        snap({ qs: { [i]: same ? "found" : "compare" }, st: { [a]: "active", [b]: same ? "found" : "compare" }, look: { [a]: "active", [b]: same ? "found" : "compare" }, note: same ? `${s} = ${show(vals[a])} / ${show(vals[b])} = ${show(res.at(-1))}` : `${s}: jedinice su ${names[root[a]]} i ${names[root[b]]}`, hl: same ? ["(Some((u, a)), Some((v, b))) if u == v => a / b,"] : ["_ => -1.0,"], say: same ? `Pitanje ${code(s)}. Jedinica je ista, ${code(names[root[a]])}, pa se deli: ${show(vals[a])} / ${show(vals[b])} = ${show(res.at(-1))}.${a === b ? " Isti broj sam sa sobom daje tačno 1." : ""}` : `Pitanje ${code(s)}. Brojevi ${show(vals[a])} i ${show(vals[b])} postoje, ali su u različitim jedinicama. Deljenje bi dalo broj bez značenja, i zato se jedinice <b>prvo porede</b>. Odgovor je −1.` });
      });
      snap({ st: all(range(names.length), "found"), qs: all(range(queries.length), "found"), done: true, answer: answerOf(res), note: `obilazaka: ${groups}, deljenja: ${res.filter((v) => v > 0).length}`, hl: ["queries.iter().map(answer).collect()"], say: `${last(res)} Svaka jednačina je korišćena samo u pripremi.` });
      return f;
    },
    draw: (f, input) => twoRows(f, input, "jedinica", "ime / jedinica"),
    article: [
      ["Ideja", `
        <p>Kad treba uporediti cene u pet valuta, ne pamti se deset kurseva, nego se sve preračuna u jednu. Ovde je isto: u svakoj grupi se izabere jedno ime za jedinicu, a ostala se izraze u njoj. Odnos bilo koja dva je onda količnik.</p>
        <p>Od n² mogućih odgovora tako se pamti samo po jedan broj za svako ime, a ništa nije izgubljeno.</p>`],
      ["Zašto je tačno", `
        <p>Ako su upisani ${code("a/u")} i ${code("b/u")}, njihov količnik je ${code("a/b")}, šta god bilo u. A upisani su tačno, jer se obilaskom svaki dobija od već tačnog, množenjem sa jednačinom koja ih povezuje.</p>
        <p>Dva imena imaju istu jedinicu tačno kad su u istoj grupi, jer obilazak iz jedinice dosegne celu grupu i ništa više.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + q)</b>: svako ime se obiđe jednom, svaka jednačina pogleda dvaput, a pitanje je dva traženja u mapi i jedno deljenje. <b>Memorija, O(n)</b>.</p>`],
      ["Zašto ipak nije izabrano", `
        <p>Na papiru je za nijansu bolje od sledećeg rešenja. U merenju je najčešće sporije, jer spisak suseda traži memoriju za svako ime posebno, a Union-Find nema taj spisak. Uz to ne ume da nastavi kad stigne nova jednačina. Brojevi su u poređenju.</p>`],
      ["Zamke", `
        <ul><li><b>Poređenje jedinica.</b> Bez njega ${code("a/x")} vrati neki pozitivan broj, koji izgleda kao pravi odgovor.</li>
        <li><b>Vrlo dug lanac.</b> Vrednost u odnosu na jedinicu može da pređe opseg broja iako su traženi odnosi obični. Za 20 jednačina je najveća 20²⁰, oko 10²⁶, a ${code("f64")} ide do 10³⁰⁸.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Option<(usize, f64)>")} u jednom polju kaže i da li je ime viđeno, i kojoj grupi pripada, i koliko vredi. Poseban niz ${code("seen")} ne treba.</li>
        <li>${code("ids.get(...).and_then(|&v| known[v])")} od imena odmah dođe do para, a nepoznato ime ostaje ${code("None")}.</li>
        <li>Uslov ${code("if u == v")} u grani je ${concept("match-sa-uslovom", "match guard")}: različite jedinice i nepoznato ime padaju u istu granu, ${code("_ => -1.0")}.</li></ul>`],
    ],
  };

  // ---------- 4. union-find sa težinama ----------
  const unionFind = {
    id: "tezine", tab: "4. Union-Find", name: "Union-Find sa težinama", file: "union_find", best: true, technique: ["Union-Find", "Weighted Union-Find"], title: "Uz roditelja stoji i odnos prema njemu", height: UH,
    time: "O((n + q) · α(n))", space: "O(n)",
    lead: "Svako ime pokazuje na nekog iz svoje grupe, i pamti koliko je puta veće od njega. Ko ide tim putem do korena i množi, dobije svoj odnos prema korenu. Dva imena sa istim korenom se onda dele.",
    pro: "Ne pravi spisak suseda, a jednačine i pitanja mogu da stižu izmešano", con: "Formula za spajanje dve grupe se lako okrene naopako",
    why: [["Zašto je izabrano", "U merenju najbrže ili izjednačeno sa prvim do sebe, a složenost se od O(n + q) razlikuje samo na papiru."], ["Uz to", "Protivrečna jednačina se vidi odmah: oba imena već imaju isti koren, a količnik se ne slaže."]],
    frames(input) {
      const { names, eqs, queries } = input, f = [], res = [], root = range(names.length), vals = names.map(() => 1), size = names.map(() => 1), used = [];
      const find = (x) => { let r = 1; while (root[x] !== x) { const up = root[x]; vals[x] *= vals[up]; root[x] = root[up]; r *= vals[x]; x = root[x]; } return [x, r]; };
      const top = (x) => { while (root[x] !== x) x = root[x]; return x; }, team = (r) => range(names.length).filter((v) => top(v) === r);
      const snap = (o) => f.push({ root: [...root], vals: [...vals], res: [...res], es: all(used, "seen"), ...o });
      snap({ look: all(range(names.length), "active"), note: "svako ime je samo u svojoj grupi", hl: ["links.push((links.len(), 1.0));"], say: `Svako ime na početku pokazuje na samo sebe, sa odnosom 1. Ko pokazuje na sebe je <b>koren</b> grupe. Kod imena dodaje kad ih prvi put sretne, a ovde su sva prikazana odmah.` });
      let told = false;
      eqs.forEach(({ a, b, v }, i) => {
        const [ra, wa] = find(a), [rb, wb] = find(b), t = `${div(names[a], names[b])} = ${v}`;
        if (ra === rb) {
          snap({ st: { ...all(team(ra), "seen"), [a]: "compare", [b]: "compare" }, es: { ...all(used, "seen"), [i]: "compare" }, look: { [a]: "compare", [b]: "compare" }, note: `${t}: isti koren, ${names[ra]}`, hl: ["continue;"], say: `Jednačina ${code(t)}. Oba imena imaju koren ${code(names[ra])}, pa se odnos već zna: ${show(wa)} / ${show(wb)} = ${show(wa / wb)}. Slaže se, i ništa se ne menja. Kad se ne bi slagalo, <b>baš ovde</b> bi se videlo da se jednačine protivreče.` });
          used.push(i);
          return;
        }
        const ta = team(ra), tb = team(rb);
        snap({ st: { ...all(ta, "active"), ...all(tb, "compare") }, es: { ...all(used, "seen"), [i]: "active" }, look: { [ra]: "active", [rb]: "compare" }, note: `${t}: koreni ${names[ra]} i ${names[rb]}`, hl: ["fn find(links: &mut Links, mut x: usize) -> (usize, f64) {", "ratio *= links[x].1;"], say: `Jednačina ${code(t)}. ${told && (wa !== 1 || wb !== 1) ? `Do korena: ${code(`${div(names[a], names[ra])} = ${show(wa)}`)} i ${code(`${div(names[b], names[rb])} = ${show(wb)}`)}.` : `Koren za ${code(names[a])} je ${code(names[ra])}, a za ${code(names[b])} je ${code(names[rb])}.`} Koreni su različiti, pa jednačina spaja dve grupe.` });
        const under = size[ra] <= size[rb], [child, parent] = under ? [ra, rb] : [rb, ra], w = under ? (v * wb) / wa : wa / (v * wb);
        root[child] = parent; vals[child] = w; size[parent] += size[child]; used.push(i);
        snap({ st: { ...all([...ta, ...tb], "seen"), [child]: "found", [parent]: "active" }, es: { ...all(used, "seen"), [i]: "found" }, look: { [child]: "found" }, note: `${div(names[child], names[parent])} = ${under ? `${v} · ${show(wb)} / ${show(wa)}` : `${show(wa)} / (${v} · ${show(wb)})`} = ${show(w)}`, hl: [under ? "links[root_a] = (root_b, value * b / a);" : "links[root_b] = (root_a, a / (value * b));"],
          say: `Koren ${code(names[child])} sada pokazuje na ${code(names[parent])}. ${told ? "Odnos im je" : `Jednačina govori o imenima ${code(names[a])} i ${code(names[b])}, a upisuje se odnos <b>korena</b>. Ovde su to ista imena, pa je`} ${show(w)}. ${size[child] > 1 ? `Sa njim je prešla cela grupa od ${size[child]}, a promenjen je samo jedan red tabele.` : told ? "" : "Pod veću grupu ide manja, a kad su jednake, prva pod drugu."}` });
        told = true;
      });
      queries.forEach((q, i) => {
        const [a, b] = idsOf(input, q), s = div(...q);
        if (a < 0 || b < 0) { res.push(-1); snap({ qs: { [i]: "compare" }, note: `${s}: nepoznato ime`, hl: ["return -1.0;"], say: `Pitanje ${code(s)}. ${missText(input, q)}` }); return; }
        const before = [...root], [ra, wa] = find(a), [rb, wb] = find(b), same = ra === rb, moved = range(names.length).filter((v) => root[v] !== before[v]);
        res.push(same ? wa / wb : -1);
        snap({ qs: { [i]: same ? "found" : "compare" }, st: { [ra]: "seen", [rb]: "seen", [a]: "active", [b]: same ? "found" : "compare" }, look: { [a]: "active", [b]: same ? "found" : "compare" }, note: same ? `${s} = ${show(wa)} / ${show(wb)} = ${show(res.at(-1))}` : `${s}: koreni su ${names[ra]} i ${names[rb]}`, hl: ["if root_a == root_b { a / b } else { -1.0 }"], say: `Pitanje ${code(s)}. ${a === b ? `Oba puta je to isto ime, pa se ${show(wa)} deli samim sobom, i odgovor je tačno 1.` : same ? `Zajednički koren je ${code(names[ra])}: ${code(`${div(q[0], names[ra])} = ${show(wa)}`)}, ${code(`${div(q[1], names[ra])} = ${show(wb)}`)}. Koren se skrati, pa je odgovor ${show(res.at(-1))}.` : `Koreni su ${code(names[ra])} i ${code(names[rb])}, a između njih odnos nije poznat. Odgovor je −1.`}${moved.length ? ` Usput je put skraćen: ${join(moved.map((v) => `${code(names[v])} sada pokazuje pravo na ${code(names[root[v]])}, sa odnosom ${show(vals[v])}`))}.` : ""}` });
      });
      snap({ st: all(range(names.length), "found"), qs: all(range(queries.length), "found"), done: true, answer: answerOf(res), note: `upisa u tabelu pri spajanju: ${size.filter((_, v) => root[v] !== v).length}`, hl: ["queries.iter().map(answer).collect()"], say: `${last(res)} Svaka jednačina koja je nešto spojila promenila je samo jedan red tabele.` });
      return f;
    },
    draw: (f, input) => twoRows(f, input, "roditelj", "ime / roditelj"),
    article: [
      ["Ideja", `
        <p>Običan ${concept("disjunktni-skupovi", "Union-Find")} zna samo ko je sa kim u grupi. Ako uz svaku vezu ka roditelju stoji i broj, zna i koliko: odnos prema korenu je proizvod brojeva na putu do njega. Opšti oblik je na stranici ${concept("union-find-sa-tezinama", "Weighted Union-Find")}.</p>
        <p>Koren ovde ima ulogu jedinice iz prethodnog rešenja, ali se ne bira unapred i sme da se promeni kad se dve grupe spoje.</p>`],
      ["Formula za spajanje", `
        <p>Stigla je jednačina ${code("a/b = v")}. Traženje je dalo ${code("wa = a/A")} i ${code("wb = b/B")}, gde su A i B koreni. Treba ${code("A/B")}:</p>
        <pre>A/B = (a / wa) / (b / wb) = a/b · wb / wa = v · wb / wa</pre>
        <p>Kad B ide pod A, upisuje se obrnut odnos, ${code("wa / (v · wb)")}. Provera koja otkriva okrenutu formulu: posle spajanja ${code("find")} za a i b mora da vrati brojeve čiji je količnik v.</p>`],
      ["Skraćivanje puta", `
        <p>${code("find")} usput svako drugo ime preveže na dedu. Tada mora da se promeni i broj: ${code("x/deda = x/otac · otac/deda")}. Oba se čitaju pre upisa. Koren je sam sebi otac sa brojem 1, pa množenje njim ne menja ništa i nije potreban poseban slučaj.</p>`],
      ["Zašto je tačno", `
        <p>Sve vreme važi: proizvod brojeva od imena do korena je odnos tog imena prema korenu. Spajanje korenu A doda još jedan korak, i formula je izabrana tako da nova jednačina važi. Svi u toj grupi idu preko A, pa su i njihovi odnosi ispravni bez ijedne promene. Skraćivanje dva koraka zameni jednim sa istim proizvodom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O((n + q) · α(n))</b>. α raste toliko sporo da za svaki broj koji staje u memoriju ne prelazi 4. Zbog pravila „manja grupa pod veću“ put i bez skraćivanja ima najviše oko log₂ n koraka. <b>Memorija, O(n)</b>: dva niza.</p>
        <p>Uz to svako pitanje dvaput traži ime u ${concept("hashmap", "HashMap")}, i to je verovatno veći deo vremena od samih koraka ka korenu; posebno nije mereno.</p>`],
      ["Zamke", `
        <ul><li><b>Prevezuje se koren</b>, a ne samo ime iz jednačine. Inače se ostatak grupe otkine.</li>
        <li><b>Odnos i roditelj se menjaju zajedno.</b> Roditelj promenjen bez broja daje pogrešan rezultat tek kod dužih puteva, pa ga kratki testovi ne nađu. Zato u kodu stoje kao par.</li>
        <li><b>Nepoznato ime u pitanju ne sme da se doda</b> u strukturu. Postalo bi svoj koren, pa bi ${code("x/x")} bilo 1.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let (above, up_to_above) = links[up];")} kopira par, pa odmah posle toga sme da se piše u ${code("links[x]")}.</li>
        <li>${code("entry(name).or_insert_with(...)")} izvrši zatvaranje samo za novo ime, i tada mu doda red u oba niza. Zatvaranje dira ${code("links")} i ${code("size")}, a ne ${code("ids")}, pa se pozajmice ne sudaraju.</li>
        <li>${code("answer")} menja ${code("links")} dok čita, zbog skraćivanja. ${code("map")} prima i takvo zatvaranje.</li>
        <li>${concept("let-else", "let-else")} izdvoji oba broja, ili odmah vrati −1.</li></ul>`],
    ],
  };

  const NAME = "[a-z0-9]{1,2}";
  LC.start({
    strict: true,
    number: 399, title: "Evaluate Division", difficulty: "Srednje", url: "https://leetcode.com/problems/evaluate-division/",
    meta: {
      date: "2026-12-30",
      card: "preracunavanje-jedinica",
      summary: "Iz nekoliko poznatih količnika, kao a/b = 2, izračunaj druge, ili vrati −1 kad se ne mogu odrediti.",
      topics: ["Graph", "Math"],
      techniques: ["Depth-first search", "Dynamic programming", "Union-Find", "Weighted Union-Find"],
      structures: ["Graph", "HashMap", "Matrix", "Stack", "Union-Find", "Vec"],
      rust: ["entry", "f64", "let else", "match", "match guards", "push and pop", "while let", "zip"],
    },
    input: {
      fields: [{ id: "eq", label: "jednačine", size: 38 }, { id: "q", label: "pitanja", size: 30 }],
      presets: [
        { label: "Dve grupe i nepoznato ime", values: { eq: "a/b=2, b/c=3, d/c=4, x/y=5", q: "a/d, c/a, b/b, a/x, z/z" } },
        { label: "LeetCode 1", values: { eq: "a/b=2, b/c=3", q: "a/c, b/a, a/e, a/a, x/x" } },
        { label: "LeetCode 2", values: { eq: "a/b=1.5, b/c=2.5, bc/cd=5", q: "a/c, c/b, bc/cd, cd/bc" } },
        { label: "LeetCode 3", values: { eq: "a/b=0.5", q: "a/b, b/a, a/c, x/y" } },
        { label: "Spajanje dve gotove grupe", values: { eq: "a/b=2, b/c=5, p/q=4, q/r=0.5, b/q=10", q: "a/r, r/c, p/a" } },
        { label: "Krug koji se slaže", values: { eq: "a/b=2, b/c=4, a/c=8, d/a=0.5", q: "d/c, c/d, a/c" } },
        { label: "Lanac", values: { eq: "a/b=2, b/c=2, c/d=2, d/e=2, e/f=2, f/g=2", q: "a/g, g/a, d/d" } },
      ],
      parse(t) {
        const parts = (s) => s.toLowerCase().split(/[,;]/).map((p) => p.replace(/\s/g, "")).filter(Boolean);
        const list = parts(t.eq).map((p) => {
          const m = new RegExp(`^(${NAME})/(${NAME})=(\\d+(?:\\.\\d+)?)$`).exec(p);
          if (!m) throw new Error(`jednačine: „${p}“ treba da bude kao a/b=2, sa imenima od jednog ili dva znaka i tačkom u decimalnom broju.`);
          const v = Number(m[3]);
          if (!(v > 0 && v <= 20)) throw new Error(`jednačine: vrednost u „${p}“ mora da bude veća od 0 i najviše 20.`);
          if (String(v).length > 4) throw new Error(`jednačine: za prikaz vrednost u „${p}“ treba da ima najviše 4 znaka.`);
          if (m[1] === m[2]) throw new Error("jednačine: za prikaz imena u jednačini treba da budu različita.");
          return [m[1], m[2], v];
        });
        if (!list.length || list.length > MAX_EQ) throw new Error(`jednačine: za prikaz ih treba od 1 do ${MAX_EQ}.`);
        if (new Set(list.map((e) => [e[0], e[1]].sort().join())).size !== list.length) throw new Error("jednačine: za prikaz isti par ne treba da se ponavlja.");
        if (new Set(list.flatMap((e) => [e[0], e[1]])).size > MAX_NAMES) throw new Error(`jednačine: za prikaz treba najviše ${MAX_NAMES} različitih imena.`);
        const queries = parts(t.q).map((p) => { const m = new RegExp(`^(${NAME})/(${NAME})$`).exec(p); if (!m) throw new Error(`pitanja: „${p}“ treba da bude kao a/c.`); return [m[1], m[2]]; });
        if (!queries.length || queries.length > MAX_Q) throw new Error(`pitanja: za prikaz ih treba od 1 do ${MAX_Q}.`);
        return make(list, queries);
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), names = ["a", "b", "c", "d", "e", "x", "y1"].slice(0, 2 + pick(6)), worth = names.map(() => [1, 2, 4, 5, 10][pick(5)]), list = [];
        for (let k = 1 + pick(MAX_EQ); k > 0; k--) { const a = pick(names.length), b = pick(names.length); if (a !== b && !list.some((e) => e.includes(names[a]) && e.includes(names[b]))) list.push([names[a], names[b], worth[a] / worth[b]]); }
        if (!list.length) list.push([names[0], names[1], worth[0] / worth[1]]);
        const ask = [...names, "z"];
        return make(list, Array.from({ length: 1 + pick(MAX_Q) }, () => [ask[pick(ask.length)], ask[pick(ask.length)]]));
      },
      /** Nezavisno od scena: vrednosti se šire jednačinama, od svakog polaznog imena posebno, dok se nešto menja. */
      valid({ names, eqs, queries }, answer) {
        const want = queries.map(([a, b]) => {
          if (!names.includes(a) || !names.includes(b)) return -1;
          const worth = { [names.indexOf(b)]: 1 };
          for (let again = true; again;) { again = false; for (const e of eqs) { if (e.a in worth && !(e.b in worth)) { worth[e.b] = worth[e.a] / e.v; again = true; } if (e.b in worth && !(e.a in worth)) { worth[e.a] = worth[e.b] * e.v; again = true; } } }
          return worth[names.indexOf(a)] ?? -1;
        });
        const got = JSON.parse(answer);
        return got.length === want.length && got.every((v, i) => Math.abs(v - want[i]) <= 1e-4 * Math.abs(want[i]));
      },
    },
    scenes: [task, walk, allPairs, oneUnit, unionFind],
    compare: {
      nLabel: "broj jednačina", race: [5, 20, 100, 200],
      layouts: [["groups", "više grupa"], ["chain", "lanac"], ["asked", "mnogo pitanja"], ["few", "jedno pitanje"]],
      benchNote: "Kod „više grupa“ i „lanac“ pitanja ima koliko i jednačina, a kod „mnogo pitanja“ 20 puta više. Lanac je najduži mogući put, a jednačine su izmešane. Oko desetine pitanja ima nepoznato ime. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u grupi dobija drugačiji ulaz, a oslobađanje imena iz ulaza je u vremenu, svima jednako. Zadatak dozvoljava do 20 jednačina i 20 pitanja; veće veličine pokazuju kako vreme raste. Prazna polja su merenja koja bi predugo trajala.",
      verdictTitle: "Izabrano: Union-Find sa težinama",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const kinds = { groups: "više grupa", chain: "lanac", asked: "mnogo pitanja", few: "jedno pitanje" }, names = { walk: "obilazak", all_pairs: "svi parovi", one_unit: "jedinica grupe" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.union_find * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.union_find)}`)));
        const g = at("groups", 20), c = at("chain", 1000), a = at("asked", 200), a20 = at("asked", 20), f = at("few", 20), big = at("chain", 10000);
        return `<p>Za 20 jednačina i 20 pitanja, najviše što zadatak dozvoljava, treba mu ${t(g.union_find)}. Jedinica grupe ima za nijansu bolju složenost na papiru, bez činioca α, ali α ne prelazi 4, a ona mora prvo da napravi spisak suseda.</p>
        <ul><li><b>Zašto ne jedinica grupe:</b> na istom ulazu ${t(g.one_unit)}, a na lancu od 10.000 jednačina ${t(big.one_unit)} prema ${t(big.union_find)}. Kad pitanja ima 20 puta više nego jednačina, razlika skoro nestane (${t(a.one_unit)} prema ${t(a.union_find)} za 200 jednačina), jer oba uglavnom traže imena u mapi.</li>
        <li><b>Zašto ne obilazak za svako pitanje:</b> na lancu od 1.000 jednačina ${t(c.walk)} prema ${t(c.union_find)}, ${x(c.walk, c.union_find)} puta sporije. Sa samo jednim pitanjem je mnogo bliže: ${t(f.walk)} prema ${t(f.union_find)} za 20 jednačina.</li>
        <li><b>Zašto ne svi parovi:</b> za 20 jednačina ${t(g.all_pairs)}, a za 200 jednačina i 4.000 pitanja ${t(a.all_pairs)} prema ${t(a.union_find)}. Mnogo pitanja mu ne pomaže dovoljno: i sa 400 pitanja na 20 jednačina traje ${t(a20.all_pairs)} prema ${t(a20.union_find)}, jer je i ovde traženje imena skuplje od čitanja tabele.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom ulazu."}</li></ul>`;
      },
      article: [
        ["Šta koje rešenje pamti", `
          <table><thead><tr><th>rešenje</th><th>pripremljeno</th><th>jedno pitanje</th><th>nova jednačina</th></tr></thead><tbody>
          <tr><td>obilazak</td><td>spisak suseda</td><td>ceo obilazak grupe</td><td>dva upisa</td></tr>
          <tr><td>svi parovi</td><td>n² odnosa</td><td>jedno čitanje</td><td>O(n²), preko dva nova suseda</td></tr>
          <tr><td>jedinica grupe</td><td>odnos prema jedinici</td><td>jedno deljenje</td><td>ponovo preračunati jednu grupu</td></tr>
          <tr><td>Union-Find</td><td>odnos prema roditelju</td><td>dva kratka puta i deljenje</td><td>jedan upis</td></tr></tbody></table>`],
        ["Zašto redosled množenja menja poslednje cifre", `
          <p>${concept("f64", "f64")} posle svakog množenja zaokruži rezultat na oko 16 cifara. Koji će se deo odbaciti zavisi od međurezultata, a međurezultati zavise od redosleda:</p>
          <pre>(0.1 · 0.2) · 0.3 = 0.006000000000000001
0.1 · (0.2 · 0.3) = 0.006</pre>
          <p>Ni deljenje i množenje istim brojem se ne ponište uvek. Recipročna vrednost je već zaokružena, pa je:</p>
          <pre>49 · (1/49) = 0.9999999999999999</pre>
          <p>Obilazak množi redom od prvog imena ka drugom. Tabela spaja delove preko posrednika. Jedinica grupe i Union-Find mere oba imena od trećeg, pa ih podele. Sva četiri su ispravna, a za isto pitanje smeju da vrate različite poslednje cifre.</p>`],
        ["Kako se onda porede rezultati", `
          <p>Ne sa ${code("==")}, nego uz dozvoljenu razliku. Stalna granica, na primer 10⁻⁵, dovoljna je kad su odgovori obične veličine. Kad mogu da budu i 10²⁶ i 10⁻²⁶, bolja je relativna: razlika podeljena vrednošću. Na velikom broju bi stalnu granicu promašio i ispravan rezultat, a kod vrlo malog bi prošla i nula.</p>
          <p>Greška ovde ne može da se nagomila: svako množenje unosi najviše oko 10⁻¹⁶ vrednosti, a za 20 jednačina ih je na putu nekoliko desetina. Oduzimanja bliskih brojeva, koje ume da uništi tačnost, nema.</p>
          <p>Jedno sme da se poredi tačno: poznato ime sa samim sobom je kod sva četiri rešenja baš 1, jer se ili ne množi ništa, ili se broj deli samim sobom.</p>`],
        ["Kad jednačine mogu da se protivreče", `
          <p>U stvarnim podacima to se dešava: neko je uneo kurs naopako ili pomešao gram i kilogram. Union-Find to otkriva pri unosu. Ako imena već imaju zajednički koren, odnos je poznat, i nova jednačina treba da se slaže uz malu dozvoljenu razliku. Ako se ne slaže, zna se koja je jednačina prva pokvarila skup, mada ne i da je baš ona pogrešna.</p>
          <p>Ostala rešenja bi tiho vratila odgovor koji zavisi od redosleda jednačina.</p>
          <p>Kursevi valuta su poseban slučaj: kupovni i prodajni se razlikuju, pa put tamo i nazad ne daje 1. Tada odnos nije jedan broj, i nijedno rešenje sa ove stranice ne važi bez izmene.</p>`],
        ["Kada koje", `
          <ul><li><b>Jednačine i pitanja stižu izmešano</b>, ili treba otkriti grešku: Union-Find.</li>
          <li><b>Odnosi su stalni</b>, a pita se stalno (jedinice mere u programu): jedinica grupe, izračunata jednom. Pitanje ne menja ništa, pa može da ga postavi više niti odjednom.</li>
          <li><b>Treba i objašnjenje</b>, preko kojih se odnosa stiglo do broja: obilazak, jer on zna put.</li>
          <li><b>Svi parovi</b>: kad se ionako ispisuje cela tabela, kao kursna lista.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>${concept("pretraga-u-sirinu", "Obilazak u širinu")}.</b> Red umesto steka. Nađe put sa najmanje množenja, pa je možda za cifru tačniji, a posao je isti.</li>
          <li><b>Logaritmi.</b> Umesto množenja se sabiraju ${code("ln")} vrednosti, pa ni ogroman lanac ne pređe opseg. Ali i logaritam i povratak iz njega zaokružuju, i ${code("2 · 3")} više nije tačno 6.</li>
          <li><b>Pamćenje nađenih odgovora</b> kao novih veza u grafu. Ubrza ponovljena pitanja, a u najgorem slučaju graf naraste do svih parova.</li>
          <li><b>Union-Find bez pravila o veličini.</b> Samo sa skraćivanjem puta je kraći za jedan niz, a pojedinačan put ume da bude dug.</li></ul>`],
      ],
    },
  });
})();
