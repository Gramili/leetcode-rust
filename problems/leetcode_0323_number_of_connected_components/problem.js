// Number of Connected Components: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const links = (n) => `${n} ${plural(n, "veza", "veze", "veza")}`;
  const parts = (n) => `${n} ${plural(n, "deo", "dela", "delova")}`;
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
  /** Povezani delovi: svaki je spisak čvorova, redom po najmanjem članu. */
  function components({ n, edges }) {
    const least = range(n);
    for (let again = true; again;) {
      again = false;
      for (const [a, b] of edges) { const m = Math.min(least[a], least[b]); if (least[a] !== m || least[b] !== m) { least[a] = least[b] = m; again = true; } }
    }
    return range(n).filter((v) => least[v] === v).map((v) => range(n).filter((u) => least[u] === v));
  }
  const COLORS = ["active", "compare", "found", "seen"];
  const inside = (input, team) => range(input.edges.length).filter((i) => team.includes(input.edges[i][0]));
  /** Svaki deo svojom bojom, i čvorovi i veze. */
  const paint = (input, teams) => ({ st: Object.assign({}, ...teams.map((t, k) => all(t, COLORS[k % 4]))), es: Object.assign({}, ...teams.map((t, k) => all(inside(input, t), COLORS[k % 4]))) });

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko odvojenih delova ima graf", height: 330,
    lead: "Dato je n čvorova, od 0 do n − 1, i spisak neusmerenih veza. Dva čvora su u istom delu ako se vezama može stići od jednog do drugog. Treba reći koliko delova ima.",
    frames(input) {
      const { n, edges } = input, e = edges.length, teams = components(input), f = [], k = teams.length;
      f.push({ note: `${nodes(n)}, ${links(e)}`, say: `Graf ima ${nodes(n)} i ${e} ${plural(e, "vezu", "veze", "veza")}. Slika je samo jedan od mogućih rasporeda. U ulazu nema položaja, samo spisak parova, pa se delovi ne vide odmah.` });
      f.push({ rest: "ghost", note: `bez veza: ${parts(n)}`, say: `Prvo bez veza. Tada niko ni sa kim nije povezan, pa je svaki čvor deo za sebe: <b>${parts(n)}</b>. Od toga kreće brojanje.` });
      teams.forEach((t, i) => {
        if (i > 3) return;
        const p = paint(input, teams.slice(0, i + 1));
        f.push({ ...p, note: `delova do sada: ${i + 1}`, say: t.length === 1 ? `Čvor ${t[0]} nema nijednu vezu. <b>I on je deo</b>, pa se broji, iako ga nijedna veza ne pominje.` : `Od ${t[0]} se stiže do ${join(t.slice(1))}. To je jedan deo, sa ${t.length} ${plural(t.length, "čvorom", "čvora", "čvorova")}.${i === 0 && t.length > 2 ? " Ne mora svaki da bude vezan sa svakim, dovoljno je da put postoji." : ""}` });
      });
      if (k > 4) f.push({ ...paint(input, teams), note: `delova: ${k}`, say: `Isto i za ostale: ${teams.slice(4).map((t) => `{${t.join(", ")}}`).join(", ")}. Boje se ponavljaju jer ih ima četiri, ali to su odvojeni delovi.` });
      const spare = e - (n - k);
      if (spare > 0) {
        const label = range(n), extra = [];
        edges.forEach(([a, b], i) => { if (label[a] === label[b]) { extra.push(i); return; } const from = label[b], to = label[a]; range(n).forEach((v) => { if (label[v] === from) label[v] = to; }); });
        f.push({ es: all(extra, "compare"), rest: "seen", note: `n − broj veza = ${n} − ${e} = ${n - e}, a delova je ${k}`, say: `<b>Zamka: n − broj veza.</b> Svaka veza koja spoji dva dela smanji njihov broj za jedan, pa bi se moglo pomisliti da je odgovor ${n} − ${e} = ${n - e}. Ali ${extra.map((i) => show(edges[i])).join(", ")} ${extra.length === 1 ? "spaja čvorove koji su već u istom delu. Takva veza zatvara krug i ne spaja ništa" : "spajaju čvorove koji su već u istom delu. Takve veze zatvaraju krug i ne spajaju ništa"}.` });
      }
      f.push({ ...paint(input, teams), answer: k, note: `odgovor: ${k}`, say: `Odgovor je <b>${k}</b>. ${spare > 0 ? `Pravih spajanja je ${n - k}, a ne ${e}, i ${n} − ${n - k} = ${k}.` : `Nijedna veza ne zatvara krug, pa je ovde ${n} − ${e} = ${k}.`} Rešenja se razlikuju po tome kako prepoznaju da su dva čvora već zajedno.` });
      return f;
    },
    draw: (f, input) => [...graph(input, f.st, f.es, f.rest), note(312, f.note)],
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>n = 5, edges = [[0,1],[1,2],[3,4]]        -> 2
n = 5, edges = [[0,1],[1,2],[2,3],[3,4]]  -> 1</pre>
        <p>U prvom su delovi {0, 1, 2} i {3, 4}. U drugom je sve jedan lanac.</p>
        <p>Takav deo se na engleskom zove <i>connected component</i>, povezana komponenta: skup čvorova u kom se od svakog stiže do svakog, a van njega ni do koga.</p>`],
      ["Ključno zapažanje", `
        <p>Kreni od n čvorova bez veza i dodaj veze jednu po jednu. Za svaku postoje samo dve mogućnosti:</p>
        <ul><li>krajevi su u <b>različitim</b> delovima: delovi se spoje i ima ih jedan manje;</li>
        <li>krajevi su već u <b>istom</b> delu: ništa se ne menja, samo je nastao krug.</li></ul>
        <p>Zato je broj delova = n − (broj veza koje su nešto spojile). Celo pitanje je kako brzo prepoznati koji je od dva slučaja.</p>`],
      ["Zamke", `
        <ul><li><b>n − broj veza.</b> Tačno je samo kad nema krugova. Dva odvojena trougla imaju 6 čvorova i 6 veza, pa bi se dobila nula.</li>
        <li><b>Čvor bez veza.</b> U spisku veza ga nema. Ko broji samo ono što se u spisku pojavi, izgubi ga.</li>
        <li><b>Povezano ne znači susedno.</b> Dva čvora istog dela ne moraju da imaju zajedničku vezu.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 2.000, a veza od 1 do 5.000. Animacija prima i graf bez ijedne veze.</li>
        <li>Ista veza se ne ponavlja, i nijedna ne spaja čvor sa samim sobom. Rešenja sa ove stranice bi radila i da to ne važi.</li></ul>`],
      ["Srodni zadaci", `
        <p>${problem("0200", "number_of_islands", "Number of Islands")} je isto pitanje, samo su čvorovi polja mreže, a veze se podrazumevaju između suseda. ${problem("0305", "number_of_islands_2", "Number of Islands II")} traži broj posle svakog dodavanja. ${problem("0261", "graph_valid_tree", "Graph Valid Tree")} pita da li je deo jedan i bez kruga.</p>`],
    ],
  };

  // ---------- 1. oznake ----------
  const relabel = {
    id: "oznake", tab: "1. Oznake", name: "Prepisivanje oznaka", file: "relabel", technique: ["Brute force"], title: "Svaki čvor zna broj svoje grupe", height: 372,
    time: "O(n²)", space: "O(n)",
    lead: "Uz svaki čvor piše broj njegove grupe. Dva čvora su zajedno tačno kad im je oznaka ista. Kad veza spoji dve grupe, oznaka jedne se svuda zameni oznakom druge.",
    pro: "Pitanje „jesu li zajedno“ je jedno poređenje, a na kraju je uz svaki čvor već i njegova grupa", con: "Svako spajanje pregleda svih n čvorova, pa i one kojih se ne tiče",
    why: [["Prednost", "Najkraći kod, a za desetak čvorova u vremenu blizu Union-Find-a."], ["Mana", "Kvadratno po broju čvorova, jer se ne zna ko sve nosi staru oznaku."]],
    frames(input) {
      const { n, edges } = input, f = [], label = range(n);
      let count = n, looked = 0, told = false, same = false;
      const snap = (o) => f.push({ label: [...label], st: {}, es: {}, cells: {}, count, ...o });
      const used = [];
      snap({ note: `grupa: ${count}`, hl: ["let mut label: Vec<i32> = (0..n).collect();"], say: `Na početku svaki čvor nosi svoj broj kao oznaku. Oznake su sve različite, pa ${plural(n, "postoji", "postoje", "postoji")} ${groups(n)}.` });
      edges.forEach(([a, b], i) => {
        const keep = label[a], gone = label[b], ta = range(n).filter((v) => label[v] === keep), tb = range(n).filter((v) => label[v] === gone);
        if (keep === gone) {
          snap({ used: [...used], st: all(ta, "compare"), es: { [i]: "compare" }, cells: { [a]: "compare", [b]: "compare" }, note: `veza ${show([a, b])}: ista oznaka, grupa i dalje ${count}`, hl: ["if keep == gone {"], say: `Veza ${show([a, b])}. Na oba kraja piše ${keep}, pa su već zajedno. ${same ? "Opet bez promene." : "Ova veza samo zatvara krug: <b>broj grupa se ne menja</b>."}` });
          same = true; used.push(i);
          return;
        }
        snap({ used: [...used], st: { ...all(ta, "active"), ...all(tb, "compare") }, es: { [i]: "active" }, cells: { [a]: "active", [b]: "compare" }, note: `veza ${show([a, b])}: oznake ${keep} i ${gone}`, hl: ["let keep = label[edge[0] as usize];", "let gone = label[edge[1] as usize];"], say: `Veza ${show([a, b])}. Na čvoru ${a} piše ${keep}, a na ${b} piše ${gone}. Oznake su različite, pa su to dve grupe.` });
        range(n).forEach((v) => { if (label[v] === gone) label[v] = keep; });
        count--; looked += n; used.push(i);
        snap({ used: [...used], st: all([...ta, ...tb], "found"), es: { [i]: "found" }, cells: all(tb, "found"), note: `grupa: ${count}, pregledano oznaka: ${looked}`, hl: ["*mark = keep;", "groups -= 1;"], say: `Svako ${gone} postaje ${keep}. ${told ? `Promenjeno: ${tb.length}, a pregledano opet svih ${n}.` : `Promeni se ${tb.length === 1 ? "samo jedna oznaka" : `${tb.length} oznake`}, ali se pregleda svih ${n}, jer nigde ne piše ko je sve u grupi ${gone}.`} Grupa je jedna manje.` });
        told = true;
      });
      const left = [...new Set(label)];
      snap({ used: [...used], over: true, answer: count, st: all(range(n), "found"), note: `odgovor: ${count}`, hl: ["-> i32 {"], say: `Veza više nema. Različite oznake su ${join(left)}, dakle odgovor je <b>${count}</b>. Za to ${plural(looked, "je pregledana", "su pregledane", "je pregledano")} ${looked} ${plural(looked, "oznaka", "oznake", "oznaka")}.` });
      return f;
    },
    draw: (f, input) => [...graph(input, f.st, { ...all(f.used ?? [], "seen"), ...f.es }), ...heads(input.n, 288), ...row("l", 296, "oznaka", f.label, (v) => (f.over ? "found" : f.cells[v])), note(354, f.note)],
    article: [
      ["Ideja", `
        <p>Najprostiji način da se zna ko je sa kim: uz svakog piše ime grupe. Provera je tada trenutna. Skupo je spajanje, jer grupa nema spisak svojih članova, pa mora da se prođe kroz sve.</p>`],
      ["Zašto je tačno", `
        <p>Posle svake obrađene veze važi: dva čvora imaju istu oznaku tačno kad ih povezuju dotad pročitane veze. Na početku je to tačno, jer veza nema. Veza između dve grupe čini povezanim svaki par iz njih, i baš toliko oznaka postane isto. Veza unutar grupe ne menja ništa, ni u grafu ni u oznakama.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Spajanja ima najviše n − 1, jer svako smanji broj grupa, a svako pregleda n oznaka. Za 2.000 čvorova je to do četiri miliona. Veza koja ne spaja košta samo jedno poređenje, a njih je manje od n², jer se ne ponavljaju.</p>
        <p><b>Memorija, O(n)</b>: jedan broj po čvoru, za 2.000 čvorova 8 KB.</p>`],
      ["Kako se ubrzava", `
        <p>Ako svaka grupa ima i spisak članova, prepisuju se samo oni. Ako se uz to uvek prepisuje <b>manja</b> grupa, nijedan čvor ne promeni oznaku više od log₂ n puta: svaki put mu se grupa bar udvostruči. To je O(n log n + e), i prikazano je u ${problem("0305", "number_of_islands_2", "Number of Islands II")}. Union-Find ide korak dalje: prepisuje samo jedan broj.</p>`],
      ["Zamka", `
        <p>Stara oznaka mora da se zapamti <b>pre</b> petlje. Ko u petlji poredi sa ${code("label[edge[1]]")}, u jednom trenutku promeni baš to polje, i ostatak grupe ostane na staroj oznaci.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("for mark in &mut label")} daje izmenljivu referencu na svako polje, pa indeks nije potreban. Zvezdica u ${code("*mark = keep")} piše u samo polje.</li>
        <li>${code("keep")} i ${code("gone")} su kopije brojeva, a ne pozajmice, pa petlja sme da menja ceo niz.</li></ul>`],
    ],
  };

  // ---------- 2. obilazak ----------
  const walk = {
    id: "obilazak", tab: "2. Obilazak", name: "Obilazak", file: "walk", technique: ["Depth-first search"], title: "Koliko puta mora da se krene iznova", height: 392,
    time: "O(n + e)", space: "O(n + e)",
    lead: "Od jednog čvora se obiđe sve do čega veze vode. Ako posle toga postoji neviđen čvor, on je u drugom delu, pa se kreće iz njega. Broj kretanja je broj delova.",
    pro: "Svaku vezu gleda tačno dvaput, i usput zna sve članove svakog dela", con: "Pre prvog koraka mora da napravi spisak suseda, a on je skuplji od samog obilaska",
    why: [["Prednost", "Linearno bez ikakvog dodatnog činioca, i lako se dopuni da vrati i same delove."], ["Mana", "Radi tek kad su sve veze poznate, i traži memoriju za svaku od njih."]],
    frames(input) {
      const { n, edges } = input, next = nextTo(input), f = [], seen = [], tree = [], stack = [];
      let count = 0, told = false;
      const snap = (o) => f.push({ stack: [...stack], seen: [...seen], tree: [...tree], st: {}, es: {}, count, ...o });
      snap({ note: `upisano suseda: ${2 * edges.length}`, hl: ["next[a].push(b);", "next[b].push(a);"], say: edges.length ? `Prvo se za svaki čvor napravi spisak suseda. Veza važi u oba smera, pa se upisuje kod oba kraja: ${2 * edges.length} upisa.` : "Veza nema, pa su svi spiskovi suseda prazni." });
      let skipped = [];
      for (let s = 0; s < n; s++) {
        if (seen.includes(s)) { skipped.push(s); continue; }
        count++; seen.push(s); stack.push(s);
        snap({ st: { [s]: "active" }, note: `delova: ${count}, viđeno: ${seen.length} od ${n}`, hl: ["groups += 1;", "stack.push(start);"], say: `${skipped.length ? `${join(skipped)} ${skipped.length === 1 ? "je već viđen, pa se preskače" : "su već viđeni, pa se preskaču"}. ` : ""}${count === 1 ? `Kreće se od čvora 0. Još ništa nije viđeno, pa je to prvi deo.` : `${s} nije viđen${count === 2 ? `. Da je u ranijem delu, obilazak bi do njega stigao, dakle ovo je` : ", pa je i to"} <b>nov deo</b>.`}` });
        skipped = [];
        while (stack.length) {
          const v = stack.pop(), fresh = next[v].filter((x) => !seen.includes(x)), old = next[v].filter((x) => seen.includes(x));
          for (const x of fresh) { seen.push(x); stack.push(x); tree.push(edgeId(input, v, x)); }
          snap({ st: { [v]: "active", ...all(fresh, "found") }, es: all(fresh.map((x) => edgeId(input, v, x)), "active"), at: v, note: `delova: ${count}, viđeno: ${seen.length} od ${n}`, hl: ["while let Some(here) = stack.pop() {", ...(fresh.length ? ["stack.push(to);"] : [])],
            say: `Sa steka se skida ${v}. ${fresh.length ? `${fresh.length === 1 ? "Nov sused je" : "Novi susedi su"} ${join(fresh)}, i ${fresh.length === 1 ? "ide" : "idu"} na stek.` : next[v].length ? "Novih suseda nema." : "Nema nijednog suseda."}${old.length && !told ? ` Već ${old.length === 1 ? "viđen" : "viđeni"} ${join(old)} se ne ${old.length === 1 ? "dodaje" : "dodaju"} opet, inače se obilazak nikad ne bi završio.` : ""}${stack.length ? "" : ` Stek je prazan, pa je ${count}. deo obiđen ceo.`}` });
          if (old.length) told = true;
        }
      }
      snap({ answer: count, st: all(range(n), "found"), note: `odgovor: ${count}`, hl: ["-> i32 {"], say: `${skipped.length ? `${join(skipped)} ${skipped.length === 1 ? "je već viđen" : "su već viđeni"}, i tu je kraj. ` : ""}Obilazak je krenuo iznova ${count} ${plural(count, "put", "puta", "puta")}, pa je odgovor <b>${count}</b>.` });
      return f;
    },
    draw: (f, input) => [...graph(input, { ...all(f.seen, "seen"), ...f.st }, { ...all(f.tree, "seen"), ...f.es }), mark.text("ts", CX - 16, 318, "na steku", { anchor: "end", cls: "label", size: 14 }),
      ...(f.stack.length ? f.stack.map((v, i) => mark.cell("s" + v, CX + i * COL, 297, 48, 32, v, { size: 16, state: "compare" })) : [mark.text("empty", CX, 318, "prazan", { cls: "label", size: 13 })]), note(372, f.note)],
    article: [
      ["Ideja", `
        <p>${concept("pretraga-u-dubinu", "Obilazak")} iz jednog čvora otkrije ceo njegov deo i ništa van njega. Spoljna petlja nudi redom sve čvorove, a prihvata samo neviđene. Svaki prihvaćen je prvi član dela za koji se do tada nije znalo.</p>`],
      ["Zašto je tačno", `
        <p>Svaki deo dobije bar jedan početak, jer spoljna petlja dođe do svakog njegovog člana. Dobije i najviše jedan: čim se krene od prvog, obilazak označi sve ostale, pa ih petlja preskoči. Dakle početaka ima tačno koliko i delova.</p>
        <p>Čvor bez veza je sam svoj početak, i zato se ne gubi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + e).</b> Svaki čvor jednom uđe na stek, a svaka veza se pogleda sa oba kraja.</p>
        <p><b>Memorija, O(n + e).</b> Spisak suseda ima dva broja za svaku vezu. Za 5.000 veza i ${code("usize")} od 8 bajtova je to najmanje 80 KB, uz po 24 bajta za svaki od 2.000 spiskova.</p>`],
      ["Gde odlazi vreme", `
        <p>Najviše na pravljenje spiska. ${code("vec![Vec::new(); n]")} ne zauzima ništa, ali svaki spisak zatraži memoriju pri prvom upisu, i ponovo kad preraste. Svi susedi mogu da stanu i u jedan niz, uz niz početaka. Taj oblik je izmeren i naveden u poređenju.</p>`],
      ["Zamke", `
        <ul><li><b>Oznaka ide pri stavljanju na stek</b>, a ne pri skidanju. Inače čvor sa više puteva uđe više puta.</li>
        <li><b>Rekurzija</b> umesto steka na lancu od 2.000 čvorova ide 2.000 poziva u dubinu. Ovde to staje, ali na velikom grafu ne mora.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Stek je jedan za sve delove. Posle svakog ostane prazan, a zauzeta memorija se koristi ponovo.</li>
        <li>${code("for &to in &next[here]")} čita ${code("next")}, a menja ${code("seen")} i ${code("stack")}. To su tri odvojene promenljive, pa se pozajmice ne sudaraju.</li></ul>`],
    ],
  };

  // ---------- 3. union-find ----------
  const unionFind = {
    id: "skupovi", tab: "3. Union-Find", name: "Union-Find", file: "union_find", best: true, technique: ["Union-Find"], title: "Od n oduzmi svako pravo spajanje", height: 396,
    time: "O(n + e · α(n))", space: "O(n)",
    lead: "Svaki čvor pokazuje na nekog iz svoje grupe, a predstavnik na samog sebe. Veza spaja dve grupe tako što se promeni samo jedan broj. Brojač kreće od n i smanji se pri svakom pravom spajanju.",
    pro: "Ne pravi spisak suseda, i odgovor zna posle svake veze, a ne tek na kraju", con: "Za svaku vezu dva puta traži predstavnika, i ne kaže odmah koji su članovi grupe",
    why: [["Zašto je izabrano", "Najbrže na svim merenim grafovima, a memorija ne zavisi od broja veza."], ["Ključ", "Spajanje menja jedan broj, a ne oznake cele grupe."]],
    frames(input) {
      const { n, edges } = input, f = [], parent = range(n), size = Array(n).fill(1), used = [];
      let count = n, joined = false, closed = false, over = false;
      const root = (x) => { while (parent[x] !== x) x = parent[x]; return x; }, find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
      const team = (r) => range(n).filter((v) => root(v) === r);
      const snap = (o) => f.push({ parent: [...parent], es: {}, st: {}, cells: {}, used: [...used], ...o });
      snap({ note: `grupa: ${n}`, cells: all(range(n), "active"), hl: ["let mut parent: Vec<u32> = (0..n as u32).collect();", "let mut groups = n;"], say: `Svaki čvor pokazuje na samog sebe, pa je svaki <b>predstavnik</b> svoje grupe. Brojač kreće od ${n}.` });
      edges.forEach(([x, y], i) => {
        if (over) return;
        const a = find(x), b = find(y);
        if (a === b) {
          used.push(i);
          snap({ st: { ...all(team(a), "compare"), [x]: "active", [y]: "active" }, es: { [i]: "compare" }, cells: { [a]: "compare" }, note: `veza ${show([x, y])}: isti predstavnik, grupa i dalje ${count}`, hl: ["if a == b {", "continue;"], say: `Veza ${show([x, y])}. Predstavnik je na oba kraja ${a}, pa su već zajedno. ${closed ? "Opet krug, bez promene." : `Zatvara se krug, a <b>brojač ostaje ${count}</b>. Baš na ovakvoj vezi greši računica n − broj veza.`}` });
          closed = true;
          return;
        }
        const [big, small] = size[a] < size[b] ? [b, a] : [a, b];
        snap({ st: { ...all(team(a), "active"), ...all(team(b), "compare") }, es: { [i]: "active" }, cells: { [a]: "active", [b]: "compare" }, note: `veza ${show([x, y])}: predstavnici ${a} i ${b}`, hl: ["let a = find(&mut parent, edge[0] as usize);", "let b = find(&mut parent, edge[1] as usize);"], say: `Veza ${show([x, y])}. Predstavnik čvora ${x} je ${a}, a čvora ${y} je ${b}. Različiti su, pa veza spaja dve grupe.` });
        const moved = size[small];
        parent[small] = big; size[big] += size[small]; used.push(i); count--;
        snap({ st: all(team(big), "found"), es: { [i]: "found" }, cells: { [small]: "found" }, note: `grupa: ${count}`, hl: ["parent[small] = big as u32;", "groups -= 1;"], say: `${small} sada pokazuje na ${big}, i brojač pada na ${count}. ${moved > 1 ? `Prešla je cela grupa od ${moved} ${plural(moved, "čvora", "čvora", "čvorova")}, a <b>upisan je samo jedan broj</b>.` : joined ? "" : "Pod veću grupu uvek ide manja, da putevi do predstavnika ostanu kratki. Ovde su jednake, pa je svejedno."}` });
        joined = true;
        if (count === 1 && i < edges.length - 1) {
          over = true;
          snap({ over: true, answer: 1, st: all(range(n), "found"), note: `odgovor: 1, nepročitanih veza: ${edges.length - 1 - i}`, hl: ["if groups == 1 {", "break;"], say: `Ostala je jedna grupa, a manje ne može. ${plural(edges.length - 1 - i, "Preostala veza", "Preostale veze", "Preostale veze")} (${edges.length - 1 - i}) se i ne čita${edges.length - 1 - i === 1 ? "" : "ju"}. Odgovor je <b>1</b>.` });
        }
      });
      if (!over) snap({ over: true, answer: count, st: all(range(n), "found"), note: `odgovor: ${count}`, hl: ["-> i32 {"], say: `Veza više nema. Pravih spajanja je bilo ${n - count}, pa je ${n} − ${n - count} = <b>${count}</b>. ${count > 1 ? `Toliko čvorova i dalje pokazuje na sebe: ${join(range(n).filter((v) => parent[v] === v))}.` : ""}` });
      return f;
    },
    draw: (f, input) => [...graph(input, f.st, { ...all(f.used, "seen"), ...f.es }), ...heads(input.n, 288), ...row("p", 296, "pokazuje na", f.parent, (v) => (f.over ? (f.parent[v] === v ? "found" : "seen") : f.cells[v])), note(372, f.note)],
    article: [
      ["Ideja", `
        <p>Kod oznaka je spajanje skupo jer se menja svaki član. ${concept("disjunktni-skupovi", "Union-Find")} članove ne dira. Svako pokazuje na nekog iz svoje grupe, a ko ide tim putem do kraja, stiže do predstavnika. Kad predstavnik jedne grupe pokaže na predstavnika druge, svi iza njega su prešli zajedno sa njim.</p>`],
      ["Zašto je brojač tačan", `
        <p>Grupa ima tačno jednog predstavnika. Na početku ih je n. Uspešno spajanje jednom predstavniku oduzme tu ulogu i nikome je ne da, pa ih je jedan manje. Veza unutar grupe ne upisuje ništa. Zato je ${code("groups")} posle svake veze broj delova grafa sastavljenog od dotad pročitanih veza.</p>
        <p>Na kraju bi se mogli i prebrojati čvorovi koji pokazuju na sebe. Daje isto, uz još jedan prolaz.</p>`],
      ["Zašto sme da se stane kod jedinice", `
        <p>Veze samo spajaju, nikad ne razdvajaju, pa broj delova ne raste. Kad padne na jedan, ostatak spiska ga ne može promeniti. Kod gustih grafova to uštedi deo posla, a dok ne padne, košta jedno poređenje po spajanju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + e · α(n)).</b> α raste toliko sporo da za svaki broj koji staje u memoriju ne prelazi 4. Zapis je zato na papiru za nijansu lošiji od O(n + e), a u praksi se ta razlika ne vidi. Za 5.000 veza je to 10.000 traženja predstavnika, svako od nekoliko koraka.</p>
        <p><b>Memorija, O(n)</b>: dva niza po 4 bajta za svaki čvor. Za 2.000 čvorova je to 16 KB, bez obzira na broj veza.</p>
        <p>Kako struktura radi iznutra, pokazuje <a href="../../data_structures/union_find/index.html">posebna stranica</a>.</p>`],
      ["Zamke", `
        <ul><li><b>Porede se predstavnici</b>, a ne ${code("parent[a]")} i ${code("parent[b]")}. Dva čvora iste grupe smeju da pokazuju na različite.</li>
        <li><b>Prevezuje se predstavnik</b>, a ne sam kraj veze. Inače se od grupe otkine samo jedan čvor, sa onima iza njega.</li>
        <li><b>Brojač se smanjuje samo kad je spajanja bilo</b>, a ne za svaku vezu.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("find")} usput skraćuje put, pa traži ${code("&mut [u32]")}. Dva poziva zato idu jedan za drugim, svaki sa svojom kratkom pozajmicom.</li>
        <li>${code("groups")} je ${code("i32")}, isti tip kao n i kao rezultat, pa na kraju nema pretvaranja.</li>
        <li>Funkcija ${code("find")} je unutar glavne, da bi se rešenje kopiralo u jednom komadu.</li></ul>`],
    ],
  };

  LC.start({
    number: 323, title: "Number of Connected Components in an Undirected Graph", difficulty: "Srednje", url: "https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/", strict: true,
    meta: {
      date: "2026-12-25",
      card: "povezane-oblasti",
      summary: "Koliko odvojenih delova ima graf zadat brojem čvorova i spiskom neusmerenih veza.",
      topics: ["Graph"],
      techniques: ["Brute force", "Depth-first search", "Union-Find"],
      structures: ["Graph", "Stack", "Union-Find", "Vec"],
      rust: ["push and pop", "while let"],
    },
    input: {
      fields: [{ id: "n", label: "broj čvorova", size: 3 }, { id: "edges", label: "veze [a,b]", size: 46 }],
      presets: [
        { label: "Krug i usamljen čvor", values: { n: "8", edges: "[0,4] [1,5] [6,3] [4,6] [0,3] [5,2]" } },
        { label: "LeetCode 1", values: { n: "5", edges: "[0,1] [1,2] [3,4]" } },
        { label: "LeetCode 2", values: { n: "5", edges: "[0,1] [1,2] [2,3] [3,4]" } },
        { label: "Dva trougla: n − broj veza daje nulu", values: { n: "6", edges: "[0,1] [1,2] [2,0] [3,4] [4,5] [5,3]" } },
        { label: "Sve povezano pre kraja spiska", values: { n: "5", edges: "[3,1] [4,2] [2,3] [0,4] [1,0] [2,1] [0,3]" } },
        { label: "Bez ijedne veze", values: { n: "4", edges: "" } },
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
        const pick = (k) => Math.floor(rnd() * k), n = 1 + pick(MAX_N), edges = [];
        for (let k = pick(MAX_E + 1); k > 0; k--) { const a = pick(n), b = pick(n); if (a !== b && !edges.some((e) => e.includes(a) && e.includes(b))) edges.push([a, b]); }
        return { n, edges };
      },
      valid: (input, ans) => ans === components(input).length,
    },
    scenes: [task, relabel, walk, unionFind],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["few", "malo veza, mnogo delova"], ["many", "2,5 veze po čvoru"], ["chain", "lanac"], ["most", "najviše veza"]],
      race: [10, 100, 1000, 2000],
      benchNote: "Brojevi čvorova i veze su izmešani. Kod „malo veza“ ih je upola manje nego čvorova, a kod „najviše veza“ 5.000, ili sve koje postoje kad ih je manje. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u grupi dobija drugačiji graf. U merenje ulazi i oslobađanje ulaza, a to je po jedan mali niz za svaku vezu, svima jednako.",
      verdictTitle: "Izabrano: Union-Find",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const kinds = { few: "malo veza", many: "2,5 veze po čvoru", chain: "lanac", most: "najviše veza" }, names = { relabel: "oznake", walk: "obilazak", flat_walk: "obilazak sa susedima u jednom nizu" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.union_find * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.union_find)}`)));
        const m = at("many", 2000), few = at("few", 2000), tiny = at("many", 10), full = at("most", 100);
        return `<p>Za 2.000 čvorova i 5.000 veza, najviše što zadatak dozvoljava, treba mu ${t(m.union_find)}. Obilazak ima za nijansu bolju složenost na papiru, bez činioca α, ali α ne prelazi 4, a obilazak mora prvo da napravi spisak suseda.</p>
        <ul><li><b>Zašto ne obilazak:</b> na istom ulazu ${t(m.walk)}, dakle ${x(m.walk, m.union_find)} puta duže, a sa malo veza ${x(few.walk, few.union_find)} puta. I kad svi susedi stanu u jedan niz, treba mu ${t(m.flat_walk)}, ${x(m.flat_walk, m.union_find)} puta više.</li>
        <li><b>Zašto ne oznake:</b> ${t(m.relabel)}, ${x(m.relabel, m.union_find)} puta sporije. Za 10 čvorova je razlika mala: ${t(tiny.relabel)} prema ${t(tiny.union_find)}.</li>
        <li><b>Rano stajanje</b> se isplati kad je veza mnogo više nego čvorova. Za 100 čvorova i svih 4.950 veza između njih: ${t(full.union_find)} prema ${t(full.walk)} za obilazak, a u oba broja je i oslobađanje ulaza. Čim jedan čvor ostane sam, čita se ceo spisak.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom grafu."}</li></ul>`;
      },
      article: [
        ["Kako se prepoznaje „već su zajedno“", `
          <table><thead><tr><th>rešenje</th><th>provera</th><th>spajanje dve grupe</th></tr></thead><tbody>
          <tr><td>oznake</td><td>jedno poređenje</td><td>pregled svih n čvorova</td></tr>
          <tr><td>obilazak</td><td>ne pita se, deo se otkrije ceo</td><td>nema ga</td></tr>
          <tr><td>Union-Find</td><td>dva kratka puta do predstavnika</td><td>upis jednog broja</td></tr></tbody></table>`],
        ["Kada koje", `
          <ul><li><b>Treba samo broj delova, a dat je spisak veza:</b> Union-Find.</li>
          <li><b>Veze stižu jedna po jedna</b>, a broj se traži i usput: opet Union-Find, i tu mu druga dva nisu ni blizu.</li>
          <li><b>Spisak suseda već postoji</b> (graf je tako učitan ili služi i za druga pitanja): obilazak. Njegov najskuplji deo je tada već plaćen.</li>
          <li><b>Treba i spisak članova svakog dela:</b> obilazak ih daje redom. Kod Union-Find-a se na kraju čvorovi grupišu po predstavniku.</li>
          <li><b>Veze se i brišu:</b> nijedno od ovih. Union-Find ne ume da razdvoji grupu, pa se računa ispočetka.</li></ul>`],
        ["Kad veze imaju smer", `
          <p>Tada „povezano“ nije više jedno pitanje. Ako se smer zanemari, ovo rešenje i dalje važi. Ako se traži da se može i tamo i nazad, to su jako povezane komponente, i za njih je potreban drugi postupak, koji prati redosled završavanja obilaska.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>${concept("pretraga-u-sirinu", "Obilazak u širinu")}.</b> Red umesto steka. Broj delova ne zavisi od redosleda.</li>
          <li><b>Oznake sa spiskom članova</b>, gde se prepisuje manja grupa. O(n log n + e); srednji korak između prvog i trećeg rešenja, prikazan u ${problem("0305", "number_of_islands_2", "zadatku 305")}.</li>
          <li><b>${concept("skidanje-listova", "Skidanje listova")}.</b> Rešava pitanje kruga, a ovde krug nije važan: dva odvojena kruga se ne skidaju, a treba ih izbrojati.</li></ul>`],
      ],
    },
  });
})();
