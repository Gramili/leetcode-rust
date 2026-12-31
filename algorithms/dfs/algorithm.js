// Pretraga u dubinu (DFS) u usmerenom grafu: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (v) => `<code>${v}</code>`;
  const join = (a) => a.map(code).join(", ");
  const arrows = (p) => `<code>${p.join(" → ")}</code>`;
  // Raspored se piše bez strelica, da se ne pomeša sa putem kroz graf.
  const listed = (p) => `<code>${p.join(" ")}</code>`;
  const key = (a, b) => `${a}>${b}`;
  const arrow = ([a, b]) => `<code>${a} → ${b}</code>`;
  const plural = (k, one, few, many) => (k % 10 === 1 && k % 100 !== 11 ? one : [2, 3, 4].includes(k % 10) && ![12, 13, 14].includes(k % 100) ? few : many);
  const cycleText = (c) => `krug: ${[...c, c[0]].join(" → ")}`;

  const next = ({ n, edges }) => {
    const adj = Array.from({ length: n }, () => []);
    for (const [a, b] of edges) adj[a].push(b);
    return adj.map((list) => list.sort((x, y) => x - y));
  };
  /** Strelice koje u datom rasporedu ne idu sleva udesno. */
  const wrong = (input, order) => input.edges.filter(([a, b]) => order.indexOf(a) > order.indexOf(b));
  // Nezavisna provera da li redosled postoji: skidaj čvorove u koje ništa ne ulazi.
  function possible({ n, edges }) {
    let left = Array.from({ length: n }, (_, v) => v);
    for (;;) {
      const free = left.filter((v) => !edges.some(([a, b]) => b === v && left.includes(a)));
      if (!free.length) return !left.length;
      left = left.filter((v) => !free.includes(v));
    }
  }

  // Ceo obilazak kao spisak događaja; koriste ga sve scene sem prve. Staje na krugu, osim ako je `through`.
  function walk(input, through = false) {
    const adj = next(input), enter = Array(input.n).fill(0), leave = Array(input.n).fill(0), path = [], done = [], events = [];
    let clock = 0, cycle = null;
    const visit = (u, from) => {
      enter[u] = ++clock; path.push(u);
      events.push({ type: "enter", u, from, time: clock });
      for (const v of adj[u]) {
        if (!enter[v]) visit(v, u);
        else if (!leave[v]) {
          events.push({ type: "back", u, v });
          if (!through) cycle = path.slice(path.indexOf(v));
        } else events.push({ type: enter[u] < enter[v] ? "forward" : "cross", u, v });
        if (cycle) return;
      }
      leave[u] = ++clock; path.pop(); done.push(u);
      events.push({ type: "leave", u, time: clock });
    };
    for (let r = 0; r < input.n && !cycle; r++) if (!enter[r]) visit(r, null);
    return { events, enter, leave, cycle, order: cycle ? null : [...done].reverse() };
  }
  function widthOrder(input) {
    const adj = next(input), seen = Array(input.n).fill(false), out = [];
    for (let r = 0; r < input.n; r++) {
      if (seen[r]) continue;
      const queue = [r]; seen[r] = true;
      for (const u of queue) { out.push(u); for (const v of adj[u]) if (!seen[v]) { seen[v] = true; queue.push(v); } }
    }
    return out;
  }
  // Običan stek: skini čvor, pa stavi sve njegove susede. Vraća red skidanja.
  function plainOrder(input) {
    const adj = next(input), seen = Array(input.n).fill(false), out = [];
    for (let r = 0; r < input.n; r++) {
      const stack = [r];
      while (stack.length) { const u = stack.pop(); if (!seen[u]) { seen[u] = true; out.push(u); stack.push(...[...adj[u]].reverse()); } }
    }
    return out;
  }

  // ---------- crtanje ----------
  // Mesta su izabrana tako da nijedna moguća strelica ne prođe preko tuđeg čvora.
  const POS = [[44, 28], [136, 229], [339, 56], [244, 250], [348, 120], [491, 214], [708, 28], [617, 150], [40, 145]];
  const R = 19;
  const all = (list, state) => Object.fromEntries(list.map((v) => [v, state]));
  const along = (p, state) => Object.fromEntries(p.slice(1).map((v, i) => [key(p[i], v), state]));
  function graph(input, { st = {}, es = {} } = {}) {
    const m = [], have = new Set(input.edges.map(([a, b]) => key(a, b)));
    for (const [a, b] of input.edges) {
      const [x1, y1] = POS[a], [x2, y2] = POS[b], len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      // Dve suprotne strelice idu jedna pored druge.
      const s = have.has(key(b, a)) ? 5 : 0, dx = -uy * s, dy = ux * s;
      m.push(mark.link("e" + key(a, b), x1 + ux * (R + 2) + dx, y1 + uy * (R + 2) + dy, x2 - ux * (R + 4) + dx, y2 - uy * (R + 4) + dy, { arrow: true, state: es[key(a, b)] ?? "idle" }));
    }
    for (let v = 0; v < input.n; v++) m.push(mark.cell("n" + v, POS[v][0] - R, POS[v][1] - R, 2 * R, 2 * R, v, { round: true, size: 18, state: st[v] ?? "idle" }));
    return m;
  }
  const label = (k, y, text) => mark.text(k, 24, y, text, { cls: "label", size: 14 });
  const note = (y, text) => (text ? [mark.text("note", W - 24, y, text, { anchor: "end", cls: "strong", size: 14 })] : []);
  function row(prefix, y, name, items, { w = 54, gap = 8, empty = "prazno" } = {}) {
    const m = [label(prefix + "L", y - 10, name)];
    items.forEach((it, k) => m.push(mark.cell(prefix + (it.id ?? it.v), 24 + (it.at ?? k) * (w + gap), y, w, 32, it.text ?? it.v, { size: 16, state: it.state ?? "idle", sub: it.sub ?? "" })));
    if (!items.length) m.push(mark.text(prefix + "E", 24, y + 21, empty, { cls: "label", size: 14 }));
    return m;
  }
  /** Mesta u redosledu: prvi završen zauzima poslednje, pa se čita sleva udesno. */
  const slots = (input, done, y, fresh, name = "redosled (puni se zdesna)") => row("o", y, name, [
    ...Array.from({ length: input.n - done.length }, (_, i) => ({ id: "slot" + i, text: "", state: "ghost", at: i })),
    ...done.map((v, i) => ({ v, at: input.n - 1 - i, state: v === fresh ? "found" : "seen" })),
  ]);
  const cycleRow = (cycle, y) => row("c", y, "krug", [...cycle, cycle[0]].map((v, i) => ({ id: `c${i}`, text: v, state: "compare" })));
  const ROW1 = 312, ROW2 = 390;

  // ---------- 0. zadatak ----------
  const AX = 46, STEP = 80, AY = 366;
  function line(input, order, shift = 0) {
    const x = (v) => AX + (shift + order.indexOf(v)) * STEP + 22, has = input.edges.filter(([a, b]) => order.includes(a) && order.includes(b));
    return [...has.map(([a, b]) => mark.arc("a" + key(a, b), x(a), x(b), AY - 4, { state: x(a) < x(b) ? "found" : "compare" })),
      ...order.map((v) => mark.cell("l" + v, x(v) - 22, AY, 44, 32, v, { size: 17, state: "idle" }))];
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži: sve strelice udesno, ili krug", height: 430,
    lead: "Strelica <code>a → b</code> znači da <code>a</code> mora pre <code>b</code>. Poređaj čvorove u jedan red tako da <b>svaka strelica ide sleva udesno</b>. Ako to ne može, pokaži krug koji smeta.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Čvorovi su poslovi, a strelica kaže koji posao čeka koji: prvo migracija, pa servis; prvo biblioteka, pa program koji je koristi. Funkcija dobija graf kao spisak suseda (<code>graph[u]</code> su čvorovi u koje iz <code>u</code> vodi strelica) i vraća jedno od dvoje:</p>
        <pre>0→1, 0→2, 1→2        →  Ok([0, 1, 2])
0→1, 1→2, 2→1        →  Err([1, 2])      1 čeka 2, a 2 čeka 1</pre>
        <p>Ispravnih redosleda obično ima više, i dovoljan je bilo koji. Kad ga nema, sama reč „ne može“ malo pomaže: onome ko ispravlja zavisnosti treba <b>koji</b> poslovi čekaju jedni druge.</p>`],
      ["Isti graf, drugo pitanje", `
        <p>Čvorovi i veze početnog primera su isti kao na strani <a href="../bfs/index.html">Breadth-first search</a>, samo što veze sada imaju smer. Tamo se pita koliko je nešto <b>daleko</b>, i na to odgovara red čekanja. Ovde se pita ko je <b>iza</b> koga, a udaljenost o tome ne govori ništa: 5 je od 0 udaljen dva koraka, a 4 tri, pa ipak 4 mora pre 5.</p>`],
      ["Zapažanje na kom sve počiva", `
        <p>Kreni bilo odakle i idi strelicama dok god možeš. Ako nema kruga, put se negde završi, u čvoru iz kog ništa ne izlazi. On nikome ne smeta, pa <b>sme na sam kraj</b>. Skloni ga i ponovi: sledeći čvor iza kog je sve već smešteno ide odmah levo od njega.</p>
        <p>To je tačno ono što radi pretraga u dubinu. Iz čvora <b>izlazi</b> tek kad je izašla iz svih do kojih se iz njega stiže. Ako čvorove zapisuje pri izlasku, zapis je traženi redosled, samo naopako.</p>`],
      ["Kada redosleda nema", `
        <p>Ako strelica vodi u čvor koji je još <b>na putu</b> kojim se upravo ide, put od njega do nas i ta strelica zajedno čine krug. U krugu niko ne može da bude prvi: svako čeka nekog drugog, i na kraju samog sebe.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Graf ne mora da bude u jednom komadu.</b> Iz čvora 0 se ne stiže u 8, a i on mora u redosled. I krug može da bude baš u delu do kog se iz nule ne stiže.</li>
        <li><b>Dva puta do istog čvora nisu krug.</b> U 5 se stiže i preko 4 i preko 2. To je dozvoljeno, i na tome padaju mnoge prve verzije ovog koda.</li>
        <li><b>Strelica u samog sebe</b> je krug od jednog čvora. Kod ga prepoznaje; na crtežu nije podržan.</li>
        <li><b>Brojevi čvorova ne znače ništa.</b> Redosled 0, 1, 2… je ispravan samo slučajno.</li></ul>`],
    ],
    frames(input) {
      const { n, edges } = input, adj = next(input), f = [], { cycle, order } = walk(input);
      const bad = (o) => { const w = wrong(input, o); return { order: o, es: all(w.map(([a, b]) => key(a, b)), "compare"), count: w.length }; };
      const say = (b, why) => (b.count ? `${why} ${b.count === 1 ? "Strelica" : "Strelice"} ${wrong(input, b.order).map(arrow).join(", ")} ${b.count === 1 ? "ide" : "idu"} <b>ulevo</b>, dakle neko bi radio pre onoga koga čeka.` : `${why} Ovde je taj raspored slučajno ispravan; sa drugim brojevima ili strelicama ne bi bio.`);
      f.push({ say: `Čvorova: ${n}, strelica: ${edges.length}. Strelica od a ka b znači da a mora <b>pre</b> b. Treba nam jedan red u kom su svi, a nijedna strelica ne ide unazad.` });
      const numbers = bad(Array.from({ length: n }, (_, v) => v));
      f.push({ ...numbers, name: "po brojevima", say: say(numbers, "Najprostije: poređaj po brojevima.") });
      const wide = bad(widthOrder(input));
      f.push({ ...wide, name: "redom kojim obilazi BFS", say: say(wide, "Onda po udaljenosti, redom kojim bi ih obišla pretraga u širinu.") + (wide.count ? " Biti bliže početku ne znači biti ranije." : "") });
      if (cycle) {
        f.push({ st: all(cycle, "active"), es: along(cycle, "active"), name: "put", row: cycle, say: `Kreni od ${code(cycle[0])} i idi strelicama: ${arrows(cycle)}. Svako na tom putu mora pre onih posle sebe.` });
        f.push({ st: all(cycle, "compare"), es: along([...cycle, cycle[0]], "compare"), name: "krug", row: [...cycle, cycle[0]], answer: cycleText(cycle), say: `Ali iz ${code(cycle.at(-1))} strelica vodi nazad u ${code(cycle[0])}, koji je <b>još na putu</b>. Zato ${code(cycle[0])} čeka samog sebe, i redosleda nema ni u jednom rasporedu. Odgovor je sam krug.` });
        return f;
      }
      const start = adj.findIndex((l) => l.length);
      if (start >= 0) {
        const path = [start];
        while (adj[path.at(-1)].length) path.push(adj[path.at(-1)][0]);
        const placed = [path.at(-1)];
        f.push({ st: { ...all(path, "active"), [placed[0]]: "found" }, es: along(path, "active"), tail: [...placed], name: "sa kraja", say: `Priđimo sa drugog kraja. Od ${code(start)} idemo strelicama dok može: ${arrows(path)}. Iz ${code(placed[0])} ništa ne izlazi, pa on nikome ne mora da prethodi. <b>Sme na sam kraj.</b>` });
        let i = path.length - 2;
        while (i >= 0 && adj[path[i]].every((v) => placed.includes(v))) placed.unshift(path[i--]);
        if (placed.length > 1) f.push({ st: { ...all(path, "active"), ...all(placed, "found") }, es: along(path, "active"), tail: [...placed], name: "sa kraja", say: `Vraćamo se unazad. Iza ${code(placed.at(-2))} je samo ono što je već smešteno, pa staje odmah levo.${placed.length > 2 ? ` Isto važi redom za ${join(placed.slice(0, -2).reverse())}.` : ""} Svaka strelica koju tako dodamo mora da ide udesno, jer joj je cilj već tamo.` });
        if (i >= 0) {
          const miss = adj[path[i]].filter((v) => !placed.includes(v));
          f.push({ st: { ...all(placed, "found"), [path[i]]: "compare", ...all(miss, "active") }, es: all(miss.map((v) => key(path[i], v)), "compare"), tail: [...placed], name: "sa kraja", say: `${code(path[i])} <b>još ne sme</b>: iz njega strelica vodi i u ${join(miss)}, a to još nije smešteno. Čvor je završen tek kad su završeni <b>svi</b> do kojih se iz njega stiže. Zato prvo tamo.` });
        }
      }
      f.push({ st: all(order, "found"), order, done: true, name: "redosled završavanja, obrnut", answer: order.join(" "), say: `Kad se tako obiđe sve, raspored je ${listed(order)}, i ${edges.length ? "nijedna strelica ne ide ulevo" : "nema strelice koja bi smetala"}. To je redosled <b>završavanja</b>, pročitan od poslednjeg ka prvom.` });
      return f;
    },
    draw(f, input) {
      const m = graph(input, { st: f.st, es: f.es });
      if (f.name) m.push(label("name", 420, f.name));
      if (f.order) m.push(...line(input, f.order), ...(f.done ? [] : note(420, f.count ? `${f.count} ${plural(f.count, "strelica ide", "strelice idu", "strelica ide")} ulevo` : "slučajno ispravno")));
      if (f.tail) m.push(...line(input, f.tail, input.n - f.tail.length));
      f.row?.forEach((v, i) => m.push(mark.cell("k" + i, 24 + i * 70, AY, 44, 32, v, { size: 17, state: f.answer ? "compare" : "active" })));
      return m;
    },
  };

  // ---------- 1. iz svakog čvora ----------
  const reach = {
    id: "iz-svakog", tab: "1. Iz svakog čvora", name: "Iz svakog čvora", file: "reach", title: "Iz svakog čvora: prebroj sve što je iza njega", height: 446,
    time: "O(V · (V + E))", space: "O(V)",
    lead: "Za svaki čvor krene nova pretraga i prebroji dokle se iz njega stiže. Ko ima više čvorova iza sebe, ide ranije. Ko stigne do samog sebe, u krugu je.",
    pro: "Dovoljne su dve boje i običan stek; tačno i lako za proveru", con: "Isti deo grafa pregleda iznova iz svakog čvora",
    article: [
      ["Ideja", `
        <p>Ako strelica vodi iz <code>u</code> u <code>v</code>, onda je iza <code>u</code> sve što je iza <code>v</code>, i još sam <code>v</code>. Broj čvorova iza <code>u</code> je dakle <b>veći bar za jedan</b>. Dovoljno je prebrojati, pa poređati od najvećeg broja ka najmanjem.</p>`],
      ["Zašto je tačno", `
        <p>Prethodna rečenica važi pod jednim uslovom: da <code>u</code> nije i sam iza <code>v</code>. Kad jeste, to je krug, a njega ova pretraga nađe sama, jer se od <code>u</code> vrati u <code>u</code>. Bez kruga svaka strelica ide od većeg broja ka manjem, dakle udesno. Čvorovi sa istim brojem nisu povezani nijednim putem, pa je svejedno koji je od njih prvi.</p>`],
      ["Zašto su ovde dovoljne dve boje", `
        <p>Pitanje je svaki put samo „da li se vraćam na <b>polazak</b>?“, a polazak je jedan i poznat. Viđen čvor koji nije polazak znači samo da do njega vode dva puta. Ako iza njega postoji neki krug u kom polazak nije, ova pretraga ga neće ni primetiti. Naći će ga kad krene iz nekog njegovog člana.</p>
        <p>Kad se čvorovi boje <b>jednom za sve polaske</b>, kao u sledeća dva rešenja, to više ne prolazi i potrebna je treća boja.</p>`],
      ["I običan stek je dovoljan", `
        <p>Ovde nije važno kojim redom se čvorovi obilaze, nego samo koliko ih ima. Zato se svi susedi smeju odjednom staviti na stek. Umesto steka bi radio i red, dakle pretraga u širinu. Sledeća rešenja traže redosled završavanja, i tu običan stek više ne daje tačan odgovor.</p>`],
      ["Složenost", `
        <p><b>Vreme O(V · (V + E)).</b> Na lancu od 10.000 čvorova iza prvog ih je 9.999, iza drugog 9.998, i tako redom: ukupno oko 50 miliona koraka za posao koji se može uraditi u 10.000.</p>
        <p><b>Memorija O(V)</b> za boje, zapise odakle se došlo i stek. Niz boja je jedan i briše se pre svakog polaska; već to brisanje je V · V upisa.</p>`],
      ["Detalji u Rustu", `
        <p><code>sort_by_key</code> sa ključem <code>Reverse(...)</code> ređa opadajuće bez pisanja poređenja. Sortiranje je stabilno, pa čvorovi sa istim brojem ostaju po rastućem rednom broju i rezultat je uvek isti.</p>
        <p>Ako treba znati i <i>koji</i> su čvorovi iza kog (tranzitivno zatvaranje), ovaj oblik ima smisla: sam odgovor tada ima do V² parova, pa se kvadratni posao ionako ne može izbeći.</p>`],
    ],
    frames(input) {
      const { n } = input, adj = next(input), f = [], counts = [];
      let detailed = false, told = false, again = false;
      const before = new Set();
      const snap = (o) => f.push({ counts: [...counts], stack: [], ...o });
      snap({ hl: ["for origin in 0..n {"], say: `Za svaki čvor pitamo koliko ih je iza njega, to jest do koliko se stiže strelicama. Ko ima više iza sebe, mora ranije.` });
      for (let o = 0; o < n; o++) {
        const seen = Array(n).fill(false), prev = {}, stack = [o], slow = !detailed && adj[o].length > 0;
        let count = 0;
        detailed ||= slow;
        const reached = () => seen.flatMap((s, v) => (s ? [v] : []));
        if (slow) snap({ o, stack: [...stack], hl: ["let mut stack = vec![origin];"], say: `Polazimo iz ${code(o)}. Boje su samo dve, viđen i neviđen, a susedi čekaju na običnom steku.` });
        while (stack.length) {
          const u = stack.pop(), fresh = [], old = [];
          for (const v of adj[u]) {
            if (v === o) {
              const cycle = [u];
              while (cycle[0] !== o) cycle.unshift(prev[cycle[0]]);
              snap({ o, cycle, reached: reached(), answer: cycleText(cycle), hl: ["if v == origin {", "return Err(cycle);"], say: `Iz ${code(o)} smo stigli do ${code(u)}, a odatle strelica vodi nazad u ${code(o)}. <b>Polazak čeka samog sebe</b>, i to je krug: ${arrows([...cycle, o])}. Redosleda nema.${o > 0 && counts.some((c) => c > 0) ? " Raniji polasci ga nisu prijavili, jer oni sami nisu u njemu." : ""}` });
              return f;
            }
            if (seen[v]) old.push(v); else { seen[v] = true; prev[v] = u; count++; stack.push(v); fresh.push(v); }
          }
          if (slow) {
            const first = old.length && !told;
            snap({ o, u, count, stack: [...stack], reached: reached(), es: { ...all(fresh.map((v) => key(u, v)), "active"), ...all(old.map((v) => key(u, v)), "compare") }, hl: fresh.length ? ["count += 1;", "stack.push(v);"] : ["while let Some(u) = stack.pop() {"],
              say: `${u === o ? `Skidamo ${code(u)}.` : `Sa vrha skidamo ${code(u)}.`} ${fresh.length ? `Novi iza njega: ${join(fresh)}.` : old.length ? "" : "Iz njega ništa ne izlazi."}${first ? ` ${code(old[0])} je već viđen, i to <b>nije krug</b>: do njega samo vode dva puta. Krug bi bio tek povratak na polazak.` : old.length ? ` ${code(old[0])} je već viđen, ne brojimo ga ponovo.` : ""}` });
            if (first) told = true;
          }
        }
        counts.push(count);
        snap({ o, reached: reached(), fresh: o, hl: ["behind.push(count);"], say: count
          ? `Iza ${code(o)} ${plural(count, "je", "su", "je")} ${count} ${plural(count, "čvor", "čvora", "čvorova")}: ${join(reached())}.${!slow && !again && reached().some((v) => before.has(v)) ? (again = true, " Sve je to pregledano <b>iznova</b>: nova pretraga ne zna šta su ranije našle.") : ""}`
          : `Iz ${code(o)} ništa ne izlazi, pa iza njega nema nikoga: 0.` });
        reached().forEach((v) => before.add(v));
      }
      const order = Array.from({ length: n }, (_, v) => v).sort((a, b) => counts[b] - counts[a]);
      snap({ order, answer: order.join(" "), hl: ["order.sort_by_key(|&v| Reverse(behind[v]));"], say: `Poređamo po broju, od najvećeg: ${listed(order)}. Svaka strelica ide od većeg broja ka manjem, dakle udesno. Tačno je, ali je isti kraj grafa pregledan više puta.` });
      return f;
    },
    draw(f, input) {
      const st = { ...all(f.reached ?? [], "seen"), ...all(f.stack, "compare") };
      if (f.o != null) st[f.o] = "found";
      if (f.u != null && f.u !== f.o) st[f.u] = "active";
      let es = f.es ?? {};
      if (f.cycle) { Object.assign(st, all(f.cycle, "compare")); es = along([...f.cycle, f.cycle[0]], "compare"); }
      if (f.order) Object.assign(st, all(f.order, "found"));
      const counted = (f.order ?? f.counts.map((_, v) => v)).map((v) => ({ v, text: f.counts[v], sub: `čvor ${v}`, state: f.order || v === f.fresh ? "found" : "idle" }));
      return [...graph(input, { st, es }),
        ...(f.cycle ? cycleRow(f.cycle, ROW1) : row("s", ROW1, "stek (vrh je desno)", f.stack.map((v) => ({ v, state: "compare" })))),
        ...note(ROW1 - 10, f.u != null ? `iza čvora ${f.o} dosad: ${f.count}` : ""),
        ...row("r", ROW2, f.order ? "koliko ih je iza, poređano" : "koliko ih je iza", counted, { empty: "još ništa" })];
    },
  };

  // ---------- 2. rekurzivno ----------
  /** Zajedničko stanje crteža posle svakog događaja: boje, vrste strelica i završeni. */
  function tracker(input) {
    const st = {}, es = {}, path = [], done = [], log = [], read = Array(input.n).fill(0);
    return {
      st, es, path, done, log, read,
      apply(e) {
        if (path.length) st[path.at(-1)] = "compare";
        if (e.type === "enter") {
          if (e.from !== null) { es[key(e.from, e.u)] = "active"; read[e.from]++; }
          path.push(e.u); log.push({ u: e.u, open: true, time: e.time });
        } else if (e.type === "leave") {
          path.pop(); done.push(e.u); st[e.u] = "seen"; log.push({ u: e.u, open: false, time: e.time });
        } else { read[e.u]++; es[key(e.u, e.v)] = e.type === "back" ? "compare" : "ghost"; }
        if (path.length) st[path.at(-1)] = "active";
      },
      copy: () => ({ st: { ...st }, es: { ...es }, path: [...path], done: [...done], log: log.map((x) => ({ ...x })), read: [...read] }),
    };
  }
  const logRow = (log, look = () => null) => [label("tL", ROW1 - 10, "ulasci i izlasci"),
    ...log.map((x, i) => mark.cell(`t${x.u}${x.open ? "i" : "o"}`, 24 + i * 39.5, ROW1, 35, 32, x.open ? `(${x.u}` : `${x.u})`, { size: 16, sub: x.time, state: look(x) ?? (x.open ? "idle" : "seen") }))];

  const recursive = {
    id: "rekurzivno", tab: "2. Rekurzivno", name: "Rekurzivno, tri boje", file: "recursive", title: "Rekurzivno: zapiši čvor kad iz njega izlaziš", height: 446,
    time: "O(V + E)", space: "O(V), na stack-u programa",
    lead: "Svaki čvor se obiđe samo jednom, a boja kaže gde je: <b>nov</b>, <b>na putu</b> ili <b>završen</b>. Zapisuje se pri izlasku. Strelica ka čvoru koji je na putu je krug.",
    pro: "Kod čita skoro kao opis algoritma", con: "Dubina poziva je dužina puta, pa dugačak lanac sruši program",
    article: [
      ["Ideja: važan je izlazak, a ne ulazak", `
        <p>Pretraga u dubinu kroz svaki čvor prođe dvaput: kad u njega uđe i kad iz njega izađe. Između ta dva trenutka obiđe sve do čega se odatle stiže, a što još nije obišla. Na pitanje „ko je iza mene“ odgovor se zna tek na izlasku, i zato se čvor baš tada zapisuje.</p>
        <p>Pretraga u širinu taj drugi trenutak nema. Kad čvor izađe iz reda, njegovi susedi tek staju u red, i niko se ne vraća da kaže da je sve iza njega gotovo.</p>`],
      ["Zašto je redosled tačan", `
        <p>Uzmimo strelicu <code>u → v</code> i trenutak kad je čitamo, dok smo u <code>u</code>. Za <code>v</code> postoje tačno tri mogućnosti:</p>
        <ul><li><b>nov</b>: u njega ulazimo odmah, a vraćamo se tek kad je završen. Dakle, <code>v</code> je završen pre <code>u</code>.</li>
        <li><b>završen</b>: već je zapisan, a <code>u</code> još nije. Kruga ovde nema: da se iz <code>v</code> stiže do <code>u</code>, to bi se videlo dok je <code>v</code> bio na putu.</li>
        <li><b>na putu</b>: od <code>v</code> se stiglo do <code>u</code>, pa je ovo krug i redosleda nema.</li></ul>
        <p>Kad kruga nema, kraj strelice je uvek zapisan pre njenog početka. Okrenut zapis zato ima sve strelice udesno.</p>`],
      ["Zašto dve boje nisu dovoljne", `
        <p>Najčešća greška je jedan niz <code>visited</code> i zaključak „već viđen, dakle krug“. Već četiri čvora ga obaraju: <code>0→1, 0→2, 1→3, 2→3</code>. U 3 se stiže dvaput, a kruga nema. Takav oblik (dijamant) je u stvarnim zavisnostima sasvim običan: dva modula koriste istu biblioteku.</p>
        <p>Razlika između „viđen“ i „na putu“ je cela poenta. Početni primer to pokazuje kod strelice <code>2 → 5</code>.</p>
        <p>Ni skidanje oznake pri povratku, bez treće boje, nije dobra popravka. Odgovor je tada tačan, ali se završeni delovi obilaze iznova kroz svaki put koji do njih vodi. U nizu od 30 spojenih dijamanata takvih puteva ima 2³⁰, preko milijardu.</p>`],
      ["Zašto se kreće iz svakog čvora", `
        <p>Iz čvora 0 se u početnom primeru ne stiže do 8. Spoljna petlja kreće iz svakog koji je još nov. Ne mora da se bira „pravi“ početak: ako se krene iz sredine, taj deo se završi ranije, i stane desno od svega što ga čeka.</p>`],
      ["DFS ne daje najkraći put", `
        <p>U početnom primeru pretraga u 6 uđe preko <code>0 → 1 → 3 → 4 → 5 → 7 → 6</code>, dakle posle šest strelica, a postoji i put <code>0 → 2 → 6</code> sa dve. Put od polaska do čvora je samo prvi na koji se naišlo. Kad se pita koliko je nešto daleko, na redu je <a href="../bfs/index.html">pretraga u širinu</a>.</p>`],
      ["Dubina rekurzije", `
        <p>Svaki čvor na putu je jedan nezavršen poziv. Na lancu od 100.000 čvorova to je 100.000 ugnežđenih poziva, a stack programa je obično 8 MB, u nitima koje pravi Rust samo 2 MB. Kad se potroši, program se gasi, i to ne može da se uhvati kao greška. Izmerena granica je u „Poređenju“.</p>
        <p>Zato rekurzija ide tamo gde je dubina poznata i mala: sintaksno stablo, folderi, zavisnosti modula jednog projekta.</p>`],
      ["Složenost", `
        <p><b>Vreme O(V + E)</b>: u svaki čvor se uđe jednom, i svaka strelica se pročita jednom. Za 10.000 čvorova i 30.000 strelica to je 40.000 koraka, dok prethodno rešenje kreće iz svakog čvora iznova.</p>
        <p><b>Memorija O(V)</b> za boje, put i zapis, plus po jedan okvir poziva za svaki čvor na putu.</p>`],
      ["Detalji u Rustu", `
        <p><code>enum Color</code> umesto brojeva 0, 1, 2: <code>match</code> mora da obradi sve tri boje, pa prevodilac ne dozvoljava da se jedna zaboravi.</p>
        <p>Vrednost <code>Err(krug)</code> znakom <code>?</code> prolazi kroz sve otvorene pozive pravo do početka. Red <code>let graph = self.graph;</code> izgleda suvišno, ali bez njega bi petlja držala pozajmljen <code>self</code>, i poziv <code>self.visit(v)</code> u njoj se ne bi preveo.</p>
        <p><code>path</code> služi samo da bi se krug mogao ispisati. Ako je dovoljan odgovor da ili ne, boje su dovoljne.</p>`],
      ["Gde se isto vidi na zadatku", `
        <p>Zadatak <a href="../../problems/leetcode_0207_course_schedule/index.html#tri-boje">207. Course Schedule</a> pita samo da li krug postoji, a <a href="../../problems/leetcode_0210_course_schedule_2/index.html#zavrsni-red">210. Course Schedule II</a> traži redosled. Tamo je i Kanov algoritam, koji do istog redosleda dolazi sa suprotne strane. O pojmu govori <a href="../../concepts/dfs-sa-tri-boje.html">DFS sa tri boje</a>.</p>`],
    ],
    frames(input) {
      const { events, cycle, order, enter, leave } = walk(input), t = tracker(input), adj = next(input), f = [];
      const told = {};
      const once = (name) => !told[name] && (told[name] = true);
      const steps = (a, b) => { let seen = new Set([a]), k = 0; while (!seen.has(b)) { seen = new Set([...seen].flatMap((x) => [x, ...adj[x]])); k++; } return k; };
      const far = (p) => steps(p[0], p.at(-1)) < p.length - 1;
      f.push({ ...t.copy(), hl: ["color: vec![Color::New; n],"], say: `Svi čvorovi su <b>novi</b>. Pratimo kad u koji ulazimo i kad iz njega izlazimo; redosled se puni zdesna, jer prvi završen ide na kraj.` });
      for (const e of events) {
        t.apply(e);
        const s = t.copy(), { u, v } = e;
        if (e.type === "enter") f.push({ ...s, hl: ["self.color[u] = Color::OnPath;", e.from === null ? "walk.visit(root)?;" : "Color::New => self.visit(v)?,"], say: e.from === null
          ? (once("root") ? `Ulazimo u ${code(u)}. Sada je <b>na putu</b>: ušli smo, a nismo izašli.` : `${code(u)} je i dalje nov: ni iz jednog ranijeg polaska se do njega ne stiže. Krećemo i iz njega.`)
          : once("child") ? `Prvi sused čvora ${code(e.from)} je ${code(u)}, i nov je. Ulazimo odmah, a ${code(e.from)} <b>ostaje na putu</b> i čeka da se vratimo.`
            : once("child2") ? `Iz ${code(e.from)} dalje u ${code(u)}. Pretraga u širinu bi sada obišla ostale susede polaska, a ova ide dublje.`
              : `Iz ${code(e.from)} u ${code(u)}, koji je nov. Na putu: ${arrows(s.path)}.${!adj[u].length && far(s.path) && once("far") ? ` Do ${code(u)} smo prešli ${s.path.length - 1} ${plural(s.path.length - 1, "strelicu", "strelice", "strelica")}, a najkraći put ima ${steps(s.path[0], u)}. <b>DFS ne traži najkraće</b>, i ovde mu to ne treba.` : ""}` });
        else if (e.type === "leave") f.push({ ...s, fresh: u, note: `čvor ${u}: ulaz ${enter[u]}, izlaz ${leave[u]}`, hl: ["self.color[u] = Color::Done;", "self.finished.push(u);"], say: !adj[u].length
          ? `Iz ${code(u)} ništa ne izlazi, pa je odmah <b>završen</b>. ${s.done.length === 1 ? "Prvi je izašao, i zato zauzima poslednje mesto." : "Staje na prvo slobodno mesto zdesna."}`
          : once("leave") ? `Sve iza ${code(u)} je pregledano, pa izlazimo i iz njega. Staje levo od ${join(adj[u])}, i to je ispravno: ${code(u)} mora pre.`
            : `${code(u)} nema više suseda, pa je završen. Iza njega su u redosledu već svi u koje vodi: ${join(adj[u])}.` });
        else if (e.type === "back") f.push({ ...s, cycle, answer: cycleText(cycle), note: `${v} je na putu: krug`, hl: ["Color::OnPath => {", "return Err(self.path[before.count()..].to_vec());"], say: `Strelica ${arrow([u, v])} vodi u čvor koji je <b>još na putu</b>. Od ${code(v)} smo stigli do ${code(u)}, a sada i nazad: ${arrows([...cycle, v])}. To je krug, i redosleda nema.` });
        else f.push({ ...s, edge: [u, v], note: `${v} je viđen, ali nije na putu: nema kruga`, hl: ["Color::Done => {}"], say: `${once("done")
          ? `${arrow([u, v])}: u ${code(v)} smo već bili. <b>Sa samo dve boje ovo bi bio prijavljen krug.</b> Ali ${code(v)} je završen, a ne na putu: iz njega se do ${code(u)} ne stiže, jer bismo to videli dok smo obilazili ono što je iza njega.`
          : `${arrow([u, v])}: i ${code(v)} je završen i već stoji u redosledu, desno od mesta koje će dobiti ${code(u)}.`} Ovo je ${e.type === "forward" ? "strelica <b>unapred</b>, prečica do čvora do kog smo odavde već stigli dužim putem" : "<b>poprečna</b> strelica, u deo koji je gotov pre nego što smo ušli ovamo"}.` });
      }
      if (!cycle) f.push({ ...t.copy(), finish: true, hl: ["walk.finished.reverse();"], answer: order.join(" "), say: `Svi su završeni. Čitano sleva udesno: ${listed(order)}. U svaki čvor smo ušli jednom, a svaku strelicu pročitali jednom: ukupno ${input.n} + ${input.edges.length} koraka.` });
      return f;
    },
    draw(f, input) {
      const st = { ...f.st };
      if (f.fresh != null) st[f.fresh] = "found";
      if (f.finish) Object.assign(st, all(f.done, "found"));
      const es = f.cycle ? { ...f.es, ...along([...f.cycle, f.cycle[0]], "compare") } : f.es;
      const look = (x) => (f.fresh === x.u ? "found" : x.open && f.path.includes(x.u) ? "compare" : null);
      return [...graph(input, { st, es }), ...logRow(f.log, look), ...note(ROW1 - 10, f.note),
        ...(f.cycle ? cycleRow(f.cycle, ROW2) : slots(input, f.done, ROW2, f.fresh, f.finish ? "redosled" : undefined))];
    },
  };

  // ---------- 3. sopstveni stek ----------
  const stack = {
    id: "stek", tab: "3. Sopstveni stek", name: "Sopstveni stek", file: "stack", title: "Sopstveni stek: pamti i dokle se stiglo", height: 446,
    time: "O(V + E)", space: "O(V)", best: true,
    lead: "Isti obilazak, ali put čuvamo sami. Na steku uz čvor stoji i <b>dokle se stiglo u njegovim susedima</b>. Čvor se skida tek kad suseda više nema, pa se tačno zna kad je završen.",
    pro: "Radi na svakoj dubini; put i krug se čitaju pravo sa steka", con: "Nešto duži kod; mora da se pazi da se vrh gleda, a ne skida",
    article: [
      ["Zašto običan stek ne radi", `
        <p>Pretraga u dubinu se često objašnjava kao pretraga u širinu sa stekom umesto reda: skini čvor, stavi sve njegove susede. Za pitanje <a href="../bfs/index.html#dfs">da li put postoji</a> to je dovoljno. Ali čvor je tada skinut <b>pre</b> nego što je ijedan njegov sused obrađen. Kad oni budu gotovi, na steku više nema ničega što bi reklo da je gotov i on. Takav stek zna ulaske, a ne zna izlaske.</p>
        <p>Red skidanja nije ispravan redosled, a nije ni kad se okrene. Na početnom primeru je 0 1 3 4 5 7 6 2 8, i obe strelice iz čvora 2 idu ulevo.</p>`],
      ["Popravka: mesto u spisku suseda", `
        <p>Rekurzivni poziv koji čeka pamti dve stvari: u kom je čvoru, i dokle je stigao u petlji po susedima. Stavimo baš to dvoje na stek. U svakom koraku samo <b>pogledamo</b> vrh i uzmemo sledećeg suseda; završene preskačemo. Ako je nov, ide na vrh, a čvor ispod ostaje. Ako suseda više nema, čvor je završen i tek tada se skida.</p>
        <p>Posledica je da su na steku uvek tačno čvorovi trenutnog puta, od polaska do mesta gde smo. Krug se zato čita pravo sa steka: od čvora u koji strelica vodi pa do vrha.</p>`],
      ["Drugi način: čvor dvaput na steku", `
        <p>Sreće se i ovakva popravka: kad skineš čvor, vrati ga sa oznakom „izlaz“, pa preko njega stavi sve susede. Kad oznaka ponovo dođe na vrh, sve iznad nje je gotovo. Radi, ali stek tada može da naraste do broja strelica umesto do broja čvorova, jer isti čvor čeka sa više strana.</p>`],
      ["Zašto je tačno", `
        <p>Svaki korak petlje odgovara jednom koraku rekurzije: novi sused je poziv, kraj spiska je povratak. Ulasci, izlasci i redosled su <b>isti</b> kao u prethodnom rešenju, pa važi i isti dokaz. Testovi to proveravaju na svim grafovima sa četiri čvora i na slučajnim većim.</p>`],
      ["Složenost", `
        <p><b>Vreme O(V + E)</b>: svaki iterator pređe svoj spisak suseda jednom, a svaki čvor se jednom stavi i jednom skine.</p>
        <p><b>Memorija O(V)</b>: na steku je svaki čvor najviše jednom, po 24 bajta za čvor i iterator. Lanac od milion čvorova traži oko 25 MB na heap-u i prolazi u testu, a rekurziju bi srušio.</p>`],
      ["Detalji u Rustu", `
        <p>Mesto u susedima ne mora da bude broj. <code>graph[v].iter()</code> je iterator koji sam pamti dokle je stigao, pa na stek ide par <code>(čvor, iterator)</code>. Poziv <code>rest.find(...)</code> nastavlja tamo gde je stao, i čita dok ne naiđe na suseda koji nije završen; pročitani ostaju iza njega.</p>
        <p><code>stack.last_mut()</code> daje izmenljivu referencu na vrh, jer <code>find</code> pomera iterator. Red <code>let u = *u;</code> prepiše broj čvora, posle čega referenca više nije potrebna i na stek sme da se doda novi par.</p>`],
      ["Zamke", `
        <ul><li><b><code>pop()</code> na početku petlje.</b> Time se vraćamo na običan stek: čvor je zaboravljen pre vremena.</li>
        <li><b>Zaboravljeno pomeranje mesta.</b> Sa brojačem umesto iteratora lako se isti sused čita zauvek.</li>
        <li><b>Boja pri skidanju umesto pri stavljanju.</b> Čvor je na putu od trenutka kad uđe na stek.</li></ul>`],
    ],
    frames(input) {
      const { events, cycle, order } = walk(input), t = tracker(input), adj = next(input), f = [], first = adj.findIndex((l) => l.length);
      const told = {};
      const once = (name) => !told[name] && (told[name] = true);
      if (first >= 0) {
        f.push({ plain: "stack", popped: first, items: [...adj[first]].reverse(), say: `Prvo pogrešan oblik. Običan stek skine ${code(first)}, pa stavi sve njegove susede: ${join(adj[first])}. Kad oni budu gotovi, ko će javiti da je završen i ${code(first)}? <b>Na steku ga više nema.</b>` });
        const plain = plainOrder(input), w = wrong(input, plain);
        f.push({ plain: "order", items: plain, w, say: `Običan stek zato zna samo red skidanja: ${listed(plain)}. ${w.length ? `${w.length === 1 ? "Strelica" : "Strelice"} ${w.map(arrow).join(", ")} u njemu ${w.length === 1 ? "ide" : "idu"} ulevo, pa to nije redosled koji tražimo.${cycle ? " Da postoji krug, iz ovoga se ne vidi." : ""}` : "Ovde je slučajno ispravan, ali to ne važi uvek."}` });
      }
      f.push({ ...t.copy(), hl: ["let mut stack = Vec::new();"], say: `Popravka: na steku uz čvor stoji i dokle se stiglo u susedima, na crtežu „pročitano/ukupno“. Vrh se samo gleda, a ne skida.` });
      for (const e of events) {
        t.apply(e);
        const s = t.copy(), { u, v } = e;
        if (e.type === "enter") f.push({ ...s, hl: e.from === null ? ["stack.push((root, graph[root].iter()));"] : ["stack.push((v, graph[v].iter()));"], say: e.from === null
          ? `Na stek ide ${code(u)}, sa nepročitanim spiskom suseda: 0 od ${adj[u].length}.`
          : once("child") ? `Vrh je ${code(e.from)}. Uzimamo <b>jednog</b> suseda, ${code(u)}. Nov je, pa ide na vrh, a ${code(e.from)} ostaje ispod i pamti da je pročitao ${s.read[e.from]} od ${adj[e.from].length}.`
            : s.read[e.from] > 1 && once("resume") ? `Vrh je opet ${code(e.from)}. Nastavlja <b>tamo gde je stao</b>: sledeći sused je ${code(u)}, nov. Ovo običan stek nije umeo.`
              : `Sledeći sused čvora ${code(e.from)} je ${code(u)}, nov. Ide na vrh.` });
        else if (e.type === "leave") f.push({ ...s, fresh: u, hl: ["None => {", "stack.pop();"], say: once("leave")
          ? `${code(u)} nema nepročitanih suseda (${s.read[u]} od ${adj[u].length}). <b>Tek sad se skida</b>, i to je trenutak završetka koji nam je trebao. Zauzima poslednje mesto.`
          : `${code(u)} je pročitao sve (${s.read[u]} od ${adj[u].length}): skida se i staje u redosled.${s.path.length ? ` Na vrhu je opet ${code(s.path.at(-1))}.` : " Stek je prazan."}` });
        else if (e.type === "back") f.push({ ...s, cycle, answer: cycleText(cycle), hl: ["Some(&v) => {", "return Err(path.skip_while(|&x| x != v).collect());"], say: `${code(u)} vodi u ${code(v)}, a ${code(v)} je <b>na steku</b>. Stek je tačno put kojim smo došli, pa je krug njegov deo od ${code(v)} do vrha: ${arrows([...cycle, v])}.` });
        else f.push({ ...s, hl: ["let ahead = rest.find(|&&v| color[v] != Color::Done);"], say: `${code(u)} čita suseda ${code(v)}. On je završen i na steku ga nema, pa nije krug. Samo pomeramo mesto: pročitano ${s.read[u]} od ${adj[u].length}.` });
      }
      if (!cycle) f.push({ ...t.copy(), finish: true, hl: ["finished.reverse();"], answer: order.join(" "), say: `Redosled je ${listed(order)}, isti kao rekurzivno. Razlika je gde je stajao put: na heap-u, koja raste po potrebi, a ne na stack-u programa.` });
      return f;
    },
    draw(f, input) {
      if (f.plain === "stack") return [...graph(input, { st: { [f.popped]: "dim", ...all(f.items, "compare") } }), ...row("s", ROW1, "običan stek (vrh je desno)", f.items.map((v) => ({ v, state: "compare" }))), ...note(ROW1 - 10, `skinut i zaboravljen: ${f.popped}`)];
      if (f.plain === "order") return [...graph(input, { es: all(f.w.map(([a, b]) => key(a, b)), "compare") }), ...row("p", ROW1, "red skidanja sa običnog steka", f.items.map((v) => ({ v, state: f.w.flat().includes(v) ? "compare" : "idle" }))), ...note(ROW1 - 10, f.w.length ? "nije ispravan redosled" : "slučajno ispravno")];
      const st = { ...f.st }, adj = next(input);
      if (f.fresh != null) st[f.fresh] = "found";
      if (f.finish) Object.assign(st, all(f.done, "found"));
      const es = f.cycle ? { ...f.es, ...along([...f.cycle, f.cycle[0]], "compare") } : f.es;
      return [...graph(input, { st, es }),
        ...row("s", ROW1, "stek: čvor, i koliko je suseda pročitao", f.path.map((v, i) => ({ v, sub: `${f.read[v]}/${adj[v].length}`, state: f.cycle?.includes(v) ? "compare" : i === f.path.length - 1 ? "active" : "idle" }))),
        ...(f.cycle ? cycleRow(f.cycle, ROW2) : slots(input, f.done, ROW2, f.fresh, f.finish ? "redosled" : undefined))];
    },
  };

  // ---------- dublje ----------
  // Početni primer sa dve strelice više, da se vide sve četiri vrste. Ne zavisi od unosa.
  const KINDS = { n: 9, edges: [[0, 1], [0, 2], [1, 3], [1, 5], [2, 5], [2, 6], [3, 4], [4, 5], [5, 7], [7, 6], [6, 1]] };
  const kinds = {
    label: "Četiri vrste strelica", height: 366,
    frames() {
      const { events, enter, leave } = walk(KINDS, true), t = tracker(KINDS), f = [];
      events.forEach((e) => t.apply(e));
      const s = t.copy(), of = (type) => events.filter((e) => e.type === type).map((e) => [e.u, e.v]), tree = events.filter((e) => e.type === "enter" && e.from !== null).map((e) => [e.from, e.u]);
      const span = (v) => `[${enter[v]}, ${leave[v]}]`;
      f.push({ log: s.log, on: [], say: `Početni primer sa dve strelice više: ${arrow([1, 5])} i ${arrow([6, 1])}. Obilazak ovde ne staje na krugu, nego ide do kraja. Ispod je ceo dnevnik, sa rednim brojem svakog ulaska i izlaska.` });
      const add = (list, pair, name, state, text) => f.push({ log: s.log, on: list, pair, name, state, say: text });
      add(tree, [3, 4], "stablo", "active", `<b>Strelice stabla</b>: kroz njih se ušlo u nov čvor. Za ${arrow([3, 4])} je razmak cilja ${span(4)} unutar razmaka polaska ${span(3)}.`);
      add(of("forward"), [1, 5], "unapred", "found", `<b>Unapred</b>: ${arrow([1, 5])}. I ovde je ${span(5)} unutar ${span(1)}, ali se u 5 već stiglo dužim putem, preko 3 i 4. Prečica, ništa ne kvari.`);
      add(of("cross"), [2, 5], "poprečna", "active", `<b>Poprečna</b>: ${of("cross").map(arrow).join(", ")}. Razmaci se ne dodiruju: ${span(5)} je gotov pre nego što počne ${span(2)}. Nikad ne vodi u deo koji tek dolazi, jer bi tada cilj bio nov.`);
      add(of("back"), [6, 1], "unazad", "compare", `<b>Unazad</b>: ${arrow([6, 1])}. Obrnuto od prve dve: razmak <b>polaska</b> ${span(6)} je unutar razmaka cilja ${span(1)}. Samo ova vrsta pravi krug.`);
      return f;
    },
    draw(f) {
      const on = new Set(f.on.map(([a, b]) => key(a, b))), es = Object.fromEntries(KINDS.edges.map(([a, b]) => [key(a, b), on.has(key(a, b)) ? f.state : f.name ? "dim" : "idle"]));
      return [...graph(KINDS, { es, st: f.pair ? { [f.pair[0]]: "active", [f.pair[1]]: "found" } : {} }),
        ...logRow(f.log, (x) => (f.pair?.[0] === x.u ? "active" : f.pair?.[1] === x.u ? "found" : "idle")), ...note(ROW1 - 10, f.name ? `${f.name}: ${f.pair[0]} → ${f.pair[1]}` : "")];
    },
  };
  const deep = {
    title: "Vremena ulaska i izlaska, i vrste strelica",
    article: [
      ["Vremena ulaska i izlaska", `
        <p>Zamisli sat koji otkuca pri svakom ulasku u čvor i svakom izlasku. Svaki čvor tako dobije razmak [ulaz, izlaz], a ceo obilazak ima 2 · V otkucaja. Kad se ulazak piše kao otvorena, a izlazak kao zatvorena zagrada, zagrade su uvek pravilno ugnežđene, jer se iz čvora ne izlazi pre onih u koje se iz njega ušlo.</p>
        <p>Zato se dva razmaka ili <b>sadrže</b> ili su <b>potpuno razdvojena</b>, a nikad se ne preklapaju delimično. Čvor <code>a</code> je u obilasku predak čvora <code>b</code> tačno onda kad razmak od <code>a</code> obuhvata razmak od <code>b</code>. Posle jednog obilaska to je odgovor u dva poređenja, bez ikakvog traženja po grafu.</p>`],
      ["Četiri vrste strelica", `
        <p>Svaka strelica <code>u → v</code> dobija vrstu u trenutku kad se pročita. Boja cilja razdvaja skoro sve, a vremena i poslednji par:</p>
        <table><thead><tr><th>vrsta</th><th>boja cilja</th><th>razmaci</th><th>krug?</th></tr></thead><tbody>
        <tr><td>stablo</td><td>nov</td><td>cilj unutar polaska</td><td>ne</td></tr>
        <tr><td>unapred</td><td>završen</td><td>cilj unutar polaska</td><td>ne</td></tr>
        <tr><td>poprečna</td><td>završen</td><td>razdvojeni, cilj je ranije gotov</td><td>ne</td></tr>
        <tr><td><b>unazad</b></td><td><b>na putu</b></td><td>polazak unutar cilja</td><td><b>da</b></td></tr></tbody></table>
        <p>Vrsta zavisi od obilaska, a ne samo od grafa: da se krenulo iz čvora 2, strelica <code>2 → 5</code> bi bila deo stabla. Ono što ne zavisi od polaska jeste da li strelica unazad <b>uopšte postoji</b>.</p>`],
      ["Zašto se nijedan krug ne može provući", `
        <p>Jasno je da strelica unazad znači krug. A obrnuto: ako krug postoji, hoće li se sigurno naići na takvu strelicu? Neka je <code>v</code> prvi čvor kruga u koji se ušlo. U tom trenutku su ostali članovi kruga novi, i svi su dostupni iz <code>v</code>. Iz <code>v</code> se ne izlazi dok se ne obiđu, dakle ni pre čvora <code>u</code> koji je u krugu neposredno ispred <code>v</code>. Kad se u njemu pročita strelica <code>u → v</code>, čvor <code>v</code> je još na putu.</p>`],
      ["Neusmeren graf", `
        <p>Neusmerena veza se u spisku suseda čuva kao dve strelice. Kod sa ove strane bi već na jednoj vezi prijavio krug <code>0 → 1 → 0</code>; pogledaj primer „Dve suprotne strelice“. Zato se u neusmerenom grafu strelica <b>ka roditelju</b> preskače, a krug je svaki drugi već viđen sused.</p>
        <p>Tu su dve boje dovoljne. Poprečnih strelica nema: da je veza postojala, prvi od dva čvora bi kroz nju ušao u drugi dok je još na putu. Ostaje jedna zamka, dve uporedne veze između istih čvorova. One jesu krug, pa tada roditelja treba prepoznati po broju veze, a ne po broju čvora.</p>`],
      ["Šta se još dobija iz istog obilaska", `
        <ul><li><b>Predak u stablu</b>: dva poređenja vremena umesto penjanja. Isti trik pretvara podstablo u neprekidan deo niza, pa se zbir po podstablu računa kao <a href="../prefix_sums/index.html">zbir odsečka</a>.</li>
        <li><b>Jako povezane komponente</b>: grupe čvorova iz kojih se stiže jedni do drugih. Algoritam Kosaraju pusti DFS, pa još jedan po obrnutim strelicama, redom od poslednjeg završenog. Tarjanov to radi u jednom prolazu: <a href="../tarjan_scc/index.html"><b>Tarjan's SCC</b></a>.</li>
        <li><b>Mostovi</b>: veze čijim se uklanjanjem mreža raspadne. To su grane stabla ispod kojih nijedna strelica unazad ne prelazi iznad njih.</li></ul>`],
    ],
    figures: { "Četiri vrste strelica": kinds },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj čvorova",
    layouts: [["lanac", "lanac"], ["redak", "redak graf (oko 3 strelice po čvoru)"], ["gust", "gust graf (pola svih mogućih strelica)"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>. Nanosekunde važe za ovaj računar; bitni su odnosi. Nijedan graf nema krug, pa svako rešenje mora da pregleda sve. U krugu je više različitih grafova, a čvorovi su ispremeštani, da sused ne bude i sused u memoriji. Merenje teče u niti sa stack-om od 256 MB, jer rekurzija najduži lanac na običnom steku ne preživi.",
    verdictTitle: "Izabrano: sopstveni stek",
    verdict(bench, num) {
      const r1 = (x) => num(Math.round(x * 10) / 10), hundreds = (x) => num(Math.round(x / 1000) * 1000);
      const deep = (mb) => hundreds(at(bench.dubina, mb).recursive);
      const c4 = at(bench.lanac, 10000), c5 = at(bench.lanac, 100000), s4 = at(bench.redak, 10000), s5 = at(bench.redak, 100000), d3 = at(bench.gust, 1000), big = at(bench.gust, 3000);
      // Odnos sopstvenog steka i rekurzije rečima, u kom god smeru da ispadne.
      const versus = (r) => { const q = r.recursive / r.stack; return q >= 1.05 ? `${num(Math.round(q * 100) / 100)} puta brži` : q <= 0.95 ? `${num(Math.round((1 / q) * 100) / 100)} puta sporiji` : "praktično jednak"; };
      const loses = [["lanac", "lanac"], ["redak", "redak graf"], ["gust", "gust graf"]].flatMap(([k, name]) => bench[k].map((r) => [`${name} od ${num(r.n)}`, r])).filter(([, r]) => r.stack > r.recursive * 1.05);
      return `<p>Rekurzija i sopstveni stek rade isti posao, korak po korak. Odlučuje to što rekurzija <b>ne sme svuda da se pusti</b>: na stack-u od 8 MB, kakav obično ima glavni program, pada na lancu od oko <b>${deep(8)}</b> čvorova, a u niti sa 2 MB već na oko <b>${deep(2)}</b>. Sopstveni stek raste na heap-u i tu granicu nema.</p>
        <table><thead><tr><th>graf, čvorova</th><th>iz svakog čvora</th><th>rekurzivno</th><th>sopstveni stek</th><th>stek prema rekurziji</th></tr></thead><tbody>
        ${[["lanac", c4], ["lanac", c5], ["redak", s4], ["redak", s5], ["gust", d3], ["gust", big]].map(([name, r]) => `<tr><td>${name}, ${num(r.n)}</td>${["reach", "recursive", "stack"].map((k) => `<td>${r[k] == null ? "nije mereno" : `${num(Number((r[k] / 1e6).toPrecision(3)))} ms`}</td>`).join("")}<td>${versus(r)}</td></tr>`).join("")}</tbody></table>
        <ul><li><b>Gde izabrano gubi:</b> ${loses.length ? `sporije je od rekurzije bar 5 % na ovim grafovima: ${loses.map(([name, r]) => `${name} (${num(Math.round((r.stack / r.recursive) * 100) / 100)} puta)`).join("; ")}. Kad je dubina sigurno mala, rekurzija je dobar izbor i kraća je.` : "u brzini od rekurzije ne gubi osetno ni na jednom izmerenom grafu. Ostaje samo to što je kod duži."}</li>
        <li><b>Iz svakog čvora:</b> na lancu od 10.000 je ${num(Math.round(c4.reach / c4.stack / 100) * 100)} puta sporije od steka, a na retkom grafu iste veličine ${num(Math.round(s4.reach / s4.stack))} puta. Na lancu je iza čvora u proseku pola grafa, a na ovakvom retkom grafu mnogo manje. Na 10 čvorova razlika je ${r1(at(bench.redak, 10).reach / at(bench.redak, 10).stack)} puta, i tamo je svejedno.</li></ul>`;
    },
    article: [
      ["Zašto presuđuje dubina, a ne brzina", `
        <p>Prepunjen stack nije greška koju program može da uhvati. Nema <code>Result</code>, nema <code>catch_unwind</code>, ceo proces se gasi. Uz to ne zavisi od veličine grafa nego od njegovog <b>oblika</b>: graf od milion čvorova u kom je svaki put kratak prolazi, a lanac od sto hiljada ruši. Zato greška obično prođe sve testove i pojavi se tek na stvarnim podacima.</p>
        <p>Ima i srednji put: rekurzija u niti kojoj se unapred da veći stek (<code>std::thread::Builder::stack_size</code>). Tako su ovde i merena sva rešenja. Granica se time pomeri, ali ne nestane.</p>`],
      ["Red ili stek", `
        <p>Obe pretrage na istom grafu obiđu iste čvorove, u istom O(V + E). Razlika je šta usput saznaju:</p>
        <table><thead><tr><th>pitanje</th><th>izbor</th><th>zašto</th></tr></thead><tbody>
        <tr><td>najmanje koraka do cilja</td><td><a href="../bfs/index.html">BFS</a></td><td>obilazi po udaljenosti</td></tr>
        <tr><td>najjeftiniji put</td><td><a href="../dijkstra/index.html">Dijkstra</a></td><td>strelice nemaju istu cenu</td></tr>
        <tr><td>da li je nešto dostupno</td><td>bilo koji</td><td>ni udaljenost ni izlazak nisu važni</td></tr>
        <tr><td>koji je krug u zavisnostima</td><td>DFS</td><td>put od polaska je u svakom trenutku pri ruci</td></tr>
        <tr><td>ko je čiji predak, šta je završeno pre čega</td><td>DFS</td><td>ima trenutak izlaska</td></tr></tbody></table>`],
      ["Redosled može i bez DFS-a", `
        <p>Kanov algoritam isti zadatak rešava spreda: uzima čvor u koji više ništa ne ulazi, skloni ga i ponavlja. Takođe je O(V + E), i dubina mu nije problem. Objašnjen je i izmeren u zadatku <a href="../../problems/leetcode_0210_course_schedule_2/index.html#kan">210. Course Schedule II</a>, pa ga ovde nema.</p>
        <p>Pogodniji je kad poslove treba puštati uporedo: u svakom trenutku se zna šta je sve slobodno. Ali kad krug postoji, ostanu mu i članovi kruga i svi koji na njih čekaju. DFS odmah pokaže sam krug. Pregled pojma je na strani <a href="../../concepts/topolosko-sortiranje.html">Topološko sortiranje</a>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Kanov algoritam</b>, iz razloga iznad: nije pretraga u dubinu.</li>
        <li><b>Stek sa oznakom izlaza</b>, gde čvor na stek ide dvaput. Ista ideja kao izabrano rešenje, a troši više memorije.</li>
        <li><b>Dve boje sa skidanjem oznake pri povratku.</b> Tačno, ali eksponencijalno na nizu dijamanata.</li>
        <li><b>Tarjanov algoritam</b> za jako povezane komponente (<a href="../tarjan_scc/index.html"><b>Tarjan's SCC</b></a>). Nadogradnja na isti obilazak, odgovara na šire pitanje: svi krugovi odjednom, a ne jedan.</li>
        <li><b>Najkraći krug.</b> DFS vrati krug na koji je prvi naišao. Za najkraći treba pretraga u širinu iz svakog čvora.</li></ul>`],
    ],
  };

  const EDGES = "0>1, 0>2, 1>3, 2>5, 2>6, 3>4, 4>5, 5>7, 7>6";
  LC.start({
    title: "Depth-first search", group: "Graphs", strict: true,
    summary: "Redosled u kom sve zavisnosti idu unapred, ili krug ako ga nema: čvor se zapisuje tek kad je završeno sve iza njega.",
    input: {
      fields: [{ id: "n", label: "čvorova", size: 3 }, { id: "edges", label: "strelice", size: 48 }],
      presets: [
        { label: "Graf sa strane BFS, usmeren", values: { n: "9", edges: EDGES } },
        { label: "Isti, sa krugom", values: { n: "9", edges: `${EDGES}, 6>1` } },
        { label: "Dijamant: dva puta, bez kruga", values: { n: "4", edges: "0>1, 0>2, 1>3, 2>3" } },
        { label: "Krug van dometa čvora 0", values: { n: "7", edges: "0>1, 1>2, 4>5, 5>6, 6>4" } },
        { label: "Dve suprotne strelice", values: { n: "3", edges: "0>1, 1>0, 1>2" } },
        { label: "Lanac: najveća dubina", values: { n: "9", edges: "0>1, 1>2, 2>3, 3>4, 4>5, 5>6, 6>7, 7>8" } },
        { label: "Prečica unapred", values: { n: "4", edges: "0>1, 1>2, 2>3, 0>3" } },
      ],
      parse({ n, edges }) {
        if (!/^\d+$/.test(n.trim())) throw new Error("Broj čvorova mora biti ceo broj.");
        const count = Number(n.trim());
        if (count < 1 || count > 9) throw new Error("Za prikaz treba između 1 i 9 čvorova.");
        const have = new Set(), list = [];
        for (const part of edges.replace(/\s*(->|→|>)\s*/g, ">").split(/[\s,;]+/).filter(Boolean)) {
          const m = /^(\d+)>(\d+)$/.exec(part);
          if (!m) throw new Error(`„${part}“: strelica se piše kao a>b, na primer 0>3.`);
          const a = Number(m[1]), b = Number(m[2]);
          if (Math.max(a, b) >= count) throw new Error(`Strelica ${part}: čvorovi idu od 0 do ${count - 1}.`);
          if (a === b) throw new Error(`Strelica ${part} vodi u isti čvor. To je krug od jednog čvora, ali ovde se ne crta.`);
          if (!have.has(key(a, b))) { have.add(key(a, b)); list.push([a, b]); }
        }
        if (list.length > 14) throw new Error("Za prikaz treba najviše 14 strelica.");
        return { n: count, edges: list };
      },
      // Za scripts/dev/build_algorithms.mjs: grafovi bez kruga po slučajnom redosledu, a svaki treći sa slučajnim strelicama.
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 9), rank = Array.from({ length: n }, () => rnd()), free = rnd() < 0.33, p = 0.1 + rnd() * 0.5, edges = [];
        for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b && (free ? rnd() < p / 2 : rank[a] < rank[b] && rnd() < p) && edges.length < 14) edges.push([a, b]);
        return { n, edges };
      },
      // Redosled mora da sadrži sve čvorove i da nijedna strelica ne ide ulevo, a krug da bude stvaran.
      valid(input, ans) {
        if (!possible(input)) {
          const c = /^krug: (.+)$/.exec(ans)?.[1].split(" → ").map(Number);
          return !!c && c.length > 2 && c[0] === c.at(-1) && new Set(c).size === c.length - 1 && c.slice(1).every((v, i) => input.edges.some(([a, b]) => a === c[i] && b === v));
        }
        const order = ans.split(" ").map(Number);
        return order.length === input.n && new Set(order).size === input.n && !wrong(input, order).length;
      },
    },
    scenes: [task, reach, recursive, stack],
    deep,
    compare,
  });
})();
