// Dijkstrin algoritam: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const NAMES = "ABCDEFG", NO_PATH = "nema puta", R = 22;
  // Mesta su izabrana tako da nijedna moguća ivica ne prođe preko tuđeg čvora.
  const POS = [[70, 165], [205, 62], [215, 262], [370, 140], [410, 280], [575, 58], [690, 180]];
  const name = (v) => NAMES[v];
  const key = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  const N = (v) => `<code>${name(v)}</code>`;
  const arrows = (p) => `<code>${p.map(name).join(" → ")}</code>`;
  const edgesWord = (k) => `${k} ${k === 1 ? "ivicu" : k < 5 ? "ivice" : "ivica"}`;

  const neighbours = ({ n, edges }) => {
    const adj = Array.from({ length: n }, () => []);
    for (const [a, b, w] of edges) { adj[a].push([b, w]); adj[b].push([a, w]); }
    return adj.map((l) => l.sort((x, y) => x[0] - y[0]));
  };
  // Nezavisna provera odgovora: n puta popravi sve ivice (Bellman-Ford).
  function distances({ n, edges, from }) {
    const d = Array(n).fill(Infinity);
    d[from] = 0;
    for (let k = 0; k < n; k++) for (const [a, b, w] of edges) { d[b] = Math.min(d[b], d[a] + w); d[a] = Math.min(d[a], d[b] + w); }
    return d;
  }
  // Svi putevi bez ponavljanja čvorova, za prikaz zadatka.
  function allPaths(input) {
    const adj = neighbours(input), out = [], trail = [input.from];
    const walk = (u, cost) => {
      if (u === input.to) { out.push({ nodes: [...trail], cost }); return; }
      for (const [v, w] of adj[u]) if (!trail.includes(v)) { trail.push(v); walk(v, cost + w); trail.pop(); }
    };
    walk(input.from, 0);
    return out;
  }
  const weightsOf = (input, p) => p.slice(1).map((v, i) => input.edges.find(([a, b]) => key(a, b) === key(p[i], v))[2]);

  // ---------- crtanje ----------
  function graph(input, { st = {}, es = {}, dist = null }) {
    const m = [];
    for (const [a, b, w] of input.edges) {
      const [x1, y1] = POS[a], [x2, y2] = POS[b], len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, r = R + 2, state = es[key(a, b)] ?? "idle";
      m.push(mark.link("e" + key(a, b), x1 + ux * r, y1 + uy * r, x2 - ux * r, y2 - uy * r, { state }));
      m.push(mark.text("w" + key(a, b), (x1 + x2) / 2, (y1 + y2) / 2 + 6, w, { anchor: "middle", cls: "strong", size: 16, state: state === "dim" ? "dim" : "idle" }));
    }
    for (let v = 0; v < input.n; v++) {
      const [x, y] = POS[v], role = v === input.from ? "start" : v === input.to ? "cilj" : "";
      m.push(mark.cell("n" + v, x - R, y - R, 2 * R, 2 * R, name(v), { round: true, size: 18, state: st[v] ?? "idle" }));
      // Oznaka stoji sa spoljne strane grafa: gore za gornje čvorove, dole za donje.
      const text = [role, dist ? `${dist[v] ?? "∞"}` : ""].filter(Boolean).join(" ");
      if (text) m.push(mark.text("d" + v, x, y < 150 ? y - R - 9 : y + R + 20, text, { anchor: "middle", cls: "strong", size: 16 }));
    }
    return m;
  }
  const onPath = (p, state) => ({ st: Object.fromEntries(p.map((v) => [v, state])), es: Object.fromEntries(p.slice(1).map((v, i) => [key(p[i], v), state])) });
  const label = (k, x, y, text) => mark.text(k, x, y, text, { cls: "label", size: 14 });
  const ROW = 366;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži: najjeftiniji put", height: 350,
    lead: "Svaka veza između dva čvora ima cenu, i nijedna cena nije negativna. Nađi najmanji mogući zbir cena na putu od starta do ostalih čvorova.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Čvorovi su raskrsnice, a broj na ivici je koliko minuta traje vožnja tom ulicom. Cena puta je <b>zbir</b> brojeva na njegovim ivicama. Funkcija odjednom vraća najmanju cenu do <b>svakog</b> čvora, a <code>None</code> tamo gde puta nema. U animaciji pratimo jedan cilj.</p>
        <pre>start A  →  A: 0, B: 5, C: 2, D: 9, E: 8, F: 15, G: 17</pre>`],
      ["Najmanje ivica i najmanja cena nisu isto", `
        <p>Put sa tri skupe ivice može da bude gori od puta sa pet jeftinih. Zato <a href="../bfs/index.html">pretraga u širinu</a>, koja broji ivice, ovde daje pogrešan odgovor, i to bez ikakvog upozorenja.</p>`],
      ["Zašto ne isprobati sve puteve", `
        <p>Na ovako malom grafu bi i moglo. Ali broj puteva raste eksponencijalno: u mreži ulica od samo 10 × 10 raskrsnica, između dva suprotna ugla ima ih oko 4 · 10¹⁹. Računaru koji prebroji milijardu u sekundi trebalo bi preko hiljadu godina. Treba nam način da za većinu puteva znamo da su loši <b>a da ih nismo prošli</b>.</p>`],
      ["Zapažanje na kom sve počiva", `
        <p>Pogledaj sve ivice koje izlaze iz starta i uzmi najjeftiniju. Do njenog drugog kraja <b>sigurno</b> nema jeftinijeg puta: svaki drugi put bi počeo skupljom ivicom, a dalje cene mogu samo da rastu, jer negativnih nema. Jedan čvor je time rešen zauvek, i isto razmišljanje može da se ponovi za sledeći najbliži.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Negativne cene nisu dozvoljene.</b> Prethodni pasus se oslanja na to da dodavanje ivice ne pojeftinjuje put.</li>
        <li><b>Nula je dozvoljena</b> i ne kvari ništa.</li>
        <li><b>Nedostupan čvor</b> je <code>None</code>, a ne neki „veoma veliki broj“ koji bi kasnije mogao da se sabere i prekorači tip.</li></ul>`],
    ],
    frames(input) {
      const { from, to } = input, f = [], paths = allPaths(input);
      f.push({ say: `Broj na ivici je cena prelaska. Krećemo iz ${N(from)} i hoćemo u ${N(to)}. Cena puta je zbir brojeva na ivicama koje pređemo, a ivica važi u oba smera.`, st: { [from]: "active", [to]: "compare" } });
      if (from === to) {
        f.push({ answer: 0, st: { [from]: "found" }, say: `Start i cilj su isti čvor, pa je cena 0: ne prelazimo nijednu ivicu.` });
        return f;
      }
      if (!paths.length) {
        const d = distances(input), st = Object.fromEntries(d.map((x, v) => [v, Number.isFinite(x) ? "seen" : "idle"]));
        f.push({ st: { ...st, [to]: "compare" }, say: `Od ${N(from)} se može stići samo do osenčenih čvorova. Između njih i cilja nema nijedne ivice.` });
        f.push({ st: { ...st, [to]: "compare" }, answer: NO_PATH, say: `Odgovor je „nema puta“, a u Rustu <code>None</code>. To nije isto što i cena nula.` });
        return f;
      }
      const cheap = paths.reduce((a, b) => (b.cost < a.cost ? b : a)), short = paths.reduce((a, b) => (b.nodes.length < a.nodes.length || (b.nodes.length === a.nodes.length && b.cost < a.cost) ? b : a));
      const sum = (p) => { const w = weightsOf(input, p.nodes); return w.length > 1 ? `${w.join(" + ")} = ${p.cost}` : `${p.cost}`; };
      f.push({ path: short.nodes, look: "compare", note: sum(short), say: `Put sa <b>najmanje ivica</b>: ${arrows(short.nodes)}. Prelazi samo ${edgesWord(short.nodes.length - 1)}, i košta <code>${sum(short)}</code>.` });
      if (cheap.cost < short.cost) f.push({ path: cheap.nodes, look: "found", note: sum(cheap), say: `Put ${arrows(cheap.nodes)} ima ${edgesWord(cheap.nodes.length - 1)}, dakle više, a košta <code>${sum(cheap)}</code>. Jeftinije je ići okolo, jer se izbegavaju skupe ivice.` });
      f.push({ path: cheap.nodes, look: "seen", note: `puteva: ${paths.length}`, say: paths.length > 1 ? `Da li postoji i neki još jeftiniji? Između ${N(from)} i ${N(to)} ovde ima ${paths.length} različitih puteva. Isprobali bismo ih sve, ali taj broj sa veličinom grafa raste eksponencijalno.` : `Ovde postoji samo jedan put, pa je on i najjeftiniji. Čim ima grananja, broj puteva raste eksponencijalno.` });
      const near = neighbours(input)[from].reduce((a, b) => (b[1] < a[1] ? b : a));
      f.push({ st: { [from]: "seen", [near[0]]: "found" }, es: Object.fromEntries(neighbours(input)[from].map(([v]) => [key(from, v), v === near[0] ? "found" : "compare"])), note: `${name(near[0])}: ${near[1]}, konačno`, say: `Ipak, nešto znamo odmah. Najjeftinija ivica iz starta vodi u ${N(near[0])} i košta ${near[1]}. Svaki drugi put do ${N(near[0])} počinje ivicom koja nije jeftinija, a dalje se cena samo dodaje. Zato je <code>${near[1]}</code> <b>konačno</b>, i to bez ijednog isprobanog puta.` });
      f.push({ path: cheap.nodes, look: "found", note: sum(cheap), answer: cheap.cost, say: `Odgovor za ${N(to)} je <code>${cheap.cost}</code>. Dijkstra ponavlja upravo viđeno zaključivanje: uvek završi najbliži preostali čvor, pa kroz njega popravi susede.` });
      return f;
    },
    draw(f, input) {
      const look = f.path && f.look !== "seen" ? onPath(f.path, f.look) : { st: f.st ?? { [input.from]: "active", [input.to]: "compare" }, es: f.es ?? {} };
      const es = f.path ? { ...Object.fromEntries(input.edges.map(([a, b]) => [key(a, b), "dim"])), ...(f.look === "seen" ? {} : look.es) } : look.es;
      const m = graph(input, { st: look.st, es: f.look === "seen" ? {} : es });
      if (f.note) m.push(mark.text("note", W - 24, 338, f.note, { anchor: "end", cls: "strong", size: 18 }));
      return m;
    },
  };

  // ---------- zajednički obilazak; razlikuje se samo način izbora sledećeg čvora ----------
  function simulate(input, mode) {
    const { n, from, to } = input, adj = neighbours(input), dist = Array(n).fill(null), done = Array(n).fill(false), prev = Array(n).fill(null), f = [], useHeap = mode === "heap";
    let heap = [], id = 0, looked = 0, finished = 0, told = false;
    const snap = (o) => f.push({ dist: [...dist], done: [...done], prev: [...prev], heap: [...heap].sort((a, b) => a.d - b.d || a.v - b.v), looked, ...o });
    const push = (d, v) => heap.push({ d, v, id: id++ });
    dist[from] = 0;
    if (useHeap) push(0, from);
    snap({ hl: useHeap ? ["heap.push(Reverse((0, start)));"] : ["dist[start] = Some(0);"], say: useHeap
      ? `Do starta se stiže besplatno. U gomilu ide par „cena, čvor“: <code>(0, ${name(from)})</code>. Gomila ume samo jedno, ali brzo: da izbaci najmanji par.`
      : `Uz svaki čvor piše najjeftinija <b>dosad poznata</b> cena. Do starta je 0, a za ostale još ne znamo ništa (∞).` });
    for (;;) {
      let u, d;
      if (useHeap) {
        if (!heap.length) break;
        heap.sort((a, b) => a.d - b.d || a.v - b.v);
        const top = heap.shift();
        u = top.v; d = top.d;
        if (done[u]) {
          snap({ out: top, stale: true, hl: ["if done[u] {"], say: `Izlazi <code>(${d}, ${name(u)})</code>, ali ${N(u)} je već završen sa <code>${dist[u]}</code>. Ovo je <b>zastareo</b> unos, ostao iz vremena kad nismo znali za bolji put. Samo ga bacimo.` });
          continue;
        }
        done[u] = true; finished++;
        snap({ cur: u, out: top, hl: ["while let Some(Reverse((d, u))) = heap.pop() {", "done[u] = true;"], say: finished === 1
          ? `Izlazi najmanji par, <code>(${d}, ${name(u)})</code>. Cena ${d} za ${N(u)} je konačna.`
          : `Izlazi najmanji par, <code>(${d}, ${name(u)})</code>. ${finished === 2 ? `Svi ostali u gomili su bar toliko skupi, a svaki zaobilazak kroz njih cenu može samo da poveća. Zato je <code>${d}</code> za ${N(u)} <b>konačno</b>.` : `${N(u)} je završen sa cenom ${d}.`}` });
      } else {
        looked += n;
        const open = dist.map((x, v) => [x, v]).filter(([x, v]) => x !== null && !done[v]);
        if (!open.length) { snap({ scan: true, hl: ["let Some((d, u)) = next else {"], say: done.every(Boolean) ? `Još jedan pregled: svi čvorovi su završeni, pa petlja staje.` : `Još jedan pregled: preostali čvorovi imaju cenu ∞, dakle do njih ne vodi nijedan put. Petlja staje.` }); break; }
        [d, u] = open.reduce((a, b) => (b[0] < a[0] ? b : a));
        done[u] = true; finished++;
        snap({ cur: u, scan: true, hl: [".min();", "done[u] = true;"], say: finished === 1
          ? `Pregledamo <b>svih ${n}</b> čvorova i tražimo najmanju cenu među nezavršenim. To je ${N(u)} sa ${d}.`
          : `Opet pregledamo svih ${n}. Najmanju cenu među nezavršenim ima ${N(u)}: <code>${d}</code>. ${finished === 2 ? `Ona je <b>konačna</b>: svaki drugi put do ${N(u)} prošao bi kroz čvor koji je već sada bar toliko skup.` : ""}` });
      }
      const open = adj[u].filter(([v]) => !done[v]);
      for (const [v, w] of open) {
        const old = dist[v], nd = d + w, better = old === null || nd < old;
        if (better) { dist[v] = nd; prev[v] = u; if (useHeap) push(nd, v); }
        const stay = useHeap && better && old !== null;
        snap({ cur: u, edge: key(u, v), target: v, better, hl: useHeap ? (better ? ["dist[v] = Some(d + c);", "heap.push(Reverse((d + c, v)));"] : ["if dist[v].is_none_or(|old| d + c < old) {"]) : better ? ["dist[v] = Some(d + c);"] : ["if dist[v].is_none_or(|old| d + c < old) {"], say: old === null
          ? `Preko ${N(u)} do ${N(v)}: <code>${d} + ${w} = ${nd}</code>. Dosad nismo znali nijedan put, pa upisujemo ${nd}.`
          : better ? `Preko ${N(u)} do ${N(v)}: <code>${d} + ${w} = ${nd}</code>, jeftinije od dosadašnjih <code>${old}</code>. Popravljamo cenu.${stay ? (told ? " Stari par ostaje u gomili." : ` Stari par <code>(${old}, ${name(v)})</code> ostaje u gomili; vađenje iz sredine bi bilo skupo, pa ćemo ga preskočiti kad izađe.`) : ""}`
            : `Preko ${N(u)} do ${N(v)}: <code>${d} + ${w} = ${nd}</code>, a već znamo za <code>${old}</code>. ${nd === old ? "Isto je, pa nema šta da se menja." : "Ostaje stara, bolja cena."}` });
        if (stay) told = true;
      }
      if (!open.length && adj[u].length && finished > 1) snap({ cur: u, hl: ["done[u] = true;"], say: `Svi susedi čvora ${N(u)} su već završeni. Njihove cene su konačne, pa nema šta da se popravlja.` });
    }
    const path = dist[to] === null ? null : [to];
    if (path) while (prev[path[0]] !== null) path.unshift(prev[path[0]]);
    snap({ path, answer: dist[to] ?? NO_PATH, hl: [], say: path
      ? `Gotovo: do ${N(to)} se stiže za <code>${dist[to]}</code>${path.length > 1 ? `, putem ${arrows(path)}` : ""}. ${useHeap ? "Nijednom nismo pregledali sve čvorove: sledećeg je svaki put dala gomila." : `Za izbor sledećeg pogledali smo ukupno ${looked} polja, bez obzira na to koliko ivica graf ima.`}`
      : `Gotovo, a ${N(to)} je ostao na ∞: iz ${N(from)} se do njega ne može stići. Funkcija za njega vraća <code>None</code>.` });
    return f;
  }
  function drawRun(f, input) {
    const st = {}, es = {};
    for (let v = 0; v < input.n; v++) {
      st[v] = f.done[v] ? "seen" : f.dist[v] !== null ? "compare" : "idle";
      if (f.prev[v] !== null) es[key(v, f.prev[v])] = "active";
    }
    if (f.cur != null) st[f.cur] = "active";
    if (f.edge) es[f.edge] = f.better ? "found" : "compare";
    if (f.better) st[f.target] = "found";
    if (f.path) { const p = onPath(f.path, "found"); Object.assign(st, p.st); for (const k in es) es[k] = "idle"; Object.assign(es, p.es); }
    return graph(input, { st, es, dist: f.dist });
  }

  // ---------- 1. pregled svih čvorova ----------
  const scan = {
    id: "pregled", tab: "1. Pregled svih", name: "Pregled svih čvorova", file: "scan", title: "Dijkstra sa matricom: sledeći se traži pregledom svih", height: 430,
    time: "O(V²)", space: "O(V²)",
    lead: "Najbliži nezavršeni čvor nalazi tako što svaki put pregleda sve. Cene ivica drži u tabeli V × V. Jednostavno, i na gustom grafu teško da se može bolje.",
    pro: "Kratak kod; najbrže kad je skoro svako povezan sa svakim", con: "Pregleda sve čvorove u svakom koraku, pa na velikom retkom grafu radi uzalud",
    article: [
      ["Ideja: pohlepno, ali sa dokazom", `
        <p>Svaki čvor je u jednom od tri stanja: <b>završen</b> (cena mu je konačna), <b>viđen</b> (znamo neki put, možda ne najbolji) ili nepoznat. U svakom koraku uzmemo najjeftiniji viđeni, proglasimo ga završenim, i pogledamo da li se preko njega do suseda stiže jeftinije. To drugo se zove <b>popravka</b> ivice (<i>relaxation</i>).</p>`],
      ["Zašto je najjeftiniji viđeni konačan", `
        <p>Neka je to čvor <code>u</code> sa cenom <code>d</code>, i pretpostavimo da do njega postoji jeftiniji put. Taj put negde izlazi iz završenog dela grafa, i prvi čvor posle izlaska je neki viđeni, nazovimo ga <code>x</code>. Njegova cena je bar <code>d</code>, jer je <code>u</code> najjeftiniji. Od <code>x</code> do <code>u</code> cena može samo da poraste, jer negativnih ivica nema. Znači da ceo put košta bar <code>d</code>, pa nije jeftiniji.</p>
        <p>Ceo dokaz visi o jednoj pretpostavci. Sa negativnom ivicom rečenica „može samo da poraste“ ne važi, i algoritam tiho daje pogrešne brojeve.</p>`],
      ["Složenost", `
        <p><b>Vreme O(V²).</b> Najviše V puta biramo sledećeg, i svaki put pregledamo V čvorova, pa još red tabele sa V cena. Za 1.000 čvorova to je oko dva miliona pogleda, bilo da graf ima tri hiljade ivica ili pola miliona.</p>
        <p><b>Memorija O(V²)</b> za tabelu: 16 bajtova po polju, dakle 16 MB za 1.000 čvorova, a 1,6 GB za 10.000. Na velikom retkom grafu memorija nestane pre nego što vreme postane problem.</p>`],
      ["Kada je baš ovo pravi izbor", `
        <p>Kad je graf <b>gust</b>, to jest kad je skoro svako povezan sa svakim: tabela udaljenosti između gradova, na primer. Tada sve ivice ionako moraju da se pogledaju, a njih je oko V²/2, pa pregled čvorova ne dodaje ništa novo.</p>`],
      ["Detalji u Rustu", `
        <p>Izbor najbližeg je lanac iteratora: <code>filter</code> izbaci završene, <code>filter_map</code> izbaci one bez cene i složi par <code>(cena, čvor)</code>, a <code>min</code> uzme najmanji. Parovi se porede prvo po ceni, pa tek onda po broju čvora, zato cena mora da bude na prvom mestu.</p>
        <p><code>is_none_or</code> čita se doslovno: ili cene još nema, ili je nova manja. Bez nje bi se pisalo <code>match</code> sa dve grane koje rade isto.</p>`],
    ],
    frames: (input) => simulate(input, "scan"),
    draw(f, input) {
      const m = drawRun(f, input), w = 58, gap = 8;
      m.push(label("rl", 24, ROW + 25, "dist"));
      for (let v = 0; v < input.n; v++) m.push(mark.cell("r" + v, 90 + v * (w + gap), ROW, w, 36, f.dist[v] ?? "∞", { sub: name(v), size: 17, state: f.cur === v && f.scan ? "active" : f.scan && !f.done[v] ? "compare" : f.better && f.target === v ? "found" : f.done[v] ? "dim" : "idle" }));
      m.push(mark.text("looked", W - 24, ROW + 25, `pregledano: ${f.looked}`, { anchor: "end", cls: "strong", size: 15 }));
      return m;
    },
  };

  // ---------- 2. gomila ----------
  const heap = {
    id: "gomila", tab: "2. Gomila", name: "Gomila", file: "dijkstra", title: "Dijkstra sa gomilom: sledeći sam izlazi na vrh", height: 430,
    time: "O((V + E) log V)", space: "O(V + E)", best: true,
    lead: "Isto zaključivanje, ali viđeni čvorovi čekaju u gomili koja uvek prvo daje najjeftinijeg. Plaća se samo za ivice koje stvarno postoje.",
    pro: "Na retkim grafovima, kakvih je u praksi najviše, mnogo manje posla", con: "Na gustom grafu gomila je samo dodatni trošak",
    article: [
      ["Šta se promenilo", `
        <p>Redosled završavanja čvorova i dokaz da je tačan ostaju isti. Menja se samo odgovor na pitanje „ko je sledeći“. Umesto da pregledamo sve, čuvamo viđene u <b>gomili</b> (<i>heap</i>): ubacivanje i vađenje najmanjeg traju O(log V), jer se pri svakom popravlja samo jedna grana malog stabla.</p>
        <p>Uz to, cene ivica nisu u tabeli nego u spisku suseda, pa se za ivicu koja ne postoji ne troši ništa.</p>`],
      ["Zastareli unosi", `
        <p>Kad se cena čvora popravi, u gomili je već njegov stari, skuplji par. Pronaći ga i promeniti bilo bi sporo, a <code>BinaryHeap</code> to i ne ume. Zato samo ubacimo novi par. On izlazi pre starog, jer je manji, a kad kasnije naiđe stari, provera <code>if done[u]</code> ga odbaci.</p>
        <p>Bez te provere rezultat bi i dalje bio tačan, ali bi se ivice istog čvora pregledale više puta. To je greška koja se vidi samo na satu.</p>`],
      ["Složenost", `
        <p><b>Vreme O((V + E) log V).</b> U gomilu uđe najviše jedan par po pravcu ivice, a svako ubacivanje i vađenje je O(log V). Za 1.000 čvorova i 3.000 ivica to su desetine hiljada koraka, prema oko dva miliona kod pregleda svih.</p>
        <p><b>Memorija O(V + E)</b> za spisak suseda i gomilu.</p>
        <p>Za gust graf je E oko V²/2, pa račun daje O(V² log V), dakle <b>gore</b> od prvog rešenja. To nije greška u izvedbi, nego granica metode.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljen <code>Reverse</code>.</b> <code>BinaryHeap</code> daje <b>najveći</b> element. Bez okretanja bi se završavao najdalji čvor, i svi brojevi bi bili pogrešni.</li>
        <li><b>Završavanje pri ubacivanju.</b> U <a href="../bfs/index.html">BFS-u</a> čvor je rešen čim uđe u red. Ovde nije: jeftiniji put može da se pojavi dok čeka, pa se završava tek kad <b>izađe</b>.</li>
        <li><b>Negativna ivica.</b> Uzmimo strelice A→B sa cenom 4, A→C sa 5 i C→B sa −3. Čvor B se završi sa 4 pre nego što C dođe na red, a pravi odgovor je 2. Tada ide <a href="../bellman_ford/index.html">Bellman-Ford</a>.</li>
        <li><b>Decimalne cene.</b> <code>f64</code> ne može u gomilu, jer zbog vrednosti <code>NaN</code> nema potpun poredak. Cene se drže kao celi brojevi (pare, sekunde, metri) ili se uvodi omotač sa <code>total_cmp</code>.</li></ul>`],
      ["Detalji u Rustu", `
        <p>U gomili je par <code>(cena, čvor)</code> umotan u <code>Reverse</code>, tip čija je jedina uloga da okrene poređenje. Obrazac <code>while let Some(Reverse((d, u)))</code> odmah ga i odmota.</p>
        <p>Funkcija vraća samo cene. Ako treba i sam put, dodaje se niz <code>prev</code>, kao u pretrazi u širinu: pri svakoj popravci upiše se <code>prev[v] = Some(u)</code>. Animacija to radi da bi na kraju mogla da iscrta put.</p>`],
      ["Kad je potreban samo jedan cilj", `
        <p>Čim cilj izađe iz gomile, njegova cena je konačna, pa se može stati. Ako uz to postoji dobra procena preostalog puta, na primer vazdušna linija, dobija se A*: ista petlja u kojoj se čvorovi ređaju po „dosadašnja cena plus procena“. Koliko se time uštedi i kada procena pokvari put, pokazuje <a href="../astar/index.html"><b>A* search</b></a>.</p>`],
    ],
    frames: (input) => simulate(input, "heap"),
    draw(f, input) {
      const m = drawRun(f, input), X = 250, gap = 6, w = Math.min(66, (W - 24 - X) / Math.max(1, f.heap.length) - gap);
      const pair = ({ d, v }) => (w < 46 ? `${d}${name(v)}` : `${d}, ${name(v)}`);
      m.push(label("outL", 24, ROW + 25, "izašao"), label("heapL", 178, ROW + 25, "gomila"));
      if (f.out) m.push(mark.cell("h" + f.out.id, 88, ROW, 66, 36, `${f.out.d}, ${name(f.out.v)}`, { size: 15, state: f.stale ? "dim" : "active" }));
      f.heap.forEach((h, k) => m.push(mark.cell("h" + h.id, X + k * (w + gap), ROW, w, 36, pair(h), { size: w < 46 ? 12 : 15, state: f.done[h.v] || f.dist[h.v] < h.d ? "ghost" : f.better && h.v === f.target ? "found" : "compare", sub: f.dist[h.v] < h.d && w >= 60 ? "zastareo" : "" })));
      if (!f.heap.length) m.push(mark.text("heapE", X, ROW + 25, "prazna", { cls: "label", size: 14 }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj čvorova",
    layouts: [["redak", "redak graf (oko 3 ivice po čvoru)"], ["gust", "gust graf (svako sa svakim)"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, mereno dvaput. Nanosekunde važe za ovaj računar; bitni su odnosi. Merenje uključuje i pravljenje spiska suseda, odnosno tabele, jer oba rešenja dobijaju samo spisak ivica.",
    verdictTitle: "Izabrano: gomila",
    verdict(bench, num) {
      const s = at(bench.redak, 1000), big = at(bench.redak, 3000), tiny = at(bench.redak, 10), d = at(bench.gust, 100), db = at(bench.gust, 1000);
      const r = (x) => num(Math.round(x * 10) / 10);
      return `<p>Na retkom grafu sa 1.000 čvorova gomila traje ${num(Math.round(s.dijkstra / 1000))} µs, a pregled svih ${r(s.scan / 1e6)} ms, oko <b>${num(Math.round(s.scan / s.dijkstra))} puta</b> više. Na 3.000 čvorova razlika je već ${num(Math.round(big.scan / big.dijkstra))} puta. Stvarni grafovi, kao ulice, mreže i zavisnosti, gotovo uvek su retki.</p>
        <ul><li><b>Gde gubi, gust graf:</b> kad je svako povezan sa svakim, pregled svih je brži na svakoj izmerenoj veličini: ${r(d.dijkstra / d.scan)} puta na 100 čvorova, a na 1.000 skoro izjednačeno (${r(db.scan / 1e6)} prema ${r(db.dijkstra / 1e6)} ms).</li>
        <li><b>Gde gubi, mali graf:</b> na 10 čvorova pregled je ${r(tiny.dijkstra / tiny.scan)} puta brži. Na tridesetak su jednaki.</li>
        <li><b>Zašto ipak gomila:</b> na gustom grafu gubi malo, a na velikom retkom dobija desetine puta. I memorija joj raste sa brojem ivica, a ne sa kvadratom broja čvorova.</li></ul>`;
    },
    article: [
      ["Račun i merenje se ne slažu sasvim", `
        <p>Po računu bi gomila na gustom grafu trebalo da zaostaje sve više, jer je O(V² log V) prema O(V²). Merenje pokazuje suprotno: zaostatak se smanjuje. Dva su verovatna razloga. Prvo, cena se popravi mnogo ređe nego što se ivica pogleda, pa u gomilu uđe samo mali deo ivica. Drugo, tabela za 1.000 čvorova zauzima 16 MB i ne staje u brzu keš memoriju.</p>`],
      ["Ista petlja, tri algoritma", `
        <p>Pretraga u širinu, Dijkstra i A* razlikuju se samo po tome ko je sledeći:</p>
        <table><thead><tr><th>algoritam</th><th>sledeći je</th><th>kada</th></tr></thead><tbody>
        <tr><td><a href="../bfs/index.html">BFS</a></td><td>onaj ko najduže čeka</td><td>sve ivice vrede isto</td></tr>
        <tr><td>Dijkstra</td><td>najjeftiniji dosad</td><td>cene nisu negativne</td></tr>
        <tr><td><a href="../astar/index.html"><b>A*</b></a></td><td>najmanji zbir cene i procene do cilja</td><td>jedan cilj i dobra procena</td></tr></tbody></table>
        <p>Ako se u gomilu umesto cele cene puta stavi samo cena ivice, dobija se Primov algoritam, koji odgovara na drugo pitanje: kako najjeftinije povezati sva mesta. Vidi <a href="../kruskal/index.html#prim">Kruskal's algorithm</a>, na istom početnom grafu.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><a href="../bellman_ford/index.html">Bellman-Ford</a>.</b> Popravlja sve ivice V − 1 puta, O(V · E). Sporiji je, ali dozvoljava negativne cene i otkriva krug koji stalno pojeftinjuje. Pravi izbor čim negativne cene postoje.</li>
        <li><b><a href="../floyd_warshall/index.html">Floyd-Warshall</a>.</b> Najkraći putevi između svih parova, O(V³), u tri ugnežđene petlje.</li>
        <li><b>Pregled svih sa spiskom suseda.</b> Ista ideja kao prvo rešenje, sa manje memorije, ali i dalje O(V²).</li>
        <li><b>Gomila koja ume da smanji cenu unosa.</b> Nema zastarelih unosa, ali mora da pamti gde je koji čvor. U Rustu za to nema tipa u standardnoj biblioteci; napravljena je, i izmerena i na ovom algoritmu, na stranici <a href="../../data_structures/indexed_heap/index.html">Indexed heap</a>.</li><li><a href="../../rust_patterns/total_order/index.html"><b>Total order for floats</b></a>: poredak za cene koje nisu celi brojevi.</li></ul>`],
    ],
  };

  LC.start({
    title: "Dijkstra's algorithm", group: "Graphs",
    summary: "Najjeftiniji putevi od jednog čvora do svih ostalih kad cene nisu negativne: uvek završi najbliži preostali čvor.",
    input: {
      fields: [{ id: "edges", label: "ivice", size: 52 }, { id: "from", label: "start", size: 3 }, { id: "to", label: "cilj", size: 3 }],
      presets: [
        { label: "Zaobilazni put je jeftiniji", values: { edges: "A B 7, A C 2, B C 3, B D 4, C D 9, C E 6, D E 2, D F 6, E F 8, E G 12, F G 2", from: "A", to: "G" } },
        { label: "Sve cene su 1 (isto kao BFS)", values: { edges: "A B 1, A C 1, B D 1, C E 1, D E 1, D F 1, E G 1, F G 1", from: "A", to: "G" } },
        { label: "Nema puta", values: { edges: "A B 3, A C 4, B C 2, D E 1, D F 5", from: "A", to: "F" } },
        { label: "Ivice cene nula", values: { edges: "A B 5, A C 0, C E 0, B D 1, D E 0", from: "A", to: "B" } },
      ],
      parse({ edges, from, to }) {
        const letter = (s, what) => { const t = s.trim().toUpperCase(); if (!/^[A-G]$/.test(t)) throw new Error(`${what} mora biti jedno slovo od A do G.`); return NAMES.indexOf(t); };
        if (/[-−]\s*\d/.test(edges)) throw new Error("Cene ne smeju biti negativne: Dijkstra bi tiho dao pogrešan rezultat.");
        const have = new Set(), list = edges.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean).map((s) => {
          const m = /^([A-Ga-g])\s+([A-Ga-g])\s+(\d{1,2})$/.exec(s);
          if (!m) throw new Error(`„${s}“: ivica se piše kao „A B 4“, dva slova i cena do 99.`);
          const a = letter(m[1], "Čvor"), b = letter(m[2], "Čvor");
          if (a === b) throw new Error(`„${s}“: ivica ne može da vodi u isti čvor.`);
          if (have.has(key(a, b))) throw new Error(`Ivica ${name(a)}–${name(b)} je zadata dva puta.`);
          have.add(key(a, b));
          return [Math.min(a, b), Math.max(a, b), Number(m[3])];
        });
        if (!list.length || list.length > 12) throw new Error("Za prikaz treba između 1 i 12 ivica.");
        const s = letter(from, "Start"), t = letter(to, "Cilj");
        return { n: Math.max(s, t, ...list.flatMap(([a, b]) => [a, b])) + 1, edges: list, from: s, to: t };
      },
      // Za scripts/dev/build_algorithms.mjs: slučajni grafovi sa 2 do 7 čvorova, cene 0 do 9.
      random(rnd) {
        const n = 2 + Math.floor(rnd() * 6), edges = [], p = 0.2 + rnd() * 0.6;
        for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (rnd() < p) edges.push([a, b, Math.floor(rnd() * 10)]);
        return { n, edges, from: Math.floor(rnd() * n), to: Math.floor(rnd() * n) };
      },
      valid(input, ans) { const d = distances(input)[input.to]; return ans === (Number.isFinite(d) ? d : NO_PATH); },
    },
    scenes: [task, scan, heap],
    compare,
  });
})();
