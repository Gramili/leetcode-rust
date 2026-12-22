// Minimum Path Sum: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, S = 46, P = 50, Y = 40, H = 392, OY = 322;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const spot = (r, c) => `(${r}, ${c})`;
  const size = (g) => [g.length, g[0].length];
  const sum = (g, way) => way.reduce((s, [r, c]) => s + g[r][c], 0);
  const has = (list, r, c) => list.some(([a, b]) => a === r && b === c);

  /** Svi putevi, prvo nadole; nezavisno od scena. */
  function allPaths(g) {
    const [m, n] = size(g), out = [], walk = (r, c, way) => {
      const here = [...way, [r, c]];
      if (r === m - 1 && c === n - 1) return out.push(here);
      if (r + 1 < m) walk(r + 1, c, here);
      if (c + 1 < n) walk(r, c + 1, here);
    };
    walk(0, 0, []);
    return out;
  }
  /** Tabela najmanjih zbirova od starta. */
  function sums(g) {
    const t = g.map((r) => [...r]);
    t.forEach((r, i) => r.forEach((_, j) => { if (i || j) r[j] += Math.min(i ? t[i - 1][j] : Infinity, j ? r[j - 1] : Infinity); }));
    return t;
  }
  /** Put pročitan unazad iz tabele zbirova. */
  function trace(t) {
    let [r, c] = [t.length - 1, t[0].length - 1];
    const way = [[r, c]];
    while (r || c) { if (!c || (r && t[r - 1][c] <= t[r][c - 1])) r--; else c--; way.unshift([r, c]); }
    return way;
  }

  // ---------- zajedničko crtanje ----------
  const left = (n) => C - (n * P - (P - S)) / 2;
  /** Tabela; look(r, c) daje { text, state }. Sa corner stoji mala cena u uglu polja. */
  function table(g, look, corner) {
    const [m, n] = size(g), x0 = left(n), out = [];
    for (let c = 0; c < n; c++) out.push(mark.text("c" + c, x0 + c * P + S / 2, Y - 9, c, { anchor: "middle", cls: "label", size: 13 }));
    for (let r = 0; r < m; r++) {
      out.push(mark.text("r" + r, x0 - 11, Y + r * P + S / 2 + 5, r, { anchor: "end", cls: "label", size: 13 }));
      for (let c = 0; c < n; c++) {
        const { text = g[r][c], state = "idle" } = look(r, c);
        out.push(mark.cell(`v${r},${c}`, x0 + c * P, Y + r * P, S, S, text, { state, size: String(text).length > 2 ? 15 : 18 }));
        if (corner) out.push(mark.text(`k${r},${c}`, x0 + c * P + 4, Y + r * P + 12, g[r][c], { cls: "label", size: 10 }));
      }
    }
    return out;
  }
  const note = (key, y, t) => mark.text(key, 20, y, t, { cls: "label", size: 15 });
  const line = (t) => mark.text("line", C, OY + 48, t, { anchor: "middle", cls: "label", size: 14 });
  const big = (t) => mark.text("calc", C, OY + 8, t, { anchor: "middle", size: 20 });
  const added = (g, way) => `${way.map(([r, c]) => g[r][c]).join(" + ")} = ${sum(g, way)}`;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najjeftiniji put kroz tabelu", height: H,
    lead: "Svako polje ima cenu. Iz gornjeg levog ugla se ide samo udesno i nadole do donjeg desnog. Koliki je najmanji mogući zbir cena na putu, računajući oba kraja?",
    frames({ g }) {
      const [m, n] = size(g), all = allPaths(g), best = Math.min(...all.map((w) => sum(g, w))), f = [];
      f.push({ way: [], say: `Tabela ${m} × ${n}. Broj u polju je cena koja se plaća kad se na njega stane. Plaćaju se i start i cilj.` });
      const way = [[0, 0]];
      for (let r = 0, c = 0; r < m - 1 || c < n - 1;) { if (c === n - 1 || (r < m - 1 && g[r + 1][c] <= g[r][c + 1])) r++; else c++; way.push([r, c]); }
      const greedy = sum(g, way);
      if (m > 1 && n > 1) f.push({ way, calc: added(g, way), bad: greedy > best, say: `Prva pomisao: uvek stani na jeftinijeg suseda. Taj put košta ${greedy}${greedy > best ? `. <b>To nije najmanje.</b> Jeftin korak ume da odvede tamo odakle su svi nastavci skupi.` : `, i ovde je slučajno najbolji. U opštem slučaju nije.`}` });
      const good = trace(sums(g));
      f.push({ way: good, calc: added(g, good), ok: true, answer: best, say: `Najmanji zbir je <b>${best}</b>.${all.length > 1 ? ` Put je samo jedan od ${all.length} mogućih. Traži se zbir, a ne sam put.` : " Put je samo jedan, pa nema šta da se bira."}` });
      return f;
    },
    draw: (f, { g }) => [...table(g, (r, c) => ({ state: has(f.way, r, c) ? (f.ok ? "found" : f.bad ? "compare" : "active") : "idle" })), ...(f.calc ? [big(f.calc)] : [])],
    article: [
      ["Šta se traži", `
        <p>Najmanji zbir brojeva na putu od gornjeg levog do donjeg desnog polja, uz korake samo udesno i nadole. Vraća se broj, a ne put.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 3 1
1 5 1   ->  7      put 1 → 3 → 1 → 1 → 1
4 2 1

1 2 3
4 5 6   ->  12     put 1 → 2 → 3 → 6</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 200 redova i od 1 do 200 kolona.</li>
        <li>Cene su od 0 do 200, dakle <b>nikad negativne</b>. Jednom od rešenja je to neophodno, a ostala rade i sa negativnim.</li>
        <li>Najveći mogući zbir je 399 · 200 = 79.800, pa ${code("i32")} nije ni blizu granice.</li></ul>`],
      ["Gde se greši", `
        <ul><li><b>Pohlepan korak.</b> Izbor jeftinijeg suseda gleda jedno polje unapred, a skup deo može da bude dva koraka dalje. Početni primer je napravljen da to pokaže.</li>
        <li><b>Cena starta.</b> I ona ulazi u zbir.</li>
        <li><b>Nule na ivici.</b> U tabeli za prebrojavanje puteva nepostojeći sused se slobodno računao kao 0. Ovde bi nula bila najjeftiniji sused i pokvarila minimum. Nepostojeći sused mora da bude „beskonačno skup“.</li></ul>`],
      ["Veza sa prethodnim zadacima", `
        <p>Isto ${concept("kretanje-po-mrezi", "kretanje po mreži")} kao u zadacima <a href="../leetcode_0062_unique_paths/index.html">Unique Paths</a> i <a href="../leetcode_0063_unique_paths_2/index.html">Unique Paths II</a>. Tamo su se dva suseda sabirala, a ovde se bira manji:</p>
        <pre>broj puteva:    polje = gornji + levi
najmanji zbir:  polje = min(gornji, levi) + cena</pre>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Izračunaj zbir svakog puta", height: H,
    time: "O(2ᵐ⁺ⁿ)", space: "O(m + n)",
    lead: "Najmanji zbir od polja do cilja je cena polja plus manji od dva nastavka. Rekurzija do kraja ispita oba.",
    pro: "Pravilo se vidi na prvi pogled", con: "Svaki put se prolazi zasebno, iako se putevi uglavnom poklapaju",
    why: [["Prednost", "Iz nje se čita pravilo za sva brža rešenja sa tabelom."], ["Mana", "Za 10 × 10 već ima 48.620 puteva."]],
    frames({ g }) {
      const f = [], all = allPaths(g), SHOW = 10, BOTH = "down.min(right)", last = all.length - 1;
      let best = Infinity, bestWay = null;
      f.push({ way: [[0, 0]], count: 0, best, hl: ["fn best(grid: &[Vec<i32>], row: usize, col: usize) -> i32 {"], say: `Sa starta se ide nadole ili udesno. Za oba smera se do kraja izračuna najmanji zbir, pa se uzme manji.` });
      all.forEach((way, i) => {
        const s = sum(g, way), better = s < best;
        if (better) { best = s; bestWay = way; }
        if (i < SHOW || i === last) f.push({ way, count: i + 1, best, better, calc: added(g, way), hl: [i ? BOTH : "(false, false) => 0,"], say: `${i + 1}. put košta ${s}. ${i === 0 ? "Prvi je, pa je za sada najbolji." : better ? `Bolje od svega do sada.` : `Nije bolje od ${best}.`}${i === 1 ? " Od prethodnog puta se razlikuje samo u sredini ili pri kraju, a ceo ostatak je ponovo sabran." : ""}` });
        else if (i === SHOW) f.push({ way: [], count: i + 1, best, hl: [BOTH], say: `Tako redom za sve puteve. Preostalih ${all.length - SHOW - 1} je u prikazu preskočeno, ali ih program sve prolazi.` });
      });
      f.push({ way: bestWay, ok: true, count: all.length, best, answer: best, calc: added(g, bestWay), hl: ["best(&grid, 0, 0)"], say: `Posle ${all.length} ${plural(all.length, "puta", "puta", "puteva")} najmanji zbir je <b>${best}</b>. Poređenje zapravo ne ide na kraju, nego na svakom polju: rekurzija tamo vrati samo manji od dva zbira.` });
      return f;
    },
    draw: (f, { g }) => [...table(g, (r, c) => ({ state: has(f.way, r, c) ? (f.ok ? "found" : f.better || !f.count ? "active" : "compare") : "idle" })), note("count", 60, `puteva: ${f.count}`), note("best", 84, `najmanje: ${f.best === Infinity ? "?" : f.best}`), ...(f.calc ? [big(f.calc)] : [])],
    article: [
      ["Ideja", `
        <p>Pitanje za polje glasi: koliko najmanje košta put <b>odavde do cilja</b>? Plaća se cena polja, pa se bira jeftiniji od dva nastavka.</p>
        <pre>od(r, c) = cena(r, c) + min( od(r + 1, c), od(r, c + 1) )</pre>`],
      ["Zašto je tačno", `
        <p>Najjeftiniji put kroz neko polje mora i dalje da ide najjeftinije. Da postoji bolji nastavak, zamenio bi se i ceo put bi pojeftinio. Ova osobina, da se najbolje rešenje sastoji od najboljih delova, razlog je što sva ostala rešenja smeju da pamte <b>jedan</b> broj po polju, a ne sve puteve.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ᵐ⁺ⁿ).</b> Svaki put se prođe zasebno. Za 10 × 10 ih je 48.620, a za 200 × 200 broj puteva ima 119 cifara.</p>
        <p><b>Memorija, O(m + n)</b> za otvorene pozive.</p>`],
      ["Zamke", `
        <ul><li><b>Nepostojeći nastavak.</b> Na donjoj ivici nema „nadole“. Ako bi se tu vratila nula, minimum bi uvek izabrao izlazak iz tabele. Zato se ivica razlikuje po slučajevima.</li>
        <li><b>Cilj.</b> Na njemu nastavak vredi 0, ali se njegova cena i dalje plaća.</li></ul>`],
      ["Detalji u Rustu", `
        <p>${concept("match", "match")} nad parom ${code("(can_down, can_right)")} pokriva sva četiri slučaja, i prevodilac proverava da nijedan nije zaboravljen. Istu odluku bi četiri ugnježdena ${code("if")} sakrila.</p>
        <p>${code("down.min(right)")} je metoda na broju, kraća od ${code("std::cmp::min(down, right)")}.</p>`],
    ],
  };

  // ---------- 2. Dajkstra ----------
  const dijkstra = {
    id: "dajkstra", tab: "2. Dajkstra", name: "Dajkstrin algoritam", file: "dijkstra", title: "Uvek nastavi od najjeftinijeg poznatog polja", height: H,
    time: "O(m · n log(m · n))", space: "O(m · n)",
    lead: "Tabela je mreža polja, a cena polja je cena koraka na njega. Opšti algoritam za najkraći put radi i ovde: iz gomile uvek izlazi polje do kog je najjeftinije stići.",
    pro: "Radi i kad bi se smelo ići u sva četiri smera; ume da stane pre nego što obiđe sve", con: "Gomila košta više od celog računa sa tabelom",
    why: [["Prednost", "Kad jeftin put postoji, skupa polja nikad i ne izađu iz gomile."], ["Mana", "Ne koristi to što smerovi „udesno“ i „nadole“ već daju redosled."]],
    frames({ g }) {
      const [m, n] = size(g), f = [], best = g.map((r) => r.map(() => null)), fixed = [];
      let heap = [[g[0][0], 0, 0]], popped = 0, stale = false, told = false;
      best[0][0] = g[0][0];
      const order = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
      const snap = (o) => f.push({ best: best.map((r) => [...r]), heap: [...heap].sort(order), fixed: [...fixed], popped, ...o });
      snap({ hl: ["let mut heap = BinaryHeap::from([Reverse((grid[0][0], 0, 0))]);"], say: `U gomili je samo start, sa zbirom ${g[0][0]}. Gomila uvek daje zapis sa <b>najmanjim</b> zbirom.` });
      while (heap.length) {
        heap.sort(order);
        const [s, r, c] = heap.shift(); popped++;
        if (r === m - 1 && c === n - 1) {
          fixed.push([r, c]);
          const rest = m * n - fixed.length;
          snap({ at: [r, c], ok: true, answer: s, hl: ["return sum;"], say: `Iz gomile je izašao cilj, sa zbirom <b>${s}</b>. Svi preostali zapisi su bar toliko skupi, pa bolji put ne postoji.${rest ? ` ${rest} ${plural(rest, "polje nije", "polja nisu", "polja nije")} ni izašlo iz gomile.`.replace("nisu ni izašlo", "nisu ni izašla") : ""}` });
          return f;
        }
        if (s > best[r][c]) { snap({ at: [r, c], old: true, hl: ["if sum > best[row][col] {"], say: `Izašao je zapis ${s} za ${spot(r, c)}, a tamo već piše ${best[r][c]}. Zapis je zastareo i preskače se.${stale ? "" : " Iz sredine gomile ne može da se briše, pa stari zapisi ostaju dok sami ne izađu."}` }); stale = true; continue; }
        fixed.push([r, c]);
        const now = [], kept = [];
        for (const [a, b] of [[r + 1, c], [r, c + 1]]) {
          if (a === m || b === n) continue;
          const next = s + g[a][b];
          if (best[a][b] === null || next < best[a][b]) { best[a][b] = next; heap.push([next, a, b]); now.push([a, b]); } else kept.push([a, b, next]);
        }
        snap({ at: [r, c], now, hl: ["best[r][c] = next;", "heap.push(Reverse((next, r, c)));"], say: `Najmanji zbir u gomili je ${s}, polje ${spot(r, c)}. ${told ? "" : "Cene nisu negativne, pa jeftiniji put dovde više ne može da se pojavi: ovaj broj je <b>konačan</b>. "}${now.map(([a, b]) => `Do ${spot(a, b)} se stiže za ${s} + ${g[a][b]} = ${best[a][b]}.`).join(" ")}${kept.map(([a, b, v]) => ` Za ${spot(a, b)} bi bilo ${v}, a već ima ${best[a][b]}, pa ostaje.`).join("")}` });
        told = true;
      }
    },
    draw(f, { g }) {
      const shown = f.heap.slice(0, 9), w = 70, x0 = C - (shown.length * w - 6) / 2;
      return [...table(g, (r, c) => ({ text: f.best[r][c] ?? "", state: f.at && f.at[0] === r && f.at[1] === c ? (f.ok ? "found" : f.old ? "dim" : "active") : f.now && has(f.now, r, c) ? "compare" : has(f.fixed, r, c) ? "seen" : f.best[r][c] === null ? "ghost" : "idle" }), true),
        note("pop", 60, `izašlo: ${f.popped}`), note("heap", 84, `u gomili: ${f.heap.length}`),
        ...shown.map(([s, r, c], i) => mark.cell(`h${r},${c},${s}`, x0 + i * w, OY - 20, 64, 34, s, { size: 16, sub: spot(r, c) })),
        ...(f.heap.length > 9 ? [mark.text("more", x0 + 9 * w, OY + 4, "…", { size: 18 })] : []), mark.text("line", C, OY + 56, "gomila, od najmanjeg zbira; mali broj u uglu polja je cena", { anchor: "middle", cls: "label", size: 14 })];
    },
    article: [
      ["Ideja", `
        <p>Ako se zaboravi da su dozvoljena samo dva smera, zadatak je običan najkraći put u mreži. Za njega postoji opšti postupak: ${concept("dajkstrin-algoritam", "Dajkstrin algoritam")}. Vodi se gomila poznatih, a još nezavršenih polja, i svaki put se uzme ono sa najmanjim zbirom.</p>`],
      ["Zašto je prvi izlazak konačan", `
        <p>Polje izlazi iz gomile sa zbirom s. Svaki drugi put do njega morao bi da prođe kroz neki zapis koji je još u gomili, a takvi koštaju bar s. Dalje može samo da poskupi, jer cene nisu negativne. Jeftiniji put zato ne postoji.</p>
        <p>Sa negativnim cenama bi ovaj argument pao, a sa njim i algoritam. Rešenja sa tabelom rade i tada.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n log(m · n)).</b> Do svakog polja vode najviše dva koraka, pa u gomilu uđe najviše 2 · m · n zapisa, a svaki ulazak i izlazak košta logaritam. Za 200 × 200 je to do 80.000 zapisa.</p>
        <p><b>Memorija, O(m · n)</b> za tabelu zbirova i gomilu.</p>`],
      ["Kad je dobra ideja", `
        <p>Kad se sme ići i ulevo i nagore. Tada ne postoji redosled u kom su susedi uvek gotovi, pa obična tabela ne može da se popuni. Dajkstrin algoritam taj redosled pronalazi usput, i u tome je cela njegova svrha. Ovde je redosled poznat unapred, pa se plaća nešto što ne treba.</p>
        <p>I ovde ume da uštedi: ako uz ivicu vodi jeftin put, skupa unutrašnjost ostane neobrađena.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("binaryheap", "BinaryHeap")} daje najveći element, a treba najmanji. ${concept("reverse", "Reverse")} okreće poređenje.</li>
        <li>Trojke se porede redom po članovima, pa zbir mora da bude prvi.</li>
        <li>${concept("while-let", "while let")} ${code("Some(Reverse((sum, row, col)))")} u jednom redu skida zapis, odmotava ${code("Reverse")} i raspakuje trojku.</li>
        <li>Petlja u praksi uvek izađe kroz ${code("return")}. Prevodilac to ne zna, pa na kraju stoji ${code("unreachable!()")}: kaže da se dovde ne dolazi, i prekida program ako se ipak dođe.</li></ul>`],
    ],
  };

  // ---------- 3. u mestu ----------
  const place = {
    id: "u_mestu", tab: "3. U mestu", name: "Tabela u ulazu", file: "in_place", title: "Pretvori cene u najmanje zbirove", height: H,
    time: "O(m · n)", space: "O(1)",
    lead: "Polja se prepisuju red po red: umesto cene dobijaju najmanji zbir od starta do njih. Na kraju u cilju piše odgovor, a u tabeli i ceo put.",
    pro: "Bez dodatne memorije; iz tabele može da se pročita i sam put", con: "Uništava ulaz i ima tri petlje umesto jedne",
    why: [["Prednost", "Jedino rešenje koje posle računa ume da pokaže put."], ["Mana", "Cene su izgubljene, pa pozivalac mora da ih se odrekne."]],
    frames({ g }) {
      const [m, n] = size(g), f = [], t = g.map((r) => [...r]), done = new Set(["0,0"]);
      const snap = (o) => f.push({ t: t.map((r) => [...r]), done: new Set(done), ...o });
      snap({ at: [0, 0], hl: ["let (rows, cols) = (grid.len(), grid[0].len());"], say: `Start već sadrži svoj najmanji zbir: samo sopstvenu cenu, ${g[0][0]}.` });
      if (n > 1) { for (let c = 1; c < n; c++) { t[0][c] += t[0][c - 1]; done.add(`0,${c}`); } snap({ line: "row", hl: ["grid[0][col] += grid[0][col - 1];"], say: `Prvi red: dovde se stiže samo sleva, pa se cene redom sabiraju. Dobija se ${t[0].join(", ")}.` }); }
      if (m > 1) { for (let r = 1; r < m; r++) { t[r][0] += t[r - 1][0]; done.add(`${r},0`); } snap({ line: "col", hl: ["grid[row][0] += grid[row - 1][0];"], say: `Prva kolona: samo odozgo. Dobija se ${t.map((r) => r[0]).join(", ")}. Za ostala polja postoje oba suseda.` }); }
      for (let r = 1; r < m; r++) for (let c = 1; c < n; c++) {
        const up = t[r - 1][c], l = t[r][c - 1]; t[r][c] += Math.min(up, l); done.add(`${r},${c}`);
        snap({ at: [r, c], near: [[r - 1, c], [r, c - 1]], hl: ["let before = grid[row - 1][col].min(grid[row][col - 1]);", "grid[row][col] += before;"], say: `${spot(r, c)}: odozgo ${up}, sleva ${l}. ${up === l ? "Isto su" : `Manje je ${Math.min(up, l)}`}, plus cena ${g[r][c]} je <b>${t[r][c]}</b>.${r === 1 && c === 1 ? " Cena je prepisana zbirom i više ne postoji, ali nikome više i ne treba." : ""}` });
      }
      const way = trace(t);
      snap({ at: [m - 1, n - 1], ok: true, way, answer: t[m - 1][n - 1], hl: ["grid[rows - 1][cols - 1]"], say: `Odgovor je <b>${t[m - 1][n - 1]}</b>. ${way.length > 1 ? "Označen je i sam put. Čita se unazad: od cilja se svaki put pređe na manjeg od gornjeg i levog suseda. Zadatak ga ne traži, pa kod to ne radi, ali su svi podaci tu." : ""}` });
      return f;
    },
    draw: (f, { g }) => [...table(g, (r, c) => {
      const here = f.at && f.at[0] === r && f.at[1] === c;
      return { text: f.t[r][c], state: f.ok ? (has(f.way, r, c) ? "found" : "seen") : here || (f.line === "row" && r === 0) || (f.line === "col" && c === 0) ? "active" : f.near && has(f.near, r, c) ? "compare" : f.done.has(`${r},${c}`) ? "seen" : "idle" };
    }, true), line("mali broj u uglu: prvobitna cena, samo radi prikaza")],
    article: [
      ["Ideja", `
        <p>Umesto „koliko košta odavde do cilja“ računa se „koliko najmanje košta <b>dovde</b>“. U polje se stiže odozgo ili sleva, pa je odgovor manji od ta dva zbira plus cena polja. Red po red, oba suseda su uvek gotova.</p>
        <p>Pošto cena polja posle toga više ne treba, zbir može da stane na njeno mesto. To je ${concept("izmena-u-mestu", "izmena u mestu")}.</p>`],
      ["Zašto tri petlje", `
        <p>Prvi red nema gornjeg suseda, a prva kolona nema levog. Za njih nema biranja. Obrađeni su unapred, pa glavna petlja kreće od (1, 1) i ne mora da proverava ivice.</p>`],
      ["Kako se čita put", `
        <p>Od cilja se ide unazad, svaki put na manjeg od gornjeg i levog suseda, do starta. To je tačno, jer je baš taj sused dao svoj zbir polju. Rešenje sa jednim redom ovo ne može: stariji redovi su mu izgubljeni.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Svako polje jednom, najviše 40.000.</p>
        <p><b>Dodatna memorija, O(1).</b> Ništa novo se ne zauzima.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("mut grid")} u potpisu ne menja tip funkcije, nego samo kaže da sopstvenu kopiju smemo da menjamo. Vlasništvo je već naše, jer je parametar ${code("Vec&lt;Vec&lt;i32&gt;&gt;")}, a ne referenca.</li>
        <li>Manji od dva suseda se prvo sačuva u ${code("before")}, pa se tek onda upisuje. Tako je čitljivije, a pozajmice se ne sudaraju.</li>
        <li>Svaki pristup ${code("grid[row][col]")} ide preko spiska redova do samog reda i proverava dve granice. U poređenju se to vidi.</li></ul>`],
    ],
  };

  // ---------- 4. jedan red ----------
  const row = {
    id: "jedan_red", tab: "4. Jedan red", name: "Jedan red tabele", file: "one_row", best: true, technique: ["Dynamic programming", "Rolling array"], title: "Pamti samo zbirove sadašnjeg reda", height: H,
    time: "O(m · n)", space: "O(n)",
    lead: "Isti račun, ali se zbirovi pišu u jedan zaseban red. „Beskonačno“ na ivicama uklanja posebne petlje za prvi red i prvu kolonu.",
    pro: "Jedna petlja, ulaz ostaje ceo, najbrže u merenju", con: "Put ne može da se rekonstruiše",
    why: [["Zašto ovo", "Najbolja složenost, a sadašnji red i levi zbir su stalno pri ruci."], ["Kada ne", "Kad se traži i sam put. Tada uzmi tabelu u ulazu."]],
    frames({ g }) {
      const [m, n] = size(g), f = [], best = Array(n).fill(Infinity), done = [], TAKE = "left = left.min(best[col]) + cost;";
      const snap = (o) => f.push({ best: [...best], done: done.map((r) => [...r]), ...o });
      best[0] = 0;
      snap({ r: -1, hl: ["let mut best = vec![i32::MAX; grid[0].len()];", "best[0] = 0;"], say: `Iznad tabele se zamisli još jedan red. U njemu je sve ∞, dakle „odavde se ne dolazi“, osim nule tačno iznad starta.` });
      const show = (v) => (v === Infinity ? "∞" : v);
      for (let r = 0; r < m; r++) {
        done.push([]);
        let l = Infinity;
        for (let c = 0; c < n; c++) {
          const up = best[c], from = l; l = Math.min(up, l) + g[r][c]; best[c] = l; done[r].push(l);
          snap({ r, c, hl: [TAKE], say: `${spot(r, c)}: odozgo ${show(up)}, sleva ${show(from)}. ${up === from ? "Isto su" : `Manje je ${show(Math.min(up, from))}`}, plus cena ${g[r][c]} je <b>${l}</b>.${r === 0 && c === 0 ? " Nula iznad starta je ušla kao običan gornji sused." : r === 0 && c === 1 ? " Odozgo se ne može, i ∞ to samo izgubi u poređenju." : r === 1 && c === 0 ? " U novom redu levog suseda opet nema, pa pobeđuje gornji." : ""}` });
        }
      }
      snap({ r: m - 1, c: n - 1, ok: true, answer: best[n - 1], hl: ["best[best.len() - 1]"], say: `Poslednji broj u redu je odgovor: <b>${best[n - 1]}</b>. Tabela sa cenama je ostala netaknuta, a u memoriji ${plural(n, "je bio", "su bila", "je bilo")} samo ${n} ${plural(n, "zbir", "zbira", "zbirova")}.` });
      return f;
    },
    draw(f, { g }) {
      const [, n] = size(g), x0 = left(n);
      return [...table(g, (r, c) => {
        const v = f.done[r]?.[c], here = r === f.r && c === f.c;
        return { text: v ?? "", state: f.ok ? (here ? "found" : "dim") : here ? "active" : (r === f.r - 1 && c === f.c) || (r === f.r && c === f.c - 1) ? "compare" : r < f.r - 1 || (r === f.r - 1 && c < f.c) ? "dim" : v === undefined ? "idle" : "seen" };
      }, true),
      mark.text("wl", x0 - 11, OY + 5, "best", { anchor: "end", size: 15 }),
      ...f.best.map((v, c) => mark.cell("w" + c, x0 + c * P, OY - 18, S, 36, v === Infinity ? "∞" : v, { size: v > 99 && v < Infinity ? 14 : 16, state: f.ok && c === n - 1 ? "found" : !f.ok && f.r >= 0 && c === f.c ? "active" : !f.ok && f.r >= 0 && c === f.c - 1 ? "compare" : "idle" })),
      line("u memoriji je samo red best; mali broj u uglu je cena")];
    },
    article: [
      ["Ideja", `
        <p>Za polje trebaju samo gornji i levi zbir. Gornji je u redu iznad, a levi je upravo izračunat. Zato je dovoljan ${concept("jedan-red-tabele", "jedan red tabele")}, koji se prepisuje preko sebe.</p>
        <p>Levi zbir se uz to drži i u zasebnoj promenljivoj ${code("left")}, pa se ne čita ponovo iz niza.</p>`],
      ["Beskonačno umesto ivica", `
        <p>Kod prebrojavanja puteva je nepostojeći sused bio nula, jer nula ništa ne dodaje. Kod minimuma ulogu „ništa“ ima <b>najveći mogući broj</b>: od njega je svaki pravi zbir manji. Sa ${code("i32::MAX")} na ivicama isto pravilo važi za sva polja, i tri petlje postaju jedna.</p>
        <p>Nula iznad starta je ulaz u tabelu. Bez nje bi i start birao između dva beskonačna suseda, pa bi dodavanje cene prelilo broj. Ovako svako polje ima bar jednog pravog suseda.</p>`],
      ["Zašto je tačno", `
        <p>Najjeftiniji put do polja prolazi kroz gornjeg ili levog suseda, i do njega mora da stigne najjeftinije. Zato je dovoljan jedan broj po susedu. Redosled čitanja jemči da su oba broja konačna u trenutku kad zatrebaju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Jedno poređenje i jedno sabiranje po polju. Brže od toga ne može, jer svaka cena može da promeni odgovor, pa mora da se pročita.</p>
        <p><b>Memorija, O(n).</b> Najviše 200 brojeva, 800 bajtova.</p>`],
      ["Zašto je brže od izmene u mestu", `
        <p>Račun je isti, ali ovde je levi zbir u promenljivoj, dakle u registru procesora. Izmena u mestu ga upiše u tabelu, pa ga u sledećem koraku čita nazad. Pošto svako polje čeka na prethodno, to čekanje se sabira kroz ceo red.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("min-max", "i32::MAX")} je najveći ceo broj od 32 bita. U probnoj verziji bi i ${code("i32::MAX + 1")} prekinulo program, pa je važno da se na njega nikad ne dodaje.</li>
        <li>${concept("enumerate", "enumerate")} daje kolonu i cenu zajedno. Sa ${code("zip")} bi kod bio isti na izgled, ali je na ovom računaru prevodilac za njega napravio grananje koje procesor loše pogađa. Takve razlike se ne vide u kodu, samo u merenju.</li>
        <li>${code("&grid")} u petlji samo pozajmljuje redove, pa cene ostaju netaknute.</li></ul>`],
    ],
  };

  LC.start({
    number: 64, title: "Minimum Path Sum", difficulty: "Srednje", url: "https://leetcode.com/problems/minimum-path-sum/",
    meta: {
      date: "2026-12-13",
      card: "najjeftiniji-put",
      summary: "Najmanji zbir cena na putu udesno i nadole kroz tabelu.",
      topics: ["Grid traversal", "Array", "Recursion"],
      techniques: ["Dijkstra's algorithm", "Dynamic programming", "Brute force", "In-place modification", "Rolling array", "Recursion"],
      structures: ["BinaryHeap", "Matrix", "Vec"],
      rust: ["enumerate", "i32::MIN and i32::MAX", "Slice", "match", "Reverse", "while let"],
    },
    input: {
      fields: [{ id: "grid", label: "grid", size: 40 }],
      presets: [
        { label: "Jeftin korak vara", values: { grid: "1 1 8 3; 3 9 1 5; 2 1 4 1; 6 5 2 1" } },
        { label: "LeetCode 1", values: { grid: "1 3 1; 1 5 1; 4 2 1" } },
        { label: "LeetCode 2", values: { grid: "1 2 3; 4 5 6" } },
        { label: "Jeftina ivica", values: { grid: "1 50 50 50 50; 1 50 50 50 50; 1 50 50 50 50; 1 1 1 1 1" } },
        { label: "Same nule", values: { grid: "0 0 0; 0 0 0" } },
        { label: "Jedan red", values: { grid: "4 8 15 16 23" } },
        { label: "Jedno polje", values: { grid: "5" } },
      ],
      parse(v) {
        const g = v.grid.replace(/\]\s*,\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((r) => r.split(/[\s,]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t) || +t > 200) throw new Error(`grid: „${t}“ nije ceo broj od 0 do 200.`); return +t; })).filter((r) => r.length);
        if (!g.length) throw new Error("grid: potrebno je bar jedno polje.");
        if (g.length > 5 || g[0].length > 6) throw new Error("grid: za prikaz treba najviše 5 redova i 6 kolona.");
        if (g.some((r) => r.length !== g[0].length)) throw new Error("grid: svi redovi moraju da budu iste dužine. Razdvajaju se sa ;");
        return { g };
      },
      random(rnd) { const r = (k) => Math.floor(rnd() * k), m = 1 + r(5), n = 1 + r(6), top = [3, 10, 201][r(3)]; return { g: Array.from({ length: m }, () => Array.from({ length: n }, () => r(top))) }; },
      valid: ({ g }, v) => v === Math.min(...allPaths(g).map((w) => sum(g, w))),
    },
    scenes: [task, brute, dijkstra, place, row],
    compare: {
      nLabel: "broj redova i kolona",
      layouts: [["random", "cene od 0 do 200"], ["small", "cene od 0 do 3"], ["edge", "jeftina ivica, skupa sredina"]],
      race: [5, 10],
      benchNote: "Tabela je n × n. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Pozivi se smenjuju kroz više različitih tabela. Pravljenje ulaza se ne meri, a oslobađanje da, isto za sva rešenja. Gruba sila je merena do 10 × 10.",
      verdictTitle: "Izabrano: jedan red tabele",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), us = (v) => num(Math.round(v / 100) / 10), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const a = at("random", 200), e = at("edge", 200), t = at("random", 10), s = at("random", 2);
        return `<p>Linearno je po broju polja i najbrže u merenju. Za 200 × 200, najviše što zadatak dozvoljava, traje ${us(a.one_row)} µs, bez obzira na cene.</p>
        <ul><li><b>Zašto ne izmena u mestu:</b> ista složenost i bez ijednog novog bajta, ali za 200 × 200 traje ${us(a.in_place)} µs, dakle ${x(a.in_place / a.one_row)} puta duže. Ako ti treba i sam put, a ne samo zbir, uzmi baš nju.</li>
        <li><b>Gde izabrano gubi:</b> na najmanjim tabelama, jer mora da zauzme memoriju za red. Za 2 × 2 traje ${x(s.one_row)} ns, a izmena u mestu ${x(s.in_place)} ns.</li>
        <li><b>Zašto ne Dajkstra:</b> za slučajne cene je ${x(a.dijkstra / a.one_row)} puta sporiji. Kad uz ivicu vodi jeftin put, obiđe mali deo tabele i traje ${us(e.dijkstra)} µs prema ${us(e.one_row)} µs, pa ni tada nije osetno ispred.</li>
        <li><b>Zašto ne gruba sila:</b> već za 10 × 10 traje ${us(t.brute_force)} µs, a jedan red ${x(t.one_row)} ns.</li></ul>`;
      },
      article: [
        ["Tri načina da se ne ponavlja posao", `
          <p>Gruba sila isti završetak puta sabira iznova za svaki početak. Ostala tri rešenja za svako polje zapamte jedan broj, a razlikuju se po redosledu i po mestu gde ga čuvaju.</p>
          <ul><li><b>Dajkstra</b> redosled otkriva usput, pomoću gomile.</li>
          <li><b>Izmena u mestu</b> ga zna unapred, i piše preko ulaza.</li>
          <li><b>Jedan red</b> takođe, ali pamti samo ono što sledeći red traži.</li></ul>`],
        ["Opšti alat i poseban slučaj", `
          <p>Dajkstrin algoritam rešava mnogo teži zadatak: bilo kakvu mrežu, bilo koje smerove. Ta opštost se plaća. Kad se sme ići samo udesno i nadole, redosled „red po red“ je besplatan i gomila nema šta da radi. Pre opšteg algoritma vredi pitati da li zadatak već daje redosled.</p>
          <p>Ako se pravila promene i dozvole sva četiri smera, jedan red prestaje da važi, a Dajkstra radi bez ijedne izmene, osim dva nova smera.</p>`],
        ["Memorija i put", `
          <p>Manje memorije ovde znači i manje podataka na kraju. Izmena u mestu čuva sve zbirove, pa put može da se pročita unazad. Jedan red zna samo odgovor. Ista pogodba se javlja kod mnogih zadataka sa tabelom: ako treba i rešenje, a ne samo njegova vrednost, red nije dovoljan.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem.</b> Isti račun kao tabela, od cilja ka startu. Prikazana je uz <a href="../leetcode_0062_unique_paths/index.html#pamcenje">Unique Paths</a> i <a href="../leetcode_0063_unique_paths_2/index.html#pamcenje">Unique Paths II</a>.</li>
          <li><b>Posebna tabela m × n.</b> Spaja mane oba izabrana pristupa: više memorije od jednog reda, a isti podaci kao izmena u mestu. Opravdana je samo kad ulaz ne sme da se menja, a treba i put.</li>
          <li><b>Obilazak po dijagonalama.</b> Sva polja na istoj dijagonali su nezavisna, pa mogu da se računaju istovremeno. Za tabelu ove veličine podela posla košta više nego sam posao.</li>
          <li><b>Put sa manje memorije.</b> Hiršbergov postupak deli tabelu na pola i pronalazi i put uz O(n) memorije, ali zadatak put ne traži.</li></ul>`],
      ],
    },
  });
})();
