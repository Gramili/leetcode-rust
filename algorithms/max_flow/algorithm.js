// Najveći protok od izvora do ponora i najmanji rez: kadrovi i crtanje. Motor je u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const NAMES = "SABCDT", R = 21, T = 5, HEIGHT = 480;
  const L = (v) => NAMES[v];
  const code = (s) => `<code>${s}</code>`;
  const N = (v) => code(L(v));
  const word = (p) => p.map(L).join("");
  const route = (p) => `<code>${p.map(L).join(" → ")}</code>`;
  const plural = (k, one, few, many) => (k % 10 === 1 && k % 100 !== 11 ? one : [2, 3, 4].includes(k % 10) && ![12, 13, 14].includes(k % 100) ? few : many);
  const label = (k, x, y, text, o = {}) => mark.text(k, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (k, x, y, text, o = {}) => mark.text(k, x, y, text, { cls: "strong", size: 14, ...o });
  const page = (path, text) => `<a href="../../${path}">${text}</a>`;
  const concept = (p, text) => page(`concepts/${p}.html`, text);
  const BFS = page("algorithms/bfs/index.html", "Breadth-first search");

  // ---------- račun ----------
  const nameOf = ([a, b]) => L(a) + L(b);
  /** Cev i njena povratna su susedi, kao u Rustu: druga je `e ^ 1`, a parne su prave cevi. */
  function build(edges) {
    const to = [], left = [], out = Array.from({ length: 6 }, () => []);
    for (const [a, b, c] of edges) { out[a].push(to.length); to.push(b); left.push(c); out[b].push(to.length); to.push(a); left.push(0); }
    return { to, left, out };
  }
  /** Jedna pretraga: u dubinu ili u širinu, sa povratnim cevima ili bez njih. */
  function search({ to, left, out }, wide, back) {
    const seen = Array(6).fill(false), came = Array(6).fill(-1), ok = (e) => left[e] > 0 && (back || e % 2 === 0);
    if (wide) {
      const queue = [0];
      seen[0] = true;
      for (const u of queue) { if (seen[T]) break; for (const e of out[u]) if (ok(e) && !seen[to[e]]) { seen[to[e]] = true; came[to[e]] = e; queue.push(to[e]); } }
    } else {
      const stack = [[0, -1]];
      while (stack.length) {
        const [u, by] = stack.pop();
        if (seen[u]) continue;
        seen[u] = true; came[u] = by;
        if (u === T) break;
        for (const e of [...out[u]].reverse()) if (ok(e)) stack.push([to[e], e]);
      }
    }
    if (!seen[T]) return { seen, path: null };
    const path = [];
    for (let v = T; v !== 0; v = to[came[v] ^ 1]) path.unshift(came[v]);
    return { seen, path };
  }
  function push(net, path) {
    const room = Math.min(...path.map((e) => net.left[e]));
    for (const e of path) { net.left[e] -= room; net.left[e ^ 1] += room; }
    return room;
  }
  function solve(edges, wide = true, back = true) {
    const net = build(edges), sent = [];
    for (;;) {
      const { path, seen } = search(net, wide, back);
      if (!path) return { net, sent, side: seen, total: sent.reduce((s, x) => s + x.room, 0) };
      sent.push({ path, room: push(net, path) });
    }
  }
  const nodes = (net, path) => [0, ...path.map((e) => net.to[e])];
  const cutOf = (edges, side) => edges.map((x, i) => i).filter((i) => side[edges[i][0]] && !side[edges[i][1]]);
  const sum = (edges, l) => l.reduce((s, i) => s + edges[i][2], 0);
  /** Nezavisna provera: najmanji od svih 16 rezova. */
  function smallest(edges) {
    let best = Infinity;
    for (let m = 0; m < 16; m++) best = Math.min(best, sum(edges, cutOf(edges, [true, m & 1, m & 2, m & 4, m & 8, false])));
    return best;
  }

  // ---------- crtanje ----------
  const POS = [[56, 150], [226, 48], [226, 252], [494, 48], [494, 252], [704, 150]];
  // Mesto natpisa duž cevi, izabrano da ne padne na drugu cev. Ključ je par slova po redu S A B C D T.
  const SPOT = { SA: 0.61, SB: 0.61, SC: 0.26, SD: 0.26, ST: 0.36, AB: 0.4, AC: 0.52, AD: 0.66, AT: 0.68, BC: 0.66, BD: 0.52, BT: 0.68, CD: 0.4, CT: 0.34, DT: 0.34 };
  function spot(a, b) { const [x, y] = [Math.min(a, b), Math.max(a, b)], t = SPOT[L(x) + L(y)]; return [POS[x][0] + (POS[y][0] - POS[x][0]) * t, POS[x][1] + (POS[y][1] - POS[x][1]) * t]; }
  /** Mreža. `flow` je tok po cevi (null znači samo propusnost), `es` stanje cevi, `back` cevi kojima se ide unazad. */
  function drawNet(edges, { flow = null, es = {}, st = {}, back = [], under = {} } = {}) {
    const m = [];
    edges.forEach(([a, b, c], i) => {
      const [x1, y1] = POS[a], [x2, y2] = POS[b], len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, full = flow && flow[i] === c;
      m.push(mark.link("e" + nameOf([a, b]), x1 + ux * (R + 2), y1 + uy * (R + 2), x2 - ux * (R + 4), y2 - uy * (R + 4), { arrow: true, state: es[i] ?? (flow && flow[i] > 0 ? "seen" : "idle") }));
      // Vraćanje je strelica u suprotnom smeru, malo pomerena.
      if (back.includes(i)) m.push(mark.link("b" + nameOf([a, b]), x2 - ux * (R + 4) - uy * 9, y2 - uy * (R + 4) + ux * 9, x1 + ux * (R + 4) - uy * 9, y1 + uy * (R + 4) + ux * 9, { arrow: true, state: "compare" }));
      const [x, y] = spot(a, b);
      m.push(strong("t" + nameOf([a, b]), x, y + 5, flow ? `${flow[i]}/${c}` : String(c), { anchor: "middle", onWire: true, state: full ? "compare" : "idle" }));
    });
    POS.forEach(([x, y], v) => {
      m.push(mark.cell("n" + v, x - R, y - R, 2 * R, 2 * R, L(v), { round: true, size: 18, state: st[v] ?? "idle" }));
      if (under[v] != null) m.push(label("u" + v, x, v === 1 || v === 3 ? y - 28 : y + 38, under[v], { anchor: "middle" }));
    });
    return m;
  }
  /** Ispod mreže: koliko u svaku cev još staje i koliko se iz nje može vratiti. */
  function rooms(edges, left, back, look = {}) {
    const m = [], X = 100, STEP = 64;
    m.push(label("r1", 24, 344, "staje"), ...(back ? [label("r2", 24, 376, "vrati")] : []));
    edges.forEach((x, i) => {
      m.push(label("h" + nameOf(x), X + i * STEP + 28, 318, nameOf(x), { anchor: "middle" }), mark.cell("f" + nameOf(x), X + i * STEP, 326, 56, 26, left[2 * i], { size: 14, state: look[2 * i] ?? (left[2 * i] ? "idle" : "dim") }));
      if (back) m.push(mark.cell("v" + nameOf(x), X + i * STEP, 358, 56, 26, left[2 * i + 1], { size: 14, state: look[2 * i + 1] ?? (left[2 * i + 1] ? "idle" : "dim") }));
    });
    return m;
  }
  /** Putevi kojima je već poslato, i ukupan protok. */
  function sentRow(sent, total, remark = "", y = 414) {
    const m = [label("sL", 24, y + 18, "putevi")];
    let x = 100;
    sent.forEach((s, i) => {
      const t = `${s.name} ${s.room}`, w = t.length * 9 + 12;
      if (x + w > 610) { x = 100; y += 31; }
      m.push(mark.cell("s" + i, x, y, w, 26, t, { size: 14, state: i === sent.length - 1 ? "found" : "seen" })); x += w + 5;
    });
    if (!sent.length) m.push(label("s0", 100, y + 18, "još nijedan"));
    m.push(strong("sum", W - 24, 432, `ukupno: ${total}`, { anchor: "end" }), strong("mark", W - 24, 404, remark, { anchor: "end" }));
    return m;
  }
  const flowOf = (left) => left.filter((_, i) => i % 2);
  const sideLook = (side) => Object.fromEntries(side.map((s, v) => [v, s ? "active" : "seen"]));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kroz rez ne prolazi više nego što rez propušta", height: 400,
    lead: "Koliko vode u sekundi najviše može od <code>S</code> do <code>T</code>, ako svaka cev ima svoju granicu? Slika pokazuje i kako se <b>dokazuje</b> da više ne može: preseci mrežu na dva dela i saberi cevi preko preseka.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Mreža ima izvor S, ponor T i cevi između njih. Svaka cev ide u jednom smeru i ima propusnost. U čvoru se ništa ne zadržava: koliko uđe, toliko i izađe. Traži se <b>najveći protok</b>, i mesto koje ga ograničava.</p>
        <pre>S→A 3, A→T 5, S→B 4, B→T 2      →  3 + 2 = 5</pre>
        <p>Cevi su samo slika. Isto pitanje je koliko podataka staje kroz mrežu računara, koliko robe može preko skladišta, ili koliko radnika može dobiti posao koji ume da radi.</p>`],
      ["Šta je rez", `
        <p>Podeli čvorove u dve grupe, tako da je S u jednoj, a T u drugoj. <b>Rez</b> su cevi koje iz prve grupe vode u drugu, a veličina reza je zbir njihovih propusnosti. Cevi koje vode nazad se <b>ne računaju</b>: one ne pomažu vodi da pređe.</p>`],
      ["Ključno zapažanje", `
        <p>Sve što od S stigne do T mora negde da pređe iz prve grupe u drugu. Zato <b>nijedan protok nije veći ni od jednog reza</b>. To važi za svaki par, bez ikakvog računanja.</p>
        <p>Odatle sledi dokaz koji može svako da proveri: ako neko pokaže protok 15 i rez veličine 15, oba su najbolja. Veći protok bi probio rez, a manji rez bi bio probijen protokom. Ispostavlja se da takav par <b>uvek postoji</b>, i rešenja sa povratnim cevima ga nađu sama.</p>`],
      ["Šta funkcija vraća", `
        <p>Pored broja, i spisak čvorova na izvorovoj strani. Bez njega bi se znalo samo koliko prolazi, a ne i <b>šta treba proširiti</b>. Proširenje cevi koja nije ni u jednom najmanjem rezu ne menja ništa.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Najuža cev nije odgovor.</b> Usko grlo je obično više cevi zajedno, i ne moraju da budu jedna do druge.</li>
        <li><b>Punjenje redom nije dovoljno.</b> Prvi put koji se nađe može da zauzme mesto koje je nekom drugom jedino.</li>
        <li><b>Celi brojevi ostaju celi.</b> Ako su propusnosti celi brojevi, postoji i najbolji raspored u celim brojevima. Zato isti postupak ume da deli i poslove, koji se ne mogu prepoloviti.</li></ul>`],
    ],
    frames({ edges }) {
      const f = [], rough = solve(edges, false, false), best = solve(edges), flow = flowOf(rough.net.left), top = flowOf(best.net.left);
      const all = (l, s) => Object.fromEntries(l.map((i) => [i, s])), first = cutOf(edges, [true, false, false, false, false, false]), last = cutOf(edges, [true, true, true, true, true, false]), least = cutOf(edges, best.side);
      const terms = (l) => (l.length ? l.map((i) => `${nameOf(edges[i])} ${edges[i][2]}`).join(" + ") : "nijedna cev");
      const inside = best.side.flatMap((s, v) => (s ? [v] : []));
      f.push({ note: "broj uz cev: koliko najviše propušta", say: `Koliko najviše može da teče od ${N(0)} do ${N(T)}? Broj uz cev je njena granica, a strelica jedini dozvoljeni smer.` });
      f.push({ flow, note: `jedan raspored: ${rough.total}`, say: `Jedan dozvoljen raspored, sa protokom ${rough.total}. ${code("6/9")} bi značilo: teče 6, a staje 9. U svaki srednji čvor uđe tačno koliko i izađe. Da li može više?` });
      f.push({ es: all(first, "compare"), st: { 0: "active" }, note: `rez oko S: ${sum(edges, first)}`, terms: terms(first), say: `Sve što krene mora da izađe iz ${N(0)}. Zato ne može više od ${sum(edges, first)}, koliko zajedno propuštaju cevi iz njega.` });
      f.push({ es: all(last, "compare"), st: { 0: "active", 1: "active", 2: "active", 3: "active", 4: "active" }, note: `rez oko T: ${sum(edges, last)}`, terms: terms(last), say: `Isto važi i na drugom kraju: sve mora da uđe u ${N(T)}, pa ne može više od ${sum(edges, last)}.` });
      const wrong = edges.map((_, i) => i).filter((i) => !best.side[edges[i][0]] && best.side[edges[i][1]]);
      f.push({ es: all(least, "compare"), st: sideLook(best.side), note: `najmanji rez: ${best.total}`, terms: terms(least), say: `${inside.length === 1 ? "Preseći se može i po sredini, ali ovde to ne daje manji zbir. Najmanji rez je onaj oko izvora." : "Preseći se može i po sredini."} Sa jedne strane ${inside.length === 1 ? "je" : "su"} ${inside.map(N).join(", ")}, a preko reza ${least.length ? `vode samo istaknute cevi: zbir je <b>${best.total}</b>` : "ne vodi <b>nijedna</b> cev"}.${wrong.length ? ` ${wrong.map((i) => code(nameOf(edges[i]))).join(", ")} vodi nazad, pa se ne računa.` : ""}` });
      f.push({ flow: top, es: all(least, "found"), st: sideLook(best.side), answer: best.total, note: `protok = rez = ${best.total}`, terms: terms(least), say: best.total ? `A postoji i raspored sa protokom ${best.total}: sve cevi reza su pune, a nazad preko njega ne teče ništa. Protok i rez su isti broj, pa <b>nijedno ne može bolje</b>.` : `Protok je 0, i rez je 0. Dokaz je isti: preko praznog reza ne može da pređe ništa.` });
      return f;
    },
    draw: (f, { edges }) => [...drawNet(edges, f), strong("note", 24, 344, f.note), ...(f.terms ? [label("terms", 24, 374, f.terms)] : [])],
  };

  // ---------- 1, 2, 3: put po put ----------
  function pathFrames({ edges }, kind) {
    const wide = kind === "ek", back = kind !== "greedy", net = build(edges), f = [], sent = [], best = smallest(edges);
    let total = 0, told = false, longest = 0;
    const snap = (o) => f.push({ left: [...net.left], sent: [...sent], total, ...o });
    snap({ hl: back ? ["left.push(0);"] : ["left.push(room);"], say: kind === "greedy"
      ? `Najprostija zamisao: nađi bilo koji put na kom svuda ima mesta, pusti kroz njega koliko staje, i ponavljaj. Red „staje“ kaže koliko je u kojoj cevi ostalo.`
      : kind === "ff" ? `Isto traženje puta, ali uz svaku cev stoji i <b>povratna</b>. Na početku je prazna. Red „vrati“ kaže koliko je kroz cev već poslato, dakle koliko sme da se povuče.`
        : `Sve je isto kao kod prethodnog rešenja, sem jedne stvari: put se traži <b>u širinu</b>, pa se uvek uzme onaj sa najmanje cevi.` });
    for (;;) {
      const { path, seen } = search(net, wide, back);
      if (!path) {
        const side = seen, cut = cutOf(edges, side), inside = side.flatMap((s, v) => (s ? [v] : []));
        snap({ st: sideLook(side), hl: ["if !seen[t] {"], say: `Puta više nema. Od ${N(0)} se ${inside.length === 1 ? "ne stiže nikuda" : `stiže samo do ${inside.filter(Boolean).map(N).join(", ")}`}: ${cut.length ? "svaka cev koja odatle vodi dalje je puna" : "nijedna cev odatle ne vodi dalje"}${back ? ", a kroz one koje vode ovamo ne teče ništa" : ""}.` });
        snap({ st: sideLook(side), es: Object.fromEntries(cut.map((i) => [i, back ? "found" : "compare"])), remark: back ? `rez: ${total}` : `može: ${best}`, answer: total, hl: ["return (total, seen);"], say: kind === "greedy"
          ? total < best ? `Pohlepno staje na <b>${total}</b>, a može ${best}. Ranije poslato zauzima mesto koje je nekom drugom bilo jedino, a ovo rešenje nema način da se predomisli.` : `Ovde je i pohlepno stiglo do najvećeg, ${best}. To ne znači da je ispravno: imalo je sreće sa redosledom puteva.`
          : `Protok je <b>${total}</b>. Istaknute cevi su rez: ${cut.length ? `${cut.map((i) => edges[i][2]).join(" + ")} = ${sum(edges, cut)}` : "nijedna cev, zbir 0"}. Isti broj, pa je dokaz gotov.${kind === "ek" && sent.length ? ` Broj puteva: ${sent.length}.` : ""}` });
        return f;
      }
      const p = nodes(net, path), room = Math.min(...path.map((e) => net.left[e])), tight = path.filter((e) => net.left[e] === room), returns = path.filter((e) => e % 2);
      const es = Object.fromEntries(path.map((e) => [e >> 1, "active"])), look = Object.fromEntries(path.map((e) => [e, tight.includes(e) ? "compare" : "active"]));
      let why = "";
      if (returns.length) {
        const [i] = returns.map((e) => e >> 1), [a, b] = edges[i];
        why = told ? ` Cev ${code(nameOf(edges[i]))} se prelazi unazad: ${plural(room, "vraća", "vraćaju", "vraća")} se ${room}.` : ` Od ${N(b)} do ${N(a)} ne vodi cev, nego se <b>vraća</b> deo onoga što je ranije poslato kroz ${code(nameOf(edges[i]))}. To što je stizalo u ${N(b)} sada stiže novim putem, a ${N(a)} svoj deo šalje drugde.`;
        told = true;
      }
      const grown = wide && path.length > longest ? (longest ? ` Kraćih puteva više nema, pa dužina raste sa ${longest} na ${path.length}. Nikad se ne smanjuje.` : ` Ima ${path.length} ${plural(path.length, "cev", "cevi", "cevi")}, i kraćeg nema.`) : "";
      longest = path.length;
      snap({ es, look, back: returns.map((e) => e >> 1), st: Object.fromEntries(p.map((v) => [v, "active"])), hl: [wide ? "came[to[e]] = Some(e);" : "stack.push((", "let room = path.iter()"], say: `Put ${route(p)}.${grown} Najmanje mesta je ${tight.length === 1 ? "u" : "u cevima"} ${tight.map((e) => code(nameOf(edges[e >> 1]))).join(", ")}: staje ${room}.${why}` });
      push(net, path); total += room; sent.push({ name: word(p), room });
      snap({ es, st: { 0: "found", [T]: "found" }, hl: back ? ["left[e] -= room;", "left[e ^ 1] += room;"] : ["left[e] -= room;", "total += room;"], say: `Poslato je ${room}, ukupno ${total}. ${sent.length > 1 ? "" : back ? `Duž puta se „staje“ smanjilo, a „vrati“ povećalo za isto toliko: njihov zbir je uvek propusnost cevi.` : `Duž puta se „staje“ smanjilo za ${room}, i to je konačno.`}` });
    }
  }
  const drawPath = (back) => (f, { edges }) => [...drawNet(edges, { ...f, flow: edges.map((x, i) => x[2] - f.left[2 * i]) }), ...rooms(edges, f.left, back, f.look), ...sentRow(f.sent, f.total, f.remark)];

  const greedy = {
    id: "pohlepno", tab: "1. Pohlepno", name: "Pohlepno, bez vraćanja", file: "greedy", title: "Puni put po put, i nikad se ne predomišljaj", height: HEIGHT,
    time: "O(E²)", space: "O(V + E)",
    lead: "Dok ima puta sa slobodnim mestom, pošalji kroz njega koliko staje. Zvuči razumno, i <b>nije tačno</b>.",
    pro: "Kratko, svaki korak je dozvoljen raspored, pa može da se prekine bilo kad", con: "Ume da stane pre najvećeg protoka, i ne kaže da je stalo",
    article: [
      ["Ideja", `
        <p>Voda teče putevima od S do T. Nađe se jedan, kroz njega pusti onoliko koliko propušta najuža cev na njemu, i traži se sledeći. Svaki put napuni bar jednu cev, pa puteva ne može da bude više nego cevi.</p>`],
      ["Gde zaglavi", `
        <p>U početnom primeru prvi put je S → A → C → T, i njime ode 6. Cev C → T je time puna. Ali B ima samo jedan izlaz, u C, a A ih ima tri. A je potrošio ono što je jedino B-u trebalo, i sve što bi krenulo preko B staje u C. Rezultat je 9, a može 15.</p>`],
      ["Zašto redosled ne pomaže", `
        <p>Može se reći: biraj najkraće puteve. U istom primeru to daje 8, 1 i 5, zajedno <b>14</b>, i opet je premalo. Test ${code("shortest_paths_do_not_save_greedy")} proverava da posle ta tri puta slobodnog više nema.</p>
        <p>Neki redosled uvek vodi do najvećeg, ali da bi se znao, treba već imati odgovor.</p>`],
      ["Greška koja se teško primeti", `
        <p>Od 3.000 malih slučajnih mreža u testovima, sa najviše sedam čvorova, pohlepno je promašilo samo <b>10</b>. Ko ga proveri na nekoliko primera, poverovaće mu. Na mrežama iz merenja razlika je velika: tabela je u „Poređenju“.</p>`],
      ["Složenost", `
        <p><b>Vreme O(E²)</b> kad cevi ima bar koliko i čvorova: najviše E puteva, a za svaki jedna pretraga. <b>Memorija O(V + E)</b>.</p>`],
    ],
    frames: (input) => pathFrames(input, "greedy"),
    draw: drawPath(false),
  };

  const ff = {
    id: "ford-fulkerson", tab: "2. Ford-Fulkerson", name: "Ford-Fulkerson", file: "ford_fulkerson", title: "Povratna cev: poslato sme da se vrati", height: HEIGHT,
    time: "O(E · F)", space: "O(V + E)",
    lead: "Uz svaku cev ide i povratna, u koju staje tačno onoliko koliko je kroz pravu već poslato. Put sme da ide i njom, i to znači: <b>predomisli se</b>.",
    pro: "Tačno, i kratko: na pohlepno rešenje se dodaje samo nekoliko redova; najbrže od dva prosta na mrežama sa propusnošću 1", con: "Broj puteva zavisi od veličine protoka, pa loš redosled može da ih napravi koliko i jedinica protoka",
    article: [
      ["Ideja", `
        <p>Pohlepnom rešenju nedostaje samo mogućnost da ispravi raniji izbor. Umesto da se traži šta treba ispraviti, uvede se povratna cev, i <b>ista pretraga</b> to nađe sama.</p>
        <p>Ako kroz A → C teče 6, od C ka A može da se „pošalje“ do 6. Voda ne teče uzbrdo: kroz A → C prosto teče manje, a A svoj višak šalje drugim putem.</p>`],
      ["Zašto raspored ostaje dozvoljen", `
        <p>Neka put dođe u C iz B, a ode u A povratnom cevi, za 1. U C sada stiže 1 više iz B i 1 manje iz A: zbir je isti. Iz A u C ide 1 manje, a tačno toliko put šalje dalje iz A. U svakom čvoru i dalje uđe koliko i izađe.</p>`],
      ["Zašto je na kraju najveći", `
        <p>Kad puta više nema, pogledaj čvorove do kojih se od S još stiže. T nije među njima, pa je to jedan rez.</p>
        <ul><li>Svaka cev koja iz te grupe vodi napolje je <b>puna</b>. Da nije, stiglo bi se i dalje.</li>
        <li>Svaka cev koja u grupu ulazi je <b>prazna</b>. Da nije, imala bi povratnu, i opet bi se stiglo dalje.</li></ul>
        <p>Preko reza zato prelazi tačno zbir njegovih propusnosti. Protok je jednak rezu, a veći ne postoji. Ovo je dokaz čuvene teoreme da su najveći protok i najmanji rez isti broj, i ujedno razlog što funkcija rez vraća besplatno.</p>`],
      ["Koliko puteva", `
        <p>Svaki put doda bar 1, pa ih je najviše F, koliko i protoka. Ta granica može i da se dostigne: u rombu sa cevima od po 1.000 i srednjom od 1, naizmeničan izbor puta preko srednje šalje po 1, i treba 2.000 puteva umesto dva. Slika je u tabu „Dublje“.</p>
        <p>Granica zavisi od <b>vrednosti</b> brojeva, a ne samo od njihove količine. Sa propusnošću u bajtovima umesto u megabajtima ista mreža može da traje mnogo duže. A sa propusnostima koje nisu ni celi brojevi ni razlomci, poznato je da postupak ne mora ni da se završi.</p>`],
      ["Zamke", `
        <ul><li><b>Povratna cev kreće od nule</b>, a ne od propusnosti. Inače bi se vraćalo i ono što nije poslato.</li>
        <li><b>I povratna se troši.</b> Kad se njom ide, u pravu cev opet staje više. Zato jedan isti red, ${code("left[e ^ 1] += room")}, važi za oba smera.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Prava i povratna cev se dodaju jedna za drugom, pa su brojevi 0 i 1, 2 i 3. ${code("e ^ 1")} menja poslednji bit i daje drugu iz para. Nema ni strelica između njih, ni pitanja ko je čiji vlasnik. Vidi ${page("rust_patterns/arena_indices/index.html", "Arena indices")}.</li>
        <li>${code("to[e ^ 1]")} je odakle cev kreće, pa ni to ne mora posebno da se čuva.</li>
        <li>Pretraga ima svoj stek u nizu. Rekurzivni oblik je kraći, ali put može da bude dug koliko i mreža; test ${code("long_pipe")} ima 200.000 čvorova u nizu.</li></ul>`],
    ],
    frames: (input) => pathFrames(input, "ff"),
    draw: drawPath(true),
  };

  const ek = {
    id: "edmonds-karp", tab: "3. Edmonds-Karp", name: "Edmonds-Karp", file: "edmonds_karp", title: "Uvek put sa najmanje cevi", height: HEIGHT,
    time: "O(V · E²)", space: "O(V + E)",
    lead: "Jedina izmena je pretraga: umesto u dubinu, ide se u širinu. Time broj puteva prestaje da zavisi od veličine protoka.",
    pro: "Vreme zavisi samo od oblika mreže, ne i od brojeva na cevima", con: "Posle svakog puta cela pretraga ispočetka, iako se promenilo samo nekoliko cevi",
    article: [
      ["Ideja", `
        <p>Ford-Fulkerson ne kaže koji put da se uzme, i loš izbor ga može usporiti hiljadama puta. ${BFS} uvek prvo nađe put sa <b>najmanje cevi</b>, i ispostavi se da je to dovoljno da se sve loše mogućnosti isključe.</p>`],
      ["Zašto se dužina ne smanjuje", `
        <p>Poređaj čvorove po udaljenosti od S. Najkraći put uvek ide za jedan dalje. Kad se kroz njega pošalje, nove su samo povratne cevi, a one vode za jedan <b>bliže</b>. Takva cev nikome ne može da skrati put od S. Zato udaljenosti samo rastu ili ostaju iste.</p>`],
      ["Koliko puteva", `
        <p>Svaki put napuni bar jednu cev. Da bi se ona ponovo napunila, mora se pre toga ići njome unazad, a tada joj je početak za bar 2 dalje od S nego ranije. Udaljenost je manja od V, pa se svaka cev napuni najviše oko V/2 puta. Ukupno je to najviše reda V · E puteva, <b>bez obzira na propusnosti</b>.</p>`],
      ["Složenost", `
        <p><b>Vreme O(V · E²)</b>: toliko puteva, a svaki traži jednu pretragu od O(E). U praksi ih je mnogo manje od te granice.</p>`],
      ["Kada je sporiji od prethodnog", `
        <p>Pretraga u širinu obiđe velik deo mreže pre nego što dođe do T, a ona u dubinu ponekad skoro pravo pogodi. U probi na jednoj mreži za uparivanje sa 1.000 čvorova prva je po putu obilazila oko 350 čvorova, a druga oko 60. Kad je svaki put vredan tačno 1, kao kod uparivanja, izbor puta ne donosi ništa, i tu Ford-Fulkerson pobeđuje. Brojke su u „Poređenju“.</p>`],
      ["Detalji u Rustu", `
        <p>Čvor se ovde obeležava kad se <b>stavi</b> u red, a ne kad se iz njega uzme. Prvi dolazak je najkraći, pa kasniji ne sme da promeni ${code("came")}. Kod pretrage u dubinu je obrnuto, i zato se dva rešenja razlikuju u tom jednom mestu više nego što izgleda.</p>`],
    ],
    frames: (input) => pathFrames(input, "ek"),
    draw: drawPath(true),
  };

  // ---------- 4. Dinic ----------
  const dinic = {
    id: "dinic", tab: "4. Dinic", name: "Dinic", file: "dinic", title: "Jedna pretraga, pa svi putevi iste dužine odjednom", height: HEIGHT, best: true,
    time: "O(V² · E)", space: "O(V + E)",
    lead: "Pretraga u širinu ne nalazi put, nego svakom čvoru dodeli <b>nivo</b>. Kroz te nivoe se zatim pošalje sve što može, pa tek onda sledi nova pretraga.",
    pro: "Jedna pretraga služi mnogo puteva; najbrži od tačnih u svakom merenju", con: "Najviše koda, i dva brojača (nivo i sledeća cev) koji moraju da se slažu",
    article: [
      ["Ideja", `
        <p>Edmonds-Karp posle svakog puta baci sve što je pretraga saznala. A dužina najkraćeg puta se često ne promeni desetinama puta zaredom. Dinic zato radi u <b>fazama</b>: jednom odredi nivoe, a onda šalje putem za putem, sve dok put te dužine postoji.</p>`],
      ["Šta je dozvoljena cev", `
        <p>Samo ona koja vodi sa nivoa <code>k</code> na nivo <code>k + 1</code> i u koju još nešto staje. Ko se drži toga, ne može da se vrti u krug, i svaki put koji stigne do T je najkraći.</p>`],
      ["Zašto se ništa ne gleda dvaput", `
        <p>${code("next[u]")} pokazuje na prvu cev čvora <code>u</code> za koju se još ne zna da je beskorisna. Kad je cev puna ili vodi u ćorsokak, brojač ode dalje. U istoj fazi se to <b>ne može popraviti</b>: nove povratne cevi vode na niži nivo, a takve nisu dozvoljene. Zato brojač nikad ne ide unazad.</p>
        <p>Bez njega bi isti ćorsokak bio obilazen iz početka za svaki put. To je najčešća greška u zapisima ovog algoritma: rezultat je tačan, a brzina nestane.</p>`],
      ["Zašto faza ima malo", `
        <p>Kad se faza završi, puta te dužine više nema, pa je sledeći bar za jednu cev duži. Put ne može da ima više od V − 1 cevi, i faza je zato manje od V. Svaka je jedna pretraga i najviše E puteva od po V koraka, i odatle <b>O(V² · E)</b>.</p>
        <p>Kad je svaka propusnost 1, kao kod uparivanja, granica je mnogo bolja, O(E · √V). To je isti posao koji radi postupak poznat kao Hopcroft-Karp.</p>`],
      ["Odakle se nastavlja", `
        <p>Posle slanja se ne kreće od S. Deo puta ispred prve pune cevi i dalje vredi, pa se put samo skrati do nje. Što su putevi duži, to je ušteda veća.</p>`],
      ["Rez", `
        <p>Poslednja pretraga nije uspela da dodeli nivo čvoru T. Čvorovi koji nivo <b>imaju</b> su izvorova strana reza, pa se on dobija bez dodatnog posla.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Nivo je ${code("Option<usize>")}, pa „nedostupno“ nije poseban broj koji se lako zaboravi. ${code("level[u].map(|l| l + 1)")} za nedostupan čvor daje ${code("None")}.</li>
        <li>Put je niz cevi, a čvor na kom smo se čita iz poslednje. Nema rekurzije, koju većina zapisa ovog algoritma ima.</li></ul>`],
    ],
    frames({ edges }) {
      const net = build(edges), { to, left, out } = net, f = [], sent = [];
      let total = 0, phase = 0, taught = {};
      const once = (k) => (taught[k] ? false : (taught[k] = true));
      const snap = (o) => f.push({ left: [...left], sent: [...sent], total, phase, ...o });
      snap({ hl: ["left.push(0);"], say: `Cevi i povratne cevi su iste kao ranije. Novo je to što jedna pretraga u širinu neće dati jedan put, nego <b>raspored po nivoima</b> za mnogo puteva.` });
      for (;;) {
        const level = Array(6).fill(null), queue = [0];
        level[0] = 0;
        for (const u of queue) for (const e of out[u]) if (left[e] > 0 && level[to[e]] == null) { level[to[e]] = level[u] + 1; queue.push(to[e]); }
        const under = level.map((l) => (l == null ? "nema" : `nivo ${l}`));
        if (level[T] == null) {
          const side = level.map((l) => l != null), cut = cutOf(edges, side);
          snap({ under, st: sideLook(side), hl: ["if level[t].is_none() {"], say: `Nova pretraga: ${N(T)} više nema nivo, jer do njega ne vodi nijedna slobodna cev. Gotovo je.` });
          snap({ under, st: sideLook(side), es: Object.fromEntries(cut.map((i) => [i, "found"])), remark: `rez: ${total}`, answer: total, hl: ["return (total, side);"], say: `Protok je <b>${total}</b>, ${!phase ? "jer ni prva pretraga nije stigla do kraja" : phase === 1 ? "iz jedne faze" : `za koji je trebalo ${phase} ${plural(phase, "faza", "faze", "faza")}`}. Čvorovi sa nivoom su izvorova strana reza: ${cut.length ? `${cut.map((i) => edges[i][2]).join(" + ")} = ${sum(edges, cut)}` : "cevi preko njega nema, zbir je 0"}.` });
          return f;
        }
        phase++;
        const allowed = Object.fromEntries(left.flatMap((r, e) => (r > 0 && level[to[e ^ 1]] != null && level[to[e]] === level[to[e ^ 1]] + 1 ? [[e, "active"]] : [])));
        const wires = () => Object.fromEntries(Object.keys(allowed).filter((e) => left[e] > 0).map((e) => [e >> 1, "active"]));
        snap({ under, look: allowed, es: wires(), back: Object.keys(allowed).filter((e) => e % 2).map((e) => e >> 1), hl: ["level[to[e]] = level[u].map(|l| l + 1);"], say: `${phase}. faza: ${N(T)} je na nivou ${level[T]}. ${once("level") ? `Istaknute su cevi koje vode tačno jedan nivo dalje. <b>Samo njima se ide</b>, pa je svaki put koji stigne do ${N(T)} najkraći.` : `Kraćih puteva više nema, pa su nivoi izračunati ponovo.`}` });
        const next = Array(6).fill(0), path = [];
        for (;;) {
          const u = path.length ? to[path.at(-1)] : 0;
          if (u === T) {
            const p = nodes(net, path), room = Math.min(...path.map((e) => left[e])), returns = path.filter((e) => e % 2);
            const look = Object.fromEntries(path.map((e) => [e, "found"])), es = Object.fromEntries(path.map((e) => [e >> 1, "found"]));
            push(net, path); total += room; sent.push({ name: word(p), room });
            const full = path.findIndex((e) => left[e] === 0), at = full ? to[path[full - 1]] : 0;
            snap({ under, look, es, back: returns.map((e) => e >> 1), st: Object.fromEntries(p.map((v) => [v, "found"])), hl: ["left[e ^ 1] += room;", "path.truncate(full.unwrap_or(0));"], say: `Putem ${route(p)} je poslato ${room}, ukupno ${total}.${returns.length ? ` Kroz ${returns.map((e) => code(nameOf(edges[e >> 1]))).join(", ")} se ide unazad, dakle vraća se ranije poslato.` : ""} Prva puna cev na njemu je ${code(nameOf(edges[path[full] >> 1]))}, pa se nastavlja iz ${N(at)}${once("cut") ? ", bez nove pretrage" : ""}.` });
            path.length = full;
          } else if (next[u] < out[u].length) {
            const e = out[u][next[u]];
            if (left[e] > 0 && level[to[e]] === level[u] + 1) path.push(e); else next[u]++;
          } else if (path.length) {
            const e = path.pop(), from = to[e ^ 1];
            next[from]++;
            snap({ under, look: { [e]: "compare" }, es: { [e >> 1]: "compare" }, st: { [u]: "compare", [from]: "active" }, hl: ["next[to[e ^ 1]] += 1;"], say: `Iz ${N(u)} nema više nijedne dozvoljene cevi: ${once("dead") ? `ćorsokak. Vraćamo se u ${N(from)}, a njegov brojač prelazi na sledeću cev, pa se ${N(u)} odatle <b>u ovoj fazi više ne pokušava</b>.` : `nazad u ${N(from)}, i na njegovu sledeću cev.`}` });
          } else break;
        }
      }
    },
    draw: (f, { edges }) => [...drawNet(edges, { ...f, flow: edges.map((x, i) => x[2] - f.left[2 * i]) }), ...rooms(edges, f.left, true, f.look), ...sentRow(f.sent, f.total, f.remark), strong("ph", W - 24, 460, f.phase ? `faza: ${f.phase}` : "", { anchor: "end" })],
  };

  // ---------- dublje ----------
  /** Mala mreža u obliku romba: S levo, A gore, B dole, T desno. */
  const DIAMOND = { S: [90, 120], A: [300, 40], B: [300, 200], T: [510, 120] };
  function diamond(parts, labels, st = {}) {
    const m = [];
    for (const [k, state, flip] of parts) {
      const [a, b] = flip ? [k[1], k[0]] : [k[0], k[1]], [x1, y1] = DIAMOND[a], [x2, y2] = DIAMOND[b], len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      m.push(mark.link("d" + k, x1 + ux * 24, y1 + uy * 24, x2 - ux * 26, y2 - uy * 26, { arrow: true, state }));
    }
    for (const [k, t] of Object.entries(labels)) { const [a, b] = [DIAMOND[k[0]], DIAMOND[k[1]]]; m.push(strong("dl" + k, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 5, t, { anchor: "middle", onWire: true })); }
    for (const [k, [x, y]] of Object.entries(DIAMOND)) m.push(mark.cell("dn" + k, x - 22, y - 22, 44, 44, k, { round: true, size: 18, state: st[k] ?? "idle" }));
    return m;
  }
  const PEOPLE = ["Ana", "Bora", "Ceca"], JOBS = ["kasa", "magacin", "dostava"], CAN = [[0, 0], [0, 1], [1, 0], [1, 2], [2, 2]];
  const figures = {
    "Šta znači ići unazad": {
      label: "Sve cevi propuštaju po 1", height: 270,
      frames: () => [
        { p: [["SA", "active"], ["AB", "active"], ["BT", "active"], ["SB", "idle"], ["AT", "idle"]], l: { SA: "1/1", AB: "1/1", BT: "1/1", SB: "0/1", AT: "0/1" }, t: "protok 1", say: "Prvi put je otišao preko sredine: S → A → B → T. Cev iz S u B je slobodna, ali iz B u T više ne staje ništa." },
        { p: [["SA", "seen"], ["AB", "compare", true], ["BT", "seen"], ["SB", "active"], ["AT", "active"]], l: { SA: "1/1", AB: "vrati 1", BT: "1/1", SB: "0/1", AT: "0/1" }, t: "traži se drugi put", say: "Drugi put: S → B, pa <b>unazad</b> do A, pa A → T. Unazad znači: B je dobio svoju jedinicu iz S, i onu iz A više ne treba." },
        { p: [["SA", "found"], ["AB", "dim"], ["BT", "found"], ["SB", "found"], ["AT", "found"]], l: { SA: "1/1", AB: "0/1", BT: "1/1", SB: "1/1", AT: "1/1" }, t: "protok 2", say: "Kad se saberu, kroz sredinu ne teče <b>ništa</b>. Ostala su dva obična puta, S → A → T i S → B → T. Niko nije morao da pogodi da je prvi bio loš." },
      ],
      draw: (f) => [...diamond(f.p, f.l), strong("dt", 590, 125, f.t)],
    },
    "Loš izbor puta": {
      label: "Četiri cevi od 1.000 i jedna od 1", height: 270,
      frames: () => [
        { p: [["SA", "idle"], ["AB", "idle"], ["BT", "idle"], ["SB", "idle"], ["AT", "idle"]], l: { SA: "0/1000", AB: "0/1", BT: "0/1000", SB: "0/1000", AT: "0/1000" }, t: "putevi: 0", say: "Najveći protok je očigledno 2.000. Koliko puteva treba?" },
        { p: [["SA", "active"], ["AB", "compare"], ["BT", "active"], ["SB", "idle"], ["AT", "idle"]], l: { SA: "1/1000", AB: "1/1", BT: "1/1000", SB: "0/1000", AT: "0/1000" }, t: "putevi: 1", say: "Ako pretraga prvo krene preko sredine, staje samo 1." },
        { p: [["SA", "seen"], ["AB", "compare", true], ["BT", "seen"], ["SB", "active"], ["AT", "active"]], l: { SA: "1/1000", AB: "0/1", BT: "1/1000", SB: "1/1000", AT: "1/1000" }, t: "putevi: 2", say: "Sledeći put se vrati istom cevi, i opet pošalje 1. Sredina je sada ponovo prazna, i sve može ispočetka." },
        { p: [["SA", "found"], ["AB", "dim"], ["BT", "found"], ["SB", "found"], ["AT", "found"]], l: { SA: "1000/1000", AB: "0/1", BT: "1000/1000", SB: "1000/1000", AT: "1000/1000" }, t: "putevi: 2.000", say: "Tako do kraja: <b>2.000 puteva</b>. Dva najkraća, S → A → T i S → B → T, poslala bi isto u dva koraka. Zato Edmonds-Karp i Dinic biraju po dužini." },
      ],
      draw: (f) => [...diamond(f.p, f.l), strong("dt", 590, 125, f.t)],
    },
    "Uparivanje je protok": {
      label: "Ko šta ume da radi", height: 280,
      frames: () => [
        { on: [], say: "Linija znači „ume da radi“. Svako dobija najviše jedan posao, i svaki posao najviše jednog čoveka. To je mreža u kojoj svaka cev propušta 1: izvor vodi u svakog čoveka, a svaki posao u ponor." },
        { on: [[0, 0]], say: "Prvi put: Ana dobija kasu." },
        { on: [[0, 0]], hot: [[1, 0], [0, 1]], drop: [[0, 0]], say: "Bora ume da radi kasu, a ona je zauzeta. Put ide <b>unazad</b> kroz Anin posao: Ana prelazi u magacin, a kasa se oslobađa." },
        { on: [[0, 1], [1, 0]], say: "Dvoje raspoređenih. Niko nije izgubio posao, samo ga je promenio." },
        { on: [[0, 1], [1, 0], [2, 2]], done: true, say: "Ceca dobija dostavu, i svi su raspoređeni. Protok je 3, koliko i parova. Pošto su propusnosti celi brojevi, niko ne može da dobije pola posla." },
      ],
      draw(f) {
        const m = [], has = (l, a, b) => l?.some(([x, y]) => x === a && y === b), y = (i) => 40 + i * 84;
        for (const [a, b] of CAN) m.push(mark.link(`c${a}${b}`, 254, y(a) + 20, 476, y(b) + 20, { arrow: true, state: has(f.drop, a, b) ? "compare" : has(f.hot, a, b) ? "active" : has(f.on, a, b) ? "found" : "idle" }));
        PEOPLE.forEach((t, i) => m.push(mark.cell("p" + i, 150, y(i), 100, 40, t, { size: 15, state: f.on.some((x) => x[0] === i) ? "found" : "idle" })));
        JOBS.forEach((t, i) => m.push(mark.cell("j" + i, 480, y(i), 110, 40, t, { size: 15, state: f.on.some((x) => x[1] === i) ? "found" : "idle" })));
        return m;
      },
    },
  };
  const deep = {
    title: "Protok: isti račun za cevi, poslove i preseke", figures,
    article: [
      ["Čemu služi", `
        <p>Retko ko zaista računa cevi. Protok je važan jer se u njega pretvaraju pitanja koja na njega ne liče:</p>
        <ul><li>ko koji posao, koja soba kom gostu, koji recenzent kom radu;</li>
        <li>koliko najviše puteva između dva servera nema nijednu zajedničku vezu;</li>
        <li>koje najmanje veza treba prekinuti da se dva dela mreže razdvoje;</li>
        <li>koje poslove prihvatiti kad neki traže istu skupu pripremu.</li></ul>
        <p>Posao je tada u crtanju mreže, a račun je uvek isti.</p>`],
      ["Analogija", `
        <p>Raspodela posla u firmi. Prvi raspored je napravljen redom, i na kraju neko nema šta da radi. Dobar šef tada ne počinje ispočetka, nego pita: „možeš li ti nešto drugo, pa da ovo prepustiš?“ Povratna cev je to pitanje, a pretraga ga postavlja dalje, sve dok neko ne kaže da može.</p>`],
      ["Šta znači ići unazad", `
        <p>Povratna cev zbunjuje jer izgleda kao da voda teče u suprotnom smeru. Zapravo se samo <b>odustaje</b> od dela ranije odluke. Najmanji primer ima četiri čvora.</p>`],
      ["Loš izbor puta", `
        <p>Sa povratnim cevima svaki redosled puteva vodi do tačnog odgovora. Do njega može da se stigne brzo ili veoma sporo.</p>`],
      ["Uparivanje je protok", `
        <p>Ljudi i poslovi su najčešća upotreba. Test ${code("matching_is_a_flow_of_ones")} na 300 slučajnih tabela poredi protok sa isprobavanjem svih rasporeda.</p>
        <p>Kad posao može da radi više ljudi, propusnost od posla do ponora postane taj broj. Kad čovek sme na dva posla, menja se broj na cevi iz izvora. Račun ostaje isti.</p>`],
      ["Kako se zadatak pretvara u mrežu", `
        <ul><li><b>Više izvora ili ponora.</b> Dodaj jedan novi izvor i iz njega cev do svakog pravog, sa onoliko koliko taj daje.</li>
        <li><b>Čvor sa granicom.</b> Podeli ga na „ulaz“ i „izlaz“ i između njih stavi cev sa tom granicom.</li>
        <li><b>Veza u oba smera.</b> Dve cevi, po jedna za svaki smer.</li>
        <li><b>Zabrana.</b> Ono što ne sme da se preseče dobija propusnost veću od zbira svih ostalih, pa ga najmanji rez zaobiđe.</li></ul>`],
      ["Prednosti i mane", `
        <ul><li><b>Prednost</b> je dokaz koji stiže uz odgovor. Rez se proverava jednim sabiranjem, bez poverenja u program.</li>
        <li><b>Mana</b> je što cena ne postoji. „Svako ume, ali neko je skuplji“ traži najjeftiniji među najvećim protocima, a to je drugi, sporiji algoritam.</li>
        <li><b>Mana</b> je i što su sve jedinice iste. Kad roba ima vrste, svaka sa svojim odredištem, zadatak sa celim brojevima postaje mnogo teži.</li></ul>`],
      ["Veze sa drugim algoritmima", `
        <p>${BFS} je unutrašnji korak i ovde i kod Edmonds-Karpa. Ispravljanje ranijeg izbora je ono što ${concept("pohlepni-izbor", "pohlepnom izboru")} nedostaje. ${page("algorithms/bellman_ford/index.html", "Bellman-Ford")} se javlja kad cevi imaju i cenu: povratna cev tada ima negativnu, jer vraćanje štedi novac.</p>`],
    ],
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "broj čvorova",
    layouts: [["slucajna", "slučajna mreža"], ["slojevi", "slojevi po deset čvorova"], ["uparivanje", "uparivanje, sve propušta 1"]],
    race: [10, 100, 1000, 10000],
    benchNote: "Medijana 11 krugova od po najmanje 8 ms, <code>cargo run --release</code>; krug duži od 100 ms meren je tri puta. Vreme je prosek po mreži, a za svaku veličinu ih je od 3 do 20. Nanosekunde važe za ovaj računar; bitni su odnosi. Pohlepno rešenje je na slici radi poređenja, ali njegov protok uglavnom nije najveći.",
    verdictTitle: "Izabrano: Dinic",
    verdict(bench, num) {
      const r = (x) => num(Math.round(x * 10) / 10), ms = (x) => (x >= 1e6 ? `${r(x / 1e6)} ms` : `${r(x / 1e3)} µs`);
      const at = (k, n) => bench[k].find((x) => x.n === n), S = 1000, rows = compare.layouts.map(([k, t]) => [t, at(k, S)]);
      const all = compare.layouts.flatMap(([k, t]) => bench[k].map((x) => ({ ...x, t }))), lost = all.filter((x) => Math.min(x.ford_fulkerson, x.edmonds_karp) < x.dinic), beaten = all.filter((x) => x.greedy < x.dinic);
      const ek = all.map((x) => x.edmonds_karp / x.dinic), ff = all.map((x) => x.ford_fulkerson / x.dinic), pair = at("uparivanje", 10000), wild = at("slucajna", S);
      return `<p>Na mrežama od 1.000 čvorova:</p>
        <table><thead><tr><th>mreža</th><th>pohlepno (protok)</th><th>Ford-Fulkerson</th><th>Edmonds-Karp</th><th>Dinic (protok)</th></tr></thead><tbody>
        ${rows.map(([t, b]) => `<tr><td>${t}</td><td>${ms(b.greedy)} (${r(b.greedy_protok)})</td><td>${ms(b.ford_fulkerson)}</td><td>${ms(b.edmonds_karp)}</td><td>${ms(b.dinic)} (${r(b.dinic_protok)})</td></tr>`).join("")}</tbody></table>
        <p>Dinic je izabran jer od dva rešenja čija granica ne zavisi od propusnosti ima bolju, a i u merenju je brži: od Edmonds-Karpa od ${r(Math.min(...ek))} do ${r(Math.max(...ek))} puta, a od Ford-Fulkersona od ${r(Math.min(...ff))} do ${r(Math.max(...ff))} puta.</p>
        <ul><li><b>Pohlepno je netačno:</b> na slučajnoj mreži od 1.000 čvorova nađe ${r((100 * wild.greedy_protok) / wild.dinic_protok)} % najvećeg protoka. ${beaten.length ? `Od Dinica je brže samo na: ${beaten.map((x) => `${x.t}, ${num(x.n)}`).join("; ")}.` : "Pri tome nije ni brže od Dinica."}</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `od nekog tačnog rešenja je sporije na: ${lost.map((x) => `${x.t}, ${num(x.n)}`).join("; ")}.` : "u brzini nigde u ovom merenju. Gubi u jednostavnosti: ima najviše stanja, i greška u brojaču sledeće cevi se ne vidi u rezultatu, nego samo u vremenu."}</li>
        <li><b>Redosled druga dva nije stalan:</b> na slučajnoj mreži je Edmonds-Karp ${r(wild.ford_fulkerson / wild.edmonds_karp)} puta brži od Ford-Fulkersona, a na uparivanju sa 10.000 čvorova ${r(pair.edmonds_karp / pair.ford_fulkerson)} puta sporiji.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Slučajna mreža ima kratke puteve i velike propusnosti. Tu Ford-Fulkerson pretragom u dubinu nalazi duge, zaobilazne puteve kroz koje staje malo. U probi na jednoj takvoj mreži, sa 1.000 čvorova i protokom 1.223, broj puteva mu je bio 1.223, prosečno sa oko 660 cevi, a Edmonds-Karpu 78 puteva od oko 5 cevi. Slojevi teraju svaki put da bude dug, i tu Edmonds-Karp plaća celu pretragu za svaki od njih, a Dinic jednu za sve iste dužine. Kod uparivanja svaki put vredi 1, i broj puteva je isti ma kako se birali.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>pohlepno</th><th>Ford-Fulkerson</th><th>Edmonds-Karp</th><th>Dinic</th></tr></thead><tbody>
        <tr><td>koje cevi su usko grlo</td><td>ne zna</td><td colspan="3">cevi koje izlaze iz vraćenog skupa čvorova</td></tr>
        <tr><td>koliko teče kroz svaku cev</td><td>propusnost manje ${code("left")}</td><td colspan="3">${code("left[e ^ 1]")} svake prave cevi</td></tr>
        <tr><td>jedna cev je proširena</td><td>ispočetka</td><td colspan="3">povećati ${code("left")} i nastaviti gde se stalo</td></tr>
        <tr><td>dovoljno je znati da li može bar K</td><td>„ne“ ništa ne znači</td><td colspan="2">stati čim zbir dostigne K</td><td>isto, provera posle svakog puta</td></tr>
        <tr><td>propusnosti su veoma veliki brojevi</td><td>svejedno</td><td>opasno, granica raste sa njima</td><td colspan="2">svejedno</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka nema grafove. Paket <code>petgraph</code> ima u modulu <code>maximum_flow</code> funkciju <a href="https://docs.rs/petgraph/latest/petgraph/algo/maximum_flow/fn.dinics.html">dinics</a>, a pored nje i <code>ford_fulkerson</code>. Nisu merene ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Guranje viška</b> (push-relabel). Umesto celih puteva, voda se gura od čvora do čvora, a višak se privremeno zadržava. Na gustim mrežama ima bolju granicu, O(V³), ali je drugačija porodica i znatno teža za dokazivanje.</li>
        <li><b>Najširi put prvo</b>, ili prvo samo cevi sa velikom propusnošću. Druga pravila izbora za isti Ford-Fulkerson.</li>
        <li><b>Hopcroft-Karp.</b> Dinic na mreži za uparivanje, napisan bez izvora, ponora i propusnosti. Vredi kad se samo uparuje.</li></ul>`],
    ],
  };

  const DEFAULT = "SA9 SB9 AC6 AD4 AT8 BC6 CT6 DB7 DT4";
  LC.start({
    title: "Max flow", group: "Graphs", strict: true,
    summary: "Koliko najviše može da prođe kroz mrežu od izvora do ponora, i koji rez to ograničava: povratne cevi ispravljaju ranije odluke.",
    input: {
      fields: [{ id: "edges", label: "cevi (odakle, dokle, propusnost)", size: 56 }],
      presets: [
        { label: "Pohlepno zaglavi na 9 od 15", values: { edges: DEFAULT } },
        { label: "Romb sa srednjom cevi", values: { edges: "SA9 SB9 AB3 AT9 BT9" } },
        { label: "Uparivanje: A i B biraju C ili D", values: { edges: "SA1 SB1 AC1 AD1 BC1 CT1 DT1" } },
        { label: "Usko grlo u sredini", values: { edges: "SA8 SB7 AC3 BC2 BD1 CT9 DT9" } },
        { label: "Do T se ne stiže", values: { edges: "SA5 AB3 BC4 CA2 DT9" } },
      ],
      parse({ edges }) {
        const have = new Set(), out = [];
        for (const part of edges.toUpperCase().split(/[\s,;]+/).filter(Boolean)) {
          const m = /^([SA-D])([A-DT])(\d{1,2})$/.exec(part);
          if (!m) throw new Error(`„${part}“: cev se piše kao SA9. Čvorovi su S, A, B, C, D i T; u S se ne ulazi, iz T se ne izlazi.`);
          const a = NAMES.indexOf(m[1]), b = NAMES.indexOf(m[2]), c = Number(m[3]);
          if (a === b) throw new Error(`Cev ${part} vodi u isti čvor.`);
          if (c < 1) throw new Error(`Cev ${part}: propusnost je od 1 do 99.`);
          const k = [a, b].sort().join();
          if (have.has(k)) throw new Error(`Cev ${part}: za prikaz je između dva čvora dozvoljena samo jedna.`);
          have.add(k); out.push([a, b, c]);
        }
        if (!out.length || out.length > 10) throw new Error("Za prikaz treba između 1 i 10 cevi.");
        return { edges: out };
      },
      // Za scripts/dev/build_algorithms.mjs: slučajne mreže sa malim propusnostima.
      random(rnd) {
        const all = [];
        for (let a = 0; a < 5; a++) for (let b = a + 1; b < 6; b++) all.push([rnd(), a && b < 5 && rnd() < 0.4 ? [b, a] : [a, b]]);
        return { edges: all.sort((x, y) => x[0] - y[0]).slice(0, 1 + Math.floor(rnd() * 10)).map(([, [a, b]]) => [a, b, 1 + Math.floor(rnd() * 9)]) };
      },
      // Pohlepno sme da stane ranije, ali ne sme da pređe najmanji rez ni da promaši nulu.
      valid({ edges }, ans, scene) {
        const best = smallest(edges);
        return scene.file === "greedy" ? ans <= best && ans > 0 === best > 0 : ans === best;
      },
    },
    scenes: [task, greedy, ff, ek, dinic],
    deep,
    compare,
  });
})();
