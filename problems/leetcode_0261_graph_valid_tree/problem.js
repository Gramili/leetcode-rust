// Graph Valid Tree: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const links = (n) => `${n} ${plural(n, "veza", "veze", "veza")}`;
  const groups = (n) => `${n} ${plural(n, "grupa", "grupe", "grupa")}`;
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const all = (xs, state) => Object.fromEntries(xs.map((v) => [v, state]));

  // ---------- graf ----------
  const MAX_N = 8, MAX_E = 9, SIZE = 40;
  const show = ([a, b]) => `${a}–${b}`;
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
    ...values.map((t, v) => mark.cell(key + v, CX + v * COL, y, 48, 32, t, { size: 16, state: look(v) ?? "idle" }))];
  const heads = (n, y) => [mark.text("th", CX - 16, y, "čvor", { anchor: "end", cls: "label", size: 13 }), ...range(n).map((v) => mark.text("h" + v, CX + v * COL + 24, y, v, { anchor: "middle", cls: "label", size: 13 }))];

  // ---------- račun, nezavisan od scena ----------
  /** Po definiciji: između svaka dva čvora tačno jedan put bez ponavljanja. */
  function isTree(input) {
    const next = nextTo(input);
    const paths = (here, goal, used) => (here === goal ? 1 : next[here].filter((v) => !used.includes(v)).reduce((sum, v) => sum + paths(v, goal, [...used, v]), 0));
    return range(input.n).every((a) => range(a).every((b) => paths(a, b, [a]) === 1));
  }
  /** Čvorovi do kojih se stiže od v, kad se veza `skip` ne koristi. */
  function reach(input, v, skip = -1) {
    const seen = [v];
    for (const x of seen) input.edges.forEach((e, i) => { if (i !== skip && e.includes(x)) { const y = e[0] === x ? e[1] : e[0]; if (!seen.includes(y)) seen.push(y); } });
    return seen;
  }
  /** Veza je u krugu ako njeni krajevi ostaju povezani i bez nje. */
  const inCycle = (input) => range(input.edges.length).filter((i) => reach(input, input.edges[i][0], i).includes(input.edges[i][1]));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Stablo nema nijednu vezu ni viška ni manjka", height: 330,
    lead: "Dato je n čvorova, od 0 do n − 1, i spisak neusmerenih veza. Treba reći da li čine stablo: da li se između svaka dva čvora može proći, i to na tačno jedan način.",
    frames(input) {
      const { n, edges } = input, e = edges.length, f = [], near = reach(input, 0), far = range(n).filter((v) => !near.includes(v)), ring = inCycle(input);
      const ringNodes = range(n).filter((v) => ring.some((i) => edges[i].includes(v)));
      f.push({ note: `${nodes(n)}, ${links(e)}`, say: `Graf ima ${n} ${plural(n, "čvor", "čvora", "čvorova")} i ${e} ${plural(e, "vezu", "veze", "veza")}. Stablo ovde nema koren ni smer: to je graf u kom je <b>sve povezano, a kruga nema</b>. Proveravaju se dva uslova.` });
      f.push({ st: { ...all(near, "found"), ...all(far, "compare") }, note: far.length ? `od 0 se ne stiže do: ${far.join(", ")}` : "od 0 se stiže svuda", say: far.length ? `Prvi uslov, povezanost. Od čvora 0 se stiže do ${near.length === 1 ? "samo njega samog" : `ukupno ${near.length}`}, a ${join(far)} ${far.length === 1 ? "ostaje" : "ostaju"} van domašaja. <b>Prvi uslov nije ispunjen.</b>` : "Prvi uslov, povezanost. Od čvora 0 se stiže do svih, pa se preko njega stiže i od svakog do svakog. Prvi uslov je ispunjen." });
      f.push({ st: all(ringNodes, "compare"), es: all(ring, "compare"), note: ring.length ? `u krugu: ${ring.map((i) => show(edges[i])).join(", ")}` : "kruga nema", say: ring.length ? `Drugi uslov, bez kruga. Bilo koja od istaknutih veza može da se izbaci, a da njeni krajevi ostanu povezani: između njih postoje bar dva puta. <b>Drugi uslov nije ispunjen.</b>` : "Drugi uslov, bez kruga. Izbacivanje bilo koje veze bi razdvojilo njene krajeve, pa nijedna nije u krugu. Drugi uslov je ispunjen." });
      f.push({ rest: "ghost", note: `bez veza: ${groups(n)}`, say: `Isto se može videti i brojanjem. Bez ijedne veze svaki čvor je grupa za sebe, dakle ${groups(n)}. Jedna veza može da spoji najviše dve grupe u jednu, pa je za jednu jedinu grupu potrebno <b>bar n − 1 = ${links(n - 1)}</b>.` });
      const label = range(n), useful = [], spare = [];
      edges.forEach(([a, b], i) => { if (label[a] === label[b]) { spare.push(i); return; } useful.push(i); const from = label[b], to = label[a]; range(n).forEach((v) => { if (label[v] === from) label[v] = to; }); });
      const left = n - useful.length, ok = isTree(input);
      f.push({ es: { ...all(useful, "found"), ...all(spare, "compare") }, note: `${n} − ${useful.length} = ${groups(left)}, suvišnih veza: ${spare.length}`, say: `Veze se dodaju redom iz ulaza. Dve različite grupe ${plural(useful.length, "je spojila", "su spojile", "je spojilo")} ${links(useful.length)}. ${spare.length ? `${spare.map((i) => show(edges[i])).join(", ")} ${spare.length === 1 ? "je stigla" : "su stigle"} kad su krajevi već bili povezani, pa ${spare.length === 1 ? "je suvišna: zatvara krug, a grupu ne štedi" : "su suvišne: zatvaraju krug, a grupu ne štede"}.` : "Suvišnih nema."} ${plural(left, "Ostaje", "Ostaju", "Ostaje")} ${groups(left)}.` });
      f.push({ answer: ok, st: ok ? all(range(n), "found") : { ...all(ringNodes, "compare"), ...all(far, "compare") }, es: ok ? all(range(e), "found") : all(ring, "compare"), note: `veza: ${e}, potrebno: ${n - 1}, odgovor: ${ok}`,
        say: ok ? `Veza je tačno n − 1 i nijedna nije suvišna, pa je ostala jedna grupa bez kruga. Odgovor je <b>true</b>.` : e === n - 1 ? `Zamka: veza je tačno n − 1 = ${n - 1}, koliko stablo i ima. Ali suvišna veza na jednom mestu znači da na drugom jedna nedostaje. <b>Sam broj veza nije dovoljan</b>, i odgovor je false.` : e < n - 1 ? `Veza je ${e}, manje od potrebnih ${n - 1}, pa sve ne može da bude povezano. Odgovor je <b>false</b> i pre nego što se veze pogledaju.` : `Veza je ${e}, više od ${n - 1}. Bar jedna je suvišna i zatvara krug. Odgovor je <b>false</b> i pre nego što se veze pogledaju.` });
      return f;
    },
    draw: (f, input) => [...graph(input, f.st, f.es, f.rest), note(312, f.note)],
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>n = 5, edges = [[0,1],[0,2],[0,3],[1,4]]        -> true
n = 5, edges = [[0,1],[1,2],[2,3],[1,3],[1,4]]  -> false</pre>
        <p>U drugom primeru čvorovi 1, 2 i 3 čine krug.</p>`],
      ["Šta je stablo kad nema korena", `
        <p>Uobičajeno ${concept("binarno-stablo", "stablo")} ima koren, roditelje i decu. Ovde je dat samo ${concept("graf", "graf")} sa neusmerenim vezama. On je stablo ako je povezan i nema krug. Tada bilo koji čvor može da se uzme za koren, i ostali se sami rasporede ispod njega.</p>
        <p>Ista stvar, rečena jednim uslovom: između svaka dva čvora postoji <b>tačno jedan put</b>. Povezanost daje bar jedan, a odsustvo kruga najviše jedan.</p>`],
      ["Tri osobine, a dovoljne su bilo koje dve", `
        <ol><li>graf je povezan;</li><li>nema krug;</li><li>ima tačno n − 1 vezu.</li></ol>
        <p>Zašto: kreni od n čvorova bez veza i dodaj ih jednu po jednu. Veza koja spoji dve različite grupe smanji broj grupa za jedan. Veza unutar iste grupe zatvori krug, a broj grupa ne promeni. Zato na kraju važi: <b>broj grupa = n − (broj veza) + (broj suvišnih veza)</b>.</p>
        <p>Kad je veza n − 1, ostaje broj grupa = 1 + broj suvišnih. Povezan graf tada nema suvišnih, a graf bez suvišnih je povezan. Jedna provera povlači drugu.</p>`],
      ["Zamke", `
        <ul><li><b>Samo broj veza.</b> Krug na jednoj strani i odvojen čvor na drugoj daju tačno n − 1 vezu, a nisu stablo. Početni primer je takav.</li>
        <li><b>Samo krug.</b> Dva odvojena stabla nemaju krug, a ipak nisu jedno stablo.</li>
        <li><b>Veza važi u oba smera.</b> Obilazak iz svakog čvora vidi i vezu kojom je došao. Ko to ne razlikuje, u svakoj vezi vidi krug.</li>
        <li><b>n = 1 bez veza</b> jeste stablo.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 2.000, a veza od 0 do 5.000.</li>
        <li>Veza se ne ponavlja, ni u obrnutom redu, i nijedna ne spaja čvor sa samim sobom.</li></ul>`],
      ["Srodni zadaci", `
        <p>Krug u <b>usmerenom</b> grafu je ${problem("0207", "course_schedule", "Course Schedule")}. Tamo krug čini samo put koji prati strelice, pa ni pamćenje prethodnog čvora ni brojanje veza ne pomažu.</p>`],
    ],
  };

  // ---------- 1. obilazak ----------
  const trace = {
    id: "obilazak", tab: "1. Obilazak", name: "Obilazak sa prethodnim", file: "trace_parent", title: "Viđen sused koji nije onaj odakle se došlo", height: 372,
    time: "O(n + e)", space: "O(n + e)",
    lead: "Kreni od čvora 0 i idi vezama. Uz svaki čvor se pamti odakle se u njega ušlo. Ako vodi još neka veza do već viđenog čvora, postoje dva puta. Na kraju se proveri da li se stiglo svuda.",
    pro: "Proverava baš ono što piše u definiciji, i lako se dopuni da ispiše krug", con: "Za svaki čvor pravi spisak suseda, a to košta više od samog obilaska",
    why: [["Prednost", "Ne zavisi od broja veza, pa isti postupak nalazi krug i kad se ne traži stablo."], ["Mana", "Najsporije od tri: pre prvog koraka mora da napravi spisak suseda za svaki čvor."]],
    frames(input) {
      const { n } = input, next = nextTo(input), f = [], seen = [0], tree = [], stack = [{ v: 0, from: null }];
      let told = false;
      const snap = (o) => f.push({ stack: stack.map((s) => ({ ...s })), seen: [...seen], tree: [...tree], st: {}, es: {}, ...o });
      f.push({ stack: [], seen: [], tree: [], st: {}, es: {}, note: `upisano suseda: ${2 * input.edges.length}`, hl: ["next[a].push(b);", "next[b].push(a);"], say: `Prvo se za svaki čvor napravi spisak suseda. ${input.edges.length ? `Veza važi u oba smera, pa je svaka upisana <b>dvaput</b>: ${links(input.edges.length)}, ${2 * input.edges.length} upisa.` : "Veza nema, pa su svi spiskovi prazni."}` });
      snap({ note: `viđeno: 1 od ${n}`, hl: ["seen[0] = true;", "let mut stack = vec![(0, usize::MAX)];"], say: "Kreće se od čvora 0. On nema prethodnog. Na steku su čvorovi čije veze tek treba pogledati." });
      while (stack.length) {
        const { v, from } = stack.pop(), fresh = [];
        for (const to of next[v]) {
          if (to === from) continue;
          if (seen.includes(to)) {
            const i = edgeId(input, v, to);
            snap({ st: { [v]: "active", [to]: "compare" }, es: { [i]: "compare" }, now: v, note: `${to} je već viđen`, answer: false, hl: ["if seen[to] {", "return false;"], say: `Iz ${v} veza vodi do ${to}, a on je već viđen${from == null ? "" : ` i nije ${from}, odakle se došlo`}. Do ${to} dakle postoje dva različita puta: <b>krug</b>. Odgovor je false, bez obzira na ostatak grafa.` });
            return f;
          }
          seen.push(to); fresh.push(to); tree.push(edgeId(input, v, to));
          stack.push({ v: to, from: v });
        }
        const back = from == null ? "" : told ? ` Veza ka ${from} je ona kojom se došlo.` : ` Veza ka ${from} je ista ona kojom se došlo, samo gledana sa druge strane. <b>To nije krug</b>, i preskače se.`;
        if (from != null) told = true;
        snap({ now: v, st: { [v]: "active", ...all(fresh, "found") }, es: { ...all(fresh.map((x) => edgeId(input, v, x)), "active"), ...(from == null ? {} : { [edgeId(input, v, from)]: "compare" }) }, note: `viđeno: ${seen.length} od ${n}`, hl: ["while let Some((here, from)) = stack.pop() {", ...(from == null ? [] : ["if to == from {"]), ...(fresh.length ? ["stack.push((to, here));"] : [])],
          say: `Sa steka se skida ${v}.${back} ${fresh.length ? `${fresh.length === 1 ? "Nov je" : "Novi su"} ${join(fresh)}, i ${fresh.length === 1 ? "ide" : "idu"} na stek zajedno sa brojem ${v}, kao prethodnim.` : "Novih suseda nema."}` });
      }
      const ok = seen.length === n;
      snap({ st: ok ? all(range(n), "found") : { ...all(seen, "seen"), ...all(range(n).filter((v) => !seen.includes(v)), "compare") }, answer: ok, note: `viđeno ${seen.length} od ${n}: ${ok}`, hl: ["count == n"], say: ok ? `Stek je prazan, kruga nije bilo, a viđeni su svi. Odgovor je <b>true</b>.` : `Stek je prazan i kruga nije bilo, ali ${join(range(n).filter((v) => !seen.includes(v)))} ${n - seen.length === 1 ? "nije viđen" : "nisu viđeni"}. Graf nije povezan, pa je odgovor <b>false</b>.` });
      return f;
    },
    draw(f, input) {
      const st = { ...all(f.seen, "seen"), ...f.st }, es = { ...all(f.tree, "seen"), ...f.es };
      return [...graph(input, st, es), mark.text("ts", CX - 16, 304, "na steku", { anchor: "end", cls: "label", size: 14 }),
        ...(f.stack.length ? f.stack.map(({ v, from }, i) => mark.cell("s" + v, CX + i * 62, 283, 54, 32, from == null ? v : `${v}←${from}`, { size: 15, state: "compare" })) : [mark.text("empty", CX, 304, "prazan", { cls: "label", size: 13 })]), note(354, f.note)];
    },
    article: [
      ["Ideja", `
        <p>${concept("pretraga-u-dubinu", "Obilazak")} čvorova od nule odgovara na oba pitanja odjednom. Ako usput naiđe na nešto što je već video, postoji krug. Ako na kraju nije video sve, graf nije povezan.</p>`],
      ["Zašto mora da se pamti prethodni", `
        <p>Neusmerena veza je upisana kod oba kraja. Kad se iz 0 pređe u 1, među susedima čvora 1 stoji i 0, i već je viđen. Bez podatka odakle se došlo, svaki graf sa bar jednom vezom bi izgledao kao krug.</p>
        <p>Preskače se <b>samo</b> taj jedan sused. Zadatak obećava da se veza ne ponavlja, pa među susedima prethodni stoji tačno jednom. Kad bi dve veze smele da spajaju isti par, trebalo bi pamtiti broj veze, a ne čvor.</p>`],
      ["Zašto je tačno", `
        <p>Veze kojima se prvi put ušlo u neki čvor čine stablo nad viđenim čvorovima. Svaka druga veza spaja dva čvora koja su tim stablom već povezana, dakle zatvara krug. Obilazak je sigurno primeti, jer pogleda sve veze svakog viđenog čvora.</p>
        <p>Ako takve nema, viđeni deo je bez kruga. Kad je viđeno svih n, to je ceo graf.</p>
        <p>Krug u delu do kog se ne stiže neće biti primećen, ali to ne smeta: tada graf ionako nije povezan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + e)</b>: spisak suseda i jedan obilazak. <b>Memorija, O(n + e)</b>: svaka veza je u spisku upisana dvaput.</p>
        <p>Nad grafom sa 5.000 veza se spisak pravi ceo, iako odgovor sledi već iz njihovog broja.</p>`],
      ["Zamke", `
        <ul><li><b>Krug je nađen, a graf nije povezan, i obrnuto.</b> Potrebne su obe provere.</li>
        <li><b>Oznaka „viđen“ ide pri stavljanju na stek</b>, a ne pri skidanju. Inače isti čvor može da uđe dvaput, sa dva različita prethodna, i krug se primeti kasnije nego što treba.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Čvor 0 nema prethodnog, pa uz njega ide ${code("usize::MAX")}, broj koji nijedan čvor nema.</li>
        <li>${code("vec![Vec::new(); n]")} ne zauzima memoriju za prazne spiskove. Svaki je zatraži tek pri prvom ${concept("push-i-pop", "push")}, dakle najviše n puta. To je najveći deo vremena.</li>
        <li>U petlji se ${code("next")} samo čita, a menjaju se ${code("seen")} i ${code("stack")}, pa pozajmice jedna drugoj ne smetaju.</li></ul>`],
    ],
  };

  // ---------- 2. union-find ----------
  const unionFind = {
    id: "skupovi", tab: "2. Union-Find", name: "Union-Find", file: "union_find", title: "Svaka veza mora da spoji dve različite grupe", height: 396,
    time: "O(n · α(n))", space: "O(n)",
    lead: "Na početku je svaki čvor grupa za sebe. Svaka veza spaja grupe svojih krajeva. Ako su krajevi već u istoj grupi, veza zatvara krug. Broj veza se proveri odmah, pa povezanost na kraju ne treba posebno proveravati.",
    pro: "Ne pravi spisak suseda, i stane čim naiđe na suvišnu vezu", con: "Za svaku vezu dva puta traži predstavnika grupe",
    why: [["Prednost", "Radi i kad veze stižu jedna po jedna, i odmah pokazuje na onu koja je zatvorila krug."], ["Mana", "Za svaku vezu dva puta ide do predstavnika, pa je na stablu po vremenu samo blizu skidanja listova, čas ispred, čas iza."]],
    frames(input) {
      const { n, edges } = input, f = [], parent = range(n), size = Array(n).fill(1), used = [];
      const root = (x) => { while (parent[x] !== x) x = parent[x]; return x; }, find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
      const team = (r) => range(n).filter((v) => root(v) === r);
      const snap = (o) => f.push({ parent: [...parent], es: {}, st: {}, cells: {}, used: [...used], ...o });
      const ok = edges.length === n - 1;
      snap({ note: `veza: ${edges.length}, potrebno: ${n - 1}`, hl: ["if edges.len() != n - 1 {"], say: `Prvo broj veza. Za ${n} ${plural(n, "čvor", "čvora", "čvorova")} stablo ima ${links(n - 1)}, a ovde ${plural(edges.length, "je", "su", "je")} ${edges.length}. ${ok ? "To se slaže, ali samo po sebi još ništa ne dokazuje." : "To se ne slaže."}` });
      if (!ok) { snap({ note: "broj veza ne odgovara: false", answer: false, st: all(range(n), "dim"), hl: ["if edges.len() != n - 1 {"], say: `${edges.length < n - 1 ? "Veza je premalo da bi sve bilo povezano" : "Veza je previše, pa je bar jedna suvišna"}. Odgovor je <b>false</b>, i nijedna veza nije ni pročitana.` }); return f; }
      if (n > 1) snap({ note: groups(n), cells: all(range(n), "active"), hl: ["let mut parent: Vec<u32> = (0..n as u32).collect();"], say: `Svaki čvor pokazuje na samog sebe, dakle ${groups(n)}. Čvor koji pokazuje na sebe je <b>predstavnik</b> svoje grupe.` });
      edges.forEach(([x, y], i) => {
        const a = find(x), b = find(y);
        if (f.at(-1).answer != null) return;
        if (a === b) {
          snap({ st: { ...all(team(a), "compare"), [x]: "active", [y]: "active" }, es: { [i]: "compare" }, cells: { [a]: "compare" }, note: `${show([x, y])}: ista grupa`, answer: false, hl: ["if a == b {"], say: `Veza ${show([x, y])}. Oba kraja imaju istog predstavnika, ${a}, pa su već povezana. Ova veza je drugi put između njih: <b>krug</b>. Pošto je veza tačno n − 1, a jedna je suvišna, nešto drugo mora da ostane nepovezano. Odgovor je false.` });
          return;
        }
        const [big, small] = size[a] < size[b] ? [b, a] : [a, b], ta = team(a), tb = team(b);
        snap({ st: { ...all(ta, "active"), ...all(tb, "compare") }, es: { [i]: "active" }, cells: { [a]: "active", [b]: "compare" }, note: `${show([x, y])}: predstavnici ${a} i ${b}`, hl: ["let a = find(&mut parent, edge[0] as usize);", "let b = find(&mut parent, edge[1] as usize);"], say: `Veza ${show([x, y])}. Predstavnik čvora ${x} je ${a}, a čvora ${y} je ${b}. Različiti su, pa veza spaja dve grupe.` });
        parent[small] = big; size[big] += size[small]; used.push(i);
        snap({ st: all(team(big), "found"), es: { [i]: "found" }, cells: { [small]: "found" }, note: groups(n - used.length), hl: ["parent[small] = big as u32;", "size[big] += size[small];"], say: `${small} sada pokazuje na ${big}${i === 0 ? ". Menja se samo jedan broj, a cela grupa prelazi sa njim. Manja grupa ide pod veću, da putevi ostanu kratki" : ""}. ${plural(n - used.length, "Ostala je", "Ostale su", "Ostalo je")} ${groups(n - used.length)}.` });
      });
      if (f.at(-1).answer == null) snap({ st: all(range(n), "found"), over: true, note: "jedna grupa: true", answer: true, hl: ["// Svako od n - 1 spajanja je smanjilo broj grupa, pa je ostala jedna."], say: n === 1 ? "Jedan čvor bez veza je stablo. Odgovor je <b>true</b>." : `Svaka od ${links(n - 1)} je spojila dve grupe, pa je od ${n} ostala jedna. Povezanost se ne proverava posebno: sledi iz broja veza. Odgovor je <b>true</b>.` });
      return f;
    },
    draw: (f, input) => [...graph(input, f.st, { ...all(f.used, "seen"), ...f.es }, f.answer === false && !f.es ? "ghost" : "idle"),
      ...heads(input.n, 288), ...row("p", 296, "pokazuje na", f.parent, (v) => (f.over ? "found" : f.cells[v] ?? "idle")), note(372, f.note)],
    article: [
      ["Ideja", `
        <p>${concept("disjunktni-skupovi", "Union-Find")} pamti samo ko je sa kim u grupi, a ne i kojim vezama. To je ovde baš dovoljno. Veza koja ne spoji ništa novo je suvišna, a stablo suvišnih nema.</p>`],
      ["Zašto povezanost ne treba proveriti", `
        <p>Na početku ima n grupa. Svako uspešno spajanje smanji taj broj za jedan. Ako su sve n − 1 veze nešto spojile, ostala je n − (n − 1) = 1 grupa. Zato je provera broja veza na početku ujedno i provera povezanosti na kraju.</p>
        <p>Bez nje bi na kraju trebalo prebrojati grupe, i to bi takođe bilo ispravno. Razlika je u ulazima sa previše veza, gde se ovako odgovor zna odmah.</p>`],
      ["Kako se nalazi predstavnik", `
        <p>${code("find")} ide od čvora ka onome na koga pokazuje, dok ne stigne do čvora koji pokazuje na sebe. Usput svaki pređeni čvor preveže na „dedu“, pa je sledeći prolaz kraći. Zajedno sa pravilom da manja grupa ide pod veću, putevi su toliko kratki da je cena po vezi praktično stalna.</p>
        <p>Kako struktura radi iznutra, i šta se dogodi bez ta dva pravila, korak po korak pokazuje <a href="../../data_structures/union_find/index.html">posebna stranica</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · α(n)).</b> α je funkcija koja za svaki n koji staje u memoriju ne prelazi 4. Veza ima e, ali kad ih nije tačno n − 1, funkcija se odmah vrati.</p>
        <p><b>Memorija, O(n)</b>: dva niza po 4 bajta za svaki čvor, za 2.000 čvorova 16 KB.</p>`],
      ["Zamke", `
        <ul><li><b>Porede se predstavnici</b>, a ne ${code("parent[a]")} i ${code("parent[b]")}. Dva čvora iste grupe smeju da pokazuju na različite.</li>
        <li><b>Spajaju se predstavnici</b>, a ne sami krajevi veze. Inače bi se deo grupe otkinuo.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("find")} prima ${code("&mut [u32]")}, jer usput skraćuje put. Zato se ${code("a")} i ${code("b")} računaju u dve naredbe; obe pozajmice u istom izrazu bi bile u redu samo dok jedna završi pre druge.</li>
        <li>Brojevi su ${code("u32")} umesto ${code("usize")}, pa niz zauzima upola manje memorije.</li></ul>`],
    ],
  };

  // ---------- 3. skidanje listova ----------
  const peel = {
    id: "listovi", tab: "3. Skidanje listova", name: "Skidanje listova", file: "peel_leaves", title: "Stablo se skine do kraja, a krug ostane", height: 440, best: true, technique: ["Leaf peeling", "XOR"],
    time: "O(n)", space: "O(n)",
    lead: "Čvor sa samo jednom vezom je list. Skini ga zajedno sa vezom; njegov sused je tada možda novi list. Stablo se tako raspadne celo. U krugu svaki čvor ima bar dve veze, pa krug niko ne može da načne.",
    pro: "Za svaki čvor samo dva broja, bez spiska suseda i bez traženja predstavnika", con: "Krug primeti tek na kraju, kad više nema šta da se skine",
    why: [["Zašto ovo", "Jedino sa vremenom O(n) bez spiska suseda, i na lancu najbrže od tri."], ["Kada ne", "Kad veze stižu jedna po jedna, ili kad treba reći koja je veza zatvorila krug."]],
    frames(input) {
      const { n, edges } = input, f = [], degree = Array(n).fill(0), mixed = Array(n).fill(0), gone = [], cut = [];
      const snap = (o) => f.push({ degree: [...degree], mixed: [...mixed], gone: [...gone], cut: [...cut], st: {}, es: {}, cells: {}, ...o });
      const ok = edges.length === n - 1;
      snap({ bare: true, note: `veza: ${edges.length}, potrebno: ${n - 1}`, hl: ["if edges.len() != n - 1 {"], say: `Prvo broj veza: ${edges.length}, a za ${n} ${plural(n, "čvor", "čvora", "čvorova")} ih treba ${n - 1}. ${ok ? "Slaže se. Ostaje da se proveri da nijedna nije u krugu." : "Ne slaže se."}` });
      if (!ok) { snap({ bare: true, note: "broj veza ne odgovara: false", answer: false, st: all(range(n), "dim"), hl: ["if edges.len() != n - 1 {"], say: `${edges.length < n - 1 ? "Veza je premalo da bi sve bilo povezano" : "Veza je previše, pa je bar jedna suvišna"}. Odgovor je <b>false</b> bez ijednog skidanja.` }); return f; }
      for (const [a, b] of edges) { degree[a]++; degree[b]++; mixed[a] ^= b; mixed[b] ^= a; }
      const next = nextTo(input), wide = range(n).find((v) => next[v].length > 1);
      snap({ note: `listovi: ${range(n).filter((v) => degree[v] === 1).join(", ") || "nema ih"}`, st: all(range(n).filter((v) => degree[v] === 1), "active"), cells: all(range(n).filter((v) => degree[v] === 1), "active"), hl: ["*degree += 1;", "*mixed ^= there as u32;"], say: `Uz svaki čvor idu dva broja: koliko ima veza, i ${concept("xor", "XOR")} brojeva svih suseda. ${wide != null ? `Kod ${wide} je to ${next[wide].join(" ^ ")} = ${mixed[wide]}. ` : ""}Sam taj XOR ne govori ko su susedi. Ali kad ostane <b>samo jedan</b>, XOR je baš njegov broj.` });
      let skipped = [], told = 0;
      for (let start = 0; start < n; start++) {
        if (degree[start] !== 1) { if (!gone.includes(start)) skipped.push(start); continue; }
        for (let leaf = start; degree[leaf] === 1;) {
          const to = mixed[leaf], i = edgeId(input, leaf, to), before = mixed[to];
          degree[leaf] = 0; degree[to]--; mixed[to] ^= leaf; gone.push(leaf); cut.push(i);
          const was = skipped.length ? `${join(skipped)} ${skipped.length === 1 ? "nije list, pa se preskače" : "nisu listovi, pa se preskaču"}. ` : "";
          skipped = [];
          snap({ st: { [leaf]: "active", [to]: "found" }, es: { [i]: "active" }, cells: { [leaf]: "active", [to]: "found" }, note: `skinuto veza: ${cut.length} od ${edges.length}`, hl: ["while let (1, next) = nodes[leaf] {", "*degree -= 1;", "*mixed ^= leaf as u32;"],
            say: `${was}${leaf} ima jednu vezu, a XOR kaže da vodi do ${to}. ${told ? `Skidaju se i list i veza.` : `List se skida zajedno sa vezom, a iz XOR-a čvora ${to} se njegov broj izbacuje istom operacijom kojom je i dodat: ${before} ^ ${leaf} = ${mixed[to]}.`} ${degree[to] === 1 ? `Sada je i <b>${to} list</b>, pa se odmah nastavlja od njega.` : degree[to] === 0 ? `${to} je ostao bez veza, pa se tu staje.` : `${to} ima još ${links(degree[to])}, pa se tu staje.`}` });
          told++;
          leaf = to;
        }
      }
      const left = range(edges.length).filter((i) => !cut.includes(i)), stuck = range(n).filter((v) => degree[v] > 0), good = !left.length;
      snap({ over: true, st: good ? all(range(n), "found") : all(stuck, "compare"), cells: good ? {} : all(stuck, "compare"), es: all(left, "compare"), note: `skinuto ${cut.length} od ${edges.length}: ${good}`, answer: good, hl: ["removed == edges.len()"],
        say: n === 1 ? "Jedan čvor nema nijednu vezu, i nema šta da se skine. To je stablo: <b>true</b>." : good ? `Skinuta je i poslednja veza, ukupno ih je ${cut.length}, pa nijedna nije bila u krugu. Graf bez kruga sa n − 1 vezom je i povezan. Odgovor je <b>true</b>.` : `Više nema nijednog lista, a ${plural(left.length, "ostala je", "ostale su", "ostalo je")} ${links(left.length)}: ${left.map((i) => show(edges[i])).join(", ")}. Svaki od čvorova ${join(stuck)} ima bar dve veze, a to može samo ako je tu krug. Odgovor je <b>false</b>.` });
      return f;
    },
    draw: (f, input) => [...graph(input, { ...all(f.gone, "dim"), ...f.st }, { ...all(f.cut, "ghost"), ...f.es }),
      ...(f.bare ? [] : [...heads(input.n, 288), ...row("d", 296, "broj veza", f.degree, (v) => f.cells[v] ?? (f.gone.includes(v) ? "dim" : "idle")), ...row("x", 338, "XOR suseda", f.mixed, (v) => f.cells[v] ?? (f.gone.includes(v) ? "dim" : "idle"))]), note(414, f.note)],
    article: [
      ["Ideja", `
        <p>${concept("skidanje-listova", "Skidanje listova")} je isti postupak kao ${concept("kanov-algoritam", "Kanov algoritam")}, prenet na neusmeren graf. Tamo se skida ko nikoga ne čeka, a ovde ko ima samo jednu vezu. Ono što ne može da se skine sadrži krug.</p>`],
      ["Zašto je tačno", `
        <ul><li><b>Veza iz kruga nikad ne nestane.</b> Svaki čvor kruga ima u njemu dva suseda. Dok se nijedan član ne skine, svaki ima bar dve veze, pa nijedan ne može da bude prvi skinut.</li>
        <li><b>Bez kruga se skine sve.</b> Kreni od bilo kog čvora koji ima vezu i idi dalje, nikad istom vezom nazad. Bez kruga se čvorovi ne ponavljaju, pa put mora da se završi, a završava se u listu. Dok god ima veza, ima i lista.</li></ul>
        <p>Dakle, skinute su sve veze tačno kad kruga nema. Uz to je broj veza n − 1, a graf bez kruga sa toliko veza je povezan.</p>`],
      ["Zašto XOR zamenjuje spisak suseda", `
        <p>Spisak suseda je ovde potreban samo na jednom mestu: kad čvoru ostane jedna veza, kome ona vodi. Za to je dovoljan ${concept("xor", "XOR")} brojeva svih suseda. Kad se sused skine, njegov broj se još jednom primeni i nestane, jer je x ^ x = 0. Kad ostane jedan, ostao je baš on.</p>
        <p>Umesto XOR-a može i zbir: dodaj, pa oduzmi. XOR nema prelivanja, i svejedno mu je kojim redom susedi odlaze.</p>`],
      ["Zašto ne treba red čekanja", `
        <p>Skidanje lista menja samo jednog suseda, pa novi list može da bude jedino on. Petlja ${code("while let")} ide odmah za njim. Ako on postane list, a još nije stigao na red u spoljnoj petlji, spoljna petlja će ga kasnije zateći skinutog i preskočiti. Nijedan list se zato ne propusti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Veza ima n − 1, inače se funkcija odmah vrati. Svaka se jednom upiše i najviše jednom skine.</p>
        <p><b>Memorija, O(n)</b>: dva broja po 4 bajta za svaki čvor, za 2.000 čvorova 16 KB. Isto kao Union-Find.</p>`],
      ["Zamke", `
        <ul><li><b>Poslednja veza ima list na oba kraja.</b> Kad se jedan skine, drugi pada na nulu, a ne na jedan. Zato se broje skinute veze, a ne čvorovi: jedan čvor uvek ostane.</li>
        <li><b>Broj skinutog lista mora na nulu.</b> Inače bi ga spoljna petlja skinula još jednom.</li>
        <li><b>Provera broja veza je neophodna.</b> Dva odvojena stabla se takođe skinu do kraja.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let (1, next) = nodes[leaf]")} u jednom redu pita da li je broj veza 1 i uzima drugi broj. Par brojeva se kopira, pa ${code("nodes")} posle toga sme da se menja.</li>
        <li>${code("let (degree, mixed) = &mut nodes[i]")} daje dve izmenljive reference, po jednu na svaki deo para. Zato ispred njih stoji ${code("*")}.</li>
        <li>Par u jednom nizu umesto dva niza: oba broja se uvek čitaju zajedno, pa su u istom delu keša.</li></ul>`],
    ],
  };

  LC.start({
    number: 261, title: "Graph Valid Tree", difficulty: "Srednje", url: "https://leetcode.com/problems/graph-valid-tree/", strict: true,
    meta: {
      date: "2026-12-22",
      card: "povezane-oblasti",
      summary: "Da li n čvorova i spisak neusmerenih veza čine stablo: sve povezano, a bez kruga.",
      topics: ["Graph"],
      techniques: ["Depth-first search", "Leaf peeling", "Union-Find", "XOR"],
      structures: ["Graph", "Stack", "Union-Find", "Vec"],
      rust: ["push and pop", "while let"],
    },
    input: {
      fields: [{ id: "n", label: "broj čvorova", size: 3 }, { id: "edges", label: "veze [a,b]", size: 46 }],
      presets: [
        { label: "Broj veza je tačan, a nije stablo", values: { n: "7", edges: "[6,0] [0,1] [4,5] [1,2] [2,3] [3,1]" } },
        { label: "LeetCode 1", values: { n: "5", edges: "[0,1] [0,2] [0,3] [1,4]" } },
        { label: "LeetCode 2", values: { n: "5", edges: "[0,1] [1,2] [2,3] [1,3] [1,4]" } },
        { label: "Stablo od osam čvorova", values: { n: "8", edges: "[3,1] [0,3] [3,5] [5,2] [7,5] [4,7] [6,0]" } },
        { label: "Dva odvojena dela", values: { n: "6", edges: "[0,1] [1,2] [3,4] [4,5]" } },
        { label: "Lanac", values: { n: "6", edges: "[2,4] [0,3] [4,0] [5,2] [3,1]" } },
        { label: "Jedan čvor", values: { n: "1", edges: "" } },
      ],
      parse(q) {
        const n = Number(q.n.trim()), text = q.edges.trim();
        if (!Number.isInteger(n) || n < 1 || n > MAX_N) throw new Error(`broj čvorova: za prikaz ceo broj od 1 do ${MAX_N}.`);
        if (!/^\[?\s*(\[\s*\d+\s*,\s*\d+\s*\][\s,]*)*\]?$/.test(text)) throw new Error("veze: piši ih kao [0,1] [1,2].");
        const edges = [...text.matchAll(/(\d+)\s*,\s*(\d+)\s*\]/g)].map((m) => [Number(m[1]), Number(m[2])]);
        if (edges.some((e) => e.some((v) => v >= n))) throw new Error(`veze: čvorovi su od 0 do ${n - 1}.`);
        if (edges.some(([a, b]) => a === b)) throw new Error("veze: čvor ne može da bude vezan sa samim sobom.");
        if (new Set(edges.map((e) => String([...e].sort()))).size !== edges.length) throw new Error("veze: ista veza je navedena dvaput.");
        if (edges.length > MAX_E) throw new Error(`veze: za prikaz ih treba najviše ${MAX_E}.`);
        return { n, edges };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), n = 1 + pick(MAX_N), names = range(n), kind = pick(4), edges = [];
        for (let i = n - 1; i > 0; i--) { const j = pick(i + 1); [names[i], names[j]] = [names[j], names[i]]; }
        const add = (a, b) => { if (a !== b && edges.length < MAX_E && !edges.some((e) => e.includes(a) && e.includes(b))) edges.push(pick(2) ? [a, b] : [b, a]); };
        if (kind < 3) for (let v = 1; v < n; v++) add(names[v], names[pick(v)]);
        // Jedna veza premeštena: broj ostaje, a stablo često ne.
        if (kind === 2 && n > 3) { edges.splice(pick(edges.length), 1); while (edges.length < n - 1) add(pick(n), pick(n)); }
        if (kind === 3) for (let k = pick(MAX_E + 1); k > 0; k--) add(pick(n), pick(n));
        for (let i = edges.length - 1; i > 0; i--) { const j = pick(i + 1); [edges[i], edges[j]] = [edges[j], edges[i]]; }
        return { n, edges };
      },
      valid: (input, ans) => ans === isTree(input),
    },
    scenes: [task, trace, unionFind, peel],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["tree", "slučajno stablo"], ["chain", "lanac"], ["cycle", "n − 1 veza, sa krugom"], ["extra", "previše veza"]],
      race: [10, 100, 1000, 2000],
      benchNote: "Brojevi čvorova i veze su izmešani. „Previše veza“ je 2,5 veze po čvoru. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u grupi dobija drugačiji graf. U merenje ulazi i oslobađanje ulaza, a to je po jedan mali niz za svaku vezu, svima jednako.",
      verdictTitle: "Izabrano: skidanje listova",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), pct = (a, b) => `${num(Math.round((a / b - 1) * 100))} %`;
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const kinds = { tree: "slučajno stablo", chain: "lanac", cycle: "sa krugom", extra: "previše veza" }, names = { trace_parent: "obilazak", union_find: "Union-Find" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((s) => { const rows = bench[l].filter((b) => b[s] < b.peel_leaves * 0.97); return rows.length ? [`${names[s]}, ${kinds[l]}: ${rows.map((b) => `${t(b[s])} prema ${t(b.peel_leaves)} za n = ${num(b.n)}`).join(", ")}`] : []; }));
        const s = at("tree", 2000), c = at("chain", 2000), r = at("cycle", 2000), e = at("extra", 2000);
        return `<p>Skidanje listova i Union-Find su po vremenu vrlo blizu: na slučajnom stablu sa 2.000 čvorova ${t(s.peel_leaves)} i ${t(s.union_find)}. Odlučuje složenost u najgorem slučaju, O(n) bez dodatnog činioca, uz istu memoriju i kraći kod.</p>
        <ul><li><b>Lanac:</b> ${t(c.peel_leaves)} prema ${t(c.union_find)} za Union-Find.</li>
        <li><b>Zašto ne obilazak:</b> na slučajnom stablu je ${x(s.trace_parent, s.peel_leaves)} puta sporiji, jer za svaki čvor pravi poseban spisak suseda. I kad se spisak složi u jedan niz, a broj veza proveri unapred, traži ${pct(s.counted_walk, s.peel_leaves)} više od skidanja listova.</li>
        <li><b>Previše veza:</b> ${t(e.peel_leaves)} i ${t(e.union_find)}. To je samo oslobađanje ulaza, jer se obe funkcije vrate posle prvog poređenja. Obilazak broj veza ne gleda, i treba mu ${t(e.trace_parent)}.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom grafu."} Kad krug postoji, Union-Find stane kod veze koja ga zatvori (za n = 2.000 ${t(r.union_find)} prema ${t(r.peel_leaves)}), a skidanje listova prvo skine sve što može.</li></ul>`;
      },
      article: [
        ["Dva uslova, tri načina da se proveri", `
          <table><thead><tr><th>rešenje</th><th>krug</th><th>povezanost</th></tr></thead><tbody>
          <tr><td>obilazak</td><td>viđen sused koji nije prethodni</td><td>broj viđenih je n</td></tr>
          <tr><td>Union-Find</td><td>krajevi veze su već u istoj grupi</td><td>sledi iz broja veza</td></tr>
          <tr><td>skidanje listova</td><td>veze koje niko ne može da skine</td><td>sledi iz broja veza</td></tr></tbody></table>
          <p>Provera ${code("edges.len() != n - 1")} košta jedno poređenje, a zamenjuje polovinu posla. Uz nju je dovoljno proveriti samo jedan od dva uslova.</p>`],
        ["Kada koje", `
          <ul><li><b>Ceo spisak je poznat, treba samo da ili ne:</b> skidanje listova.</li>
          <li><b>Veze stižu jedna po jedna</b> i svaku treba prihvatiti ili odbiti (nov kabl između dva mrežna uređaja, nov put između gradova): Union-Find. On odmah kaže da li bi baš ta veza zatvorila krug. Tako radi i <a href="../../algorithms/kruskal/index.html">Kruskalov algoritam</a>.</li>
          <li><b>Treba ispisati krug ili nepovezane delove:</b> obilazak, jer već zna put kojim je došao.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Broj veza, pa obilazak bez pamćenja prethodnog.</b> Kad je veza n − 1, dovoljno je proveriti da li se od nule stiže svuda, pa krug ne mora ni da se traži. To je isti obilazak sa jednostavnijim uslovom. U merenju je uračunat kao poseban red u tekstu iznad, sa susedima u jednom nizu.</li>
          <li><b>${concept("pretraga-u-sirinu", "Obilazak u širinu")}.</b> Red umesto steka. Ovde redosled obilaska ništa ne menja.</li>
          <li><b>${concept("dfs-sa-tri-boje", "Tri boje")}.</b> Potrebne su kod usmerenog grafa, gde viđen čvor ne mora da znači krug. Kod neusmerenog je dovoljno „viđen“ i „nije viđen“.</li></ul>`],
      ],
    },
  });
})();
