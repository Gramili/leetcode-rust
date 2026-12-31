// Pretraga u širinu (BFS) i u dubinu (DFS): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const NO_PATH = "nema puta";
  const key = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  const edgesWord = (k) => `${k} ${k % 10 === 1 && k % 100 !== 11 ? "ivicu" : [2, 3, 4].includes(k % 10) && ![12, 13, 14].includes(k % 100) ? "ivice" : "ivica"}`;
  const code = (v) => `<code>${v}</code>`;
  const join = (a) => a.map(code).join(", ");
  const arrows = (p) => `<code>${p.join(" → ")}</code>`;

  const adjacency = ({ n, edges }) => {
    const adj = Array.from({ length: n }, () => []);
    for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); }
    return adj.map((list) => list.sort((x, y) => x - y));
  };
  // Nezavisna provera odgovora: n puta popravi sva rastojanja (Bellman-Ford sa težinama 1).
  function distances(input) {
    const best = Array(input.n).fill(Infinity);
    best[input.start] = 0;
    for (let k = 0; k < input.n; k++) for (const [a, b] of input.edges) { best[b] = Math.min(best[b], best[a] + 1); best[a] = Math.min(best[a], best[b] + 1); }
    return best;
  }
  function walkBack(prev, v) {
    const path = [v];
    while (prev[v] != null) { v = prev[v]; path.unshift(v); }
    return path;
  }

  // ---------- crtanje ----------
  // Kolona je rastojanje od starta, pa su slojevi vidljivi. Nedostupni čvorovi su u poslednjoj koloni.
  function layout(input) {
    const dist = distances(input), last = Math.max(...dist.filter(Number.isFinite)), lost = dist.some((d) => d === Infinity);
    const cols = Array.from({ length: last + 1 + (lost ? 1 : 0) }, () => []);
    dist.forEach((d, v) => cols[Number.isFinite(d) ? d : last + 1].push(v));
    const dx = cols.length > 1 ? Math.min(165, 600 / (cols.length - 1)) : 0, x0 = W / 2 - (dx * (cols.length - 1)) / 2, pos = [];
    let size = 42;
    cols.forEach((col, c) => {
      const k = col.length, dy = k > 1 ? Math.min(98, 215 / (k - 1)) : 0;
      if (k > 1) size = Math.min(size, dy - 5);
      // Blagi luk, da ivica unutar sloja ne prođe kroz treći čvor istog sloja.
      col.forEach((v, i) => { const t = k > 2 ? (2 * i) / (k - 1) - 1 : 1; pos[v] = { x: x0 + c * dx + 24 * (1 - t * t), y: 160 + (i - (k - 1) / 2) * dy }; });
    });
    return { pos, size, colX: cols.map((_, c) => x0 + c * dx), last, lost };
  }
  function graph(input, { st = {}, es = {}, layers = -1 }) {
    const { pos, size, colX, last, lost } = layout(input), m = [];
    colX.forEach((x, c) => {
      if (c <= last && c <= layers) m.push(mark.text("layer" + c, x, 24, c === 0 ? "sloj 0" : `sloj ${c}`, { anchor: "middle", cls: "label", size: 14 }));
      if (c > last && lost && layers > last) m.push(mark.text("layerX", x, 24, "bez veze", { anchor: "middle", cls: "label", size: 14 }));
    });
    for (const [a, b] of input.edges) {
      const p = pos[a], q = pos[b], an = Math.atan2(q.y - p.y, q.x - p.x), r = size / 2 + 2;
      m.push(mark.link("e" + key(a, b), p.x + r * Math.cos(an), p.y + r * Math.sin(an), q.x - r * Math.cos(an), q.y - r * Math.sin(an), { state: es[key(a, b)] ?? "idle" }));
    }
    pos.forEach((p, v) => {
      const role = [v === input.start ? "start" : "", v === input.target ? "cilj" : ""].filter(Boolean).join(" i ");
      m.push(mark.cell("n" + v, p.x - size / 2, p.y - size / 2, size, size, v, { round: true, size: 18, state: st[v] ?? "idle", sub: role }));
    });
    return m;
  }
  const onPath = (path, state = "found") => ({ st: Object.fromEntries(path.map((v) => [v, state])), es: Object.fromEntries(path.slice(1).map((v, i) => [key(path[i], v), state])) });
  const ROW1 = 318, ROW2 = 374, X0 = 116, CELL = 40;
  function row(prefix, y, name, items, x0 = X0) {
    const gap = 6, w = Math.min(CELL, (W - 24 - x0) / Math.max(1, items.length) - gap);
    const m = [mark.text(prefix + "L", 24, y + 24, name, { cls: "label", size: 14 })];
    items.forEach((it, k) => m.push(mark.cell(prefix + (it.id ?? it.v), x0 + k * (w + gap), y, w, 34, it.v, { size: w < 26 ? 12 : 17, state: it.state ?? "idle" })));
    if (!items.length) m.push(mark.text(prefix + "E", x0, y + 23, "prazno", { cls: "label", size: 14 }));
    return m;
  }

  // ---------- 0. zadatak ----------
  // Put koji nalazi DFS; isti koraci kao u dfs.rs.
  function dfsPath(input) {
    const adj = adjacency(input), seen = Array(input.n).fill(false), prev = Array(input.n).fill(null), stack = [[input.start, null]];
    while (stack.length) {
      const [u, from] = stack.pop();
      if (seen[u]) continue;
      seen[u] = true; prev[u] = from;
      if (u === input.target) return walkBack(prev, u);
      for (const v of [...adj[u]].reverse()) if (!seen[v]) stack.push([v, u]);
    }
    return null;
  }
  function bfsPath(input) {
    const adj = adjacency(input), seen = Array(input.n).fill(false), prev = Array(input.n).fill(null), queue = [input.start];
    seen[input.start] = true;
    for (const u of queue) {
      if (u === input.target) return walkBack(prev, u);
      for (const v of adj[u]) if (!seen[v]) { seen[v] = true; prev[v] = u; queue.push(v); }
    }
    return null;
  }

  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži: put sa najmanje ivica", height: 310,
    lead: "Dati su čvorovi i veze između njih, pa start i cilj. Nađi put od starta do cilja koji prelazi <b>najmanje ivica</b>, ili javi da put ne postoji.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Čvorovi mogu da budu stanice metroa, ljudi, stranice na sajtu ili stanja neke igre, a ivica kaže da se iz jednog može neposredno preći u drugi. Sve ivice <b>vrede isto</b>: zanima nas broj prelazaka, a ne njihova dužina.</p>
        <p>Funkcija dobija graf kao spisak suseda (<code>graph[u]</code> su čvorovi vezani za <code>u</code>) i vraća ceo put, redom od starta do cilja, ili <code>None</code>.</p>
        <pre>start 0, cilj 7  →  Some([0, 2, 5, 7])     3 ivice
