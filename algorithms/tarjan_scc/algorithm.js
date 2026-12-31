// Jako povezane komponente (grupe čvorova koji se međusobno dosežu): kadrovi i crtanje. Motor je u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const NAMES = "ABCDEFGHI", R = 19, HEIGHT = 440;
  const L = (v) => NAMES[v];
  const code = (s) => `<code>${s}</code>`;
  const N = (v) => code(L(v));
  const arrow = (a, b) => `<code>${L(a)} → ${L(b)}</code>`;
  const arrows = (p) => `<code>${p.map(L).join(" → ")}</code>`;
  const key = (a, b) => `${a}>${b}`;
  const plural = (k, one, few, many) => (k % 10 === 1 && k % 100 !== 11 ? one : [2, 3, 4].includes(k % 10) && ![12, 13, 14].includes(k % 100) ? few : many);
  const list = (a) => a.map(N).join(", ");
  const label = (k, x, y, text, o = {}) => mark.text(k, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (k, x, y, text, o = {}) => mark.text(k, x, y, text, { cls: "strong", size: 14, ...o });
  const page = (path, text) => `<a href="../../${path}">${text}</a>`;
  const concept = (p, text) => page(`concepts/${p}.html`, text);
  const DFS = page("algorithms/dfs/index.html", "Depth-first search");

  // ---------- račun ----------
  const nexts = ({ n, edges }) => {
    const adj = Array.from({ length: n }, () => []);
    for (const [a, b] of edges) adj[a].push(b);
    return adj.map((l) => l.sort((x, y) => x - y));
  };
  const flip = ({ n, edges }) => ({ n, edges: edges.map(([a, b]) => [b, a]) });
  function reach(adj, start) {
    const found = [start];
    for (const u of found) for (const v of adj[u]) if (!found.includes(v)) found.push(v);
    return found;
  }
  /** Nezavisna provera: za svaki par da li se stiže u oba smera. */
  function groupsOf(input) {
    const adj = nexts(input), r = adj.map((_, u) => reach(adj, u)), out = [];
    for (let u = 0; u < input.n; u++) if (!out.some((g) => g.includes(u))) out.push(r[u].filter((v) => r[v].includes(u)).sort((a, b) => a - b));
    return out;
  }
  const word = (g) => [...g].sort((a, b) => a - b).map(L).join("");
  const answerOf = (groups) => groups.map(word).sort().join(" | ");
  /** Najkraći put od a do b, sa oba kraja. */
  function route(adj, a, b) {
    const prev = { [a]: null }, queue = [a];
    for (const u of queue) for (const v of adj[u]) if (!(v in prev)) { prev[v] = u; queue.push(v); }
    if (!(b in prev)) return null;
    const p = [b];
    while (prev[p[0]] != null) p.unshift(prev[p[0]]);
    return p;
  }
  const along = (p, state) => Object.fromEntries(p.slice(1).map((v, i) => [key(p[i], v), state]));
  const paint = (l, state) => Object.fromEntries(l.map((v) => [v, state]));

  /** Tarjan kao spisak događaja. `guard: false` izostavlja pitanje da li čvor još čeka. */
  function tarjan(input, guard = true) {
    const adj = nexts(input), n = input.n, num = Array(n).fill(0), low = Array(n).fill(0), waiting = [], path = [], groups = [], events = [];
    let clock = 0;
    const snap = (o) => events.push({ num: [...num], low: [...low], waiting: [...waiting], path: path.map((x) => [...x]), groups: groups.map((g) => [...g]), ...o });
    const visit = (u, from) => {
      num[u] = low[u] = ++clock; waiting.push(u); path.push([u, 0]);
      snap({ type: "enter", u, from });
      for (const v of adj[u]) {
        path.at(-1)[1]++;
        if (!num[v]) { visit(v, u); continue; }
        const open = waiting.includes(v), before = low[u];
        if (open || !guard) low[u] = Math.min(low[u], num[v]);
        snap({ type: open ? "back" : "closed", u, v, before });
      }
      path.pop();
      const p = path.at(-1)?.[0], before = p == null ? null : low[p];
      if (p != null) low[p] = Math.min(low[p], low[u]);
      let group = null;
      if (low[u] === num[u]) { group = waiting.splice(waiting.indexOf(u)).reverse(); groups.push(group); }
      snap({ type: "leave", u, parent: p ?? null, before, group });
    };
    for (let r = 0; r < n; r++) if (!num[r]) visit(r, null);
    return { events, groups, num, low };
  }

  // ---------- crtanje ----------
  // Mesta su izabrana tako da nijedna moguća strelica ne prođe preko tuđeg čvora.
  const POS = [[339, 56], [44, 28], [136, 229], [40, 145], [348, 120], [244, 250], [491, 214], [617, 150], [708, 28]];
  /** Svaka gotova grupa sa više članova dobija svoju boju; pojedinačni čvorovi su samo osenčeni. */
  function tones(groups) {
    const out = {};
    [...groups].filter((g) => g.length > 1).sort((a, b) => Math.min(...a) - Math.min(...b)).forEach((g, i) => g.forEach((v) => { out[v] = `tone t${i % 5}`; }));
    return out;
  }
  function graph(input, { st = {}, es = {}, groups = [], back = false } = {}) {
    const m = [], have = new Set(input.edges.map(([a, b]) => key(a, b))), tone = tones(groups), done = groups.flat();
    for (const [a, b] of input.edges) {
      const [x1, y1] = POS[a], [x2, y2] = POS[b], len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      // Dve suprotne strelice idu jedna pored druge.
      const s = have.has(key(b, a)) ? 5 : 0, dx = -uy * s, dy = ux * s, inside = tone[a] && tone[a] === tone[b];
      m.push(mark.link((back ? "r" : "e") + key(a, b), x1 + ux * (R + 2) + dx, y1 + uy * (R + 2) + dy, x2 - ux * (R + 4) + dx, y2 - uy * (R + 4) + dy, { arrow: true, state: es[key(a, b)] ?? "idle", cls: !es[key(a, b)] && inside ? tone[a] : "" }));
    }
    for (let v = 0; v < input.n; v++) m.push(mark.cell("n" + v, POS[v][0] - R, POS[v][1] - R, 2 * R, 2 * R, L(v), { round: true, size: 18, state: st[v] ?? (done.includes(v) ? "seen" : "idle"), cls: st[v] === "compare" ? "" : tone[v] ?? "" }));
    return m;
  }
  const X1 = 74, STEP = 40, X2 = 452;
  /** Red vrednosti, po jedna za svaki čvor, sa slovima iznad prvog reda. */
  const table = (k, y, name, values, look = () => "idle", head = false) => [label(k + "L", 24, y + 18, name), ...(head ? values.map((_, v) => label(k + "h" + v, X1 + v * STEP + 17, y - 7, L(v), { anchor: "middle" })) : []), ...values.map((x, v) => mark.cell(k + v, X1 + v * STEP, y, 34, 26, x, { size: 14, state: look(v) }))];
  const stackRow = (y, name, items, look = () => "idle", k = "q", x0 = X2) => [label(k + "L", x0, y - 7, name), ...items.map((v, i) => mark.cell(k + v, x0 + i * 33, y, 30, 26, L(v), { size: 14, state: look(v) })), ...(items.length ? [] : [label(k + "E", x0, y + 18, "prazno")])];
  function groupRow(y, groups, name = "gotove grupe", x0 = X2) {
    const tone = tones(groups), m = [label("gL", x0, y - 7, name)];
    let x = x0;
    for (const g of groups) { const t = word(g), w = t.length * 11 + 14; m.push(mark.cell("g" + t, x, y, w, 26, t, { size: 14, state: "seen", cls: tone[g[0]] ?? "" })); x += w + 5; }
    if (!groups.length) m.push(label("gE", x0, y + 18, "još nijedna"));
    return m;
  }

  // ---------- 0. zadatak ----------
  const BOX = 330;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kad se grupe stegnu u tačke, krugova više nema", height: 410,
    lead: "Strelica <code>A → B</code> znači da A koristi B. Nađi <b>grupe</b> u kojima svako, posredno ili neposredno, koristi svakog. Slika pokazuje zašto su grupe jednoznačne i zašto se između njih uvek može napraviti redosled.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Čvorovi su moduli programa, a strelica kaže ko koga uvozi. Dva modula su u istoj grupi ako se od prvog strelicama stiže do drugog, <b>i nazad</b>. Takva dva ne mogu da se prevedu, testiraju ni objasne jedan bez drugog. Funkcija vraća spisak grupa; modul koji nije ni u jednom krugu je grupa za sebe.</p>
        <pre>A→B, B→C, C→B      →  [A], [B, C]</pre>
        <p>Ovakve grupe se zovu <b>jako povezane komponente</b> (<i>strongly connected components</i>, SCC). Rust dozvoljava krug među modulima jednog paketa, dok ga Cargo među običnim zavisnostima paketa odbija. Zato je pitanje „koje delove moram da držim u istom paketu“ baš ovo.</p>`],
      ["Grupa nije isto što i krug", `
        <p>Na stranici ${DFS} je bio dovoljan <b>jedan</b> krug: čim postoji, redosleda nema. Ovde to ne valja iz dva razloga. Krugovi mogu da dele čvor, i tada su svi njihovi članovi jedna grupa, iako nijedan prost krug ne mora da prođe kroz sve. I krugova može da bude eksponencijalno mnogo, pa nabrajanje ne dolazi u obzir.</p>`],
      ["Zašto je podela jednoznačna", `
        <p>„Stiže se tamo i nazad“ se ponaša kao jednakost. Ako važi za A i B, i za B i C, onda važi i za A i C: put se nastavi preko B. Zato svaki čvor pripada tačno jednoj grupi, i nije važno odakle se krene.</p>`],
      ["Ključno zapažanje", `
        <p>Svaku grupu stegni u jednu tačku i ostavi samo strelice <b>između</b> grupa. U novom grafu kruga ne može da bude: kad bi od grupe X vodio put do Y i nazad, svi iz X i Y bi se međusobno dosezali, pa bi bili jedna grupa, a ne dve.</p>
        <p>Graf bez krugova ima poslednju tačku, onu iz koje strelica ne vodi ni u jednu drugu grupu. Ko krene iz nje, <b>ne može da izađe</b>, i ono što obiđe je tačno ta grupa. Kad se ona skloni, neka druga postaje poslednja. Sva brza rešenja na ovoj stranici koriste baš to; razlikuju se po tome kako saznaju koja je poslednja.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Jedan smer nije dovoljan.</b> A koristi B ne znači da B koristi A.</li>
        <li><b>Graf ne mora da bude u jednom komadu</b>, pa se pretraga pokreće iz svakog neviđenog čvora.</li>
        <li><b>Dubina.</b> Lanac zavisnosti može da bude dug, a rekurzija po njemu troši stack.</li></ul>`],
    ],
    frames(input) {
      const adj = nexts(input), groups = groupsOf(input), f = [], owner = groups.reduce((o, g, i) => { g.forEach((v) => { o[v] = i; }); return o; }, {});
      const order = tarjan(input).groups.slice().reverse().map((g) => owner[g[0]]);
      f.push({ note: `modula: ${input.n}, strelica: ${input.edges.length}`, say: `Strelica od A ka B znači da A koristi B. Koji moduli koriste jedan drugog, makar i posredno? Takvi moraju da idu zajedno.` });
      const big = groups.reduce((a, g) => (g.length > a.length ? g : a), []);
      if (big.length > 1) {
        // Najkraći krug kroz neki čvor grupe, i član grupe koji nije na njemu (ako ga ima).
        const loops = groups.filter((g) => g.length > 1).flatMap((g) => g.map((u) => { const p = adj[u].filter((v) => g.includes(v)).map((v) => route(adj, v, u)).reduce((a, x) => (!a || x.length < a.length ? x : a), null); return { g, loop: [u, ...p] }; }));
        const wide = loops.find((x) => x.g.length > new Set(x.loop).size), first = loops.find((x) => new Set(x.loop).size === x.g.length) ?? loops[0];
        f.push({ st: paint(first.loop, "active"), es: along(first.loop, "active"), note: `krug: ${first.loop.map(L).join(" → ")}`, say: `Krug ${arrows(first.loop)}: od svakog na njemu se stiže do svakog. Svi su sigurno u istoj grupi.` });
        if (wide) {
          const out = wide.g.find((v) => !wide.loop.includes(v)), u = wide.loop[0], there = route(adj, u, out), home = route(adj, out, u);
          f.push({ st: { ...paint(wide.loop, "active"), ...paint([...there, ...home], "found") }, es: { ...along(wide.loop, "active"), ...along(there, "found"), ...along(home, "found") }, note: `${L(u)} i ${L(out)}: tamo i nazad`, say: `Ali grupa može da bude <b>veća od kruga</b>. ${N(out)} nije na krugu ${arrows(wide.loop)}, a ipak se od ${N(u)} do njega stiže putem ${arrows(there)}, i nazad putem ${arrows(home)}.` });
        }
      }
      const single = input.edges.find(([a, b]) => owner[a] !== owner[b]);
      if (single) { const [a, b] = single; f.push({ st: { [a]: "compare", ...paint(reach(adj, b), "active") }, es: { [key(a, b)]: "compare" }, note: `iz ${L(b)} nema povratka u ${L(a)}`, say: `Strelica ${arrow(a, b)} vodi samo u jednom smeru. Obojeno je sve do čega se iz ${N(b)} stiže, i ${N(a)} nije tu. Zato ${N(a)} i ${N(b)} <b>nisu</b> ista grupa.` }); }
      f.push({ groups, note: `grupa: ${groups.length}`, say: `Sve grupe: ${groups.map((g) => code(word(g))).join(", ")}. ${groups.some((g) => g.length === 1) ? "Čvor bez povratka je grupa za sebe." : ""} Nijedan čvor ne može da bude u dve, jer bi se tada te dve spojile preko njega.` });
      const flat = [...new Set(input.edges.filter(([a, b]) => owner[a] !== owner[b]).map(([a, b]) => key(owner[a], owner[b])))].map((k) => k.split(">").map(Number));
      f.push({ groups, order: order.map((i) => groups[i]), flat: flat.map(([a, b]) => [order.indexOf(a), order.indexOf(b)]), note: `strelica između grupa: ${flat.length}`, say: `Ispod je svaka grupa stegnuta u jednu tačku, a ostale su samo strelice između grupa. ${flat.length ? "Sve idu udesno: <b>kruga više nema</b>. Da ga ima, grupe na njemu bi bile jedna grupa." : "Ovde između grupa nema nijedne strelice, pa je svaki redosled dobar."}` });
      const last = groups[order.at(-1)];
      f.push({ groups, order: order.map((i) => groups[i]), flat: flat.map(([a, b]) => [order.indexOf(a), order.indexOf(b)]), last: true, st: paint(last, "found"), answer: answerOf(groups), note: `iz ${word(last)} nema izlaza`, say: `Iz poslednje grupe, ${code(word(last))}, ne izlazi nijedna strelica. Ko krene iz nje, obiđe <b>tačno nju</b> i ništa više. Tako se grupa odvoji jednim obilaskom, ako se zna odakle krenuti.` });
      return f;
    },
    draw(f, input) {
      const m = [...graph(input, f), strong("note", W - 24, 296, f.note, { anchor: "end" })];
      if (f.order) {
        const widths = f.order.map((g) => g.length * 12 + 26), total = widths.reduce((a, b) => a + b, 0), gap = Math.min(56, (W - 60 - total) / Math.max(1, f.order.length - 1)), tone = tones(f.groups);
        let x = (W - total - gap * (f.order.length - 1)) / 2;
        const xs = widths.map((w) => { const at = x; x += w + gap; return at; }), mid = (i) => xs[i] + widths[i] / 2;
        f.flat.forEach(([a, b]) => m.push(mark.arc(`a${a}_${b}`, mid(a) + 6, mid(b) - 6, BOX + 28, { state: "active", lift: 14 + (b - a) * 5 })));
        f.order.forEach((g, i) => m.push(mark.cell("b" + word(g), xs[i], BOX + 30, widths[i], 34, word(g), { size: 16, round: true, state: f.last && i === f.order.length - 1 ? "found" : "seen", cls: tone[g[0]] ?? "" })));
      }
      return m;
    },
  };

  // ---------- 1. napred i nazad ----------
  const both = {
    id: "napred-nazad", tab: "1. Napred i nazad", name: "Napred i nazad iz svakog", file: "both_ways", title: "Dokle stižem, i ko stiže do mene", height: HEIGHT,
    time: "O(V · (V + E))", space: "O(V + E)",
    lead: "Uzmi čvor koji još nema grupu. Nađi sve do kojih se iz njega stiže, i sve iz kojih se stiže u njega. Presek je njegova grupa.",
    pro: "Doslovan prevod definicije, dovoljna je bilo koja pretraga; brzo kad je skoro sve jedna velika grupa i traži se samo ona", con: "Po dve pretrage za svaku grupu, pa kad je grupa mnogo, isti delovi grafa se obilaze iznova",
    article: [
      ["Ideja", `
        <p>Od čvora <code>u</code> se jednom pretragom nađe sve što je <b>iza</b> njega. Ko je <b>ispred</b> njega, teže je videti, jer strelice vode u drugom smeru. Zato se napravi okrenut graf, u kom je svaka strelica obrnuta, i ista pretraga se pusti po njemu.</p>
        <p>Čvor koji je u oba spiska ima put od <code>u</code> i put do <code>u</code>. To je doslovno definicija grupe.</p>`],
      ["Zašto se ne mora iz svakog čvora", `
        <p>Čim se grupa nađe, svi njeni članovi se obeleže. Podela je jednoznačna, pa bi pretraga iz drugog člana dala istu grupu. Pretraga se zato pokreće jednom po grupi, a ne jednom po čvoru.</p>`],
      ["Gde se gubi vreme", `
        <p>Pretraga unapred ne zna gde se grupa završava, pa nastavi i kroz sve ostale. Na lancu od 10.000 čvorova grupa ima 10.000, svaka od po jednog člana, a pretraga iz prvog pređe ceo lanac, iz drugog skoro ceo, i tako dalje: oko 50 miliona koraka unapred i isto toliko unazad.</p>
        <p>Presek je mali, a ono što se baci ogromno. Sledeća rešenja biraju polazni čvor tako da pretraga <b>ne može</b> da izađe iz grupe.</p>`],
      ["Oznake bez brisanja", `
        <p>Između dva polaska niz viđenih treba da bude prazan, a brisanje bi svaki put koštalo V upisa. U kodu je oznaka zato <b>broj polaska</b>: čvor je viđen ako kraj njega piše baš trenutni broj, a stari brojevi sami prestanu da važe.</p>`],
      ["Složenost", `
        <p><b>Vreme O(V · (V + E))</b> kad je svaki čvor svoja grupa. Kad su svi u jednoj, dovoljne su dve pretrage, dakle O(V + E). <b>Memorija O(V + E)</b>, zbog okrenutog grafa.</p>`],
    ],
    frames(input) {
      const adj = nexts(input), rev = nexts(flip(input)), f = [], groups = [];
      let steps = 0;
      f.push({ groups: [], ahead: [], behind: [], steps, hl: ["let mut reversed = vec![Vec::new(); n];"], say: `Uz graf se napravi i okrenut, sa svakom strelicom naopako. Pretraga po njemu nalazi sve čvorove <b>iz kojih</b> se stiže u polazni.` });
      for (let u = 0; u < input.n; u++) {
        if (groups.flat().includes(u)) continue;
        const ahead = reach(adj, u), behind = reach(rev, u), group = ahead.filter((v) => behind.includes(v));
        steps += ahead.length;
        f.push({ u, ahead, behind: [], groups: groups.map((g) => [...g]), steps, hl: ["let forward = reach(graph, u, &mut ahead);"], say: `${groups.length ? "Sledeći bez grupe" : "Prvi čvor"} je ${N(u)}. ${ahead.length > 1 ? `Iz njega se stiže do: ${list(ahead.filter((v) => v !== u))}` : "Iz njega se ne stiže ni do koga"}.${ahead.some((v) => groups.flat().includes(v)) ? " Neki od njih su već u gotovim grupama, a ipak su ponovo obiđeni." : ""}` });
        steps += behind.length;
        groups.push(group);
        f.push({ u, ahead, behind, groups: groups.map((g) => [...g]), hit: group, steps, hl: ["reach(&reversed, u, &mut behind);", "if behind[v] == u + 1 {"], say: `${behind.length > 1 ? `U ${N(u)} se stiže iz: ${list(behind.filter((v) => v !== u))}` : `U ${N(u)} se ne stiže ni iz koga`}. U oba spiska ${group.length === 1 ? `je samo ${N(u)}, pa je on grupa za sebe` : `su ${list(group)}, i to je <b>cela grupa</b>`}.` });
      }
      const linear = input.n * 2;
      f.push({ groups, ahead: [], behind: [], steps, answer: answerOf(groups), hl: ["groups.push(group);"], say: `Grupa ima ${groups.length}. Čvorovi su ukupno obiđeni ${steps} ${plural(steps, "put", "puta", "puta")}, a ima ih ${input.n}. ${steps > linear ? `Dva prolaza bi bila ${linear}; sve preko toga je ponovljen posao.` : "Ovde je to najviše dva puta po čvoru, pa se ništa nije gubilo."}` });
      return f;
    },
    draw(f, input) {
      const st = {};
      for (const v of f.ahead) st[v] = "active";
      for (const v of f.behind) st[v] = f.ahead.includes(v) ? "found" : "compare";
      const shown = f.hit ? f.groups.filter((g) => g !== f.groups.at(-1)) : f.groups;
      const has = (l) => Array.from({ length: input.n }, (_, v) => (l.includes(v) ? "da" : ""));
      const look = (l) => (v) => (f.hit?.includes(v) ? "found" : l.includes(v) ? (l === f.ahead ? "active" : "compare") : "idle");
      return [...graph(input, { st, groups: shown }), ...table("a", 300, "napred", has(f.ahead), look(f.ahead), true), ...table("b", 332, "nazad", has(f.behind), look(f.behind)), ...groupRow(300, f.groups), strong("steps", 24, 412, `obiđeno čvorova: ${f.steps}`), strong("who", W - 24, 412, f.u == null ? "" : `polazak: ${L(f.u)}`, { anchor: "end" })];
    },
  };

  // ---------- 2. Kosaraju ----------
  const kosaraju = {
    id: "kosaraju", tab: "2. Kosaraju", name: "Kosaraju", file: "kosaraju", title: "Dva prolaza: redosled završavanja, pa okrenut graf", height: HEIGHT,
    time: "O(V + E)", space: "O(V + E)",
    lead: "Prvi prolaz samo zapiše kojim redom se čvorovi završavaju. Drugi ide po okrenutom grafu, od poslednjeg završenog, i svaki obilazak zahvati tačno jednu grupu.",
    pro: "Dva obična obilaska, bez ijednog dodatnog broja po čvoru; lako se pamti i lako proverava", con: "Treba ceo okrenut graf u memoriji, a svaka strelica se pregleda dva puta",
    article: [
      ["Ideja", `
        <p>Traži se čvor iz grupe iz koje pretraga ne može da izađe. ${DFS} daje pola odgovora: čvor koji se <b>poslednji završi</b> je sigurno u grupi u koju ne ulazi nijedna strelica spolja. Okreni sve strelice, i to postaje grupa iz koje nijedna ne izlazi. Upravo to nam treba.</p>`],
      ["Zašto poslednji završen", `
        <p>Uzmi dve grupe, X i Y, i strelicu iz X u Y. Tvrdnja: poslednji završen čvor iz X je završen <b>posle</b> svih iz Y.</p>
        <ul><li>Ako pretraga prvo uđe u X, u nekom čvoru <code>x</code>, sve ostalo iz X i Y je tada još neviđeno i dostižno iz <code>x</code>. Zato se sve to završi pre njega.</li>
        <li>Ako prvo uđe u Y, iz Y se u X ne može, pa se cela Y završi pre nego što iko iz X počne.</li></ul>
        <p>Redosled po poslednjem završenom je dakle redosled grupa u kom strelice idu od ranije ka kasnijoj. U okrenutom grafu idu obrnuto: od kasnije ka ranijoj, a ranije su do tada već uzete. Zato obilazak nema kud da pobegne.</p>`],
      ["Zašto je potrebno okretanje", `
        <p>Primamljivo je izostaviti ga i krenuti od <b>prvog</b> završenog, po običnom grafu. To ne radi. Prvi završen čvor ne mora da bude iz poslednje grupe: u grafu A → B, B → A, A → C, kad se iz A prvo ode u B, prvi se završi B. Od njega se stiže i do A i do C, i sve troje bi ispalo jedna grupa.</p>`],
      ["Složenost", `
        <p><b>Vreme O(V + E)</b>: svaki čvor uđe jednom u svaki od dva prolaza, a svaka strelica se jednom okrene i dvaput pregleda. <b>Memorija O(V + E)</b>, jer okrenut graf zauzima koliko i polazni.</p>
        <p>Okrenut graf je i glavni trošak: pravi se V novih spiskova koji rastu jedan po jedan element, razbacano po memoriji.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Prvi prolaz mora da bude <b>pravi</b> obilazak u dubinu, sa mestom dokle se u spisku suseda stiglo. Običan stek, u koji se svi susedi ubace odjednom, ne daje redosled završavanja. Razlika je na delu na stranici ${DFS}.</li>
        <li>Drugom prolazu je redosled svejedan, pa je ${code("group")} ujedno i red čekanja: ${code("next")} pokazuje na prvog neobrađenog.</li></ul>`],
      ["Ime", `
        <p>Postupak se pripisuje S. Rao Kosarajuu, a nezavisno ga je objavio Miha Šarir (Micha Sharir), pa se zove i Kosaraju-Sharir.</p>`],
    ],
    frames(input) {
      const adj = nexts(input), rev = nexts(flip(input)), f = [], seen = Array(input.n).fill(false), path = [], finished = [], groups = [];
      f.push({ path: [], finished: [], groups: [], phase: 1, hl: ["let mut finished = Vec::with_capacity(n);"], say: `Prvi prolaz je obična pretraga u dubinu. Zanima nas samo jedno: <b>kojim redom čvorovi završavaju</b>, to jest kad je iz čvora sve pregledano.` });
      const visit = (u) => {
        seen[u] = true; path.push(u);
        for (const v of adj[u]) if (!seen[v]) visit(v);
        const p = [...path];
        path.pop(); finished.push(u);
        f.push({ path: p, finished: [...finished], fresh: u, groups: [], phase: 1, hl: ["finished.push(*u);"], say: `${p.length > 1 ? `Put je ${arrows(p)}.` : `Na putu je samo ${N(u)}.`} ${adj[u].length ? `Svi u koje vodi ${N(u)} su već viđeni` : `Iz ${N(u)} ne izlazi nijedna strelica`}, pa se on završava ${finished.length}. po redu.` });
      };
      for (let r = 0; r < input.n; r++) if (!seen[r]) visit(r);
      f.push({ path: [], finished: [...finished], groups: [], phase: 2, next: finished.at(-1), hl: ["for &root in finished.iter().rev() {"], say: `Drugi prolaz. <b>Sve strelice su okrenute</b>, a spisak završenih se čita od kraja. Prvi polazak je ${N(finished.at(-1))}, poslednji završen: u njegovu grupu spolja ne ulazi ništa, pa u okrenutom grafu iz nje ništa ne izlazi.` });
      for (const root of [...finished].reverse()) {
        if (groups.flat().includes(root)) continue;
        const group = [root], stop = [];
        for (const u of group) for (const v of rev[u]) { if (group.includes(v)) continue; if (groups.flat().includes(v)) stop.push([u, v]); else group.push(v); }
        const old = groups.map((g) => [...g]);
        groups.push(group);
        f.push({ path: [], finished: [...finished], groups: groups.map((g) => [...g]), old, hit: group, stop, phase: 2, next: root, hl: stop.length ? ["if !taken[v] {", "groups.push(group);"] : ["groups.push(group);"], say: `Polazak iz ${N(root)}: ${group.length > 1 ? `obiđeni su ${list(group)}` : "ne stiže se ni do koga slobodnog"}. ${stop.length ? `${plural(stop.length, "Strelica", "Strelice", "Strelice")} ${stop.map(([a, b]) => arrow(a, b)).join(", ")} ${plural(stop.length, "vodi u već uzetu grupu i preskače se", "vode u već uzete grupe i preskaču se", "vode u već uzete grupe i preskaču se")}.` : "Nijedna strelica ne vodi napolje."} Grupa je ${code(word(group))}.` });
      }
      f.push({ path: [], finished: [...finished], groups, phase: 3, answer: answerOf(groups), hl: ["let mut groups = Vec::new();"], say: `Grupa ima ${groups.length}, redom ${groups.map((g) => code(word(g))).join(", ")}. Taj redosled nije slučajan: u polaznom grafu strelice između grupa vode samo od ranije ka <b>kasnijoj</b>.` });
      return f;
    },
    draw(f, input) {
      const st = { ...paint(f.path, "active"), ...(f.phase === 1 ? paint(f.finished, "seen") : {}), ...(f.fresh != null ? { [f.fresh]: "found" } : {}), ...(f.hit ? paint(f.hit, "found") : f.next != null ? { [f.next]: "active" } : {}) };
      const es = f.phase === 1 ? along(f.path, "active") : Object.fromEntries((f.stop ?? []).map(([a, b]) => [key(a, b), "compare"]));
      const back = f.phase === 2;
      const when = Array.from({ length: input.n }, (_, v) => (f.finished.includes(v) ? f.finished.indexOf(v) + 1 : ""));
      return [...graph(back ? flip(input) : input, { st, es, groups: f.hit ? f.old : f.groups, back }), ...table("w", 300, "kraj", when, (v) => (v === f.fresh ? "found" : v === f.next ? "active" : "idle"), true), ...stackRow(368, "redom završeni (drugi prolaz čita zdesna)", f.finished, (v) => (v === f.fresh ? "found" : v === f.next ? "active" : f.groups.flat().includes(v) ? "dim" : "idle"), "q", 74), ...groupRow(300, f.groups), strong("ph", W - 24, 412, f.phase === 1 ? "1. prolaz: polazni graf" : f.phase === 2 ? "2. prolaz: okrenut graf" : "polazni graf", { anchor: "end" })];
    },
  };

  // ---------- 3. i 4. Tarjan ----------
  /** Isti događaji za oba oblika; razlikuju se istaknuti redovi i red sa pozivima, odnosno okvirima. */
  function tarjanFrames(input, own) {
    const { events, groups } = tarjan(input), f = [], told = {}, adj = nexts(input);
    const once = (k) => (told[k] ? false : (told[k] = true));
    const blank = { num: Array(input.n).fill(0), low: Array(input.n).fill(0), waiting: [], path: [], groups: [] };
    f.push({ ...blank, hl: own ? ["let mut path: Vec<(usize, usize)> = Vec::new();"] : ["waiting: Vec<usize>,"], say: own
      ? `Isti obilazak i isti brojevi, ali bez rekurzije. Put je niz: uz svaki čvor stoji <b>koliko je njegovih strelica već pregledano</b>. To je sve što bi rekurzija pamtila umesto nas.`
      : `Jedan jedini prolaz u dubinu. Svaki čvor dobija dva broja: ${code("ulaz")}, kojim redom je viđen, i ${code("low")}, najraniji čvor za koji znamo da se odavde do njega stiže. Ko uđe, stane i u red <b>onih koji čekaju</b> svoju grupu.` });
    for (const e of events) {
      const { u, v } = e, s = { ...e };
      if (e.type === "enter") f.push({ ...s, cur: u, edge: e.from == null ? null : key(e.from, u), hl: own ? ["entered[u] = clock;", "waiting.push(u);"] : ["self.entered[u] = self.clock;", "self.waiting.push(u);"], say: e.from == null
        ? `${e.num[u] === 1 ? "Krećemo iz" : "Sve dosadašnje je zatvoreno, pa se kreće iz sledećeg neviđenog,"} ${N(u)}. Ulaz je ${e.num[u]}, a ${code("low")} za početak isti broj: zasad znamo samo da se od njega stiže do njega samog.`
        : `Iz ${N(e.from)} u ${N(u)}, koji je nov: ulaz ${e.num[u]}, ${code("low")} ${e.low[u]}.${own && once("push") ? ` Umesto poziva funkcije, na kraj puta je dodat red ${code(`${L(u)} 0`)}: nijedna strelica još nije pregledana.` : ""}${!adj[u].length ? " Iz njega ne vodi ništa." : ""}` });
      else if (e.type === "back") f.push({ ...s, cur: u, target: v, edge: key(u, v), look: "compare", hl: own ? ["} else if is_waiting[v] {", "low[u] = low[u].min(entered[v]);"] : ["} else if self.is_waiting[v] {", "self.low[u] = self.low[u].min(self.entered[v]);"], say: (own ? `Uzima se ${e.path.at(-1)[1]}. strelica čvora ${N(u)}. ` : "") + (e.low[u] < e.before
        ? `Strelica ${arrow(u, v)} vodi u čvor koji <b>još čeka</b>. ${once("back") ? `Od njega se stiže do svih koji su posle njega ušli i još čekaju, pa i do ${N(u)}. Krug je zatvoren: ` : ""}${code("low")} za ${N(u)} pada sa ${e.before} na ${e.low[u]}.`
        : `Strelica ${arrow(u, v)} vodi u čvor koji još čeka, ali njegov ulaz ${e.num[v]} nije manji od ${code("low")} ${e.low[u]}. Ništa se ne menja.`) });
      else if (e.type === "closed") f.push({ ...s, cur: u, target: v, edge: key(u, v), look: "compare", ignored: true, hl: own ? ["} else if is_waiting[v] {"] : ["} else if self.is_waiting[v] {"], say: `Strelica ${arrow(u, v)} vodi u čvor čija je grupa <b>već zatvorena</b>.${e.num[v] < e.low[u] ? ` Njegov ulaz ${e.num[v]} je manji od ${code("low")} ${e.low[u]}, ali se <b>ne sme uzeti</b>.${once("closed") ? ` Od ${N(v)} se do ${N(u)} ne stiže: da se stiže, ${N(v)} bi još čekao.` : ""}` : " Preskače se."}` });
      else if (e.group) f.push({ ...s, cur: null, fresh: e.group, hl: own ? ["if low[u] == entered[u] {", "groups.push(group);"] : ["if self.low[u] == self.entered[u] {", "self.groups.push(group);"], say: `${N(u)} je pregledan, a ${code("low")} mu je i dalje jednak ulazu, ${e.num[u]}: niko odavde ne stiže ispred njega. ${once("group") ? `Zato grupa počinje <b>baš kod njega</b>, i čine je svi koji čekaju od njega nadalje` : "Iz reda izlaze svi od njega nadalje"}: ${code(word(e.group))}.` });
      else f.push({ ...s, cur: u, up: e.parent, edge: key(e.parent, u), look: "active", hl: own ? ["path.pop();", "low[parent] = low[parent].min(low[u]);"] : ["self.low[u] = self.low[u].min(self.low[v]);"], say: own
        ? `${N(u)} više nema strelica, pa se njegov red skida sa puta. ${once("pop") ? `Poslednji je sada ${N(e.parent)}, i tek ovde dobija ono što bi rekurzija uradila <b>odmah posle poziva</b>: ` : `Poslednji je sada ${N(e.parent)}: `}${e.low[e.parent] < e.before ? `${code("low")} mu pada sa ${e.before} na ${e.low[e.parent]}` : `${code("low")} mu ostaje ${e.low[e.parent]}`}. Sam ${N(u)} i dalje čeka grupu, jer mu je ${code("low")} ${e.low[u]} manji od ulaza ${e.num[u]}.`
        : `${N(u)} je pregledan, a ${code("low")} mu je ${e.low[u]}, manje od ulaza ${e.num[u]}: odavde se stiže do nekog ranijeg, pa <b>ostaje da čeka</b>. ${once("up") ? `Sve do čega stiže ${N(u)}, stiže i ${N(e.parent)}, koji vodi u njega. ` : ""}${e.low[e.parent] < e.before ? `${code("low")} za ${N(e.parent)} pada sa ${e.before} na ${e.low[e.parent]}.` : `${code("low")} za ${N(e.parent)} ostaje ${e.low[e.parent]}.`}` });
    }
    const last = events.at(-1);
    f.push({ ...last, type: "end", cur: null, answer: answerOf(groups), hl: own ? ["for root in 0..n {"] : ["for root in 0..n {"], say: `Grupe su izašle redom ${groups.map((g) => code(word(g))).join(", ")}. ${groups.length > 1 ? "Svaka strelica između grupa vodi u <b>raniju</b>, pa je to i redosled gradnje: prvo ono što nikog ne koristi." : "Svi su u jednoj grupi."} ${own ? `Najduži put je imao ${Math.max(...events.map((e) => e.path.length))} ${plural(Math.max(...events.map((e) => e.path.length)), "red", "reda", "redova")}, i to u običnom nizu.` : "Svaki čvor i svaka strelica pregledani su jednom."}` });
    return f;
  }
  function drawTarjan(f, input, own) {
    const st = {}, on = f.path.map(([v]) => v);
    for (const v of f.waiting) st[v] = "active";
    if (f.target != null) st[f.target] = "compare";
    if (f.fresh) for (const v of f.fresh) st[v] = "found";
    if (f.cur != null) st[f.cur] = "found";
    const es = { ...along(on, "active"), ...(f.edge ? { [f.edge]: f.look ?? "active" } : {}) }, show = (l) => l.map((x) => x || "");
    const lowLook = (v) => (v === f.up || (f.type === "back" && v === f.cur) ? "active" : f.fresh?.includes(v) && f.num[v] === f.low[v] ? "found" : f.groups.flat().includes(v) ? "dim" : "idle");
    const m = [...graph(input, { st, es, groups: f.fresh ? f.groups.slice(0, -1) : f.groups }), ...table("u", 300, "ulaz", show(f.num), (v) => (v === f.target ? "compare" : f.type === "enter" && v === f.cur ? "found" : f.fresh?.includes(v) && f.num[v] === f.low[v] ? "found" : f.groups.flat().includes(v) ? "dim" : "idle"), true), ...table("l", 332, "low", show(f.low), lowLook), ...stackRow(300, "čekaju grupu", f.waiting, (v) => (v === f.target ? "compare" : v === f.cur ? "found" : "active")), ...groupRow(354, f.groups)];
    m.push(label("pL", 24, 393, own ? "put (čvor i pregledano strelica)" : "pozivi funkcije visit, svaki čeka sledeći"));
    f.path.forEach(([v, k], i) => m.push(mark.cell("p" + v, 24 + i * 56, 400, 50, 28, own ? `${L(v)} ${k}` : L(v), { size: 14, state: i === f.path.length - 1 ? "found" : "active" })));
    if (!f.path.length) m.push(label("pE", 24, 420, "prazno"));
    return m;
  }

  const recursive = {
    id: "tarjan", tab: "3. Tarjan", name: "Tarjan, rekurzivno", file: "recursive", title: "Tarjan: jedan broj kaže gde grupa počinje", height: HEIGHT,
    time: "O(V + E)", space: "O(V)",
    lead: "Jedan prolaz u dubinu. Uz svaki čvor stoji <code>low</code>, najraniji čvor do kog se odatle sigurno stiže. Ko pri izlasku nema nikog ranijeg, prvi je u svojoj grupi.",
    pro: "Jedan prolaz, bez okrenutog grafa; na malom grafu najbrže od svih", con: "Dubina rekurzije je dužina najdužeg puta: dug lanac prepuni stack i program se sruši",
    article: [
      ["Ideja", `
        <p>Pretraga u dubinu obilazi graf redom, i u svaku grupu negde uđe <b>prvi put</b>. Nazovimo taj čvor početkom grupe. Svi ostali članovi se iz njega dosežu, pa se otkriju pre nego što se on završi. Kad se početak završi, cela grupa je viđena, i ostaje samo da se prepozna gde se završava.</p>
        <p>To rade dve stvari: red onih koji čekaju, i broj ${code("low")}.</p>`],
      ["Šta je low", `
        <p>${code("low[u]")} je najraniji ulaz do kog se od <code>u</code> stiže ovako: strelicama <b>naniže</b> kroz obilazak, koliko god ih bilo, pa najviše jednom strelicom ka čvoru koji još čeka. Zato postoje tačno dva mesta gde se menja:</p>
        <ul><li>posle povratka iz deteta uzima se ${code("low")} deteta;</li>
        <li>na strelici ka čvoru koji čeka uzima se njegov <b>ulaz</b>.</li></ul>
        <p>Ako je na kraju ${code("low[u] == entered[u]")}, odavde se ne stiže ni do koga ranijeg, i <code>u</code> je početak grupe.</p>`],
      ["Zašto je tačno", `
        <p><b>Ko nije početak, ne zatvori grupu.</b> Od njega postoji put do početka, koji je ušao ranije. Taj put u nekom trenutku izađe iz dela koji je otkriven posle <code>u</code>, i to strelicom ka nekome ko je ušao pre <code>u</code> i još čeka. Ta strelica spusti ${code("low")}.</p>
        <p><b>Početak zatvori tačno svoju grupu.</b> Posle njega u redu čekaju samo oni koji su otkriveni iz njega, dakle do njih se stiže. A pošto nisu sami zatvorili grupu, od svakog se stiže do nekog ranijeg, pa korak po korak sve do početka.</p>`],
      ["Zašto samo čvor koji još čeka", `
        <p>Strelica može da vodi i u čvor čija je grupa zatvorena. Njegov ulaz ume da bude manji, i zamka je da se uzme. Ali zatvorena grupa znači da se iz nje <b>nije</b> stizalo do nas. Put postoji samo u jednom smeru.</p>
        <p>Bez te provere, u početnom primeru strelica ${code("F → C")} spusti ${code("low")} na 3, pa E i F ne prepoznaju svoj početak i pripoje se čvoru A. Test ${code("without_the_guard_groups_merge")} dobija baš taj pogrešan odgovor. Slika je u tabu „Dublje“.</p>`],
      ["Zamke", `
        <ul><li><b>low nije oznaka grupe.</b> U početnom primeru su G, H i I ista grupa, a ${code("low")} im je 7, 7 i 8. Ko grupiše po jednakom ${code("low")}, dobije pogrešno.</li>
        <li><b>Biti na putu i čekati nije isto.</b> D se završi i skine sa puta, a i dalje čeka, jer mu grupa nije zatvorena. Zato treba poseban red, a ne ${concept("dfs-sa-tri-boje", "tri boje")}.</li>
        <li><b>Povratak iz deteta se ne sme zaboraviti.</b> Bez reda ispod ${code("self.visit(v)")} krug duži od dve strelice se ne prepozna.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme O(V + E).</b> Svaki čvor jednom uđe u red čekanja i jednom izađe, a svaka strelica se pregleda jednom. <b>Memorija O(V)</b>, ali je deo na stack-u programa: po jedan okvir za svaki čvor na putu.</p>`],
      ["Kada se sruši", `
        <p>Na lancu, gde svaki vodi samo u sledećeg, dubina je broj čvorova. Na računaru na kom je stranica pravljena, sa 8 MB stack-a, prevedeno za izdanje, 70.000 čvorova je prošlo, a 80.000 je prekinulo program porukom ${code("has overflowed its stack")}. U razvojnom prevodu je pao već na 30.000. To nije greška koja može da se uhvati: ceo program staje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Stanje je u jednoj strukturi, a ${code("visit")} je njena metoda. Inače bi svaki poziv nosio osam parametara.</li>
        <li>${code("let graph = self.graph;")} izdvoji pozajmicu grafa. Petlja tada čita graf, a ne ${code("self")}, pa u njoj ${code("self.visit(v)")} sme da menja ostala polja.</li></ul>`],
    ],
    frames: (input) => tarjanFrames(input, false),
    draw: (f, input) => drawTarjan(f, input, false),
  };

  const iterative = {
    id: "bez-rekurzije", tab: "4. Bez rekurzije", name: "Tarjan bez rekurzije", file: "tarjan", title: "Isti postupak, a put je običan niz", height: HEIGHT, best: true,
    time: "O(V + E)", space: "O(V)",
    lead: "Rekurzija pamti dve stvari: na kom je čvoru, i dokle je stigla sa njegovim strelicama. Kad se to zapiše u niz, dubina više nije opasna.",
    pro: "Jedan prolaz, linearno za svaki graf, i lanac od milion čvorova prolazi bez problema", con: "Kod je teži za čitanje od rekurzivnog, a na malom grafu i nešto sporiji",
    article: [
      ["Šta je rekurzija pamtila", `
        <p>Kad ${code("visit(u)")} pozove ${code("visit(v)")}, okvir na stack-u čuva <code>u</code> i mesto u petlji. Posle povratka se nastavi od sledeće strelice. Niz ${code("path")} čuva baš taj par: čvor i broj već uzetih strelica.</p>
        <p>Par zauzima 16 bajtova, a rekurzivni okvir više od sto: 8 MB je prepunilo između 70.000 i 80.000 poziva. Još je važnije što niz raste na heap-u, gde nema unapred određene granice od nekoliko megabajta.</p>`],
      ["Gde ode kod posle poziva", `
        <p>Ovo je mesto na kom se najčešće pogreši. U rekurziji red ${code("low[u] = min(low[u], low[v])")} stoji <b>posle</b> poziva. Ovde poziva nema, pa isti posao mora da se uradi kad se dete <b>skida</b> sa puta: tada se roditelj vidi kao novi poslednji član.</p>
        <p>Ulazak u čvor je isto premešten. U petlji se čvor vidi više puta, po jednom za svaku strelicu, a brojeve sme da dobije samo prvi put. To rešava provera ${code("entered[u] == 0")}.</p>`],
      ["Zašto ne običan stek", `
        <p>Kad bi se svi susedi stavili na stek odjednom, čvor bi se skinuo pre nego što su oni pregledani, i trenutak „sve iza mene je gotovo“ se ne bi ni video. A baš tada se odlučuje o grupi.</p>`],
      ["Redosled grupa", `
        <p>Grupa izađe tek kad su izašle sve u koje iz nje vode strelice. Zato je redosled ${concept("topolosko-sortiranje", "topološki")}, samo obrnut: prvo ono od čega drugi zavise. Za gradnju programa to je tačno redosled kojim treba raditi, i ne traži nikakav dodatni posao. Test to proverava na svim grafovima sa 4 čvora i na 800 slučajnih.</p>`],
      ["Složenost", `
        <p><b>Vreme O(V + E), memorija O(V)</b> pored grafa: četiri niza dužine V i put. Milion čvorova u lancu je i test, ${code("long_chain_on_own_stack")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some((u, next)) = path.last_mut()")} daje promenljiv pogled na poslednji par. Pogled mora da se završi pre ${code("path.push")}, zato se <code>u</code> odmah kopira, a ${code("*next += 1")} stoji pre toga. Vidi ${concept("last-mut", "last_mut")}.</li>
        <li>${code("graph[u].get(*next)")} vraća ${code("None")} kad strelica više nema, pa kraj spiska i izlazak iz čvora postaju ista grana. Vidi ${concept("get", "get")}.</li></ul>`],
    ],
    frames: (input) => tarjanFrames(input, true),
    draw: (f, input) => drawTarjan(f, input, true),
  };

  // ---------- dublje ----------
  const SPOTS = [[70, 110], [190, 40], [190, 180], [370, 110], [510, 40], [510, 180]];
  const PAIRS = [[0, 1], [1, 2], [0, 2], [2, 3], [3, 4], [4, 5], [3, 5]];
  const figures = {
    "Zašto samo čvor koji još čeka": {
      label: "Isti graf, sa proverom i bez nje", height: 386,
      frames(input) {
        const good = tarjan(input), wrong = tarjan(input, false), closed = good.events.filter((e) => e.type === "closed"), bad = closed.filter((e) => e.num[e.v] < e.low[e.u]);
        const same = answerOf(good.groups) === answerOf(wrong.groups);
        return [
          { num: good.num, low: good.low, groups: good.groups, title: "sa proverom", say: `Ispravan odgovor: ${good.groups.map((g) => code(word(g))).join(", ")}. U tabeli su konačni brojevi.` },
          { num: good.num, low: good.low, groups: good.groups, title: `strelica ka zatvorenoj grupi: ${closed.length}`, es: Object.fromEntries(closed.map((e) => [key(e.u, e.v), "compare"])), say: closed.length ? `Istaknute strelice su u trenutku pregleda vodile u već zatvorenu grupu. ${bad.length ? `Kod ${bad.map((e) => arrow(e.u, e.v)).join(", ")} je ulaz cilja manji, pa bi <b>izgledalo</b> kao povratak.` : "Nijedna od njih nema manji ulaz, pa ovde ne bi napravile štetu."}` : `U ovom grafu takve strelice nema, pa provera ovde ništa ne menja. Početni primer je ima.` },
          { num: wrong.num, low: wrong.low, groups: wrong.groups, title: "bez provere", say: same ? `Bez provere je ovde odgovor isti. To je slučajnost ovog grafa, i razlog što se greška lako provuče kroz nekoliko malih testova.` : `Bez provere se ${code("low")} spusti preko te strelice, neki početak grupe se ne prepozna, i ispadne ${wrong.groups.map((g) => code(word(g))).join(", ")}. <b>Spojeni su čvorovi između kojih povratka nema.</b>` },
        ];
      },
      draw: (f, input) => [...graph(input, { es: f.es, groups: f.groups }), ...table("u", 300, "ulaz", f.num, () => "idle", true), ...table("l", 332, "low", f.low, (v) => (f.low[v] === f.num[v] ? "found" : "idle")), ...groupRow(300, f.groups, "grupe"), strong("t", W - 24, 352, f.title, { anchor: "end" })],
    },
    "Šta low jeste, a šta nije": {
      label: "Tri čvora, dva kruga, a brojevi nisu isti", height: 200,
      frames: () => [
        { low: [7, 8, 9], es: ["GH", "HI"], say: "Deo početnog primera: G ↔ H ↔ I. Ulazi su 7, 8 i 9, i svako za početak zna samo za sebe." },
        { low: [7, 8, 8], es: ["IH"], say: "Iz I strelica vodi u H, koji čeka. <code>low</code> za I postaje ulaz čvora H, dakle <b>8</b>." },
        { low: [7, 7, 8], es: ["HG"], say: "Tek po povratku H pogleda svoju drugu strelicu i sazna za G: <code>low</code> pada na 7. Čvor I je tada već završen i za to <b>nikad ne sazna</b>." },
        { low: [7, 7, 8], es: [], done: true, say: "Svi troje su jedna grupa, a brojevi su 7, 7 i 8. Broj zato ne imenuje grupu. On odgovara samo na jedno pitanje: <b>da li je ovaj čvor početak?</b> Kod G jeste, jer je 7 = 7, a kod H i I nije." },
      ],
      draw(f) {
        const x = (i) => 200 + i * 180, m = [];
        for (const [a, b] of [[0, 1], [1, 0], [1, 2], [2, 1]]) { const d = b > a ? 1 : -1, y = 60 + d * 6; m.push(mark.link("e" + "GHI"[a] + "GHI"[b], x(a) + d * 26, y, x(b) - d * 28, y, { arrow: true, state: f.es.includes("GHI"[a] + "GHI"[b]) ? "active" : "idle" })); }
        ["G", "H", "I"].forEach((t, i) => m.push(mark.cell("n" + t, x(i) - 24, 36, 48, 48, t, { round: true, size: 18, state: f.done ? (i ? "seen" : "found") : "idle" }), label("u" + t, x(i), 116, `ulaz ${7 + i}`, { anchor: "middle" }), mark.cell("l" + t, x(i) - 40, 130, 80, 30, `low ${f.low[i]}`, { size: 14, state: f.done && !i ? "found" : f.low[i] < 7 + i ? "active" : "idle" })));
        return m;
      },
    },
    "Isti broj, drugo pitanje: mostovi": {
      label: "Neusmeren graf: koja veza je jedina", height: 250,
      frames: () => [
        { low: ["", "", "", "", "", ""], say: "Računari i kablovi, veze važe u oba smera. Koji kabl je <b>jedini</b>, to jest čiji prekid deli mrežu na dva dela?" },
        { low: [1, 1, 1, "", "", ""], on: [[0, 1], [1, 2], [0, 2]], say: "Isti obilazak i isti broj. Od C se može nazad u A mimo puta kojim se došlo, pa je <code>low</code> za sva tri 1." },
        { low: [1, 1, 1, 4, 4, 4], on: [[3, 4], [4, 5], [3, 5]], say: "D, E i F imaju svoj krug, i odatle se ne stiže nigde pre D: <code>low</code> je 4." },
        { low: [1, 1, 1, 4, 4, 4], hot: true, say: "Veza C–D: <code>low</code> za D je 4, veće od ulaza čvora C, koji je 3. Od D se <b>nikako drugačije</b> ne stiže do C ni ispred njega, pa je ta veza most. Uslov je <code>low[v] > entered[u]</code>." },
      ],
      draw(f) {
        const m = [], hit = (l, a, b) => l?.some(([x, y]) => x === a && y === b);
        for (const [a, b] of PAIRS) { const [x1, y1] = SPOTS[a], [x2, y2] = SPOTS[b], len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len; m.push(mark.link(`m${a}${b}`, x1 + ux * 24, y1 + uy * 24, x2 - ux * 24, y2 - uy * 24, { state: f.hot && a === 2 && b === 3 ? "compare" : hit(f.on, a, b) ? "active" : "idle" })); }
        SPOTS.forEach(([x, y], v) => m.push(mark.cell("k" + v, x - 22, y - 22, 44, 44, L(v), { round: true, size: 18, state: f.hot && (v === 2 || v === 3) ? "compare" : f.low[v] === "" ? "idle" : "seen" })));
        m.push(label("h1", 590, 40, "čvor"), label("h2", 640, 40, "ulaz"), label("h3", 700, 40, "low"));
        SPOTS.forEach((_, v) => { const y = 66 + v * 26; m.push(strong("a" + v, 600, y, L(v)), strong("b" + v, 650, y, String(v + 1)), strong("c" + v, 706, y, String(f.low[v]))); });
        return m;
      },
    },
  };
  const deep = {
    title: "Jako povezane komponente: šta sve jedan broj ume da kaže", figures,
    article: [
      ["Čemu služi", `
        <p>Svuda gde strelice prave krugove, a krugovi smetaju. Moduli koji zavise jedan od drugog, funkcije koje se međusobno pozivaju, formule u tabeli koje pominju jedna drugu, stanja programa iz kojih se više ne može izaći. Kad se grupe stegnu, ostaje graf bez krugova, i na njemu rade svi jednostavni postupci: redosled, najduži put, prebrojavanje.</p>
        <p>Manje očigledna upotreba su pravila oblika „važi ovo <b>ili</b> ono“, sa po dva dela (2-SAT). Svako „ako nije ovo, mora ono“ je strelica. Sistem pravila ima rešenje tačno kad nijedna tvrdnja nije u istoj grupi sa svojom suprotnošću.</p>`],
      ["Analogija", `
        <p>Jednosmerne ulice. Kvart je skup raskrsnica između kojih se može voziti tamo i nazad. Obilazi se grad kolima, na svakoj raskrsnici se ostavi broj, a u svesku se piše do kog najmanjeg broja se odavde može vratiti. Kad se iz neke raskrsnice ne može ni do jedne ranije, kvart se tu završava, i sve što je zapisano posle nje pripada njemu.</p>`],
      ["Zašto samo čvor koji još čeka", `
        <p>Provera ${code("is_waiting[v]")} izgleda kao sitnica, a bez nje je odgovor pogrešan. Pokaži to na grafu iz unosa.</p>`],
      ["Šta low jeste, a šta nije", `
        <p>Ime vara: ${code("low")} <b>nije</b> najraniji čvor do kog se uopšte stiže, nego samo donekle dobar podatak o tome. Dovoljno je dobar, jer se pita samo da li je manji od ulaza.</p>
        <p>Iz istog razloga je svejedno da li se na strelici ka čvoru koji čeka uzme njegov ulaz ili njegov ${code("low")}: grupe su iste. Test ${code("low_instead_of_entered_gives_the_same_groups")} to proverava na svim grafovima sa 4 čvora. Kod mostova i čvorova čije uklanjanje deli graf koristi se oblik sa ulazom, pa ga je bolje naučiti odmah.</p>`],
      ["Isti broj, drugo pitanje: mostovi", `
        <p>U neusmerenom grafu ista dva broja otkrivaju slaba mesta mreže. Ovde se ne vraća vezom kojom se došlo, a uslov se menja. Test ${code("bridges_match_removal")} ga poredi sa doslovnim uklanjanjem svake veze.</p>`],
      ["Prednosti i mane", `
        <ul><li><b>Prednost</b> je što se dobija dvoje odjednom: grupe, i redosled kojim ih treba obrađivati.</li>
        <li><b>Mana</b> je što traži ceo graf unapred. Kad strelice stižu jedna po jedna, posle svake bi se računalo iznova.</li>
        <li><b>Ne radi uporedo.</b> Obilazak u dubinu je u osnovi jedan korak po jedan. Prvo rešenje, napred i nazad, lakše se deli na više niti, pa se na ogromnim grafovima polazi od njega.</li></ul>`],
      ["Veze sa drugim algoritmima", `
        <p>${DFS} daje redosled ili <b>jedan</b> krug; ovo daje sve. ${page("data_structures/union_find/index.html", "Union-Find")} ne može da ga zameni: on spaja čim postoji veza, bez obzira na smer, pa bi A i B spojio i kad povratka nema. Za neusmeren graf je pak Union-Find sasvim dovoljan.</p>`],
    ],
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj čvorova",
    layouts: [["slucajan", "tri slučajne strelice po čvoru"], ["moduli", "moduli: male grupe"], ["lanac", "lanac bez krugova"]],
    race: [10, 100, 1000, 10000],
    benchNote: "Medijana 11 krugova od po najmanje 8 ms, <code>cargo run --release</code>; krug duži od 100 ms meren je tri puta. Nanosekunde važe za ovaj računar; bitni su odnosi. Rešenje „napred i nazad“ nije mereno iznad 10.000 čvorova. Merenje ide u niti sa stack-om od 4 GB, da bi rekurzivno rešenje preživelo lanac; sa uobičajenih 8 MB bi se srušilo.",
    verdictTitle: "Izabrano: Tarjan bez rekurzije",
    verdict(bench, num) {
      const r = (x) => num(Math.round(x * 10) / 10), ms = (x) => (x >= 1e6 ? `${r(x / 1e6)} ms` : `${r(x / 1e3)} µs`);
      const N = 100000, rows = compare.layouts.map(([k, t]) => [t, at(bench[k], N), at(bench[k], 10000)]), small = at(bench.slucajan, 100);
      const ratio = rows.map(([, b]) => b.kosaraju / b.tarjan), rec = rows.map(([, b]) => b.recursive / b.tarjan);
      return `<p>Na 100.000 čvorova (prva kolona je na 10.000, jer dalje traje predugo):</p>
        <table><thead><tr><th>graf</th><th>napred i nazad, 10.000</th><th>Kosaraju</th><th>Tarjan, rekurzivno</th><th>Tarjan bez rekurzije</th></tr></thead><tbody>
        ${rows.map(([t, b, s]) => `<tr><td>${t}</td><td>${ms(s.both_ways)}</td><td>${ms(b.kosaraju)}</td><td>${ms(b.recursive)}</td><td>${ms(b.tarjan)}</td></tr>`).join("")}</tbody></table>
        <p>Kosaraju je linearan kao i Tarjan, ali je na ovim grafovima od ${r(Math.min(...ratio))} do ${r(Math.max(...ratio))} puta sporiji: mora da napravi ceo okrenut graf i da strelice pregleda dva puta. Oblik bez rekurzije je izabran jer dug lanac ne može da ga sruši, a od dva linearna rešenja sa tom osobinom je brži.</p>
        <ul><li><b>Gde gubi, mali graf:</b> na 100 čvorova rekurzivni oblik traje ${ms(small.recursive)}, a izabrani ${ms(small.tarjan)}, odnosno ${r(small.tarjan / small.recursive)} puta više. Na 100.000 čvorova rekurzivni prema izabranom iznosi od ${r(Math.min(...rec))} do ${r(Math.max(...rec))}, pa brzina tu više nije razlog za rekurziju.</li>
        <li><b>Kad je rekurzija u redu:</b> kad se dubina zna, na primer moduli jednog programa, kojih je nekoliko hiljada. Kod je kraći i lakše se proverava.</li>
        <li><b>Napred i nazad:</b> na 10.000 čvorova u lancu traje ${ms(rows[2][2].both_ways)} prema ${ms(rows[2][2].tarjan)}. Ima smisla kad se traži grupa <b>jednog</b> čvora: tada su dovoljne dve pretrage.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Na slučajnom grafu i na lancu linija prvog rešenja je duplo strmija od ostalih: deset puta više čvorova, oko sto puta više vremena. Na slučajnom grafu većina čvorova je u jednoj velikoj grupi, a ostali su grupe od po jednog. Svaki od tih malih ponovo obiđe veliku, i to je ono što košta.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>napred i nazad</th><th>Kosaraju</th><th>Tarjan</th></tr></thead><tbody>
        <tr><td>samo grupa jednog čvora</td><td>dve pretrage, i gotovo</td><td>oba cela prolaza</td><td>obilazak iz tog čvora; čim mu grupa izađe, kraj</td></tr>
        <tr><td>redosled gradnje grupa</td><td>poseban ${concept("topolosko-sortiranje", "topološki")} prolaz</td><td>dobijen, čita se od kraja</td><td>dobijen, čita se od početka</td></tr>
        <tr><td>graf stiže kao funkcija „daj susede“</td><td>ne može: treba i ko vodi u čvor</td><td>ne može, iz istog razloga</td><td>može, gleda samo strelice iz čvora</td></tr>
        <tr><td>mostovi u neusmerenom grafu</td><td colspan="2">ne pomaže</td><td>isti brojevi, drugi uslov</td></tr>
        <tr><td>broj grupe uz svaki čvor</td><td colspan="3">pri zatvaranju grupe upisati njen redni broj svakom članu</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka nema grafove. Paket <code>petgraph</code> ima <a href="https://docs.rs/petgraph/latest/petgraph/algo/scc/tarjan_scc/fn.tarjan_scc.html">tarjan_scc</a> i <a href="https://docs.rs/petgraph/latest/petgraph/algo/scc/kosaraju_scc/fn.kosaraju_scc.html">kosaraju_scc</a>. Dokumentacija za obe obećava grupe u obrnutom topološkom redosledu, dakle istim redom kao Tarjan ovde. Nisu merene.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Postupak sa dva steka</b> (Gabow). Umesto ${code("low")} čuva drugi stek mogućih početaka i skida ih kad se krug zatvori. Isti prolaz i ista složenost, drugi zapis.</li>
        <li><b>Tabela svih parova.</b> ${page("algorithms/floyd_warshall/index.html", "Floyd-Warshall")} nad vrednostima da/ne kaže ko koga doseže, u O(V³). U testovima baš on proverava ostala rešenja.</li>
        <li><b>Spajanje krugova čim se nađu.</b> Nađi krug, stegni ga, kreni iznova. Radi, ali svako stezanje menja ceo graf.</li></ul>`],
    ],
  };

  const EDGES = "A>B, B>C, C>D, D>B, A>E, E>F, F>E, F>C, E>G, G>H, H>G, H>I, I>H";
  LC.start({
    title: "Tarjan's SCC", group: "Graphs", strict: true,
    summary: "Grupe čvorova koji se međusobno dosežu, na primer moduli koji zavise jedan od drugog: jedan prolaz u dubinu, jedan broj po čvoru.",
    input: {
      fields: [{ id: "n", label: "čvorova", size: 3 }, { id: "edges", label: "strelice", size: 62 }],
      presets: [
        { label: "Moduli: četiri grupe i zamka", values: { n: "9", edges: EDGES } },
        { label: "Jedan veliki krug", values: { n: "8", edges: "A>B, B>C, C>D, D>E, E>F, F>G, G>H, H>A" } },
        { label: "Lanac: svako je sam", values: { n: "9", edges: "A>B, B>C, C>D, D>E, E>F, F>G, G>H, H>I" } },
        { label: "Isti lanac, jedna strelica nazad", values: { n: "9", edges: "A>B, B>C, C>D, D>E, E>F, F>G, G>H, H>I, I>C" } },
        { label: "Dva odvojena dela", values: { n: "7", edges: "A>B, B>A, C>D, D>E, E>C, C>F, F>G" } },
      ],
      parse({ n, edges }) {
        const count = /^\d$/.test(n.trim()) ? Number(n.trim()) : 0;
        if (count < 1 || count > 9) throw new Error("Za prikaz treba između 1 i 9 čvorova.");
        const have = new Set(), out = [];
        for (const part of edges.toUpperCase().replace(/\s*(->|→|>)\s*/g, ">").split(/[\s,;]+/).filter(Boolean)) {
          const m = /^([A-I])>([A-I])$/.exec(part);
          if (!m) throw new Error(`„${part}“: strelica se piše kao A>B, slovima od A do I.`);
          const [a, b] = [NAMES.indexOf(m[1]), NAMES.indexOf(m[2])];
          if (Math.max(a, b) >= count) throw new Error(`Strelica ${part}: čvorovi idu od A do ${L(count - 1)}.`);
          if (a === b) throw new Error(`Strelica ${part} vodi u isti čvor. Grupe ne menja, i ovde se ne crta.`);
          if (!have.has(key(a, b))) { have.add(key(a, b)); out.push([a, b]); }
        }
        if (out.length > 14) throw new Error("Za prikaz treba najviše 14 strelica.");
        return { n: count, edges: out };
      },
      // Za scripts/dev/build_algorithms.mjs: slučajni grafovi, od praznih do gustih.
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 9), p = rnd() * 0.45, all = [];
        for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b && rnd() < p) all.push([a, b, rnd()]);
        return { n, edges: all.sort((x, y) => x[2] - y[2]).slice(0, 14).map(([a, b]) => [a, b]) };
      },
      valid: (input, ans) => ans === answerOf(groupsOf(input)),
    },
    scenes: [task, both, kosaraju, recursive, iterative],
    deep,
    compare,
  });
})();
