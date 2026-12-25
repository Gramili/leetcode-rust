// Minimum Height Trees: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const links = (n) => `${n} ${plural(n, "veza", "veze", "veza")}`;
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const all = (xs, state) => Object.fromEntries(xs.map((v) => [v, state]));

  // ---------- graf ----------
  const MAX_N = 8, SIZE = 40;
  const nextTo = ({ n, edges }) => { const out = range(n).map(() => []); for (const [a, b] of edges) { out[a].push(b); out[b].push(a); } return out; };
  const edgeId = (input, a, b) => input.edges.findIndex((e) => e.includes(a) && e.includes(b));

  /** Koliko je raspored loš: veza kroz tuđi krug, ukrštanja, dužina. */
  function cost(at, edges) {
    let sum = 0;
    const side = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    edges.forEach(([a, b], i) => {
      const p = at[a], q = at[b], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
      sum += len / 40;
      at.forEach((c, v) => {
        if (v === a || v === b) return;
        const t = Math.max(0, Math.min(1, ((c[0] - p[0]) * dx + (c[1] - p[1]) * dy) / (len * len)));
        if (Math.hypot(p[0] + t * dx - c[0], p[1] + t * dy - c[1]) < 32) sum += 1000;
      });
      for (const [c, d] of edges.slice(i + 1)) {
        if ([c, d].includes(a) || [c, d].includes(b)) continue;
        if (side(p, q, at[c]) !== side(p, q, at[d]) && side(at[c], at[d], p) !== side(at[c], at[d], q)) sum += 25;
      }
    });
    return sum;
  }
  /** Mesta čvorova: nasumične zamene dok se raspored popravlja. Isti ulaz uvek daje istu sliku. */
  const placed = new Map();
  function place(input) {
    const id = JSON.stringify(input);
    if (placed.has(id)) return placed.get(id);
    const { n, edges } = input, spots = [];
    for (let c = 0; c < 6; c++) for (let r = 0; r < 4; r++) spots.push([130 + c * 100, 44 + r * 54 + (c % 2) * 27]);
    let seed = 7, best = null, low = Infinity;
    const rnd = (k) => (seed = (seed * 48271) % 2147483647) % k;
    for (let round = 0; round < 3; round++) {
      const taken = Array(spots.length).fill(-1), where = [];
      for (let v = 0; v < n; v++) { let s = round ? rnd(spots.length) : v * 3 + 1; while (taken[s] >= 0) s = (s + 1) % spots.length; taken[s] = v; where[v] = s; }
      const score = () => cost(where.map((s) => spots[s]), edges) + where.reduce((sum, s) => sum + Math.abs(spots[s][1] - 140) / 500 + Math.abs(spots[s][0] - 380) / 500, 0);
      let now = score();
      for (let k = 0; k < 500; k++) {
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
    if (low >= 1000) best = best.map((_, v) => [W / 2 + 104 * Math.cos((2 * Math.PI * v) / n), 140 + 104 * Math.sin((2 * Math.PI * v) / n)]);
    const xs = best.map((p) => p[0]), shift = W / 2 - (Math.min(...xs) + Math.max(...xs)) / 2;
    best = best.map(([x, y]) => [x + shift, y]);
    placed.set(id, best);
    return best;
  }
  /** Graf. `st[v]` je stanje čvora, `es[i]` stanje i-te veze (null je krije). */
  function graph(input, st = {}, es = {}, rest = "idle") {
    const at = place(input), out = [];
    input.edges.forEach(([a, b], i) => {
      const state = i in es ? es[i] : rest;
      if (state == null) return;
      const [x1, y1] = at[a], [x2, y2] = at[b], len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      out.push(mark.link("e" + i, x1 + ux * 22, y1 + uy * 22, x2 - ux * 22, y2 - uy * 22, { state }));
    });
    at.forEach(([x, y], v) => out.push(mark.cell("n" + v, x - SIZE / 2, y - SIZE / 2, SIZE, SIZE, v, { round: true, size: 18, state: st[v] ?? "idle" })));
    return out;
  }
  const note = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 16 });
  /** Po jedno polje za svaki čvor. `look(v)` vraća stanje polja. */
  const COL = 56, CX = 240;
  const row = (key, y, label, values, look) => [mark.text("t" + key, CX - 16, y + 21, label, { anchor: "end", cls: "label", size: 14 }),
    ...values.map((t, v) => mark.cell(key + v, CX + v * COL, y, 48, 32, t ?? "", { size: 16, state: t == null ? "ghost" : look(v) ?? "idle" }))];
  const heads = (n, y) => [mark.text("cv", CX - 16, y, "čvor", { anchor: "end", cls: "label", size: 13 }), ...range(n).map((v) => mark.text("h" + v, CX + v * COL + 24, y, v, { anchor: "middle", cls: "label", size: 13 }))];
  const ROWS = 288;

  // ---------- račun, nezavisan od scena ----------
  /** Koraci od v do svakog čvora. */
  function steps(input, v) {
    const next = nextTo(input), far = Array(input.n).fill(null), seen = [v];
    far[v] = 0;
    for (const x of seen) for (const y of next[x]) if (far[y] == null) { far[y] = far[x] + 1; seen.push(y); }
    return far;
  }
  const height = (input, v) => Math.max(...steps(input, v));
  const heights = (input) => range(input.n).map((v) => height(input, v));
  /** Najduži put: prvi par čvorova na najvećem rastojanju, pa čvorovi redom između njih. */
  function longest(input) {
    const far = range(input.n).map((v) => steps(input, v)), top = Math.max(...far.flat());
    const a = far.findIndex((r) => r.includes(top)), b = far[a].indexOf(top);
    return range(input.n).filter((v) => far[a][v] + far[b][v] === top).sort((p, q) => far[a][p] - far[a][q]);
  }
  const along = (input, path) => path.slice(1).map((v, i) => edgeId(input, path[i], v));
  const list = (xs) => `[${xs.join(", ")}]`;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najbolji koren je na sredini najdužeg puta", height: 372,
    lead: "Dato je stablo kao spisak veza, bez korena. Bilo koji čvor može da se uzme za koren, a od izbora zavisi visina: broj veza do najdaljeg čvora. Treba naći sve korene za koje je visina najmanja.",
    frames(input) {
      const { n, edges } = input, f = [], next = nextTo(input), hs = heights(input), low = Math.min(...hs), best = range(n).filter((v) => hs[v] === low), path = longest(input);
      f.push({ note: `${nodes(n)}, ${links(edges.length)}`, say: `Stablo sa ${n} ${plural(n, "čvorom", "čvora", "čvorova")}. Nijedan nije koren: sve veze su ravnopravne, a slika bi mogla da se „podigne“ za bilo koji čvor.` });
      const wide = range(n).reduce((a, v) => (next[v].length > next[a].length ? v : a), 0);
      const view = (v, say) => { const d = steps(input, v), h = Math.max(...d); f.push({ st: { ...all(range(n), "seen"), ...all(range(n).filter((x) => d[x] === h), "compare"), [v]: "active" }, label: `koraka od ${v}`, vals: d, note: `koren ${v}: visina ${h}`, say: say(h, range(n).filter((x) => d[x] === h)) }); };
      if (n > 2) view(wide, (h, far) => `Prvo što pada na pamet je čvor sa najviše suseda. To je ${wide}, i ima ih ${next[wide].length}. Najdalje od njega ${far.length === 1 ? "je" : "su"} ${join(far)}, na ${h} ${plural(h, "korak", "koraka", "koraka")}, dakle visina je ${h}. ${hs[wide] === low ? "Ovde je to i najmanja moguća." : `<b>Može i manje.</b> Broj suseda ne govori koliko je daleko najdalji čvor.`}`);
      if (n > 2 && best[0] !== wide) view(best[0], (h, far) => `Za koren ${best[0]} je visina ${h}. On ima ${next[best[0]].length} suseda, ali do svakog čvora stiže za najviše ${h} ${plural(h, "korak", "koraka", "koraka")}.`);
      f.push({ st: all(best, "found"), label: "visina", vals: hs, mark: best, note: `najmanja visina: ${low}`, say: `Visina za svaki mogući koren. Najmanja je ${low}, i ${best.length === 1 ? `daje je samo ${best[0]}` : `daju je ${join(best)}`}. ${best.length === 2 ? "Dva su, i to susedi. <b>Više od dva ne može da bude</b>, ma koliko stablo bilo." : "Rešenja je uvek jedno ili dva, nikad više."}` });
      if (n > 1) f.push({ st: { ...all(path, "active"), ...all(best, "found") }, es: all(along(input, path), "active"), note: `najduži put: ${path.join(" – ")}`, say: `Zašto baš ${best.length === 1 ? "taj" : "ti"}? Najduži put u stablu ide od ${path[0]} do ${path.at(-1)} i ima ${path.length - 1} ${plural(path.length - 1, "vezu", "veze", "veza")}. Svaki koren je bar od jednog njegovog kraja udaljen bar pola puta, a tako malo se postiže samo na <b>sredini</b>. ${path.length % 2 ? "Put ima neparan broj čvorova, pa je sredina jedna." : "Put ima paran broj čvorova, pa sredinu čine dva."}` });
      f.push({ done: true, answer: best, st: { ...all(range(n), "dim"), ...all(best, "found") }, note: `odgovor: ${list(best)}`, say: `Odgovor je <b>${list(best)}</b>, bilo kojim redom. ${n === 1 ? "Jedini čvor je i koren, sa visinom 0." : "Sva rešenja traže sredinu, samo na različite načine."}` });
      return f;
    },
    draw: (f, input) => [...graph(input, f.st, f.es), ...(f.vals ? [...heads(input.n, ROWS), ...row("v", ROWS + 8, f.label, f.vals, (v) => (f.mark?.includes(v) ? "found" : f.st[v] ?? "idle"))] : []), note(356, f.note)],
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>n = 4, edges = [[1,0],[1,2],[1,3]]              -> [1]
n = 6, edges = [[3,0],[3,1],[3,2],[3,4],[5,4]]  -> [3, 4]</pre>
        <p>Visina se ovde broji u vezama, a ne u čvorovima. Stablo od jednog čvora ima visinu 0.</p>`],
      ["Zašto sredina najdužeg puta", `
        <p>Neka najduži put ima D veza. Uzmi bilo koji koren. Put od jednog kraja do drugog ne može da bude duži nego preko korena, pa je zbir udaljenosti korena od dva kraja bar D. Zato je bar jedna od njih bar D / 2, a tolika je onda i visina.</p>
        <p>Na sredini puta je visina tačno D / 2, zaokruženo naviše. Kad bi iz sredine neki čvor bio dalji, od njega bi preko sredine do daljeg kraja išao put duži od najdužeg, a to je nemoguće.</p>`],
      ["Zašto najviše dva", `
        <p>Koren van najdužeg puta je od njega odvojen bar jednom vezom, pa mu je dalji kraj bar za jedan korak dalje nego sa mesta gde se na put izlazi. Ostaju samo čvorovi na putu, a od njih su najbolji oni u sredini: jedan kad je broj čvorova na putu neparan, dva kad je paran.</p>
        <p>Više o toj osobini je na stranici ${concept("centar-stabla", "Tree center")}.</p>`],
      ["Zamke", `
        <ul><li><b>Najviše suseda.</b> Čvor sa mnogo suseda privlači pogled, a može da stoji na kraju dugačkog lanca. Početni primer je takav.</li>
        <li><b>Najravnomernija podela.</b> Čvor koji stablo deli na najmanje delove je <i>težište</i>, i to je drugo pitanje. Ono broji čvorove, a visina meri udaljenost.</li>
        <li><b>n = 1.</b> Nema nijedne veze, a odgovor je [0].</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 20.000, a veza tačno n − 1.</li>
        <li>Ulaz je sigurno stablo: sve je povezano i nema kruga. To ne treba proveravati; kako bi se proverilo, pokazuje ${problem("0261", "graph_valid_tree", "Graph Valid Tree")}.</li></ul>`],
    ],
  };

  // ---------- 1. svaki koren ----------
  const every = {
    id: "svaki-koren", tab: "1. Svaki koren", name: "Svaki koren", file: "every_root", technique: ["Breadth-first search", "Brute force"], title: "Izmeri visinu za svaki čvor", height: 408,
    time: "O(n²)", space: "O(n)",
    lead: "Svaki čvor se redom uzme za koren, i obilaskom nivo po nivo se izmeri koliko je daleko najdalji. Pamte se koreni sa najmanjom visinom do sada.",
    pro: "Radi tačno ono što piše u zadatku, i zna visinu za svaki koren", con: "Za 20.000 čvorova je to 400 miliona poseta",
    why: [["Prednost", "Nema šta da se dokazuje, pa je dobra provera za ostala rešenja."], ["Mana", "Već za 1.000 čvorova je preko sto puta sporije od ostalih."]],
    frames(input) {
      const { n } = input, f = [], hs = Array(n).fill(null);
      let low = Infinity, best = [];
      f.push({ hs: [...hs], d: Array(n).fill(null), best, note: "najmanja do sada: nema", hl: ["let mut best = usize::MAX;", "let mut roots = Vec::new();"], say: `Prvo se napravi spisak suseda za svaki čvor. Zatim ${n === 1 ? "jedini čvor" : `svaki od ${n} ${plural(n, "čvora", "čvora", "čvorova")}`} dobija priliku da bude koren.` });
      for (let v = 0; v < n; v++) {
        const d = steps(input, v), h = Math.max(...d), was = low, far = range(n).filter((x) => d[x] === h);
        hs[v] = h;
        if (h < low) { low = h; best = [v]; } else if (h === low) best = [...best, v];
        f.push({ root: v, far, d, hs: [...hs], best: [...best], note: `visina ${h}, najmanja do sada ${low}`, hl: ["let mut level = vec![(root, usize::MAX)];", h < was ? "best = height;" : h === was ? "roots.push(root as i32);" : "if height < best {"],
          say: `Koren ${v}. ${h ? `Nivoa ispod njega ima ${h}, a najdalje ${far.length === 1 ? "je" : "su"} ${join(far)}.` : "Ispod njega nema ničega, pa je visina 0."} ${v === 0 ? "Zasad je to najbolje što se zna." : h < was ? `To je manje od ${was}, pa raniji koreni otpadaju.` : h === was ? `Isto kao najbolje do sada, pa se ${v} dodaje u spisak.` : `Više od ${was}, pa se ne pamti.`}` });
      }
      f.push({ done: true, d: Array(n).fill(null), hs: [...hs], best, answer: best, note: `odgovor: ${list(best)}`, hl: ["for root in 0..n {"], say: `Isprobani su svi. Najmanja visina je ${low}, a odgovor <b>${list(best)}</b>. Svaki čvor je posećen ${n} ${plural(n, "put", "puta", "puta")}, ukupno ${n * n} ${plural(n * n, "poseta", "posete", "poseta")}.` });
      return f;
    },
    draw: (f, input) => [...graph(input, f.done ? { ...all(range(input.n), "dim"), ...all(f.best, "found") } : f.root == null ? {} : { ...all(range(input.n), "seen"), ...all(f.far, "compare"), [f.root]: "active" }), ...heads(input.n, ROWS),
      ...row("d", ROWS + 8, "koraka od korena", f.d, (v) => (v === f.root ? "active" : f.far?.includes(v) ? "compare" : "seen")), ...row("h", ROWS + 48, "visina kao koren", f.hs, (v) => (f.best.includes(v) ? "found" : "seen")), note(394, f.note)],
    article: [
      ["Ideja", `
        <p>Za jedan koren je visina laka: ${concept("obilazak-po-nivoima", "obilazak po nivoima")} i brojanje nivoa. Ovde se to uradi za svaki čvor, pa se zadrže najbolji. To je ${concept("gruba-sila", "gruba sila")} za ovaj zadatak.</p>`],
      ["Zašto ne treba spisak posećenih", `
        <p>U stablu između dva čvora postoji samo jedan put. Zato je jedini već viđen sused nekog čvora onaj iz kog se u njega ušlo, i dovoljno je pamtiti njega. U grafu sa krugom to ne bi bilo dovoljno, i obilazak se ne bi završio.</p>`],
      ["Zašto je tačno", `
        <p>Poslednji nivo koji nije prazan sadrži najdalje čvorove, pa je broj pređenih nivoa baš visina. Kad se naiđe na manju visinu, dotadašnji spisak se odbaci. Kad je ista, čvor se dopiše. Na kraju su u spisku tačno svi sa najmanjom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: n obilazaka po n čvorova. Za 20.000 je to 400 miliona poseta. <b>Memorija, O(n)</b>: susedi i dva nivoa.</p>`],
      ["Šta se radi uzalud", `
        <p>Obilazak iz susednog korena je skoro isti: jedan deo stabla je za korak bliže, a ostatak za korak dalje. Ovo rešenje svaki put računa ispočetka. Premeštanje korena (treće rešenje) tu sličnost iskoristi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Koren nema prethodnog, pa uz njega ide ${code("usize::MAX")}, broj koji nijedan čvor nema.</li>
        <li>${code("roots.clear()")} isprazni spisak, a zadrži zauzeto mesto.</li></ul>`],
    ],
  };

  // ---------- 2. najduži put ----------
  const lists = (input) => nextTo(input).map((x) => x.reverse());
  const longestPath = {
    id: "najduzi-put", tab: "2. Najduži put", name: "Najduži put", file: "longest_path", technique: ["Breadth-first search", "Tree center"], title: "Dva obilaska, pa sredina", height: 408,
    time: "O(n)", space: "O(n)",
    lead: "Od bilo kog čvora se ode do najdaljeg. Od njega se opet ode do najdaljeg. Između ta dva je najduži put u stablu, a odgovor je njegova sredina.",
    pro: "Usput daje i sam najduži put, pa odgovara i na pitanje koliko je stablo široko", con: "Pravi niz suseda i prolazi kroz njega dvaput",
    why: [["Prednost", "Ista složenost kao izabrano, a uz sredinu se dobija i cela putanja."], ["Mana", "Sporije od skidanja listova, jer mu trebaju susedi svih čvorova."]],
    frames(input) {
      const { n } = input, f = [], next = lists(input);
      const walk = (from, name) => {
        const parent = Array(n).fill(null), d = Array(n).fill(null), queue = [from];
        d[from] = 0;
        f.push({ d: [...d], parent: [...parent], st: { [from]: "active" }, es: {}, note: `${name}: kreće od ${from}`, hl: ["queue.push(from as u32);"], say: name === "prvi obilazak" ? `Prvi obilazak kreće od čvora 0. Mogao bi i od bilo kog drugog: rezultat bi opet bio <b>kraj nekog najdužeg puta</b>.` : `Drugi obilazak kreće od ${from}, najdaljeg čvora iz prvog. Sada se uz svaki čvor pamti i iz kog se u njega ušlo.` });
        for (let i = 0; i < queue.length; i++) { const v = queue[i]; for (const to of next[v]) if (to !== parent[v]) { parent[to] = v; d[to] = d[v] + 1; queue.push(to); } }
        const top = d[queue.at(-1)];
        for (let k = 1; k <= top; k++) {
          const now = range(n).filter((v) => d[v] === k), seen = range(n).filter((v) => d[v] < k), show = (arr) => arr.map((v, x) => (d[x] <= k ? v : null));
          f.push({ d: show(d), parent: show(parent), st: { ...all(seen, "seen"), ...all(now, k === top ? "compare" : "active") }, es: all(now.map((v) => edgeId(input, v, parent[v])), "active"), note: `${name}: na ${k} ${plural(k, "korak", "koraka", "koraka")} ${now.length === 1 ? "je" : "su"} ${join(now)}`, hl: ["parent[to as usize] = here;", "queue.push(to);"],
            say: `Na ${k} ${plural(k, "korak", "koraka", "koraka")} od ${from} ${now.length === 1 ? "je" : "su"} ${join(now)}.${k === top ? ` Dalje se ne može. Poslednji u redu je ${queue.at(-1)}${now.length > 1 ? "; ostali na istom nivou su jednako dobri" : ""}.` : ""}` });
        }
        return { end: queue.at(-1), parent, d };
      };
      const one = walk(0, "prvi obilazak").end, second = walk(one, "drugi obilazak"), path = [second.end];
      while (path.at(-1) !== one) path.push(second.parent[path.at(-1)]);
      const mid = path.slice(Math.floor((path.length - 1) / 2), Math.floor(path.length / 2) + 1);
      f.push({ d: second.d, parent: second.parent, st: all(path, "active"), es: all(along(input, path), "active"), note: `najduži put: ${path.join(" – ")}`, hl: ["at = parent[at] as usize;", "path.push(at as i32);"], say: n === 1 ? "Oba kraja su isti čvor, pa put ima samo njega." : `Od ${second.end} se ide nazad, uvek ka čvoru iz kog se ušlo, do ${one}. To je najduži put: ${path.join(" – ")}, sa ${path.length} ${plural(path.length, "čvorom", "čvora", "čvorova")}.` });
      f.push({ d: second.d, parent: second.parent, done: true, st: { ...all(range(n), "dim"), ...all(path, "seen"), ...all(mid, "found") }, es: all(along(input, path), "seen"), answer: mid, note: `sredina: ${list(mid)}`, hl: ["path[(path.len() - 1) / 2..=path.len() / 2].to_vec()"], say: `Čvorova na putu je ${path.length}, dakle ${path.length % 2 ? "neparno, i sredina je jedna" : "parno, i sredinu čine dva"}. Mesta su od ${Math.floor((path.length - 1) / 2)} do ${Math.floor(path.length / 2)}, a na njima ${list(mid)}. To je <b>odgovor</b>.` });
      return f;
    },
    draw: (f, input) => [...graph(input, f.st, f.es), ...heads(input.n, ROWS), ...row("d", ROWS + 8, "koraka od početka", f.d, (v) => f.st[v] ?? "idle"), ...row("p", ROWS + 48, "ušlo se iz", f.parent, (v) => f.st[v] ?? "idle"), note(394, f.note)],
    article: [
      ["Ideja", `
        <p>Ako je odgovor sredina najdužeg puta, dovoljno je naći taj put. Za to nije potrebno poređenje svih parova čvorova: dva ${concept("pretraga-u-sirinu", "obilaska u širinu")} su dovoljna.</p>`],
      ["Zašto prvi obilazak nađe kraj najdužeg puta", `
        <p>Neka je najduži put od a do b, i neka je x najdalji čvor od početnog s. Put iz s negde prvi put dotakne put a–b, ili mu se bar najviše približi; nazovi to mesto t. Od t je jedan kraj, recimo b, dalji ili jednako dalek kao drugi.</p>
        <p>Pošto je x najdalji od s, dalek je bar koliko i b. Zato put od a do x nije kraći od puta od a do b. Ako je x na istoj strani kao a, isto važi za put od b do x. Dakle x je kraj nekog najdužeg puta. Drugi obilazak iz x zato nađe ceo najduži put.</p>
        <p>Ovo važi samo u stablu. U grafu sa krugovima dva obilaska mogu da daju premalo.</p>`],
      ["Susedi u jednom nizu", `
        <p>Umesto posebnog spiska za svaki čvor, svi susedi su u jednom nizu, a ${code("start")} kaže gde počinje čiji deo. Prvo se prebroji koliko ih ko ima, zatim ${concept("prefiksni-zbirovi", "zbir od početka")} da granice, pa se popunjava. Dva zahteva za memoriju, umesto po jednog za svaki čvor.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: pravljenje niza suseda i dva obilaska. <b>Memorija, O(n)</b>: susedi, red, i za svaki čvor onaj iz kog se ušlo.</p>`],
      ["Zamke", `
        <ul><li><b>Samo jedan obilazak.</b> Put od 0 do najdaljeg čvora nije najduži, osim kad je 0 slučajno njegov kraj.</li>
        <li><b>Sredina po broju veza ili čvorova.</b> Za p čvorova na putu sredina je od mesta (p − 1) / 2 do p / 2. Kad je p neparno, to je isto mesto.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("farthest")} je zatvorenje: vidi ${code("next")} i ${code("start")} bez prosleđivanja, i poziva se dvaput.</li>
        <li>Red je običan ${code("Vec")} sa brojačem ${code("head")}. Ništa se ne briše sa početka, pa ${concept("vecdeque", "VecDeque")} ne treba, a poslednji član je na kraju najdalji čvor.</li>
        <li>${code("..=")} je opseg sa uključenim krajem, pa isti izraz vrati i jedan i dva čvora.</li></ul>`],
    ],
  };

  // ---------- 3. premeštanje korena ----------
  const pair = ([a, b]) => `${a} / ${b}`;
  const reroot = {
    id: "premestanje-korena", tab: "3. Premeštanje korena", name: "Premeštanje korena", file: "reroot", technique: ["Rerooting"], title: "Visine svih korena iz dva prolaza", height: 408,
    time: "O(n)", space: "O(n)",
    lead: "Privremeno se uzme koren 0. Prvi prolaz, od listova naviše, kaže koliko duboko ide deo ispod svakog čvora. Drugi, odozgo naniže, kaže koliko daleko se stiže na drugu stranu, preko roditelja. Veći od ta dva broja je visina.",
    pro: "Dobija se visina za svaki koren, a ne samo najmanja", con: "Najviše koda, i dva broja po čvoru koja treba pažljivo držati",
    why: [["Prednost", "Isti postupak daje i zbir rastojanja ili broj čvorova za svaki koren."], ["Mana", "Za samu sredinu radi više nego što treba, i sporije je od skidanja listova."]],
    frames(input) {
      const { n } = input, f = [], next = lists(input), parent = Array(n).fill(0), order = [0], reach = range(n).map(() => [0, 0]);
      for (const v of order) for (const to of next[v]) if (to !== parent[v]) { parent[to] = v; order.push(to); }
      const offer = (v, len) => { const r = reach[v]; if (len > r[0]) reach[v] = [len, r[0]]; else if (len > r[1]) reach[v] = [r[0], len]; };
      const snap = (o) => f.push({ reach: reach.map((r) => [...r]), st: {}, es: {}, ...o });
      snap({ blank: true, st: { 0: "active" }, note: `redosled: ${order.join(", ")}`, hl: ["order.push(0_u32);", "order.push(to);"], say: `Koren je zasad 0. Obilazak daje redosled u kom je <b>roditelj uvek ispred dece</b>: ${order.join(", ")}. Čitan unazad, isti redosled ide od listova ka korenu.` });
      snap({ note: "prvi / drugi najduži put", hl: ["let mut reach = vec![(0_u32, 0_u32); n];"], say: `Uz svaki čvor idu dva broja: najduži put koji iz njega kreće, i najduži preko <b>nekog drugog</b> suseda. Zasad je oba svuda 0.` });
      let told = false, toldSecond = false;
      [...order.slice(1)].reverse().forEach((v) => {
        const p = parent[v], len = reach[v][0] + 1, old = reach[p]; offer(p, len);
        snap({ st: { [v]: "active", [p]: "found" }, es: { [edgeId(input, v, p)]: "active" }, note: `naviše: ${v} javlja ${len} čvoru ${p}`, hl: ["let down = reach[v as usize].0 + 1;"], say: `${v} javlja roditelju ${p}: preko mene se ide ${reach[v][0]} + 1 = ${len}. ${String(old) === String(reach[p]) ? `To ne popravlja ${pair(old)}.` : `Kod ${p} je sada ${pair(reach[p])}.`}${told ? "" : " Dete je uvek obrađeno pre roditelja, pa mu je broj konačan."}` });
        told = true;
      });
      order.slice(1).forEach((v) => {
        const p = parent[v], [a, b] = reach[p], mine = a === reach[v][0] + 1, use = mine ? b : a, old = reach[v]; offer(v, use + 1);
        snap({ down: true, st: { [p]: "compare", [v]: "active" }, es: { [edgeId(input, v, p)]: "active" }, note: `naniže: ${p} javlja ${use + 1} čvoru ${v}`, hl: ["let through_me = first == reach[v as usize].0 + 1;", "let around_me = if through_me { second } else { first };"], say: `${p} javlja detetu ${v} koliko se preko njega stiže na drugu stranu. ${mine ? `Najduži put iz ${p}, dužine ${a}, ide baš kroz ${v}, pa se uzima <b>drugi</b>, ${b}.${toldSecond ? "" : " Inače bi se isti put brojao tamo i nazad."}` : `Najduži put iz ${p}, dužine ${a}, ne ide kroz ${v}, pa može da se uzme.`} Uz vezu između njih je to ${use + 1}, i kod ${v} ${String(old) === String(reach[v]) ? "ostaje" : "je sada"} ${pair(reach[v])}.` });
        if (mine) toldSecond = true;
      });
      const low = Math.min(...reach.map((r) => r[0])), best = range(n).filter((v) => reach[v][0] === low);
      snap({ done: true, answer: best, st: { ...all(range(n), "dim"), ...all(best, "found") }, note: `najmanja visina ${low}: ${list(best)}`, hl: ["let best = reach.iter().map(|r| r.0).min().unwrap_or(0);"], say: `Prvi broj je sada visina stabla sa tim čvorom kao korenom. Najmanji je ${low}, pa je odgovor <b>${list(best)}</b>. Svaka veza je pogledana jednom naviše i jednom naniže.` });
      return f;
    },
    draw: (f, input) => [...graph(input, f.st, f.es), ...heads(input.n, ROWS), ...row("a", ROWS + 8, "najduži put", f.reach.map((r) => (f.blank ? null : r[0])), (v) => f.st[v] ?? "idle"), ...row("b", ROWS + 48, "drugi najduži", f.reach.map((r) => (f.blank ? null : r[1])), (v) => (f.done ? "dim" : f.st[v] ?? "idle")), note(394, f.note)],
    article: [
      ["Ideja", `
        <p>Kad se koren pomeri sa čvora na njegovo dete, skoro ništa se ne promeni. Zato se visina deteta može izračunati iz podataka roditelja, bez novog obilaska. Tehnika se zove ${concept("premestanje-korena", "Rerooting")}.</p>
        <p>Najdalji čvor od v je ili ispod v, ili na drugoj strani, preko roditelja. Prvi prolaz računa prvo, a drugi drugo.</p>`],
      ["Zašto dva broja", `
        <p>Kad roditelj p javlja detetu v koliko daleko se stiže preko njega, ne sme da ponudi put koji ide kroz samo v: takav bi od v otišao do p i vratio se. Ako je najduži put iz p baš kroz v, treba onaj sledeći, kroz drugog suseda. Trećem nikad ne dolazi red, pa su dva dovoljna.</p>`],
      ["Šta ako su dva puta jednaka", `
        <p>Provera ${code("first == reach[v].0 + 1")} može da bude tačna i kad je prvi put kroz drugo dete, iste dužine. To ne smeta: tada je i drugi broj isti kao prvi, pa se uzme ista vrednost.</p>`],
      ["Zašto je tačno", `
        <p>Posle prvog prolaza prvi broj je dubina dela ispod čvora, jer su deca obrađena pre roditelja. U drugom prolazu, kad čvor v dođe na red, roditelj već zna najduže puteve na sve svoje strane. Dodavanjem jedne veze i v sazna put preko njega. Time su kod v pokriveni svi susedi, i prvi broj je njegova visina.</p>`],
      ["Kada je baš ovo potrebno", `
        <p>Kad treba odgovor za <b>svaki</b> koren, a ne samo najbolji: koliko je iz svakog grada daleko najdalji, ili koliki je zbir udaljenosti do svih ostalih. Skidanje listova i najduži put tada ne pomažu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: niz suseda, jedan obilazak, i dva prolaza kroz redosled. <b>Memorija, O(n)</b>: susedi, roditelji, redosled i par brojeva za svaki čvor.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Nema rekurzije. Lanac od 20.000 čvorova bi značio 20.000 poziva jedan u drugom. Redosled u nizu, čitan unapred ili sa ${concept("rev", "rev")}, radi isti posao.</li>
        <li>${code("offer")} prima ${code("&mut (u32, u32)")} i odmah ga rastavlja na dve reference, pa zamena prvog i drugog staje u jedan red.</li></ul>`],
    ],
  };

  // ---------- 4. skidanje listova ----------
  const peel = {
    id: "listovi", tab: "4. Skidanje listova", name: "Skidanje listova", file: "peel_layers", best: true, technique: ["Leaf peeling", "Tree center", "XOR"], title: "Krug po krug, dok ne ostanu najviše dva", height: 452,
    time: "O(n)", space: "O(n)",
    lead: "Skini sve listove odjednom. Pojave se novi, pa skini i njih, i tako dok ne ostane jedan čvor ili dva. Najduži put se pri tom u svakom krugu skrati sa oba kraja, pa na kraju ostane njegova sredina.",
    pro: "Samo dva broja po čvoru, bez niza suseda i bez obilaska; najbrže od četiri", con: "Daje sredinu, ali ne i najduži put ni visine ostalih korena",
    why: [["Zašto ovo", "Ista složenost kao druga dva brza rešenja, a u merenju najmanje vremena, i manje memorije."], ["Kada ne", "Kad treba sam najduži put, ili visina za svaki koren."]],
    frames(input) {
      const { n, edges } = input, f = [], degree = Array(n).fill(0), mixed = Array(n).fill(0), gone = [], cut = [];
      if (n === 1) {
        f.push({ bare: true, st: { 0: "active" }, note: "n = 1", hl: ["if n == 1 {"], say: "Jedini čvor nema nijednu vezu, pa nikad ne bi bio list i petlja ga ne bi našla. Zato se proverava posebno." });
        f.push({ bare: true, st: { 0: "found" }, answer: [0], note: "odgovor: [0]", hl: ["return vec![0];"], say: "On je i koren, sa visinom 0. Odgovor je <b>[0]</b>." });
        return f;
      }
      for (const [a, b] of edges) { degree[a]++; degree[b]++; mixed[a] ^= b; mixed[b] ^= a; }
      const leaves = range(n).filter((v) => degree[v] === 1), snap = (o) => f.push({ degree: [...degree], mixed: [...mixed], gone: [...gone], cut: [...cut], leaves: [...leaves], st: {}, es: {}, ...o });
      const next = nextTo(input), wide = range(n).find((v) => next[v].length > 1);
      snap({ leaves: [], from: 0, to: 0, note: "broj veza i XOR suseda", hl: ["*degree += 1;", "*mixed ^= there;"], say: `Uz svaki čvor idu dva broja: koliko ima veza, i ${concept("xor", "XOR")} brojeva svih suseda. ${wide != null ? `Kod ${wide} je to ${next[wide].join(" ^ ")} = ${mixed[wide]}. ` : ""}Kad čvoru ostane jedan sused, XOR je baš njegov broj, pa spisak suseda ne treba.` });
      let from = 0, to = leaves.length, turn = 1, told = false;
      snap({ from, to, st: all(leaves, "compare"), note: `listovi: ${leaves.join(", ")}`, hl: ["let (mut from, mut to) = (0, leaves.len());"], say: `Listovi su čvorovi sa jednom vezom: ${join(leaves)}. ${n - from > 2 ? "Oni čine prvi krug, i skidaju se svi pre nego što se pogleda iko drugi." : "Čvorova je najviše dva, pa se ništa ne skida."}` });
      while (n - from > 2) {
        for (let i = from; i < to; i++) {
          const leaf = leaves[i], inner = mixed[leaf], was = mixed[inner], id = edgeId(input, leaf, inner);
          degree[inner]--; mixed[inner] ^= leaf; gone.push(leaf); cut.push(id);
          const fresh = degree[inner] === 1;
          if (fresh) leaves.push(inner);
          snap({ from, to, now: i, st: { ...all(leaves.slice(i + 1, to), "compare"), [leaf]: "active", [inner]: "found" }, es: { [id]: "active" }, note: `krug ${turn}: skida se ${leaf}`, hl: ["let inner = nodes[leaf as usize].1;", "*degree -= 1;", "*mixed ^= leaf;", ...(fresh ? ["leaves.push(inner);"] : [])],
            say: `Krug ${turn}. List ${leaf} visi o čvoru ${inner}, to kaže njegov XOR. Čvoru ${inner} se skida jedna veza, a iz njegovog XOR-a broj ${leaf}: ${was} ^ ${leaf} = ${mixed[inner]}. ${fresh ? `Ostala mu je jedna, pa je <b>i on sada list</b>, ali čeka sledeći krug.${told ? "" : " Da se skine odmah, jedna strana stabla bi se trošila brže od druge, i na kraju ne bi ostala sredina."}` : degree[inner] === 0 ? "Nije mu ostala nijedna, dakle ostao je sam." : `Ima ih još ${degree[inner]}.`}` });
          if (fresh) told = true;
        }
        from = to; to = leaves.length; turn++;
        const left = range(n).filter((v) => !gone.includes(v));
        snap({ from, to, st: all(leaves.slice(from, to), "compare"), note: `ostalo čvorova: ${n - from}`, hl: ["(from, to) = (to, leaves.len());"], say: `Krug je gotov. ${left.length === 1 ? `Ostao je ${left[0]}` : `Ostali su ${join(left)}`}, a u sledećem krugu ${to - from === 1 ? "bi bio" : "bi bili"} ${join(leaves.slice(from, to))}. ${n - from > 2 ? "To je više od dva čvora, pa se nastavlja. Visina svakog preostalog korena se smanjila za jedan, i odnosi među njima su isti." : "To je najviše dva čvora, pa se staje."}` });
      }
      const best = leaves.slice(from);
      snap({ from, to, done: true, answer: best, st: all(best, "found"), note: `odgovor: ${list(best)}`, hl: ["leaves.split_off(from)"], say: `Poslednji neskinuti su <b>${list(best)}</b>, i to je odgovor. ${turn > 1 ? `Krugova je bilo ${turn - 1}, a najmanja visina je ${height(input, best[0])}${best.length === 2 ? ": svaki krug po jedan, i još veza između dva preostala" : ": po jedan za svaki krug"}.` : "Oba čvora su jednako dobar koren."}` });
      return f;
    },
    draw(f, input) {
      if (f.bare) return [...graph(input, f.st), note(436, f.note)];
      const lx = (i) => CX + i * COL, look = (v) => f.st[v] ?? (f.gone.includes(v) ? "dim" : "idle");
      return [...graph(input, { ...all(f.gone, "dim"), ...f.st }, { ...all(f.cut, "ghost"), ...f.es }), ...heads(input.n, ROWS),
        ...row("d", ROWS + 8, "broj veza", f.degree.map((d, v) => (f.gone.includes(v) && !(v in f.st) ? null : d)), look), ...row("x", ROWS + 46, "XOR suseda", f.mixed.map((d, v) => (f.gone.includes(v) && !(v in f.st) ? null : d)), look),
        mark.text("tl", CX - 16, ROWS + 111, "listovi redom", { anchor: "end", cls: "label", size: 14 }),
        ...(f.leaves.length ? f.leaves.map((v, i) => mark.cell("l" + v, lx(i), ROWS + 90, 48, 32, v, { size: 16, state: f.done ? (i >= f.from ? "found" : "dim") : i === f.now ? "active" : i < (f.now ?? f.from) ? "dim" : i < f.to ? "compare" : "idle" })) : [mark.text("le", CX, ROWS + 111, "još ih nema", { cls: "label", size: 13 })]),
        note(436, f.note)];
    },
    article: [
      ["Ideja", `
        <p>${concept("skidanje-listova", "Skidanje listova")} se u zadatku ${problem("0261", "graph_valid_tree", "Graph Valid Tree")} koristi da se otkrije krug, i tamo je redosled svejedno. Ovde kruga nema, a važan je baš <b>redosled</b>: svi trenutni listovi se skidaju zajedno, u istom krugu.</p>`],
      ["Zašto ostane sredina", `
        <p>List nikad nije bolji koren od svog suseda, osim kad stablo ima najviše dva čvora: od njega se svuda ide preko tog suseda. Zato listovi smeju da otpadnu.</p>
        <p>Kad se skinu svi odjednom, šta se desi sa visinama ostalih? Za svaki preostali koren najdalji čvor je bio list, jer bi se inače moglo još dalje. Svi listovi su nestali, a njihovi susedi su ostali, pa je svaka visina manja za <b>tačno jedan</b>. Ko je bio najbolji, i dalje je najbolji. Isti zaključak važi za manje stablo, i tako do kraja.</p>`],
      ["Zašto krugovi, a ne redom", `
        <p>U zadatku 261 petlja odmah nastavlja od novog lista. Ovde bi to pojelo dugačku granu do kraja, dok na drugoj strani nije skinut nijedan list. Ostao bi čvor koji nije sredina. Granica ${code("to")} čuva da novi listovi sačekaju sledeći krug.</p>`],
      ["Bez spiska suseda", `
        <p>Od lista treba saznati samo jedno: ko mu je sused. Za to je dovoljan ${concept("xor", "XOR")} svih suseda, iz kog se skinuti izbacuju istom operacijom kojom su dodati. Oblik sa spiskom suseda, kakav se najčešće sreće, izmeren je uz ostala rešenja i naveden u poređenju.</p>`],
      ["Kraj petlje", `
        <p>${code("n - from")} je broj neskinutih čvorova. Kad ih je dva, oba su listovi, i već su u nizu. Kad je ostao jedan, u niz je ušao u trenutku kad mu je ostala jedna veza, a u istom krugu je izgubio i nju. U oba slučaja su preostali čvorovi baš kraj niza ${code("leaves")}, od ${code("from")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaka veza se jednom upiše i najviše jednom skine, bez obzira na broj krugova. Lanac ima n / 2 krugova, ali u svakom samo dva lista.</p>
        <p><b>Memorija, O(n)</b>: po 8 bajtova za svaki čvor, i niz listova sa po 4. Za 20.000 čvorova je to 240 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("for i in from..to")} ide po mestima, a ne po članovima, jer se u istoj petlji niz produžava. Obilazak samog niza to ne bi dozvolio.</li>
        <li>${code("leaves.split_off(from)")} odvoji kraj niza i vrati ga kao nov ${code("Vec")}.</li>
        <li>${code("let (degree, mixed) = &mut nodes[…]")} daje po jednu izmenljivu referencu na svaki deo para.</li></ul>`],
    ],
  };

  LC.start({
    number: 310, title: "Minimum Height Trees", difficulty: "Srednje", url: "https://leetcode.com/problems/minimum-height-trees/", strict: true,
    meta: {
      date: "2026-12-25",
      card: "samo vežba: mreža bez ijednog kruga, sa vezama koje sve vrede isto i pitanjem gde je sredina, retko se sreće; u stvarnim mrežama postoje krugovi i dužine, a tada se meri rastojanje iz svakog mesta",
      summary: "Koji čvorovi stabla, uzeti za koren, daju najmanju visinu; uvek su najviše dva.",
      topics: ["Graph"],
      techniques: ["Breadth-first search", "Brute force", "Leaf peeling", "Prefix sums", "Rerooting", "Tree center", "XOR"],
      structures: ["Graph", "Queue", "Vec"],
      rust: ["extend", "push and pop", "rev", "with_capacity"],
    },
    input: {
      fields: [{ id: "n", label: "broj čvorova", size: 3 }, { id: "edges", label: "veze [a,b]", size: 46 }],
      presets: [
        { label: "Najviše suseda nije sredina", values: { n: "8", edges: "[1,0] [1,2] [1,3] [1,4] [4,5] [5,6] [6,7]" } },
        { label: "LeetCode 1", values: { n: "4", edges: "[1,0] [1,2] [1,3]" } },
        { label: "LeetCode 2", values: { n: "6", edges: "[3,0] [3,1] [3,2] [3,4] [5,4]" } },
        { label: "Lanac, neparan", values: { n: "7", edges: "[3,1] [1,5] [5,0] [0,6] [6,2] [2,4]" } },
        { label: "Zvezda", values: { n: "6", edges: "[2,0] [2,1] [2,3] [2,4] [2,5]" } },
        { label: "Dva čvora", values: { n: "2", edges: "[0,1]" } },
        { label: "Jedan čvor", values: { n: "1", edges: "" } },
      ],
      parse(q) {
        const n = Number(q.n.trim()), text = q.edges.trim();
        if (!Number.isInteger(n) || n < 1 || n > MAX_N) throw new Error(`broj čvorova: za prikaz ceo broj od 1 do ${MAX_N}.`);
        if (!/^\[?\s*(\[\s*\d+\s*,\s*\d+\s*\][\s,]*)*\]?$/.test(text)) throw new Error("veze: piši ih kao [0,1] [1,2].");
        const edges = [...text.matchAll(/(\d+)\s*,\s*(\d+)\s*\]/g)].map((m) => [Number(m[1]), Number(m[2])]);
        if (edges.some((e) => e.some((v) => v >= n))) throw new Error(`veze: čvorovi su od 0 do ${n - 1}.`);
        if (edges.length !== n - 1) throw new Error(`veze: stablo sa ${n} ${plural(n, "čvorom", "čvora", "čvorova")} ima tačno ${n - 1}, a ovde ih je ${edges.length}.`);
        if (steps({ n, edges }, 0).includes(null)) throw new Error("veze: ovo nije stablo, do nekih čvorova se ne stiže.");
        return { n, edges };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), n = 1 + pick(MAX_N), names = range(n), thin = pick(2), edges = [];
        for (let i = n - 1; i > 0; i--) { const j = pick(i + 1); [names[i], names[j]] = [names[j], names[i]]; }
        for (let v = 1; v < n; v++) { const e = [names[v], names[thin ? v - 1 - pick(Math.min(v, 2)) : pick(v)]]; edges.push(pick(2) ? e : e.reverse()); }
        for (let i = edges.length - 1; i > 0; i--) { const j = pick(i + 1); [edges[i], edges[j]] = [edges[j], edges[i]]; }
        return { n, edges };
      },
      /** Nezavisno od scena: rastojanja svih parova preko trećeg čvora (Floyd-Warshall). */
      valid({ n, edges }, ans) {
        const far = range(n).map((a) => range(n).map((b) => (a === b ? 0 : edges.some((e) => e.includes(a) && e.includes(b)) ? 1 : 99)));
        for (let k = 0; k < n; k++) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) far[a][b] = Math.min(far[a][b], far[a][k] + far[k][b]);
        const hs = far.map((r) => Math.max(...r)), low = Math.min(...hs);
        return String([...ans].sort((a, b) => a - b)) === String(range(n).filter((v) => hs[v] === low));
      },
    },
    scenes: [task, every, longestPath, reroot, peel],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["tree", "slučajno stablo"], ["chain", "lanac"], ["star", "zvezda"], ["ordered", "lanac, sve redom"]],
      race: [10, 100, 1000],
      benchNote: "Brojevi čvorova i veze su izmešani, osim u poslednjem rasporedu. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u grupi dobija drugačije stablo. U vreme ulazi i oslobađanje ulaza, a to je po jedan mali niz za svaku vezu, svima jednako. Svaki koren za 20.000 čvorova nije meren.",
      verdictTitle: "Izabrano: skidanje listova",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const kinds = { tree: "slučajno stablo", chain: "lanac", star: "zvezda", ordered: "lanac redom" }, names = { every_root: "svaki koren", longest_path: "najduži put", reroot: "premeštanje korena" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((s) => { const rows = bench[l].filter((b) => b[s] != null && b[s] < b.peel_layers * 0.95); return rows.length ? [`${names[s]}, ${kinds[l]}: ${rows.map((b) => `${t(b[s])} prema ${t(b.peel_layers)} za n = ${num(b.n)}`).join(", ")}`] : []; }));
        const N = 20000, s = at("tree", N), c = at("chain", N), k = at("tree", 1000), o = at("ordered", N);
        return `<p>Tri rešenja su linearna, a skidanje listova je među njima najbrže. Za slučajno stablo od 20.000 čvorova treba mu ${t(s.peel_layers)}, premeštanju korena ${t(s.reroot)}, a najdužem putu ${t(s.longest_path)}.</p>
        <ul><li><b>Odakle razlika:</b> druga dva prvo slože susede svih čvorova u niz, pa idu kroz njega. Skidanju listova su dovoljna dva broja po čvoru.</li>
        <li><b>XOR ili spisak suseda:</b> isto skidanje u krugovima, sa posebnim spiskom za svaki čvor, traje ${t(s.peel_lists)}, ${x(s.peel_lists, s.peel_layers)} puta duže. Bez XOR-a bi, dakle, ovo bilo najsporije od linearnih rešenja.</li>
        <li><b>Zašto ne svaki koren:</b> već za 1.000 čvorova traje ${t(k.every_root)} prema ${t(k.peel_layers)}.</li>
        <li><b>Lanac</b> ima najviše krugova, po dva lista u svakom, a vreme je ${t(c.peel_layers)}. Kad su i brojevi redom, pa se memorija čita s kraja na kraj, ${t(o.peel_layers)}.</li>
        <li><b>Gde izabrano gubi</b> za više od 5 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom stablu, ni na najmanjem."}</li></ul>`;
      },
      article: [
        ["Tri puta do iste sredine", `
          <table><thead><tr><th>rešenje</th><th>kako nalazi sredinu</th><th>šta još daje</th></tr></thead><tbody>
          <tr><td>svaki koren</td><td>najmanja od svih visina</td><td>visinu za svaki koren</td></tr>
          <tr><td>najduži put</td><td>oba kraja, pa pola puta</td><td>najduži put</td></tr>
          <tr><td>premeštanje korena</td><td>najmanja od svih visina</td><td>visinu za svaki koren</td></tr>
          <tr><td>skidanje listova</td><td>spolja ka unutra, krug po krug</td><td>ništa više</td></tr></tbody></table>
          <p>Izabrano rešenje je najbrže baš zato što odgovara samo na postavljeno pitanje.</p>`],
        ["Kada koje", `
          <ul><li><b>Treba samo sredina:</b> skidanje listova.</li>
          <li><b>Treba i dužina ili sam najduži put</b>, na primer dva najudaljenija mesta u mreži: dva obilaska.</li>
          <li><b>Treba podatak za svako mesto:</b> premeštanje korena.</li>
          <li><b>Veze imaju različite dužine:</b> dva obilaska rade i tada, ako se umesto koraka sabiraju dužine. Skidanje u krugovima ne radi, jer jedan krug više ne znači isto rastojanje na svim stranama.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Skidanje sa spiskom suseda.</b> Isti postupak, najčešći u objašnjenjima. Izmeren je, i naveden iznad.</li>
          <li><b>Skidanje sa redom čekanja</b> i brojanjem koliko ih je u krugu. Ovde tu ulogu ima niz sa dve granice, i ništa ne mora da se briše sa početka.</li>
          <li><b>Rekurzivno premeštanje korena.</b> Kraće za pisanje, ali na lancu od 20.000 čvorova ide isto toliko poziva u dubinu.</li>
          <li><b>Najduži put jednim obilaskom</b>, iz dve najveće dubine u svakom čvoru. To je prva polovina premeštanja korena, a sredinu bi posle toga ipak trebalo tražiti duž puta.</li></ul>`],
      ],
    },
  });
})();