start 0, cilj 8  →  None                   puta nema</pre>`],
      ["Put i najkraći put nisu isto pitanje", `
        <p>„Može li se uopšte stići?“ ume da odgovori svaki obilazak grafa. „Koliko najmanje koraka treba?“ ume samo onaj koji čvorove posećuje pravim redom. U animaciji su na istom grafu prikazana dva ispravna puta, od kojih je jedan više nego duplo duži.</p>`],
      ["Zapažanje na kom sve počiva", `
        <p>Zamisli kamen bačen u vodu kod starta. Talas prvo dotakne sve što je udaljeno jednu ivicu, pa sve što je udaljeno dve, i tako redom. <b>Trenutak u kom talas prvi put dotakne čvor jeste njegovo najkraće rastojanje.</b> Na crtežu su čvorovi zato složeni u kolone, po jednu za svaki talas.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Broje se ivice, ne čvorovi.</b> Put kroz četiri čvora ima tri ivice.</li>
        <li><b>Krugovi.</b> Graf nije stablo. Ako se ne pamti gde smo bili, pretraga se vrti zauvek.</li>
        <li><b>Start može da bude cilj.</b> Put je tada samo taj čvor, sa nula ivica.</li>
        <li><b>Cilj može da bude u odvojenom delu grafa.</b> To se ne vidi unapred, nego tek kad se iscrpi sve što je dostupno.</li>
        <li><b>Najkraćih puteva može da bude više.</b> Dovoljan je bilo koji od njih.</li></ul>`],
    ],
    frames(input) {
      const { start, target, n, edges } = input, dist = distances(input), k = dist[target], f = [], good = bfsPath(input), long = dfsPath(input);
      f.push({ say: `Graf ima ${n} čvorova i ${edges.length} ${edges.length === 1 ? "ivicu" : "ivica"}. Svaka ivica vredi isto i može da se pređe u oba smera.` });
      f.push({ st: { [start]: "active", [target]: "compare" }, say: start === target ? `Start i cilj su isti čvor, ${code(start)}. Već smo tu, pa je put dugačak nula ivica.` : `Krećemo iz ${code(start)}, a cilj je ${code(target)}. Sa koliko najmanje prelazaka se stiže?` });
      if (long && long.length > good.length) f.push({ path: long, detour: true, say: `Jedan ispravan put: ${arrows(long)}, ukupno ${edgesWord(long.length - 1)}. Svaki korak ide postojećom ivicom i stiže do cilja. Ali da li mora tako daleko?` });
      const reach = dist.map((d, v) => [d, v]).filter(([d]) => Number.isFinite(d));
      const last = Number.isFinite(k) ? k : Math.max(...reach.map(([d]) => d));
      for (let d = 1; d <= last; d++) f.push({ layers: d, st: Object.fromEntries(reach.filter(([x]) => x <= d).map(([x, v]) => [v, x === d ? "active" : "seen"])), say: d === 1
        ? `Pustimo talas iz starta. Jednom ivicom stiže do: ${join(reach.filter(([x]) => x === 1).map(([, v]) => v))}. To je <b>sloj 1</b>.`
        : `Iz sloja ${d - 1}, još jednom ivicom, stiže do: ${join(reach.filter(([x]) => x === d).map(([, v]) => v))}. Niko od njih nije mogao da bude dotaknut ranije.${d === k ? ` Među njima je cilj.` : ""}` });
      if (good) f.push({ path: good, layers: k, answer: k, say: k === 0 ? `Odgovor je put od samo jednog čvora, sa 0 ivica.` : `Talas je cilj dotakao u sloju ${k}, pa kraćeg puta od ${edgesWord(k)} nema. Jedan takav je ${arrows(good)}${long.length > good.length ? `, umesto ranijih ${edgesWord(long.length - 1)}` : ""}.` });
      else f.push({ layers: last + 1, st: { ...Object.fromEntries(reach.map(([, v]) => [v, "seen"])), [target]: "compare" }, answer: NO_PATH, say: `Talas više nema gde da se širi, a ${code(target)} nije dotaknut: nalazi se u odvojenom delu grafa. Odgovor je <code>None</code>, puta nema.` });
      return f;
    },
    draw: (f, input) => graph(input, { layers: f.layers ?? -1, st: f.st, ...(f.path ? onPath(f.path, f.detour ? "compare" : "found") : {}) }),
  };

  // ---------- 1. pretraga u dubinu ----------
  const dfs = {
    id: "dfs", tab: "1. U dubinu (DFS)", name: "Pretraga u dubinu", file: "dfs", title: "Pretraga u dubinu: nađe put, ali ne najkraći", height: 420,
    time: "O(V + E)", space: "O(V + E)",
    lead: "Čvorove koji čekaju drži na <b>steku</b>, pa uvek nastavlja od poslednjeg dodatog. Tako ide niz jednu granu do kraja, i cilj nađe na prvom putu koji ga slučajno dodirne.",
    pro: "Dobra kad je pitanje samo da li put postoji, ili kad treba obići sve", con: "Ne rešava ovaj zadatak: nađeni put može da bude mnogo duži od najkraćeg",
    article: [
      ["Ideja", `
        <p>Iz svakog čvora idemo dalje dok god ima kuda. Kad zapnemo, vratimo se do poslednjeg raskršća sa neisprobanim skretanjem. Stek to radi sam od sebe: poslednje dodato skretanje prvo izlazi.</p>`],
      ["Zašto ovo ne rešava zadatak", `
        <p>Put koji DFS vrati je ispravan, svaki korak ide postojećom ivicom. Ali on čvorove ne obilazi po udaljenosti od starta, nego po tome gde ga je grana odvela. Zato do cilja može da dođe zaobilazno, a da kraći put nije ni pogledao.</p>
        <p>Nije spas ni da se „uzme najkraći od svih puteva“. Za to bi posećeni čvorovi morali da se otključaju pri povratku, a broj puteva raste eksponencijalno. U potpunom grafu sa samo 15 čvorova ima ih preko deset milijardi između dva čvora.</p>`],
      ["Složenost", `
        <p><b>Vreme O(V + E)</b>, gde je V broj čvorova, a E broj ivica. Svaki čvor se obradi jednom, a svaka ivica pogleda najviše dvaput, po jednom sa svakog kraja. Isto kao kod drugog rešenja: razlika <b>nije</b> u brzini nego u odgovoru.</p>
        <p><b>Memorija O(V + E).</b> Isti čvor može na steku da čeka više puta, jer ga stavlja svaki neposećeni sused. Na crtežu se vidi isti broj u dva polja.</p>`],
      ["Za šta DFS jeste pravi izbor", `
        <ul><li><b>Da li je cilj uopšte dostupan?</b> Tu dužina puta nije važna.</li>
        <li><b>Krugovi u zavisnostima</b> i redosled prevođenja modula (topološko uređenje): važno je ko je čiji predak, a to DFS prirodno zna.</li>
        <li><b>Povezani delovi grafa</b>, mostovi, lavirinti.</li>
        <li><b>Stabla</b>, gde između dva čvora postoji samo jedan put, pa je svaki i najkraći.</li></ul>`],
      ["Detalji u Rustu", `
        <p>DFS se često piše rekurzivno, i tada je kraći. Ali na grafu u obliku dugačkog lanca dubina poziva je jednaka broju čvorova, i program se sruši zbog prepunjenog stack-a. Sopstveni <code>Vec</code> kao stek to izbegava, jer se nalazi na heap-u.</p>
        <p>Na steku je par <code>(čvor, odakle)</code>, a <code>prev</code> se upisuje tek pri vađenju. Da se upisuje pri stavljanju, kasniji sused bi pregazio zapis čvora koji već čeka, i put unazad ne bi odgovarao obilasku.</p>`],
    ],
    frames(input) {
      const { n, start, target } = input, adj = adjacency(input), best = distances(input)[target], visited = Array(n).fill(false), prev = Array(n).fill(null), f = [], done = [];
      let next = 0, stack = [{ v: start, from: null, id: next++ }], doubled = false;
      const snap = (o) => f.push({ stack: stack.map((s) => ({ ...s })), done: [...done], prev: [...prev], ...o });
      snap({ hl: ["let mut stack = vec![(start, None)];"], say: `Na steku čeka samo start, ${code(start)}. Sa steka se uvek uzima <b>poslednji</b> stavljeni, na crtežu krajnji desni.` });
      while (stack.length) {
        const { v: u, from } = stack.pop();
        if (visited[u]) {
          snap({ cur: u, hl: ["if visited[u] {"], say: `${code(u)} je na stek bio stavljen više puta i već smo ga obišli drugim putem. Preskačemo ga.` });
          continue;
        }
        visited[u] = true; prev[u] = from; done.push(u);
        if (u === target) {
          const path = walkBack(prev, u), k = path.length - 1;
          snap({ cur: u, path, detour: k > best, answer: k, hl: ["if u == end {", "path.reverse();"], say: k > best
            ? `Stigli smo do cilja i stajemo: ${arrows(path)}, ${edgesWord(k)}. Put je ispravan, ali <b>nije najkraći</b>: postoji i put sa ${edgesWord(best)}. DFS to ne može da zna, jer tamo nije ni pogledao.`
            : k === 0 ? `Start je ujedno i cilj, pa je put dugačak 0 ivica.` : `Stigli smo do cilja: ${arrows(path)}, ${edgesWord(k)}. Ovde je to i najkraći put, ali <b>slučajno</b>: sa drugim redosledom suseda ne bi morao da bude.` });
          return f;
        }
        snap({ cur: u, hl: ["visited[u] = true;", "prev[u] = from;"], say: from === null ? `Skidamo ${code(u)} i označavamo ga kao posećen, da se u krugu ne bismo vrteli zauvek.` : `Sa vrha skidamo ${code(u)}, u koji se dolazi iz ${code(from)}. ${done.length === 3 ? "Primeti da nastavljamo istom granom, iako su ostali susedi starta bliži." : `Put do njega sada ima ${edgesWord(walkBack(prev, u).length - 1)}.`}` });
        const add = [...adj[u]].reverse().filter((v) => !visited[v]);
        const again = add.filter((v) => stack.some((s) => s.v === v));
        const first = next;
        add.forEach((v) => stack.push({ v, from: u, id: next++ }));
        if (add.length) snap({ cur: u, first, hl: ["stack.push((v, Some(u)));"], say: `${add.length === 1 ? `Na stek ide jedini neposećeni sused, ${code(add[0])}` : `Na stek idu neposećeni susedi: ${join(add)}`}. ${done.length === 1 ? "Stavljamo ih unazad, pa je na vrhu onaj sa najmanjim brojem. " : ""}${again.length && !doubled ? `${code(again[0])} je već čekao, pa sada stoji dvaput; važiće onaj koji se prvi skine.` : add.length > 1 ? `Sledeći je onaj na vrhu, ${code(add.at(-1))}.` : ""}` });
        else snap({ cur: u, hl: ["if !visited[v] {"], say: `${code(u)} nema neposećenih suseda. Ova grana je gotova, pa se vraćamo na ono što još čeka na steku.` });
        if (again.length) doubled = true;
      }
      snap({ answer: NO_PATH, hl: ["while let Some((u, from)) = stack.pop() {"], say: `Stek je prazan, a ${code(target)} nismo sreli. Obišli smo sve što je iz starta dostupno, pa puta nema. Na pitanje „da li put postoji“ DFS odgovara pouzdano.` });
      return f;
    },
    draw(f, input) {
      const st = {}, es = {};
      f.stack.forEach(({ v }) => { st[v] = "compare"; });
      f.done.forEach((v) => { st[v] = "seen"; if (f.prev[v] != null) es[key(v, f.prev[v])] = "active"; });
      if (f.cur != null) st[f.cur] = "active";
      const look = f.path ? onPath(f.path, f.detour ? "compare" : "found") : { st, es };
      return [...graph(input, f.path ? { st: { ...st, ...look.st }, es: { ...es, ...look.es } } : look),
        ...row("s", ROW1, "stek (vrh →)", f.stack.map((s) => ({ ...s, state: s.id >= f.first ? "compare" : "idle" })), 130),
        ...row("d", ROW2, "obišli redom", f.done.map((v) => ({ v, state: v === f.cur ? "active" : "seen" })), 130)];
    },
  };

  // ---------- 2. pretraga u širinu ----------
  const bfs = {
    id: "bfs", tab: "2. U širinu (BFS)", name: "Pretraga u širinu", file: "bfs", title: "Pretraga u širinu: sloj po sloj", height: 420,
    time: "O(V + E)", space: "O(V)", best: true,
    lead: "Skoro isti kod, samo čvorovi čekaju u <b>redu</b> umesto na steku. Ko je pre ušao, pre izlazi, pa se graf obilazi po slojevima i prvi dolazak do cilja je najkraći.",
    pro: "Prvi nađeni put je sigurno najkraći", con: "Radi samo kad sve ivice vrede isto; u redu ume da čeka ceo sloj grafa",
    article: [
      ["Ideja: red umesto steka", `
        <p>Uporedi dva koda: obe petlje vade čvor, provere da li je cilj i dodaju susede. Razlika je odakle se vadi. Sa steka izlazi najnoviji, pa se ide u dubinu. Iz reda izlazi <b>najstariji</b>, a najstariji je uvek najbliži startu.</p>`],
      ["Zašto je prvi put i najkraći", `
        <p>U redu se u svakom trenutku nalaze čvorovi iz najviše dva sloja: prvo ostatak sloja <code>d</code>, pa iza njega već nađeni iz sloja <code>d + 1</code>. Na početku je to samo start. Kad iz reda izađe čvor iz sloja <code>d</code>, on na <b>kraj</b> dodaje susede iz sloja <code>d + 1</code>, pa se poredak ne kvari.</p>
        <p>Zato niko iz sloja <code>d + 1</code> ne dolazi na red pre celog sloja <code>d</code>. Kad bi do nekog čvora postojao kraći put od nađenog, njegov prethodnik bi bio u ranijem sloju, i dodao bi ga ranije.</p>`],
      ["Kada označiti čvor", `
        <p>Čim <b>uđe</b> u red, a ne kad izađe. Dok čvor čeka, i drugi njegovi susedi dolaze na red; ako nije označen, svaki će ga dodati ponovo. Odgovor bi i dalje bio tačan, ali u gustom grafu red naraste do broja ivica, a ne čvorova. To je najčešća greška u ovom kodu, i ne otkriva je nijedan test, nego tek spor program.</p>`],
      ["Kako se dobije ceo put", `
        <p><code>prev[v]</code> pamti iz kog čvora smo <code>v</code> prvi put ugledali. Od cilja se tim zapisima ide unazad do starta, pa se spisak okrene. Pamti se po jedan broj za svaki čvor, umesto da se sa svakim čvorom u redu nosi ceo dotadašnji put, što bi bilo O(V²) memorije.</p>`],
      ["Složenost", `
        <p><b>Vreme O(V + E).</b> Svaki čvor uđe u red najviše jednom, a svaka ivica se pogleda najviše dvaput.</p>
        <p><b>Memorija O(V)</b>: dva niza i red. Kod grafa u kom svako ima mnogo suseda, jedan sloj može da bude skoro ceo graf.</p>`],
      ["Zamke", `
        <ul><li><b>Ivice različite dužine.</b> BFS broji ivice, a ne kilometre. Tri kratke ulice mogu biti brže od dve dugačke, i tada treba <a href="../dijkstra/index.html">Dijkstrin algoritam</a>.</li>
        <li><b><code>Vec::remove(0)</code> umesto reda.</b> Vađenje sa početka niza pomera sve ostale, pa posao postaje O(V²). Za to postoji <code>VecDeque</code>.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>VecDeque</code> je niz savijen u krug: <code>push_back</code> i <code>pop_front</code> su O(1), bez pomeranja ostalih. <code>while let Some(u) = queue.pop_front()</code> spaja vađenje i proveru da li je red prazan u jedan korak.</p>
        <p><code>prev</code> je <code>Vec&lt;Option&lt;usize&gt;&gt;</code>: start nema prethodnika, i to je <code>None</code>, a ne izmišljen broj koji bi neko mogao da upotrebi kao indeks.</p>`],
      ["Graf koji se ne vidi", `
        <p>Spisak suseda ne mora da postoji unapred. U slagalici je čvor raspored pločica, a susedi su rasporedi posle jednog poteza; računaju se kad zatrebaju. Isti kod tada daje najmanji broj poteza.</p>`],
    ],
    frames(input) {
      const { n, start, target } = input, adj = adjacency(input), dist = distances(input), seen = Array(n).fill(false), prev = Array(n).fill(null), f = [], done = [], queue = [start];
      let layer = 0, told = false;
      seen[start] = true;
      const snap = (o) => f.push({ queue: [...queue], done: [...done], prev: [...prev], layer, ...o });
      snap({ hl: ["seen[start] = true;", "queue.push_back(start);"], say: `U redu čeka samo start, ${code(start)}. Iz reda se uvek uzima <b>prvi</b>, onaj koji najduže čeka; na crtežu krajnji levi.` });
      while (queue.length) {
        const u = queue.shift(), jump = dist[u] > layer;
        layer = dist[u];
        done.push(u);
        if (u === target) {
          const path = walkBack(prev, u), k = path.length - 1, d = dfsPath(input).length - 1;
          snap({ cur: u, path, answer: k, hl: ["if u == end {", "path.reverse();"], say: k === 0 ? `Start je ujedno i cilj, pa je put dugačak 0 ivica.` : `Na red je došao cilj. Po zapisima „odakle“ vratimo se do starta: ${arrows(path)}, ${edgesWord(k)}. Kraćeg nema, jer su svi bliži čvorovi obrađeni pre njega.${d > k ? ` DFS je na istom grafu našao put sa ${edgesWord(d)}.` : ""}` });
          return f;
        }
        snap({ cur: u, hl: ["while let Some(u) = queue.pop_front() {"], say: u === start ? `Uzimamo ${code(u)}. Nije cilj, pa gledamo njegove susede.` : jump ? `Sloj ${layer - 1} je gotov. Sa ${code(u)} počinje <b>sloj ${layer}</b>: svi koji su od starta udaljeni ${edgesWord(layer)}.` : `Sledeći u redu je ${code(u)}, i dalje sloj ${layer}. ${queue.some((v) => dist[v] > layer) ? `Oni iz sloja ${layer + 1} čekaju iza njega.` : ""}` });
        const add = adj[u].filter((v) => !seen[v]), old = adj[u].filter((v) => seen[v] && v !== prev[u]), waiting = old.filter((v) => queue.includes(v));
        add.forEach((v) => { seen[v] = true; prev[v] = u; queue.push(v); });
        const skip = waiting.length && !told ? ` ${code(waiting[0])} preskačemo: već čeka u redu, jer ga je pre dodao ${prev[waiting[0]] === null ? "početak" : code(prev[waiting[0]])}. Da ga ne označavamo pri ulasku, sada bi ušao drugi put.` : "";
        if (waiting.length) told = true;
        if (add.length) snap({ cur: u, fresh: add, hl: ["seen[v] = true;", "prev[v] = Some(u);", "queue.push_back(v);"], say: `Na <b>kraj</b> reda ${add.length === 1 ? "ide" : "idu"} ${join(add)}${u === start ? ". Odmah se označava da su viđeni, i pamti se da se do njih došlo iz starta." : `, kao sloj ${layer + 1}.`}${add.includes(target) ? ` Cilj je viđen, ali i on čeka na svoj red.` : ""}${skip}` });
        else snap({ cur: u, skipped: old, hl: ["if !seen[v] {"], say: `${code(u)} nema novih suseda: ${adj[u].length ? "sve ih je već neko ranije dodao, i to putem koji nije duži" : "ni sa kim nije povezan"}.${skip}` });
      }
      snap({ answer: NO_PATH, lost: true, hl: ["while let Some(u) = queue.pop_front() {"], say: `Red je prazan, a ${code(target)} nije došao na red. Sve što se iz starta može dosegnuti je obiđeno, pa puta nema i funkcija vraća <code>None</code>.` });
      return f;
    },
    draw(f, input) {
      const st = {}, es = {};
      f.prev.forEach((p, v) => { if (p != null) es[key(p, v)] = "active"; });
      f.queue.forEach((v) => { st[v] = "compare"; });
      f.done.forEach((v) => { st[v] = "seen"; });
      if (f.cur != null) { st[f.cur] = "active"; f.skipped?.forEach((v) => { es[key(v, f.cur)] = "compare"; }); }
      const look = f.path ? onPath(f.path) : { st, es }, dist = distances(input);
      // Natpis sloja ostaje čim je viđen prvi čvor iz njega.
      const layers = Math.max(f.layer, ...[...f.queue, ...f.done].map((v) => dist[v])) + (f.lost ? 1 : 0);
      return [...graph(input, { st: { ...st, ...look.st }, es: { ...es, ...look.es }, layers }),
        ...row("q", ROW1, "red (← izlaz)", f.queue.map((v) => ({ v, state: f.fresh?.includes(v) ? "compare" : "idle" })), 130),
        ...row("d", ROW2, "obišli redom", f.done.map((v) => ({ v, state: v === f.cur ? "active" : "seen" })), 130)];
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj čvorova",
    layouts: [["slucajan", "slučajan graf"], ["mreza", "mreža polja"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, mereno dvaput. Nanosekunde važe za ovaj računar; bitni su odnosi. Prosek za 64 slučajna para čvorova, ista za oba. Slučajan graf ima prosečno 6 suseda po čvoru, a u mreži je svako polje vezano za gornje, donje, levo i desno.",
    verdictTitle: "Izabrano: pretraga u širinu",
    verdict(bench, num) {
      const r = at(bench.slucajan, 100000), g = at(bench.mreza, 100000), gs = at(bench.mreza, 1000);
      const len = (x) => num(Math.round(x));
      return `<p>Ovde ne odlučuje brzina, nego <b>tačnost</b>: zadatak traži najkraći put, a DFS ga ne garantuje. Koliko greši, vidi se na većem grafu:</p>
        <table><thead><tr><th>graf</th><th>prosečan put, DFS</th><th>prosečan put, BFS</th></tr></thead><tbody>
        <tr><td>slučajan, 100.000 čvorova</td><td>${len(r.dfs_len)} ivica</td><td><b>${num(r.bfs_len)}</b></td></tr>
        <tr><td>mreža, oko 1.000 polja</td><td>${len(gs.dfs_len)} ivica</td><td><b>${len(gs.bfs_len)}</b></td></tr>
        <tr><td>mreža, oko 100.000 polja</td><td>${len(g.dfs_len)} ivica</td><td><b>${len(g.bfs_len)}</b></td></tr></tbody></table>
        <ul><li><b>Brzina je istog reda:</b> na slučajnom grafu sa 100.000 čvorova BFS je ${num(Math.round((r.dfs / r.bfs) * 10) / 10)} puta brži.</li>
        <li><b>Gde BFS gubi:</b> na velikoj mreži je ${num(Math.round((g.bfs / g.dfs) * 10) / 10)} puta sporiji od DFS-a (${num(Math.round(g.bfs / 1e5) / 10)} prema ${num(Math.round(g.dfs / 1e5) / 10)} ms). Ako te zanima samo da li put postoji, DFS je tamo bolji izbor.</li></ul>`;
    },
    article: [
      ["Zašto su DFS putevi tako dugački", `
        <p>DFS se vraća tek kad zapne, a u velikom povezanom grafu retko zapinje: skoro uvek postoji neki neposećen sused. Zato jedna grana prođe kroz ogroman deo grafa pre nego što slučajno naleti na cilj. U slučajnom grafu sa 100.000 čvorova prosečan put prođe kroz oko 40 % svih čvorova, a najkraći ima manje od sedam ivica.</p>`],
      ["Mali svet", `
        <p>U slučajnom grafu rastojanja jedva rastu: sa 1.000 na 100.000 čvorova prosečan najkraći put ode sa 4 na manje od 7 ivica. Svaki sloj je nekoliko puta veći od prethodnog, pa ih ne treba mnogo. To je isti razlog zbog kog se kaže da smo svi povezani preko šest poznanika. U mreži polja to ne važi: susedi su samo okolo, pa rastojanje raste kao koren iz broja polja.</p>`],
      ["Kada uzeti koje", `
        <table><thead><tr><th>pitanje</th><th>izbor</th></tr></thead><tbody>
        <tr><td>najmanji broj koraka, poteza, prelazaka</td><td>BFS</td></tr>
        <tr><td>svi na udaljenosti do k</td><td>BFS, stani posle sloja k</td></tr>
        <tr><td>da li put postoji, povezani delovi</td><td>bilo koje</td></tr>
        <tr><td>krug u zavisnostima, redosled poslova</td><td><a href="../dfs/index.html">DFS</a></td></tr>
        <tr><td>ivice imaju različite cene</td><td><a href="../dijkstra/index.html">Dijkstra</a></td></tr></tbody></table>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Dvosmerni BFS.</b> Širi talase i od starta i od cilja dok se ne sretnu. Kad se slojevi brzo šire, obiđe daleko manje čvorova, ali cilj mora da bude poznat i ivice moraju da se mogu pratiti unazad.</li>
        <li><b>DFS sa sve većom dozvoljenom dubinom.</b> Nalazi najkraći put uz malo memorije, po cenu ponovljenog posla. Koristi se kad stanja ima previše da bi se pamtila.</li>
        <li><b>0-1 BFS.</b> Kad ivice koštaju 0 ili 1: jeftine idu na početak reda, a ostale na kraj.</li>
        <li><b>Najveći protok.</b> BFS tamo iznova traži najkraći put kroz mrežu cevi, dok više ne može da prođe ništa: <a href="../max_flow/index.html"><b>Max flow</b></a>.</li></ul>`],
    ],
  };

  const EDGES = "0-1, 0-2, 1-3, 2-5, 2-6, 3-4, 4-5, 5-7, 6-7";
  LC.start({
    title: "Breadth-first search", group: "Graphs",
    summary: "Najkraći put u grafu u kom sve ivice vrede isto: obilazi čvorove sloj po sloj, pa je prvi dolazak do cilja i najkraći.",
    input: {
      fields: [
        { id: "n", label: "čvorova", size: 3 }, { id: "edges", label: "ivice", size: 40 },
        { id: "start", label: "start", size: 3 }, { id: "target", label: "cilj", size: 3 },
      ],
      presets: [
        { label: "DFS zaluta, BFS ne", values: { n: "9", edges: EDGES, start: "0", target: "7" } },
        { label: "Nema puta", values: { n: "9", edges: EDGES, start: "0", target: "8" } },
        { label: "Krug od osam", values: { n: "8", edges: "0-1, 1-2, 2-3, 3-4, 4-5, 5-6, 6-7, 0-7", start: "0", target: "6" } },
        { label: "Stablo (jedan put)", values: { n: "7", edges: "0-1, 0-2, 1-3, 1-4, 2-5, 2-6", start: "3", target: "6" } },
        { label: "Start je cilj", values: { n: "9", edges: EDGES, start: "3", target: "3" } },
      ],
      parse({ n, edges, start, target }) {
        const int = (s, name) => { if (!/^\d+$/.test(s.trim())) throw new Error(`${name} mora biti ceo broj.`); return Number(s.trim()); };
        const count = int(n, "Broj čvorova");
        if (count < 1 || count > 9) throw new Error("Za prikaz treba između 1 i 9 čvorova.");
        const have = new Set(), list = [];
        for (const part of edges.split(/[\s,;]+/).filter(Boolean)) {
          const m = /^(\d+)[-–](\d+)$/.exec(part);
          if (!m) throw new Error(`„${part}“: ivica se piše kao a-b, na primer 0-3.`);
          const a = Math.min(m[1], m[2]), b = Math.max(m[1], m[2]);
          if (b >= count) throw new Error(`Ivica ${part}: čvorovi idu od 0 do ${count - 1}.`);
          if (a === b) throw new Error(`Ivica ${part} vodi u isti čvor.`);
          if (!have.has(key(a, b))) { have.add(key(a, b)); list.push([a, b]); }
        }
        const s = int(start, "Start"), t = int(target, "Cilj");
        if (s >= count || t >= count) throw new Error(`Start i cilj moraju biti od 0 do ${count - 1}.`);
        return { n: count, edges: list, start: s, target: t };
      },
      // Za scripts/dev/build_algorithms.mjs: slučajni grafovi, od retkih do gustih.
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 9), edges = [], p = 0.1 + rnd() * 0.5;
        for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (rnd() < p) edges.push([a, b]);
        return { n, edges, start: Math.floor(rnd() * n), target: Math.floor(rnd() * n) };
      },
      // DFS sme da vrati duži put, ali mora da bude stvaran i da postoji baš kad put postoji.
      valid(input, ans, scene) {
        const best = distances(input)[input.target];
        if (best === Infinity) return ans === NO_PATH;
        if (scene.id !== "dfs") return ans === best;
        const path = dfs.frames(input).at(-1).path, adj = adjacency(input);
        return ans === path.length - 1 && ans >= best && path[0] === input.start && path.at(-1) === input.target && path.slice(1).every((v, i) => adj[path[i]].includes(v));
      },
    },
    scenes: [task, dfs, bfs],
    compare,
  });
})();
