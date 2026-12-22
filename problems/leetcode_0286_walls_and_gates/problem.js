// Walls and Gates: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;
  const rooms = (n) => `${n} ${plural(n, "soba", "sobe", "soba")}`;
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const spot = ([r, c]) => `(${r}, ${c})`;
  const has = (list, r, c) => !!list?.some((p) => p[0] === r && p[1] === c);
  const copy = (g) => g.map((row) => [...row]);

  // ---------- račun ----------
  const MAX_R = 5, MAX_C = 7, EMPTY = 2147483647, WALL = -1;
  const cells = (g, v) => g.flatMap((row, r) => row.flatMap((x, c) => (x === v ? [[r, c]] : [])));
  const around = ([r, c]) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
  /** Tačan odgovor, nezavisno od scena: popravlja se dok ima šta da se popravi. */
  function expected(g) {
    const a = copy(g);
    for (let changed = true; changed;) {
      changed = false;
      a.forEach((row, r) => row.forEach((v, c) => { if (v > 0) for (const [y, x] of around([r, c])) { const n = a[y]?.[x]; if (n >= 0 && n < EMPTY && n + 1 < a[r][c]) { a[r][c] = n + 1; changed = true; } } }));
    }
    return a;
  }
  /** Udaljenosti od jednog polja, kroz sve što nije zid. */
  const from = (g, p) => expected(g.map((row, r) => row.map((v, c) => (v === WALL ? WALL : r === p[0] && c === p[1] ? 0 : EMPTY))));

  // ---------- crtanje ----------
  const S = 38, P = 50, X = 80, Y = 72, PANEL = 600;
  const at = (r, c) => [X + c * P, Y + r * P];
  const show = (v) => (v === EMPTY ? "∞" : v === WALL ? "#" : v);
  /** Tabela. `look(r, c)` daje stanje polja; `frame` crta i okvir od zida, bez desne kolone. */
  function grid(g, look, frame = false) {
    const rows = g.length, cols = g[0].length, out = [], off = frame ? P : 0;
    for (let c = 0; c < cols; c++) out.push(mark.text("c" + c, at(0, c)[0] + S / 2, Y - 10 - off, c, { anchor: "middle", cls: "label", size: 12 }));
    for (let r = 0; r < rows; r++) out.push(mark.text("r" + r, X - 9 - off, at(r, 0)[1] + S / 2 + 4, r, { anchor: "end", cls: "label", size: 12 }));
    if (frame) for (let r = -1; r <= rows; r++) for (let c = -1; c < cols; c++) if (r < 0 || r === rows || c < 0) out.push(mark.cell(`f${r}_${c}`, ...at(r, c), S, S, "#", { size: 13, state: "ghost" }));
    g.forEach((row, r) => row.forEach((v, c) => out.push(mark.cell(`g${r}_${c}`, ...at(r, c), S, S, show(v), { size: 17, state: look(r, c) ?? (v === WALL ? "dim" : v === 0 ? "compare" : v === EMPTY ? "idle" : "seen") }))));
    return out;
  }
  const panel = (lines, y = 120) => lines.map((t, i) => mark.text("p" + i, PANEL, y + i * 30, t, { anchor: "middle", cls: i ? "label" : "strong", size: i ? 14 : 20 }));
  const closing = (a) => { const left = cells(a, EMPTY); return left.length ? ` ${left.length === 1 ? `Soba ${spot(left[0])} nema` : `${rooms(left.length)} ${plural(left.length, "nema", "nemaju", "nema")}`} put do vrata, pa u tabeli ostaje isti veliki broj.` : ""; };

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko je svaka soba daleko od vrata", height: 340,
    lead: "Tabela ima zidove, vrata i prazne sobe. U svaku praznu sobu treba upisati broj koraka do <b>najbližih</b> vrata. Korak je gore, dole, levo ili desno, a kroz zid se ne ide.",
    frames({ g }) {
      const f = [], a = expected(g), gates = cells(g, 0), empty = cells(g, EMPTY), top = Math.max(0, ...a.flat().filter((v) => v < EMPTY));
      const wave = (k) => a.map((row, r) => row.map((v, c) => (v > 0 && v < EMPTY && v > k ? EMPTY : v)));
      f.push({ a: g, lines: [`vrata: ${gates.length}`, `praznih soba: ${empty.length}`], say: `Znak # je zid, 0 su vrata, a ∞ je prazna soba. U samoj tabeli je zid −1, a prazna soba najveći broj tipa ${code("i32")}, 2147483647. Treba popuniti ${rooms(empty.length)}.` });
      const far = gates.map((p) => [p, from(g, p)]);
      const pick = empty.map((p) => ({ p, d: far.map(([q, m]) => [q, m[p[0]][p[1]]]).filter(([, d]) => d < EMPTY).sort((x, y) => x[1] - y[1]) })).filter((o) => o.d.length > 1 && o.d[0][1] < o.d[1][1]).sort((x, y) => y.d[0][1] - x.d[0][1])[0];
      if (pick) f.push({ a: g, on: [pick.p], lines: [`soba ${spot(pick.p)}`, ...pick.d.slice(0, 4).map(([q, d]) => `do vrata ${spot(q)}: ${d}`)], say: `Iz sobe ${spot(pick.p)} se stiže do vrata ${spot(pick.d[0][0])} za ${steps(pick.d[0][1])}, a do vrata ${spot(pick.d[1][0])} za ${pick.d[1][1]}. Upisuje se manji broj, ${pick.d[0][1]}. Tako bi moralo za svaku sobu i za svaka vrata, i to je mnogo posla.` });
      for (let k = 1; k <= top; k++) {
        const now = cells(a, k);
        f.push({ a: wave(k), on: now, lines: [`udaljenost ${k}`, rooms(now.length)], say: k === 1 ? `Obrnuto pitanje je lakše: <b>šta je na jedan korak od bilo kojih vrata?</b> ${now.length === 1 ? "Samo soba" : "Sobe"} ${join(now.map(spot))}. Čija su to vrata, uopšte nije važno.` : k === 2 ? `Na dva koraka su prazni susedi soba sa brojem 1: ${join(now.map(spot))}. Vrata više ne treba gledati.` : `Udaljenost ${k}: prazni susedi soba sa brojem ${k - 1}. ${now.length === 1 ? "Takva je jedna" : `Takvih je ${now.length}`}.` });
      }
      const left = cells(a, EMPTY);
      if (left.length) f.push({ a, on: left, lines: ["bez puta do vrata", rooms(left.length)], say: `${left.length === 1 ? `Do sobe ${spot(left[0])} nijedan talas nije stigao` : `Do soba ${join(left.map(spot))} nijedan talas nije stigao`}. ${gates.length ? (left.length === 1 ? "Zidovi je zatvaraju, pa ostaje kako je bila." : "Zidovi ih zatvaraju, pa ostaju kako su bile.") : "Vrata nema, pa se ništa ne upisuje."}` });
      f.push({ a, done: true, answer: a, lines: ["gotovo"], say: `Ovo je traženi rezultat.${top ? ` Najudaljenija soba je na ${steps(top)} od vrata.` : ""} Sva rešenja daju istu tabelu, a razlikuju se po tome <b>koliko puta prođu kroz istu sobu</b>.` });
      return f;
    },
    draw: (f, { g }) => [...grid(f.a, (r, c) => (has(f.on, r, c) ? "active" : f.done && g[r][c] === EMPTY && f.a[r][c] < EMPTY ? "found" : undefined)), ...panel(f.lines)],
    article: [
      ["Šta se traži", `
        <p>Primer sa LeetCode-a, sa istim oznakama:</p>
        <pre>∞ # 0 ∞        3 # 0 1
∞ ∞ ∞ #   ->   2 2 1 #
∞ # ∞ #        1 # 2 #
0 # ∞ ∞        0 # 3 4</pre>
        <p>Funkcija ništa ne vraća, nego menja tabelu koju je dobila.</p>`],
      ["Ključno zapažanje", `
        <p>Pitanje „koliko je ova soba daleko od najbližih vrata“ izgleda kao da za svaku sobu mora posebno da se traži. Ali kad se obrne, postaje jedno pitanje za celu tabelu: šta je na 1 korak od vrata, šta na 2, šta na 3?</p>
        <p>Soba na udaljenosti k ima suseda na udaljenosti k − 1. Zato se svaki sloj dobija iz prethodnog, a o vratima posle prvog sloja više ne treba misliti.</p>`],
      ["Tabela je graf", `
        <p>Sobe i vrata su čvorovi, a dodir stranicom je veza. Svaki korak vredi isto, pa najkraći put daje ${concept("pretraga-u-sirinu", "pretraga u širinu")}. Novo je samo to što početaka ima više; o tome je stranica ${concept("pretraga-iz-vise-izvora", "Pretraga iz više izvora")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabela ima od 1 do 250 redova i isto toliko kolona, dakle najviše 62.500 polja.</li>
        <li>Svako polje je ${code("-1")}, ${code("0")} ili ${code("2147483647")}.</li>
        <li>Vrata mogu da izostanu. Tada se ništa ne menja.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Prelivanje.</b> Prazna soba je najveći broj tipa ${code("i32")}. „Sused plus jedan“ nad praznom sobom prelazi granicu: u razvojnoj verziji program stane, a u ${code("--release")} nastane najmanji negativan broj, koji posle pobedi u svakom poređenju.</li>
        <li><b>Zid je manji od svega.</b> Vrednost −1 bi u minimumu uvek pobedila, pa zid mora da se preskoči.</li>
        <li><b>Soba bez puta.</b> Ne upisuje se −1 ni 0, nego ostaje ono što je bilo.</li></ul>`],
    ],
  };

  // ---------- 1. iz svake sobe ----------
  const fromRooms = {
    id: "iz_soba", tab: "1. Iz svake sobe", name: "Iz svake sobe", file: "from_rooms", technique: ["Brute force", "Breadth-first search"], title: "Svaka soba sama traži vrata", height: 340,
    time: "O(m² · n²)", space: "O(m · n)",
    lead: "Za svaku praznu sobu kreće nova pretraga u širinu i staje na prvim vratima. Ono što je jedna soba saznala, sledeća ne koristi.",
    pro: "Doslovno ono što zadatak pita; dovoljno kad treba odgovor za jednu sobu", con: "Iste sobe se obilaze iznova, za svaku praznu sobu",
    why: [["Prednost", "Za jednu sobu je ovo pravi postupak: staje čim nađe vrata."], ["Mana", "Kad su vrata retka, svaka pretraga pređe veliki deo tabele."]],
    frames({ g }) {
      const a = copy(g), f = [], empty = cells(g, EMPTY);
      let total = 0, lost = false;
      f.push({ a: copy(a), lines: ["pregledano: 0"], hl: ["let mut seen = vec![0_u32; rows * cols];"], say: `Sobe se uzimaju redom. ${empty.length ? `Biće ${empty.length} ${plural(empty.length, "pretraga", "pretrage", "pretraga")}, po jedna za svaku praznu.` : "Praznih nema, pa ni posla."}` });
      empty.forEach((p, i) => {
        const dist = from(g, p), queue = [[p, 0]], seen = [p], popped = [];
        let answer = EMPTY;
        for (const [q, d] of queue) {
          popped.push([q, d]);
          if (g[q[0]][q[1]] === 0) { answer = d; break; }
          for (const n of around(q)) if ((g[n[0]]?.[n[1]] ?? WALL) !== WALL && !has(seen, ...n)) { seen.push(n); queue.push([n, d + 1]); }
        }
        if (i === 0) for (let d = 0; d < Math.min(answer, 3) && popped.some((x) => x[1] === d); d++) {
          const now = popped.filter((x) => x[1] === d).map((x) => x[0]);
          f.push({ a: copy(a), at: p, seen: popped.filter((x) => x[1] <= d).map((x) => x[0]), lines: [`soba ${spot(p)}`, `na ${steps(d)}: ${fields(now.length)}`], hl: ["queue.push((r, c, 0));", "queue.push((y, x, steps + 1));"], say: d === 0 ? `Prva je soba ${spot(p)}. Ona ulazi u red, na nula koraka od same sebe.` : `Na ${steps(d)} od nje: ${join(now.map(spot))}. ${now.length === 1 ? "To nisu vrata" : "Ni na jednom od njih nema vrata"}, pa se ide dalje.` });
        }
        total += popped.length; a[p[0]][p[1]] = answer;
        const gate = popped.at(-1)[0];
        let say;
        if (answer === EMPTY) { say = `Iz sobe ${spot(p)} red se ispraznio, a vrata nisu nađena. ${lost ? "I ona" : "Ništa se ne upisuje, i ona"} ostaje ∞.`; lost = true; }
        else if (i === 0) say = `Prva vrata na koja se naišlo su ${spot(gate)}, na ${steps(answer)}. Red ide po udaljenosti, pa bližih nema. Pregledanih polja: ${popped.length}, za jedan jedini broj.`;
        else if (i === 1) say = `Soba ${spot(p)} kreće ispočetka: ${fields(popped.length)} za broj ${answer}. Broj iz prethodne sobe joj ne pomaže, jer se samo proverava da li su negde vrata.`;
        else say = `Soba ${spot(p)}: ${steps(answer)}, posle ${popped.length} ${plural(popped.length, "pregledanog", "pregledana", "pregledanih")} polja.`;
        f.push({ a: copy(a), at: p, seen: popped.map((x) => x[0]), hit: answer < EMPTY, lines: [`pregledano: ${total}`, `za sobu ${spot(p)}: ${popped.length}`], hl: answer < EMPTY ? ["rooms[r][c] = steps;"] : ["while let Some(&(y, x, steps)) = queue.get(head) {"], say });
      });
      const open = g.flat().filter((v) => v !== WALL).length;
      f.push({ a: copy(a), done: true, answer: copy(a), lines: [`pregledano: ${total}`, `a polja bez zida je ${open}`], hl: ["pub fn walls_and_gates"], say: `Gotovo je, posle ${total} ${plural(total, "pregledanog", "pregledana", "pregledanih")} polja. Polja koja nisu zid ima ${total > open ? `samo ${open}, dakle ista su pregledana više puta` : open}.${closing(a)}` });
      return f;
    },
    draw: (f, { g }) => [...grid(f.a, (r, c) => (f.at && f.at[0] === r && f.at[1] === c ? (f.hit ? "found" : "active") : has(f.seen, r, c) ? "active" : f.done && g[r][c] === EMPTY && f.a[r][c] < EMPTY ? "found" : undefined)), ...panel(f.lines)],
    article: [
      ["Ideja", `
        <p>${concept("pretraga-u-sirinu", "Pretraga u širinu")} od sobe obilazi polja po udaljenosti. Zato su prva vrata na koja naiđe i najbliža, i pretraga odmah staje.</p>`],
      ["Zašto je tačno", `
        <p>U redu su polja uređena po broju koraka. Kad na red dođu vrata na d koraka, sva bliža polja su već pregledana, i nijedno od njih nisu bila vrata.</p>
        <p>U tabeli se usput pojavljuju upisani brojevi, ali oni ne smetaju. Proverava se samo da li je polje zid i da li je nula, a upisan broj je uvek bar 1.</p>`],
      ["Šta se radi uzalud", `
        <p>Ako je sused već dobio broj 5, ova soba je najviše na 6. To rešenje ne primećuje, i kreće ispočetka. Kroz istu sobu zato prođe pretraga svake druge sobe kojoj je ona bliža od vrata.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m² · n²)</b> u najgorem slučaju: za svaku od m · n soba pretraga može da obiđe skoro celu tabelu. Za 250 × 250 sa jednim vratima je to reda milijardu koraka. Kad vrata ima mnogo, pretrage su kratke i razlika je manja.</p>
        <p><b>Memorija, O(m · n)</b>: spisak viđenih i red čekanja.</p>`],
      ["Zamke", `
        <ul><li><b>Nov spisak viđenih za svaku sobu</b> bi i sam bio O(m · n) posla po sobi, čak i kad su vrata odmah do nje. Zato se u spisak upisuje <b>redni broj pretrage</b>, pa stare oznake prestanu da važe same od sebe.</li>
        <li><b>Pretraga u dubinu</b> bi našla neka vrata, a ne najbliža.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("y.wrapping_sub(1)")} na redu 0 daje ogroman broj, a njega odbije ista provera ${code("y < rows")} koja čuva i donju ivicu. Vidi ${concept("wrapping-add", "wrapping_add")}.</li>
        <li>Red je običan ${code("Vec")} sa brojem ${code("head")}. Ništa se ne briše, pa se posle pretrage samo isprazni i memorija ostaje za sledeću.</li></ul>`],
    ],
  };

  // ---------- 2. od svakih vrata ----------
  const fromGates = {
    id: "od_vrata", tab: "2. Od svakih vrata", name: "Od svakih vrata", file: "from_gates", technique: ["Breadth-first search"], title: "Svaka vrata popravljaju brojeve prethodnih", height: 340,
    time: "O(m² · n²)", space: "O(m · n)",
    lead: "Od prvih vrata se brojevi upišu svuda gde se stiže. Svaka sledeća kreću isto tako, ali staju čim naiđu na sobu kojoj ne mogu da smanje broj.",
    pro: "Kad su vrata jedna, svaka soba se upiše tačno jednom", con: "Brojevi se upisuju pa prepisuju; kod nezgodnog rasporeda za svaka vrata ponovo",
    why: [["Prednost", "Vrata obično ima mnogo manje nego soba, pa je i pretraga manje."], ["Mana", "Prva vrata upišu velike brojeve i tamo gde će kasnija, bliža, sve da promene."]],
    frames({ g }) {
      const a = copy(g), f = [], gates = cells(g, 0);
      let writes = 0, over = 0, told = false, stopped = false;
      const WRITE = ["rooms[y][x] = steps;", "queue.push((y, x));"];
      f.push({ a: copy(a), lines: ["upisa: 0"], hl: ["if rooms[r][c] != 0 {"], say: gates.length ? `Traže se vrata, polja sa nulom. ${gates.length === 1 ? "Ovde su samo jedna, pa će i pretraga biti jedna." : `Ima ih ${gates.length}, i od svakih ide posebna pretraga.`}` : "Traže se vrata, polja sa nulom. Nema nijednih." });
      gates.forEach((p, i) => {
        let layer = [p];
        f.push({ a: copy(a), at: p, lines: [`upisa: ${writes}`, `vrata ${spot(p)}`], hl: ["queue.push((r, c));"], say: i === 0 ? `Prva vrata: ${spot(p)}. Kreću od nula koraka.` : `Sledeća vrata: ${spot(p)}. Tabela je već ${writes ? "delom popunjena, i ti brojevi ostaju" : "ista kao na početku"}.` });
        for (let d = 1; layer.length; d++) {
          const next = [], replaced = [];
          for (const q of layer) for (const [y, x] of around(q)) if (a[y]?.[x] > d) { if (a[y][x] < EMPTY) replaced.push([[y, x], a[y][x]]); a[y][x] = d; next.push([y, x]); }
          writes += next.length; over += replaced.length;
          if (next.length) {
            let more = "";
            if (replaced.length && !told) { told = true; more = ` ${replaced.length === 1 ? "U sobi" : "Na primer, u sobi"} ${spot(replaced[0][0])} je pisalo ${replaced[0][1]}, a sada ${d}. <b>Raniji upis je bio uzalud.</b>`; }
            else if (replaced.length) more = ` Prepisano: ${replaced.length}.`;
            f.push({ a: copy(a), at: p, on: next, lines: [`upisa: ${writes}`, `vrata ${spot(p)}`, `udaljenost ${d}`, ...(over ? [`prepisanih: ${over}`] : [])], hl: WRITE, say: d === 1 ? `Susedi na jedan korak: ${join(next.map(spot))}.${more}` : `Na ${steps(d)}: ${join(next.map(spot))}.${more}` });
          } else if (i > 0 && !stopped) {
            stopped = true;
            f.push({ a: copy(a), at: p, ended: true, lines: [`upisa: ${writes}`, `vrata ${spot(p)}`, "nema šta da se smanji"], hl: ["if y < rows && x < cols && rooms[y][x] > steps {"], say: `Dalje se ne ide: susedi već imaju broj ${d} ili manji, ili su zid. Ni sobe iza njih ne bi dobile manji broj, pa pretraga staje.` });
          }
          layer = next;
        }
      });
      f.push({ a: copy(a), done: true, answer: copy(a), lines: [`upisa: ${writes}`, `popunjenih soba: ${writes - over}`], hl: ["pub fn walls_and_gates"], say: `Gotovo: ${writes} ${plural(writes, "upis", "upisa", "upisa")} za ${rooms(writes - over)}.${over ? ` Razlika, ${over}, su brojevi koji su upisani pa zamenjeni manjim.` : ""}${closing(a)}` });
      return f;
    },
    draw: (f, { g }) => [...grid(f.a, (r, c) => (f.at && f.at[0] === r && f.at[1] === c ? "active" : has(f.on, r, c) ? "active" : f.done && g[r][c] === EMPTY && f.a[r][c] < EMPTY ? "found" : undefined)), ...panel(f.lines)],
    article: [
      ["Ideja", `
        <p>Umesto da soba traži vrata, vrata traže sobe. Jedna pretraga popuni brojeve za sve sobe odjednom, a ne za jednu. Posle svih vrata u svakoj sobi ostane najmanji od ponuđenih brojeva.</p>`],
      ["Zašto sme da stane", `
        <p>Neka pretraga od vrata V stigne u sobu za d koraka, a tamo već piše d ili manje. Sve što bi V kroz tu sobu dostiglo na d + k koraka, ranija vrata dostižu kroz istu sobu na najviše d + k. Zato iza nje nema šta da se popravi.</p>
        <p>Isti uslov, ${code("rooms[y][x] > steps")}, preskače i zidove i vrata, jer su −1 i 0 manji od svakog broja koraka.</p>`],
      ["Kada je loše", `
        <p>Najgore je kad svaka sledeća vrata budu bliža skoro svim sobama. To se dobije ovako: dugačak hodnik, u prvoj polovini uz njega vrata, a zatim samo sobe. Svaka vrata u nizu su za korak bliža ostatku hodnika, pa ga ceo prepišu.</p>
        <p>U tabeli 100 × 100 takav hodnik ima 990 vrata i 4.554 sobe, a upisa je prebrojano 3.556.044. To je oko 780 po sobi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m² · n²)</b> u najgorem slučaju: broj vrata puta broj soba. Kad su vrata razbacana, pretrage brzo naiđu na tuđe manje brojeve, pa je mnogo bolje. <b>Memorija, O(m · n)</b> za red.</p>`],
      ["Rekurzivni oblik", `
        <p>Često se viđa ista ideja sa ${concept("pretraga-u-dubinu", "pretragom u dubinu")}: ${code("fill(r, c, d)")} upiše d i pozove se za četiri suseda sa d + 1. Kraći je, ali lošiji. Prvi put ide zaobilazno, do dna, pa se iste sobe popravljaju mnogo puta i kad su vrata samo jedna. A dubina poziva prati dužinu puta, do nekoliko desetina hiljada, i može da prepuni stack.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some(&(y, x)) = queue.get(head)")} kopira par iz niza, pa posle toga niz sme da raste u istoj petlji. Vidi ${concept("while-let", "while let")}.</li>
        <li>${code("rooms[y][x] + 1")} se ne preliva: u redu su samo polja u koja je broj već upisan.</li></ul>`],
    ],
  };

  // ---------- 3. prolazi napred i nazad ----------
  const sweeps = {
    id: "prolazi", tab: "3. Napred i nazad", name: "Napred i nazad", file: "sweeps", technique: ["Forward and backward passes", "Repeated passes"], title: "Bez reda čekanja, samo prelaženje tabele", height: 340,
    time: "O(m² · n²)", space: "O(1)",
    lead: "Svaka soba uzme najmanji broj suseda i doda jedan. Prolaz napred prenosi brojeve nadole i udesno, prolaz nazad nagore i ulevo. Ponavlja se dok se nešto menja.",
    pro: "Nikakva dodatna memorija; bez zidova su dovoljna dva prolaza i jedan za proveru", con: "Kad put krivuda između zidova, prolaza može da bude na stotine",
    why: [["Prednost", "Jedino od četiri radi u O(1) dodatne memorije, i memoriju čita redom."], ["Mana", "Broj prolaza zavisi od toga koliko puta put promeni smer."]],
    frames({ g }) {
      const rows = g.length, cols = g[0].length, a = copy(g), f = [];
      let pass = 0, last = 0;
      f.push({ a: copy(a), lines: ["prolaz 0"], hl: ["(neighbour as u32).saturating_add(1)"], say: `Pravilo za sobu: najmanji sused, plus jedan. Zid i ∞ nikad ne smeju da pobede. ${cells(g, 0).length ? "Vrata su 0, i od njih sve kreće." : "Vrata nema, pa ni brojeva."}` });
      for (;;) {
        const back = pass % 2 === 1, order = [...Array(rows).keys()], across = [...Array(cols).keys()];
        if (back) { order.reverse(); across.reverse(); }
        pass++;
        const k = back ? 1 : -1, rowsOut = [];
        for (const r of order) {
          const on = [];
          for (const c of across) if (a[r][c] > 0) {
            const near = [a[r + k]?.[c], a[r][c + k]].filter((v) => v >= 0 && v < EMPTY), best = Math.min(a[r][c], ...near.map((v) => v + 1));
            if (best < a[r][c]) { a[r][c] = best; on.push([r, c]); }
          }
          rowsOut.push({ r, on, a: copy(a) });
        }
        const all = rowsOut.flatMap((x) => x.on), name = back ? "nazad" : "napred";
        const hl = back ? ["best = best.min(via(rooms[r + 1][c]));", "best = best.min(via(rooms[r][c + 1]));"] : ["best = best.min(via(rooms[r - 1][c]));", "best = best.min(via(rooms[r][c - 1]));"];
        if (!all.length) f.push({ a: copy(a), quiet: pass, lines: [`prolaz ${pass}: ${name}`, "bez promene"], hl: [back ? "for r in (0..rows).rev() {" : "for r in 0..rows {"], say: pass === 1 ? "Prvi prolaz ništa nije promenio. To još nije kraj: možda brojevi treba da idu nagore ili ulevo, a to radi tek prolaz nazad." : `Prolaz ${pass}, ${name}: nijedan broj se nije promenio. Prethodni prolaz je uradio svoje, a ni ovaj nema šta da doda, pa je tabela gotova.` });
        else for (const x of rowsOut) {
          const list = x.on.map(([r, c]) => `${spot([r, c])} = ${x.a[r][c]}`);
          let say = x.on.length ? `Red ${x.r}: ${join(list)}.` : `Red ${x.r}: bez promene.`;
          if (x === rowsOut[0]) say = pass === 1 ? `Prolaz napred ide kao čitanje. Svaka soba pita samo gornjeg i levog suseda, jer su oni već obrađeni. ${say}` : pass === 2 ? `Prolaz nazad kreće od poslednjeg polja i pita donjeg i desnog suseda. ${say}` : `Prolaz ${pass}, ${name}. Prethodni je nešto promenio, pa mora i ovaj. ${say}`;
          else if (x.on.length > 1 && pass === 1) say += x.on.some(([r, c], i) => i && x.on[i - 1][0] === r && x.on[i - 1][1] === c - 1) ? " Upisan broj odmah koristi i sledeća soba u redu." : "";
          f.push({ a: x.a, row: x.r, on: x.on, pass, lines: [`prolaz ${pass}: ${name}`, back ? "pitaju se dole i desno" : "pitaju se gore i levo"], hl, say });
        }
        if (!all.length && pass > 1) break;
        if (all.length) last = pass;
      }
      f.push({ a: copy(a), done: true, answer: copy(a), lines: [`prolaza: ${pass}`], hl: ["pub fn walls_and_gates"], say: `${pass} ${plural(pass, "prolaz", "prolaza", "prolaza")} kroz tabelu, ${last ? `a poslednja promena je bila u ${last}. prolazu` : "bez ijedne promene"}. Ništa nije pamćeno van same tabele.${closing(a)}` });
      return f;
    },
    draw: (f, { g }) => [...grid(f.a, (r, c) => (has(f.on, r, c) ? "found" : f.row === r && g[r][c] === EMPTY ? "active" : f.done && g[r][c] === EMPTY && f.a[r][c] < EMPTY ? "found" : undefined)),
      ...(f.row != null ? [mark.text("dir", X - 48, at(f.row, 0)[1] + S / 2 + 5, f.pass % 2 ? "→" : "←", { anchor: "middle", size: 18 })] : []), ...panel(f.lines)],
    article: [
      ["Ideja", `
        <p>U gotovoj tabeli za svaku sobu važi: broj je za jedan veći od najmanjeg suseda. Rešenje to pravilo primenjuje dok ne počne da važi svuda. Redosled je ono što ga čini brzim: broj koji je upravo upisan koristi se već u sledećoj sobi, pa jedan prolaz može da ga prenese preko cele tabele.</p>`],
      ["Zašto dva smera", `
        <p>Prolaz napred u trenutku kad obrađuje sobu ima gotovog gornjeg i levog suseda. Zato prati svaki put koji ide samo nadole i udesno, ma koliko bio dug. Put koji ide nagore ili ulevo prati prolaz nazad. Isti raspored posla je na stranici ${concept("dva-prolaza-u-suprotnim-smerovima", "Dva prolaza u suprotnim smerovima")}.</p>
        <p>Bez zidova je to dovoljno: prolaz napred, pa nazad, i tabela je tačna. To je poznato kao <b>transformacija udaljenosti</b> (engleski: <i>distance transform</i>) u obradi slika.</p>`],
      ["Zašto je tačno kad stane", `
        <p>Svaki upisan broj je dužina nekog pravog puta, pa nikad nije premali. A kad nijedan prolaz ništa ne promeni, nijedna soba nije za više od jedan veća od suseda. Duž najkraćeg puta od vrata, sa 0, brojevi onda rastu najviše po jedan, pa nijedan nije ni prevelik.</p>
        <p>Dovoljno je da <b>jedan</b> prolaz bude bez promene. Prethodni, u suprotnom smeru, bi ponovljen odmah posle sebe takođe bio bez promene. Izuzetak je sam početak, jer pre prvog prolaza nije bilo nijednog.</p>`],
      ["Koliko prolaza", `
        <p>Svaki put kad najkraći put skrene sa „desno ili dole“ na „levo ili gore“, treba nov prolaz. Najgore su stepenice, desno pa gore pa desno pa gore: u tabeli 250 × 250 je za jedne takve prebrojano 499 prolaza, a svaki čita svih 62.500 polja. Primer je među ponuđenima.</p>`],
      ["Složenost", `
        <p><b>Vreme</b> je O(m · n) po prolazu, a prolaza je u najgorem slučaju srazmerno broju polja, dakle <b>O(m² · n²)</b>. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Pretvaranje ${code("-1 as u32")} daje najveći broj tipa ${code("u32")}, pa zid u ${code("min")} nikad ne pobedi. Zasebna provera za njega ne treba.</li>
        <li>${code("saturating_add")} na najvećem broju ostaje na mestu, umesto da se prelije na nulu. A prazna soba plus jedan, 2147483648, staje u ${code("u32")} i veća je od prazne.</li>
        <li>${code("(0..rows).rev()")} ide od poslednjeg reda. Vidi ${concept("rev", "rev")}.</li></ul>`],
    ],
  };

  // ---------- 4. sva vrata odjednom ----------
  const SHOW = 11;
  const allGates = {
    id: "sva_vrata", tab: "4. Sva vrata odjednom", name: "Sva vrata odjednom", file: "all_gates", best: true, technique: ["Multi-source BFS", "Breadth-first search"], title: "Jedan red čekanja, a u njemu na početku sva vrata", height: 450,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Sva vrata uđu u red pre nego što pretraga krene. Od tada se širi jedan zajednički talas, i prvi dolazak u sobu je uvek od najbližih vrata.",
    pro: "Svaka soba dobije broj jednom i više se ne menja, ma koliko vrata bilo", con: "Kopija tabele i red čekanja: za najveću tabelu oko 500 KB",
    why: [["Zašto je izabrano", "Jedino je linearno i u najgorem slučaju, a broj vrata ne utiče na složenost."], ["Ključ", "Ne pita se čija su vrata, samo koliko su daleko."]],
    frames({ g }) {
      const a = copy(g), f = [], queue = cells(g, 0), first = queue.length;
      let written = 0, met = false, quiet = false;
      // Dva polja kojima su najbliža različita vrata, i nijedna zajednička.
      const maps = queue.map((p) => from(g, p)), nearest = ([r, c]) => { const d = maps.map((m) => m[r][c]), low = Math.min(...d); return d.flatMap((v, i) => (v === low ? [i] : [])); };
      const apart = (p, q) => { const b = nearest(q); return !nearest(p).some((i) => b.includes(i)); };
      const snap = (o) => f.push({ a: copy(a), queue: [...queue], written, ...o });
      snap({ queue: [], hl: ["let mut map = vec![-1; (rows + 2) * width];", "line[1..].copy_from_slice(row);"], say: "Tabela se prepiše u jedan niz, uokvirena zidom. Tako i polje na ivici ima sva četiri suseda, pa nijedna provera granica nije potrebna." });
      if (first) snap({ hl: ["if room == 0 {", "queue.push(at as u32);"], added: [...queue], say: first === 1 ? "Vrata su samo jedna, i ulaze u red. Dalje je ovo obična pretraga u širinu." : `<b>Sva vrata, a ima ih ${first}, ulaze u red odmah</b>, pre prvog koraka. Sva su na nula koraka, pa im međusobni red nije važan.` });
      while (queue.length) {
        const p = queue.shift(), d = a[p[0]][p[1]], added = [], met2 = [];
        for (const [y, x] of around(p)) { const v = a[y]?.[x]; if (v > 0 && v < EMPTY) met2.push([y, x]); if (v === EMPTY) { a[y][x] = d + 1; added.push([y, x]); queue.push([y, x]); written++; } }
        let say = `${d === 0 ? "Vrata" : "Soba"} ${spot(p)}, broj ${d}. `;
        if (added.length) say += `${added.length === 1 ? "Prazan sused" : "Prazni susedi"} ${join(added.map(spot))} ${added.length === 1 ? "dobija" : "dobijaju"} ${d + 1}${written === added.length ? ` i ${added.length === 1 ? "ide" : "idu"} na kraj reda. Broj je ujedno i oznaka da je soba viđena, pa poseban spisak ne treba.` : "."}`;
        else { say += quiet ? "Nema praznih suseda." : "Nijedan sused nije prazan: svaki je zid, vrata ili već ima broj."; quiet = true; }
        if (!met && !added.length && met2.some((q) => met2.some((o) => apart(q, o)))) { met = true; say += " Dva suseda su broj dobila od različitih vrata: <b>ovde se sastaju talasi</b>, i nijedan ne ide preko drugog."; }
        snap({ at: p, added, hl: added.length ? ["let steps = map[at] + 1;", "map[next] = steps;", "queue.push(next as u32);"] : ["if map[next] == EMPTY {"], say });
      }
      snap({ done: true, answer: copy(a), hl: ["row.copy_from_slice(&line[1..]);"], say: `Red je prazan. Upisano je ${written} ${plural(written, "broj", "broja", "brojeva")}, svaki jednom, i nijedan nije menjan. Okvir se skida, a brojevi se vraćaju u datu tabelu.${closing(a)}` });
      return f;
    },
    draw(f, { g }) {
      const shown = f.queue.slice(0, SHOW), cut = f.queue.length - shown.length, x0 = (W - SHOW * 50 + 4) / 2;
      return [...grid(f.a, (r, c) => (f.at && f.at[0] === r && f.at[1] === c ? "active" : has(f.added, r, c) || (f.done && g[r][c] === EMPTY && f.a[r][c] < EMPTY) ? "found" : undefined), !f.done),
        ...panel([`upisano: ${f.written}`, `u redu čeka: ${f.queue.length}`, ...(f.done ? ["gotovo"] : [])]),
        mark.text("ls", W / 2, 390, `red čekanja, prvi izlazi levi${cut > 0 ? `; iza je još ${cut}` : ""}`, { anchor: "middle", cls: "label", size: 14 }),
        ...(shown.length ? shown.map((p, i) => mark.cell("q" + p, x0 + i * 50, 402, 46, 34, `${p[0]},${p[1]}`, { size: 14, state: has(f.added, ...p) ? "found" : "compare" })) : [mark.text("eq", W / 2, 424, "prazan", { anchor: "middle", size: 13 })])];
    },
    article: [
      ["Ideja", `
        <p>Zamisli jednu dodatnu tačku, spojenu sa svim vratima. Od nje je do svakih vrata jedan korak, a do sobe za jedan više nego od najbližih vrata. Obična pretraga u širinu od te tačke posle prvog koraka u redu ima baš sva vrata. Tačka zato i ne treba da postoji: dovoljno je da se red napuni vratima.</p>
        <p>Opšti oblik, i gde se još koristi: ${concept("pretraga-iz-vise-izvora", "Pretraga iz više izvora")}.</p>`],
      ["Zašto je prvi dolazak najkraći", `
        <p>U redu su u svakom trenutku najviše dve udaljenosti, d i d + 1, i manja je napred. Na početku su sve nule, pa to važi, a svaki korak skida d i dodaje d + 1. Zato se sve sobe na d obrade pre ijedne na d + 1.</p>
        <p>Soba dobija broj od prvog suseda koji dođe na red, a to je sused sa najmanjim brojem. Kasnije nijedan ne može da ponudi manje.</p>`],
      ["Zamka: vrata jedna po jedna", `
        <p>Ako se u red stave samo prva vrata, pa ostala tek kad se on isprazni, prvi dolazak više nije najkraći. Tada je potrebno poređenje „da li je ovo manje“, i dobije se prethodno rešenje, sa prepisivanjem.</p>`],
      ["Čemu okvir", `
        <p>Uobičajen kod za svakog suseda pita da li je u tabeli. Ovde to ne treba: van tabele je zid, a zid se ionako preskače. Desno od poslednje kolone u nizu dolazi početno polje sledećeg reda, i ono je takođe okvir. Isti trik je u zadatku ${problem("0200", "number_of_islands", "Number of Islands")}.</p>
        <p>U probnom merenju je oblik bez kopije, pravo nad datom tabelom, bio sporiji na svim rasporedima. Prepisivanje se isplati, jer je posle toga susedno polje samo jedan broj dalje ili bliže.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>: svako polje uđe u red najviše jednom i pogleda četiri suseda. Broj vrata se ne pojavljuje.</p>
        <p><b>Memorija, O(m · n)</b>: za 250 × 250 kopija ima 252 · 251 brojeva, oko 253 KB, a red 62.500 brojeva, 250 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("queue.get(head)")} sa sve većim ${code("head")} zamenjuje ${concept("vecdeque", "VecDeque")}. Kroz red prođe najviše m · n polja, pa se unapred zna koliko mesta treba, i ${concept("with-capacity", "with_capacity")} ga zauzme jednom.</li>
        <li>${code("chunks_exact_mut(width).skip(1)")} deli niz na redove i preskače gornji okvir. Vidi ${concept("chunks-exact", "chunks_exact")}.</li>
        <li>${code("copy_from_slice")} prepiše ceo red odjednom, i traži da dužine budu jednake. Vidi ${concept("copy-from-slice", "copy_from_slice")}.</li>
        <li>U redu su ${code("u32")}, a ne ${code("usize")}, pa zauzima upola manje.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 286, title: "Walls and Gates", difficulty: "Srednje", url: "https://leetcode.com/problems/walls-and-gates/",
    meta: {
      date: "2026-12-22",
      card: "najmanje-koraka",
      summary: "U svaku praznu sobu tabele upiši broj koraka do najbližih vrata, zaobilazeći zidove.",
      topics: ["Graph", "Grid traversal", "Matrix"],
      techniques: ["Multi-source BFS", "Breadth-first search", "Brute force", "Forward and backward passes", "Repeated passes"],
      structures: ["Matrix", "Vec"],
      rust: ["chunks_exact", "copy_from_slice", "enumerate", "rev", "while let", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "g", label: "redovi: . soba, # zid, V vrata", size: 40 }],
      presets: [
        { label: "Dvoja vrata i zatvorena soba", values: { g: ".#V..#. ...#.## .#.#..# V#..#.." } },
        { label: "LeetCode 1", values: { g: ".#V. ...# .#.# V#.." } },
        { label: "Bez zidova, jedna vrata", values: { g: "..... ...V. ..... ....." } },
        { label: "Stepenice, mnogo prolaza", values: { g: "##.. #..# ..## V###" } },
        { label: "Hodnik: svaka vrata prepisuju", values: { g: "....... VVVV##. ......." } },
        { label: "Bez vrata", values: { g: "..# #.." } },
        { label: "Samo zid (LeetCode 2)", values: { g: "#" } },
      ],
      parse(q) {
        const rows = q.g.trim().toUpperCase().split(/[\s,;/]+/).filter(Boolean);
        if (!rows.length) throw new Error("tabela: treba bar jedan red.");
        if (rows.some((r) => !/^[.#V]+$/.test(r))) throw new Error("tabela: svaki red je niz znakova . (soba), # (zid) i V (vrata).");
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("tabela: svi redovi moraju da budu jednako dugi.");
        if (rows.length > MAX_R || rows[0].length > MAX_C) throw new Error(`tabela: za prikaz treba najviše ${MAX_R} redova i ${MAX_C} kolona.`);
        return { g: rows.map((r) => [...r].map((x) => ({ ".": EMPTY, "#": WALL, V: 0 })[x])) };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), rows = 1 + r(MAX_R), cols = 1 + r(MAX_C), wall = rnd() * 0.5, gate = rnd() * 0.3;
        return { g: Array.from({ length: rows }, () => Array.from({ length: cols }, () => (rnd() < wall ? WALL : rnd() < gate ? 0 : EMPTY))) };
      },
      valid: ({ g }, ans) => JSON.stringify(ans) === JSON.stringify(expected(g)),
    },
    scenes: [task, fromRooms, fromGates, sweeps, allGates],
    compare: {
      nLabel: "strana tabele",
      layouts: [["walls", "30 % zidova, n vrata"], ["open", "bez zidova, n vrata"], ["one", "bez zidova, jedna vrata"], ["corridor", "hodnik"]],
      race: [10, 30, 100],
      benchNote: "Tabela je n × n. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K; najsporija merenja su medijana tri. Svaki poziv u grupi dobija drugačiju tabelu, osim hodnika, koji je za svako n jedan. Pravljenje i brisanje tabele se ne mere. Pretraga iz svake sobe za jedna vrata i 250 × 250 nije merena.",
      verdictTitle: "Izabrano: sva vrata odjednom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : v < 1e9 ? `${num(Math.round(v / 1e5) / 10)} ms` : `${num(Math.round(v / 1e8) / 10)} s`);
        const names = { from_rooms: "iz svake sobe", from_gates: "od svakih vrata", sweeps: "napred i nazad" }, kinds = { walls: "sa zidovima", open: "bez zidova", one: "jedna vrata", corridor: "hodnik" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.all_gates * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.all_gates)}`)));
        const w = at("walls", 250), o = at("open", 250), c = at("corridor", 250);
        return `<p>Jedino je linearno i u najgorem slučaju. Za najveću tabelu, 250 × 250, sa zidovima mu treba ${t(w.all_gates)}, a u hodniku ${t(c.all_gates)}.</p>
        <ul><li><b>Zašto ne iz svake sobe:</b> na istoj tabeli sa zidovima traje ${t(w.from_rooms)}, dakle ${x(w.from_rooms, w.all_gates)} puta duže, a u hodniku ${t(c.from_rooms)}.</li>
        <li><b>Zašto ne od svakih vrata:</b> sa zidovima je ${x(w.from_gates, w.all_gates)} puta sporije, a u hodniku ${x(c.from_gates, c.all_gates)} puta, jer se ostatak hodnika prepisuje za svaka vrata.</li>
        <li><b>Zašto ne napred i nazad:</b> bez zidova je blizu, ${t(o.sweeps)} prema ${t(o.all_gates)}, i ne troši memoriju. Sa zidovima je ${x(w.sweeps, w.all_gates)} puta sporije, a u hodniku ${x(c.sweeps, c.all_gates)} puta.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Koliko puta se ista soba obradi", `
          <table><thead><tr><th>rešenje</th><th>ko počinje</th><th>koliko puta kroz sobu</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>iz svake sobe</td><td>svaka soba posebno</td><td>po jednom za svaku sobu kojoj je na putu</td><td>viđena polja i red</td></tr>
          <tr><td>od svakih vrata</td><td>svaka vrata posebno</td><td>po jednom za svaka vrata koja smanje broj</td><td>red</td></tr>
          <tr><td>napred i nazad</td><td>niko, ide se redom</td><td>jednom u svakom prolazu</td><td>ništa</td></tr>
          <tr><td>sva vrata odjednom</td><td>sva vrata zajedno</td><td>jednom</td><td>kopija i red</td></tr></tbody></table>`],
        ["Isti posao, drugi redosled", `
          <p>Drugo i četvrto rešenje imaju skoro isti kod. Razlika je u tome kada vrata uđu u red: jedna po jedna, ili sva pre početka. Zbog toga prvo mora da popravlja upisane brojeve, a drugo nikad. Kad su vrata samo jedna, ta dva rešenja rade isto, i razlika u merenju dolazi samo od kopije sa okvirom.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Udaljenost za sve sobe:</b> sva vrata odjednom.</li>
          <li><b>Samo jedna soba, jednom:</b> pretraga od te sobe, do prvih vrata. Ostatak tabele se i ne pogleda.</li>
          <li><b>Slika ili mapa bez prepreka, malo memorije:</b> napred i nazad, dva prolaza.</li>
          <li><b>Koraci nemaju istu cenu</b> (blato, stepenice): ${concept("dajkstrin-algoritam", "Dajkstrin algoritam")}, u koji se takođe na početku stave sva vrata, sa cenom 0.</li></ul>`],
        ["Kako saznati i koja su vrata", `
          <p>Uz broj se u sobu prepiše i redni broj vrata suseda od kog je broj stigao. To ne menja složenost, a cela tabela se tako podeli na područja, svako oko svojih vrata. Kad su dvoja vrata jednako blizu, pobede ona čiji talas prvi stigne na red.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija od svakih vrata.</b> Najkraći kod, a najgore ponašanje; opisana je kod drugog rešenja.</li>
          <li><b>Red po slojevima</b>, sa dva niza koji menjaju uloge. Ista pretraga, sa manje memorije za red. U probnom merenju je bila sporija od jednog niza.</li>
          <li><b>Pretraga pravo u datoj tabeli</b>, bez kopije. Ista ideja i manje memorije, ali svaki sused traži proveru granica i ulazak u drugi red. Dobar izbor kad je memorije malo, a zidova mnogo.</li>
          <li><b>Dajkstrin algoritam.</b> Tačan je, ali red po prednosti košta logaritam po polju, a ovde svi koraci vrede isto.</li></ul>`],
      ],
    },
  });
})();
