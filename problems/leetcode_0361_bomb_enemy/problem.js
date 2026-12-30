// Bomb Enemy: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const foes = (n) => `${n} ${plural(n, "neprijatelj", "neprijatelja", "neprijatelja")}`;
  const cells = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const spot = ([r, c]) => `(${r}, ${c})`;

  // ---------- račun ----------
  const MAX_R = 5, MAX_C = 7;
  const all = (g) => g.flatMap((row, r) => row.map((_, c) => [r, c]));
  const at = (g, [r, c]) => g[r]?.[c];
  const has = (list, r, c) => !!list?.some((p) => p[0] === r && p[1] === c);
  const foesIn = (g, list) => list.filter((p) => at(g, p) === "E").length;
  /** Polja od (r, c), bez njega, u smeru (dr, dc), do zida ili ivice; `wall` je zid koji je zaustavio. */
  const ray = (g, [r, c], dr, dc) => {
    const seen = [];
    for (let p = [r + dr, c + dc]; ; p = [p[0] + dr, p[1] + dc]) {
      const v = at(g, p);
      if (v === undefined) return { seen, wall: null };
      if (v === "W") return { seen, wall: p };
      seen.push(p);
    }
  };
  const rowPart = (g, p) => [...ray(g, p, 0, -1).seen.reverse(), p, ...ray(g, p, 0, 1).seen];
  const colPart = (g, p) => [...ray(g, p, -1, 0).seen.reverse(), p, ...ray(g, p, 1, 0).seen];
  const rowOf = (g, p) => foesIn(g, rowPart(g, p));
  const colOf = (g, p) => foesIn(g, colPart(g, p));
  const empties = (g) => all(g).filter((p) => at(g, p) === "0");
  const answerOf = (g) => Math.max(0, ...empties(g).map((p) => rowOf(g, p) + colOf(g, p)));

  // ---------- crtanje ----------
  const S = 36, P = 42, TOP = 64, LEFT = 40, RIGHT = 414;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /** Tabla sa brojevima redova i kolona. `look(r, c)` daje { text, state }. */
  function board(key, x, g, title, look, step = P) {
    const size = step - 6, out = [label(key + "t", x, TOP - 34, title)];
    for (let c = 0; c < g[0].length; c++) out.push(mark.text(`${key}c${c}`, x + c * step + size / 2, TOP - 8, c, { anchor: "middle", cls: "label", size: 12 }));
    g.forEach((row, r) => {
      out.push(mark.text(`${key}r${r}`, x - 8, TOP + r * step + size / 2 + 4, r, { anchor: "end", cls: "label", size: 12 }));
      row.forEach((_, c) => { const o = look(r, c); out.push(mark.cell(`${key}${r}_${c}`, x + c * step, TOP + r * step, size, size, o.text, { size: 17, state: o.state })); });
    });
    return out;
  }
  const plain = (g, r, c) => (g[r][c] === "W" ? "dim" : "idle");
  const strip = (key, y, name, values, look) => [label(key + "n", RIGHT, y - 10, name), ...values.map((v, c) => mark.cell(key + c, RIGHT + c * P, y, S, S, v ?? "", { size: 17, state: v == null ? "ghost" : look(c) }))];
  const panel = (lines, y = 120) => lines.map((t, i) => mark.text("p" + i, 590, y + i * 30, t, { anchor: "middle", cls: i ? "label" : "strong", size: i ? 14 : 20 }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedan broj važi za celu deonicu između zidova", height: 340,
    lead: "Tabla ima zidove <code>W</code>, neprijatelje <code>E</code> i prazna polja <code>0</code>. Bomba se stavlja na jedno prazno polje i uklanja sve <code>E</code> u njegovom redu i koloni, ali ne prolazi kroz zid. Koliko ih najviše može da ukloni?",
    frames({ g }) {
      const free = empties(g), best = answerOf(g), f = [];
      f.push({ lines: [`${g.length} × ${g[0].length}`, `praznih polja: ${free.length}`, `neprijatelja: ${foesIn(g, all(g))}`], say: `Bomba sme samo na prazno polje, a takvih je ovde ${free.length}. Za svako se pita isto: koliko se ${code("E")} vidi levo, desno, gore i dole, pre prvog zida?` });
      if (!free.length) { f.push({ done: true, lines: ["nema praznog polja", "odgovor: 0"], answer: 0, say: "Praznog polja nema, pa bomba nema gde da se stavi. Odgovor je 0, ma koliko neprijatelja bilo." }); return f; }
      const B = free.find((p) => rowOf(g, p) + colOf(g, p) === best);
      const rays = [["levo", 0, -1], ["desno", 0, 1], ["gore", -1, 0], ["dole", 1, 0]].map(([t, dr, dc]) => ({ t, ...ray(g, B, dr, dc) }));
      const stopped = rays.filter((x) => x.wall);
      f.push({ focus: B, look: rays.flatMap((x) => x.seen), lines: [`polje ${spot(B)}`, ...rays.map((x) => `${x.t}: ${foesIn(g, x.seen)}`)], say: `Sa polja ${spot(B)}: ${rays.map((x) => `${x.t} ${foesIn(g, x.seen)}`).join(", ")}, ukupno ${best}. ${stopped.length ? `Zid na ${spot(stopped[0].wall)} zaustavlja pogled ${stopped[0].t}, i ono iza njega se ne računa. ` : ""}Neprijatelj ne zaustavlja ništa: vide se i oni iza njega.` });
      const E = all(g).filter((p) => at(g, p) === "E").map((p) => ({ p, v: rowOf(g, p) + colOf(g, p) - 1 })).sort((a, b) => b.v - a.v)[0];
      if (E && E.v > best) f.push({ focus: E.p, look: [...rowPart(g, E.p), ...colPart(g, E.p)].filter((p) => String(p) !== String(E.p)), bad: true, lines: [`polje ${spot(E.p)}`, "zauzeto, ne sme"], say: `Zamka: sa polja ${spot(E.p)} bi se videlo još ${foes(E.v)}, više nego sa bilo kog praznog. Ali tu već stoji ${code("E")}, pa bomba ne može na njega. <b>Najbolje mesto se bira samo među praznima.</b>` });
      const R = rowPart(g, B), C = colPart(g, B), other = R.find((p) => at(g, p) === "0" && String(p) !== String(B));
      f.push({ focus: B, part: R, lines: [`deonica reda: ${rowOf(g, B)}`, "isti broj za svako", "polje u njoj"], say: `Ključno zapažanje: deo reda između dva zida je <b>deonica</b>. ${other ? `Polje ${spot(other)} je u istoj deonici kao ${spot(B)}, i u svom redu vidi iste neprijatelje, njih ${rowOf(g, B)}. ` : `Ova ima ${cells(R.length)} i ${foes(rowOf(g, B))}. `}Taj broj pripada deonici, a ne polju, i dovoljno je izračunati ga jednom.` });
      f.push({ focus: B, part: C, lines: [`deonica kolone: ${colOf(g, B)}`, "isto, samo uspravno"], say: `Isto važi uspravno. Deonica kolone kroz ${spot(B)} ima ${cells(C.length)}, a u njoj ${foesIn(g, C) === 1 ? "je" : "su"} ${foes(colOf(g, B))}. Svako polje table leži u tačno jednoj deonici reda i jednoj deonici kolone.` });
      f.push({ focus: B, part: [...R, ...C], sums: true, lines: [`${rowOf(g, B)} + ${colOf(g, B)} = ${best}`, "u praznom polju je", "zbir njegove dve deonice"], say: `Zato je odgovor za polje samo zbir dva broja: ${rowOf(g, B)} iz reda i ${colOf(g, B)} iz kolone. Tako su popunjena sva prazna polja. Umesto četiri pogleda sa svakog polja, broji se jednom po deonici.` });
      f.push({ done: true, sums: true, best, answer: best, lines: [`odgovor: ${best}`], say: `Najveći broj među praznim poljima je <b>${best}</b>. Vraća se samo broj, a ne i mesto.` });
      return f;
    },
    draw(f, { g }) {
      const own = (p) => rowOf(g, p) + colOf(g, p);
      return [...board("g", 60, g, f.sums ? "zbir dve deonice za svako prazno polje" : "tabla", (r, c) => {
        const v = g[r][c], focus = f.focus && f.focus[0] === r && f.focus[1] === c;
        const text = f.sums && v === "0" ? own([r, c]) : v;
        const state = focus ? "active" : has(f.look, r, c) ? (v === "E" ? "found" : "compare") : has(f.part, r, c) ? (v === "E" && !f.sums ? "found" : "compare") : f.done && f.best != null && v === "0" && own([r, c]) === f.best ? "found" : f.sums && v !== "0" ? "dim" : plain(g, r, c);
        return { text, state };
      }, 50), ...panel(f.lines)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>0 E 0 0        W W W
E 0 W E        0 0 0
0 E 0 0        E E E
-> 3           -> 1</pre>
        <p>U prvom se sa polja (1, 1) vide tri neprijatelja: levo, gore i dole. Onaj desno, na (1, 3), je iza zida. U drugom svako prazno polje vidi samo onog ispod sebe. Jedan red niže bi se videlo više, ali tamo nema praznog polja.</p>`],
      ["Ključno zapažanje", `
        <p>Zidovi dele svaki red i svaku kolonu na deonice. Dva polja iste deonice vide jedno drugo i sve između, pa u tom pravcu vide potpuno iste neprijatelje. Zato broj iz reda ne zavisi od polja, nego od deonice.</p>
        <p>Deonica ima manje nego polja, a zbir njihovih dužina, u jednom pravcu, je broj polja koja nisu zid. Prebrojati sve deonice reda znači pročitati tablu jednom, i isto toliko za kolone. Sve posle toga je sabiranje dva broja.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabla ima od 1 do 500 redova i od 1 do 500 kolona, dakle najviše 250.000 polja.</li>
        <li>Svako polje je ${code("'W'")}, ${code("'E'")} ili ${code("'0'")}. Prazno polje je <b>znak</b> nula, a ne broj 0.</li>
        <li>Sa jednog polja se vidi najviše 499 + 499 = 998 neprijatelja, pa tip nije problem.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Zauzeto polje.</b> Presek dve bogate deonice često je baš na slovu ${code("E")}. Takvo polje se ne računa.</li>
        <li><b>Nema nijednog praznog polja.</b> Odgovor je 0, a ne najveći broj iz neke deonice.</li>
        <li><b>${code("E")} ne zaklanja.</b> Samo zid zaustavlja. Ko stane kod prvog neprijatelja, dobija najviše 4.</li>
        <li><b>Kolona ima više deonica.</b> Broj za kolonu važi do sledećeg zida, a ne do dna table.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Sa svakog praznog polja pogled u četiri smera", height: 340,
    time: "O(m · n · (m + n))", space: "O(1)",
    lead: "Za svako prazno polje se ide levo, desno, gore i dole, i broji svako <code>E</code> do prvog zida ili ivice.",
    pro: "Piše tačno ono što zadatak kaže, i ne troši memoriju; brzo kad je zidova mnogo ili praznih polja malo", con: "Susedna polja iste deonice broje iste neprijatelje, svako za sebe",
    why: [["Prednost", "Kad je skoro sve zauzeto, malo je polja sa kojih uopšte treba gledati."], ["Mana", "Velika tabla bez zidova je najgori slučaj: svako polje pročita ceo svoj red i celu kolonu."]],
    frames({ g }) {
      const f = [], free = empties(g); let best = 0, reads = 0, saidAgain = false;
      f.push({ best, reads, hl: ["if grid[r][c] != '0' {"], say: `Tabla se prolazi redom, a ${free.length ? `pogled kreće samo sa praznih polja. Ima ih ${free.length}` : "pogled bi krenuo samo sa praznih polja, kojih nema"}.` });
      free.forEach((p, k) => {
        const rays = [["levo", 0, -1], ["desno", 0, 1], ["gore", -1, 0], ["dole", 1, 0]].map(([t, dr, dc]) => ({ t, ...ray(g, p, dr, dc) }));
        const sum = foesIn(g, rays.flatMap((x) => x.seen)), record = sum > best, before = free[k - 1];
        reads += rays.reduce((s, x) => s + x.seen.length + (x.wall ? 1 : 0), 0); best = Math.max(best, sum);
        const again = !saidAgain && before && has(rowPart(g, p), ...before) && rowOf(g, p);
        if (again) saidAgain = true;
        f.push({ at: p, look: rays.flatMap((x) => x.seen), walls: rays.flatMap((x) => (x.wall ? [x.wall] : [])), best, reads, sum, hl: record ? ["best = best.max(left + right + up + down);"] : ["let left = look(", "let right = look(", "let up = look(", "let down = look("], say: `Polje ${spot(p)}: ${rays.map((x) => `${x.t} ${foesIn(g, x.seen)}`).join(", ")}, zbir ${sum}.${record ? ` <b>Nov najveći: ${best}.</b>` : ""}${k === 0 ? " Svaki pogled staje kod zida ili kod ivice." : ""}${again ? ` U redu se vidi isto što i sa ${spot(before)}, a prebrojano je ponovo.` : ""}` });
      });
      f.push({ best, reads, done: true, answer: best, hl: ["pub fn max_killed_enemies"], say: `Odgovor je <b>${best}</b>. ${free.length ? `Pročitano je ${cells(reads)}, a tabla ih ima ${g.length * g[0].length}.` : "Nijedan pogled nije ni krenuo."}` });
      return f;
    },
    draw: (f, { g }) => [...board("g", 60, g, "tabla", (r, c) => ({ text: g[r][c], state: f.at && f.at[0] === r && f.at[1] === c ? "active" : has(f.walls, r, c) ? "seen" : has(f.look, r, c) ? (g[r][c] === "E" ? "found" : "compare") : plain(g, r, c) }), 50),
      ...panel([f.done ? `odgovor: ${f.best}` : f.sum == null ? "još ništa" : `zbir: ${f.sum}`, `najveći do sada: ${f.best}`, `pročitanih polja: ${f.reads}`])],
    article: [
      ["Ideja", `
        <p>${concept("gruba-sila", "Gruba sila")}: četiri pogleda sa svakog praznog polja. Pomoćna funkcija ${code("look")} dobije polja redom kojim se vide, prekine kod prvog zida i prebroji neprijatelje.</p>`],
      ["Zašto je tačno", `
        <p>Ništa se ne izvodi i ne pretpostavlja, pa je ovo i merilo za ostala rešenja. Polje sa kog se gleda je prazno, pa nije važno što se samo ne broji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n · (m + n))</b>. Na tabli 500 × 500 bez zidova svako polje vidi 998 drugih, pa je to skoro 250 miliona čitanja. <b>Memorija, O(1)</b>.</p>
        <p>Zidovi mnogo pomažu: kad je svako drugo polje zid, pogled u proseku stane posle jednog ili dva koraka, i vreme je tada praktično srazmerno broju polja.</p>`],
      ["Gde se posao ponavlja", `
        <p>Deonica reda sa L polja, od kojih je većina prazna, bude pročitana skoro L puta. Svaki put se dobije isti broj. Ostala tri rešenja taj broj računaju jednom ili dvaput.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("look")} prima ${concept("impl-iterator", "impl Iterator")}, pa ista funkcija radi za sva četiri smera. Razlikuje se samo redosled mesta koji joj se da.</li>
        <li>${concept("take-while", "take_while")} staje kod prvog zida, i dalje se ništa ne čita.</li>
        <li>Levo i gore se ide unazad, sa ${concept("rev", "rev")}. Bez toga bi brojanje krenulo od ivice i stalo kod pogrešnog zida.</li></ul>`],
    ],
  };

  // ---------- 2. četiri prolaza ----------
  const four = {
    id: "cetiri_prolaza", tab: "2. Četiri prolaza", name: "Četiri prolaza", file: "four_passes", technique: ["Forward and backward passes"], title: "Po jedan prolaz za svaki smer, a tabela skuplja zbir", height: 360,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Umesto da polje gleda na četiri strane, brojač prođe ceo red ili kolonu u jednom smeru i svakom polju ostavi koliko je neprijatelja do tada prešao. Zid ga vraća na nulu.",
    pro: "Četiri skoro ista, jednostavna prolaza; svaki smer može da se proveri posebno", con: "Cela tabela brojeva, i svako polje se obradi četiri puta",
    why: [["Prednost", "Isti oblik radi i kad smerovi ne vrede jednako, ili kad treba odgovor za svako polje."], ["Mana", "Levi i desni broj se računaju posebno, iako je potreban samo njihov zbir, a on je isti u celoj deonici."]],
    frames({ g }) {
      const R = g.length, C = g[0].length, f = [], seen = g.map((row) => row.map(() => 0)), list = (a) => a.join(", ");
      let best = 0;
      const snap = (o) => f.push({ seen: seen.map((r) => [...r]), best, ...o });
      const step = (n, v) => (v === "W" ? 0 : v === "E" ? n + 1 : n);
      snap({ hl: ["let mut seen = vec![vec![0; cols]; rows];"], say: "Tabela za svako polje skuplja koliko je neprijatelja viđeno u do sada obrađenim smerovima. Na početku su sve nule." });
      g.forEach((row, r) => {
        let n = 0; const go = row.map((v) => (n = step(n, v)));
        go.forEach((v, c) => (seen[r][c] += v));
        const wall = row.indexOf("W");
        snap({ r, name: "left, dok ide udesno", count: go, hl: ["left = step(left, row[c]);", "sums[c] += left;"], say: `Red ${r}, sleva. Brojač redom pokazuje ${list(go)}.${r === 0 ? ` Na slovu ${code("E")} poraste, a na praznom polju ostaje isti.` : ""}${wall >= 0 ? ` Na zidu, u koloni ${wall}, vraća se na nulu.` : ""} Svako polje dobije broj koji je na njemu zatečen.` });
        n = 0; const back = [...row].reverse().map((v) => (n = step(n, v))).reverse();
        back.forEach((v, c) => (seen[r][c] += v));
        snap({ r, name: "right, dok ide ulevo", count: back, hl: ["right = step(right, row[c]);", "sums[c] += right;"], say: `Isti red zdesna: ${list(back)}, gledano po kolonama. Dodaje se na ono što je već u tabeli.${r === 0 ? " Prazno polje sada zna koliko ih je i levo i desno." : ""}` });
      });
      const above = Array(C).fill(0), below = Array(C).fill(0);
      g.forEach((row, r) => {
        row.forEach((v, c) => { above[c] = step(above[c], v); seen[r][c] += above[c]; });
        snap({ r, name: "above, za svaku kolonu", count: [...above], hl: ["above[c] = step(above[c], grid[r][c]);", "seen[r][c] += above[c];"], say: r === 0 ? `Sada uspravno. Umesto da se ide niz jednu po jednu kolonu, drži se <b>po jedan brojač za svaku</b>, pa se tabla i dalje čita red po red. Red 0: ${list(above)}.` : `Red ${r}: brojači kolona su ${list(above)}, i dodaju se na zbir.` });
      });
      const total = g.map((row) => row.map(() => null));
      for (let r = R - 1; r >= 0; r--) {
        let grew = false;
        g[r].forEach((v, c) => { below[c] = step(below[c], v); if (v === "0") { total[r][c] = seen[r][c] + below[c]; if (total[r][c] > best) { best = total[r][c]; grew = true; } } });
        snap({ r, name: "below, za svaku kolonu", count: [...below], total: total.map((x) => [...x]), hl: ["best = best.max(seen[r][c] + below[c]);"], say: `${r === R - 1 ? "Poslednji prolaz ide odozdo. To je četvrti smer, pa je zbir za polje gotov čim se brojač doda, i odmah se poredi. " : ""}Red ${r}: brojači su ${list(below)}. ${g[r].includes("0") ? `Zbirovi praznih polja: ${list(total[r].filter((v) => v != null))}.${grew ? ` <b>Najveći je sada ${best}.</b>` : ""}` : "Praznih polja ovde nema."}` });
      }
      snap({ total, done: true, answer: best, hl: ["pub fn max_killed_enemies"], say: `Odgovor je <b>${best}</b>. Svako polje je obrađeno četiri puta, ukupno ${4 * R * C} ${plural(4 * R * C, "korak", "koraka", "koraka")}, bez obzira na to koliko je zidova.` });
      return f;
    },
    draw(f, { g }) {
      return [...board("g", LEFT, g, "tabla", (r, c) => ({ text: g[r][c], state: r === f.r ? (g[r][c] === "E" ? "found" : g[r][c] === "W" ? "dim" : "compare") : plain(g, r, c) })),
        ...board("s", RIGHT, g, f.total ? "zbir sva četiri smera" : "seen: zbir do sada", (r, c) => {
          const last = f.total?.[r][c];
          if (last != null) return { text: last, state: f.done ? (last === f.best ? "found" : "seen") : r === f.r ? "active" : "seen" };
          if (f.total && (f.done || r >= f.r)) return { text: "", state: "ghost" };
          return { text: f.seen[r][c], state: r === f.r ? "active" : g[r][c] === "0" ? "seen" : "dim" };
        }),
        ...(f.count ? strip("k", 304, f.name, f.count, () => "compare") : []),
        label("b", LEFT, 326, f.total ? `najveći do sada: ${f.best}` : "zbirovi još nisu gotovi")];
    },
    article: [
      ["Ideja", `
        <p>Isto rastavljanje kao kod zadatka ${problem("0238", "product_of_array_except_self", "dva_niza", "Product of Array Except Self")}: ono što se vidi sa svih strana je zbir onoga što se vidi sa svake posebno. A jedna strana se lako računa usput, jednim brojačem. Vidi ${concept("dva-prolaza-u-suprotnim-smerovima", "Forward and backward passes")}.</p>`],
      ["Zašto je tačno", `
        <p>Kad brojač stigne na prazno polje, on je broj neprijatelja od poslednjeg zida do tog polja. To je baš ono što se sa polja vidi u smeru iz kog je brojač došao. Četiri smera su nezavisna i nijedan neprijatelj nije u dva, pa se sabiraju.</p>
        <p>Na slovu ${code("E")} brojač već uključuje i njega samog, pa zbir tamo nije upotrebljiv. To ne smeta: takva polja se u poređenju preskaču.</p>`],
      ["Kolone bez skakanja po memoriji", `
        <p>Tabla je spisak redova, i svaki red stoji na svom mestu u memoriji. Kretanje niz jednu kolonu znači skok u drugi red pri svakom koraku. Zato se uspravni prolazi rade red po red, sa jednim brojačem po koloni. Broj koraka je isti, a čita se redom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>: četiri obrade svakog polja, za najveću tablu milion koraka. <b>Memorija, O(m · n)</b>: tabela sa brojem za svako polje, za 500 × 500 oko 1 MB, i dva reda brojača.</p>`],
      ["Koliko memorije stvarno treba", `
        <p>Četiri odvojene tabele, po jedna za smer, daju isti rezultat uz četiri puta više memorije. Pošto se koristi samo zbir, dovoljna je jedna u koju svaki prolaz dodaje. Poslednji prolaz ne mora ni da upisuje, jer se zbir odmah poredi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("step")} je pravilo za sva četiri prolaza na jednom mestu, napisano sa ${concept("match", "match")}.</li>
        <li>${code("grid.iter().zip(&mut seen)")} vodi red table i red zbirova zajedno: prvi se čita, drugi menja. Vidi ${concept("zip", "zip")}.</li></ul>`],
    ],
  };

  // ---------- 3. jedan prolaz ----------
  const single = {
    id: "jedan_prolaz", tab: "3. Jedan prolaz", name: "Jedan prolaz", file: "one_pass", technique: ["Rolling array", "Grouping consecutive runs"], title: "Prebroj deonicu kad počne, pa koristi broj do zida", height: 340,
    time: "O(m · n)", space: "O(n)",
    lead: "Na prvom polju deonice se pogleda unapred do zida i zapamti koliko je neprijatelja. Dok ne naiđe zid, taj broj važi. Za red je dovoljan jedan broj, a za kolone po jedan za svaku.",
    pro: "Kratak kod, nema cele tabele, i zbir je za svako polje spreman odmah", con: "Za kolone gleda nadole, pa skače iz reda u red; na početku svake deonice grananje",
    why: [["Prednost", "Isti broj se nikad ne računa dvaput, a pamti se samo ono što trenutno važi."], ["Mana", "Mora da vidi redove ispod, pa cela tabla mora da bude pri ruci."]],
    frames({ g }) {
      const C = g[0].length, col = Array(C).fill(0), f = []; let hits = 0, best = 0, walls = 0, saidRow = false, saidCol = false, saidKeep = false, reads = 0;
      const snap = (o) => f.push({ col: [...col], hits, best, ...o });
      snap({ hl: ["let mut row_hits = 0;", "let mut col_hits = vec![0; cols];"], say: `Jedan broj za deonicu reda u kojoj se stoji, i ${C} ${plural(C, "broj", "broja", "brojeva")} za deonice kolona. Dok prolaz ne krene, ništa ne znače.` });
      for (const p of all(g)) {
        const [r, c] = p, v = g[r][c];
        if (v === "W") { walls++; continue; }
        const newRow = c === 0 || g[r][c - 1] === "W", newCol = r === 0 || g[r - 1][c] === "W", hl = [];
        let say = `${walls ? `${walls === 1 ? "Zid pre ovog polja je preskočen" : "Zidovi pre ovog polja su preskočeni"}. ` : ""}Polje ${spot(p)}. `; walls = 0;
        const ahead = [];
        if (newRow) { const part = rowPart(g, p); hits = foesIn(g, part); reads += part.length; ahead.push(...part); hl.push("row_hits = part.filter(|&&cell| cell == 'E').count();"); say += `${c ? "Levo je zid" : "Levo je ivica"}, pa počinje nova deonica reda. Unapred, do zida${saidRow ? "" : " ili ivice"}: ${foes(hits)}. `; saidRow = true; }
        if (newCol) { const part = colPart(g, p); col[c] = foesIn(g, part); reads += part.length; ahead.push(...part); hl.push("col_hits[c] = part.filter(|&cell| cell == 'E').count();"); say += `${r ? "Iznad je zid" : "Iznad je ivica"}: nova deonica kolone, u njoj ${foes(col[c])}. `; if (r && !saidCol) { saidCol = true; say += "Stari broj te kolone se prepisuje, jer iza zida više ne važi. "; } }
        if (!newRow && !newCol && !saidKeep) { saidKeep = true; say += "Ni levo ni iznad nije zid, pa <b>oba broja i dalje važe</b> i ništa se ne broji. "; }
        const sum = hits + col[c], record = v === "0" && sum > best;
        if (v === "0") { best = Math.max(best, sum); hl.push("best = best.max(row_hits + col_hits[c]);"); say += `Zbir ${hits} + ${col[c]} = ${sum}.${record ? ` <b>Nov najveći: ${sum}.</b>` : ""}`; } else say += `Tu stoji ${code("E")}, pa se zbir ne računa.`;
        snap({ at: p, ahead, sum: v === "0" ? sum : null, record, hl: hl.length ? hl : ["if grid[r][c] == '0' {"], say });
      }
      snap({ done: true, answer: best, hl: ["best as i32"], say: `Odgovor je <b>${best}</b>. Unapred je pročitano ukupno ${cells(reads)}: svako polje koje nije zid tačno dvaput, jednom zbog reda i jednom zbog kolone.` });
      return f;
    },
    draw(f, { g }) {
      const p = f.at;
      return [...board("g", LEFT, g, "tabla", (r, c) => ({ text: g[r][c], state: p && p[0] === r && p[1] === c ? "active" : has(f.ahead, r, c) ? (g[r][c] === "E" ? "found" : "compare") : plain(g, r, c) })),
        label("hn", RIGHT, 70, "row_hits"), mark.cell("h", RIGHT, 80, S, S, f.hits, { size: 17, state: p ? "compare" : "idle" }),
        ...strip("k", 160, "col_hits", f.col, (c) => (p && c === p[1] ? "compare" : "idle")),
        ...(f.sum == null ? [] : [mark.text("s", RIGHT, 246, `${f.hits} + ${f.col[p[1]]} = ${f.sum}`, { size: 20, cls: "strong" })]),
        label("b", RIGHT, 290, f.done ? `odgovor: ${f.best}` : `najveći do sada: ${f.best}`, { size: 15 })];
    },
    article: [
      ["Ideja", `
        <p>Zapažanje iz scene „Zadatak“ se koristi doslovno: jedan broj za celu deonicu. Prolaz ide red po red, pa se u svakom trenutku nalazi u jednoj deonici reda, i zato je za red dovoljan jedan broj. Kolona ima onoliko koliko ih tabla ima, i svaka je u nekoj svojoj deonici, pa za njih treba niz.</p>`],
      ["Zašto je tačno", `
        <p>${code("row_hits")} se računa na prvom polju deonice reda, a sledeće računanje je tek na prvom polju sledeće. Između ta dva trenutka svako posećeno polje je u toj istoj deonici. Isto važi za ${code("col_hits[c]")}: menja se samo kad je iznad zid ili ivica, dakle kad u koloni c počinje nova deonica.</p>`],
      ["Zašto unutrašnja petlja ne kvari složenost", `
        <p>U kodu su petlje u tri nivoa, pa izgleda kao da je sporije od O(m · n). Ali unutrašnja se pokreće samo na početku deonice i pročita baš nju. Deonice jednog reda se ne preklapaju. Zato sva gledanja udesno zajedno pročitaju svako polje najviše jednom, i isto toliko sva gledanja nadole.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>: oko tri čitanja po polju, za najveću tablu oko 750.000. <b>Memorija, O(n)</b>: jedan broj po koloni, najviše 500 brojeva od po 8 bajtova.</p>`],
      ["Šta ga koči", `
        <p>Gledanje nadole u svakom koraku pređe u drugi red, a redovi su odvojeni u memoriji. Uz to se za svako polje pita da li je zid, da li počinje deonica i da li je prazno. Na slučajnoj tabli procesor te odgovore ne može da pogodi unapred. Sledeće rešenje uklanja i jedno i drugo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("grid[r][c..]")} je ${concept("isecak", "isečak")} od trenutnog polja do kraja reda, a za kolonu se iz svakog reda uzme jedno polje, sa ${code("map(|row| row[c])")}.</li>
        <li>${code("c == 0 || …")}: kad je leva strana ispunjena, desna se ne računa, pa ${code("c - 1")} nikad ne ide ispod nule.</li>
        <li>${code("count")} vraća ${code("usize")}, i svi brojevi ostaju u tom tipu do kraja.</li></ul>`],
    ],
  };

  // ---------- 4. kolona se zatvara kod zida ----------
  const NONE = null;
  const close = {
    id: "zatvaranje_kolone", tab: "4. Zatvaranje kolone", name: "Zatvaranje kolone", file: "column_close", best: true, technique: ["Rolling array", "Grouping consecutive runs"], title: "Ne gledaj nadole: saberi kad kolona stigne do zida", height: 370,
    time: "O(m · n)", space: "O(n)",
    lead: "Broj za kolonu je isti za celu deonicu, pa ne mora da se zna unapred. Dok deonica traje, kolona pamti samo najveći broj iz reda među svojim praznim poljima. Kad naiđe zid, tom broju se doda broj neprijatelja u koloni.",
    pro: "Tabla se čita redom, odozgo nadole, i nikad se ne gleda red ispod; najbrže u merenju već od deset polja po strani", con: "Zbir se ne zna dok se kolona ne zatvori, pa se ne vidi odmah koje polje je dalo odgovor",
    why: [["Zašto je izabrano", "Najbolja složenost, malo memorije, i najmanje vremena na svim velikim tablama."], ["Ključ", "Kad se svima doda isti broj, najveći ostaje najveći. Zato se dodavanje sme odložiti."]],
    frames({ g }) {
      const C = g[0].length, count = Array(C).fill(0), high = Array(C).fill(NONE), f = []; let best = 0, saidHigh = false, saidKeep = false, saidClose = false;
      const snap = (o) => f.push({ count: [...count], high: [...high], best, ...o });
      snap({ hits: null, hl: ["let mut enemies = vec![0; cols];", "let mut top = vec![NONE; cols];"], say: `Za svaku kolonu se pamte dva broja o deonici koja je u toku: koliko je neprijatelja do sada prošlo, i najveći broj iz reda među njenim praznim poljima. Praznih još nije bilo, pa je drugi red prazan.` });
      g.forEach((row, r) => {
        let start = 0;
        while (start <= C) {
          let end = start; while (end < C && row[end] !== "W") end++;
          if (end > start) {
            const cols = Array.from({ length: end - start }, (_, i) => start + i), hits = cols.filter((c) => row[c] === "E").length, up = [], keep = [];
            for (const c of cols) { if (row[c] === "E") count[c]++; else if (high[c] === NONE || hits > high[c]) { high[c] = hits; up.push(c); } else keep.push(c); }
            let say = `Red ${r}, ${cols.length > 1 ? `kolone ${start} do ${end - 1}` : `kolona ${start}`}: deonica sa ${hits === 1 ? "jednim neprijateljem" : foes(hits)}. `;
            if (hits) say += `${hits === 1 ? "Njegova kolona broji jednog" : "Njihove kolone broje po jednog"} više. `;
            if (up.length) say += saidHigh ? `Broj ${hits} se upisuje u ${up.length > 1 ? "kolone" : "kolonu"} ${up.join(", ")}. ` : `Prazna polja pamte broj ${hits} iz reda. Koliko ih je u koloni još se ne zna, i <b>ne mora</b>. `;
            if (up.length) saidHigh = true;
            if (keep.length) { say += saidKeep ? `Bez promene u ${keep.length > 1 ? "kolonama" : "koloni"} ${keep.join(", ")}.` : `U ${keep.length > 1 ? "kolonama" : "koloni"} ${keep.join(", ")} već stoji bar toliko, pa ostaje. Oba polja će dobiti isti dodatak, pa ono sa manjim brojem ne može da pobedi.`; saidKeep = true; }
            snap({ r, cols, hits, hl: ["let hits = targets.count() as i32;", "*count += i32::from(cell == 'E');", "*high = (*high).max("], say });
          }
          if (end < C) {
            const sum = high[end] === NONE ? null : high[end] + count[end], record = sum != null && sum > best;
            const was = count[end]; if (record) best = sum;
            snap({ r, wall: end, sum, record, hl: ["best = best.max(top[end] + enemies[end]);"], say: `Zid na ${spot([r, end])} zatvara kolonu ${end}. ${sum == null ? `U toj deonici nema nijednog praznog polja${was ? `, pa ${foes(was)} iz nje ne ${was === 1 ? "vredi" : "vrede"} ništa` : ""}.` : `${saidClose ? "Zbir" : "Tek sada se zna i njen broj neprijatelja, pa je zbir"} ${high[end]} + ${was} = ${sum}.${record ? " <b>Nov najveći.</b>" : ""}`}${saidClose ? "" : " Posle toga kolona kreće iz početka."}` });
            saidClose = true; count[end] = 0; high[end] = NONE;
          }
          start = end + 1;
        }
      });
      const sums = high.map((v, c) => (v === NONE ? null : v + count[c])), last = Math.max(best, ...sums.filter((v) => v != null));
      const grew = last > best; best = last;
      snap({ sums, closing: true, hl: ["let open = top.iter().zip(&enemies).map(|(high, count)| high + count);"], say: `Donja ivica zatvara sve kolone koje su ostale otvorene. Za svaku koja ima prazno polje se saberu dva broja jedan ispod drugog.${grew ? ` Najveći zbir je ${best}.` : " Nijedan zbir ne prelazi dosadašnji najveći."}` });
      snap({ sums, done: true, answer: best, hl: ["open.fold(best, i32::max)"], say: `Odgovor je <b>${best}</b>. Svako polje je pročitano iz svog reda, redom, i nijednom se nije gledalo u red ispod.` });
      return f;
    },
    draw(f, { g }) {
      const inPart = (c) => f.cols?.includes(c), shut = (c) => f.wall === c;
      const look = (c) => (inPart(c) ? "active" : shut(c) ? (f.record ? "found" : "compare") : "seen");
      const m = [...board("g", LEFT, g, "tabla", (r, c) => ({ text: g[r][c], state: r === f.r && inPart(c) ? (g[r][c] === "E" ? "found" : "compare") : r === f.r && shut(c) ? "active" : f.r != null && r < f.r ? (g[r][c] === "W" ? "dim" : "seen") : plain(g, r, c) })),
        ...strip("n", 80, "enemies: prošlo u ovoj deonici kolone", f.count, look), ...strip("t", 156, "top: najveći broj iz reda", f.high, look)];
      if (f.sums) m.push(...strip("z", 232, "zbir po koloni", f.sums, (c) => (f.done && f.sums[c] === f.best ? "found" : "compare")));
      else if (f.wall != null) m.push(mark.text("x", RIGHT, 246, f.sum == null ? `kolona ${f.wall}: nema praznog polja` : `kolona ${f.wall}: ${f.high[f.wall]} + ${f.count[f.wall]} = ${f.sum}`, { size: 17, cls: "strong" }));
      else if (f.hits != null) m.push(mark.text("x", RIGHT, 246, `hits = ${f.hits}`, { size: 17, cls: "strong" }));
      return [...m, label("b", RIGHT, 310, f.done ? `odgovor: ${f.best}` : `najveći do sada: ${f.best}`, { size: 15 })];
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje gleda nadole da bi broj za kolonu znalo unapred. Pitanje je zašto bi uopšte moralo da ga zna. Za prazna polja iste deonice kolone zbir je:</p>
        <pre>broj iz reda (za svako polje svoj)  +  broj iz kolone (svima isti)</pre>
        <p>Dodavanje istog broja svima ne menja ko je najveći. Zato je dovoljno pamtiti najveći broj iz reda, a broj iz kolone dodati jednom, kad se deonica završi. Do tada je i sam prebrojan, usput.</p>`],
      ["Zašto je tačno", `
        <p>Uzmi bilo koju deonicu kolone. Od njenog početka do kraja ${code("top[c]")} pamti najveći broj iz reda među njenim praznim poljima, a ${code("enemies[c]")} sve njene neprijatelje. U trenutku zatvaranja oba su konačna, pa je njihov zbir najbolji odgovor iz te deonice. Svako prazno polje je u tačno jednoj deonici kolone, i svaka se jednom zatvori: kod zida ili kod donje ivice.</p>`],
      ["Zamke", `
        <ul><li><b>Donja ivica.</b> Bez poslednjeg koraka se izgube sve deonice koje dopiru do dna, a na tabli bez zidova to su sve.</li>
        <li><b>Deonica bez praznog polja.</b> Ako bi ${code("top")} kretao od nule, zbir bi bio broj neprijatelja u koloni, i pogrešan odgovor na tabli ${code("E E")}. Zato kreće od vrlo malog broja, sa kojim je svaki zbir negativan.</li>
        <li><b>Zašto ne najmanji mogući broj?</b> Na ${code("i32::MIN")} sme da se doda pozitivan broj, pa bi radilo i sa njim. Polovina ostavlja mesta na obe strane, i ne mora da se razmišlja o znaku.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>: svaki deo reda se pročita dvaput, prvo da se prebroji, zatim da se upiše u kolone. <b>Memorija, O(n)</b>: dva niza po koloni, najviše 1.000 brojeva od po 4 bajta.</p>`],
      ["Šta se dobija pored brzine", `
        <p>Potreban je samo red koji se upravo čita. Tabla zato može da stiže red po red, iz datoteke ili sa mreže, i da bude mnogo viša nego što staje u memoriju. Nijedno od prva tri rešenja to ne može: sva u nekom trenutku čitaju redove ispod.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("row.split(|&cell| cell == 'W')")} deli red na deonice bez kopiranja. Vidi ${concept("split", "split")}. Dva zida zaredom daju prazan deo, i tada petlja po kolonama nema šta da radi, a zid se svejedno obradi.</li>
        <li>Delova je uvek za jedan više nego zidova, pa iza poslednjeg zida nema: to proverava ${code("end < cols")}.</li>
        <li>U petlji po poljima nema ${code("if")} koji bira da li se nešto upisuje. Oba broja se uvek upišu, ponekad sa istom vrednošću, pa sadržaj table ne može da zbuni procesor.</li>
        <li>${concept("zip", "zip")} vodi tri niza zajedno, bez indeksa i bez provere granica u svakom koraku.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 361, title: "Bomb Enemy", difficulty: "Srednje", url: "https://leetcode.com/problems/bomb-enemy/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: broj viđenih stavki u redu i koloni do prepreke se u stvarnim programima retko traži; korisna misao, da se isti dodatak svima sme odložiti do kraja grupe, objašnjena je na stranici",
      summary: "Najviše neprijatelja koji se sa jednog praznog polja table vide u redu i koloni, do prvog zida.",
      topics: ["Dynamic programming", "Matrix"],
      techniques: ["Brute force", "Forward and backward passes", "Grouping consecutive runs", "Rolling array"],
      structures: ["Matrix", "Vec"],
      rust: ["fold", "i32::MIN and i32::MAX", "impl Iterator", "match", "rev", "Slice", "split", "take_while", "zip"],
    },
    input: {
      fields: [{ id: "g", label: "redovi table, razdvojeni razmakom", size: 40 }],
      presets: [
        { label: "Najbolji presek je zauzet", values: { g: "0E0WEE 0W00E0 0W0EE0 EE0WEE" } },
        { label: "LeetCode 1", values: { g: "0E00 E0WE 0E00" } },
        { label: "LeetCode 2", values: { g: "WWW 000 EEE" } },
        { label: "Bez zidova", values: { g: "0E0E E00E 0EE0" } },
        { label: "Kolona sa dve deonice", values: { g: "E 0 W E 0" } },
        { label: "Nema praznog polja", values: { g: "EWE EEE" } },
        { label: "Mnogo zidova", values: { g: "0WEW0W0 WEW0WEW 0W0WEW0" } },
      ],
      parse(q) {
        const rows = q.g.trim().toUpperCase().replace(/O/g, "0").split(/[\s,;/]+/).filter(Boolean);
        if (!rows.length) throw new Error("tabla: treba bar jedan red.");
        if (rows.some((r) => !/^[WE0]+$/.test(r))) throw new Error("tabla: svaki red je niz znakova W, E i 0.");
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("tabla: svi redovi moraju da budu jednako dugi.");
        if (rows.length > MAX_R || rows[0].length > MAX_C) throw new Error(`tabla: za prikaz treba najviše ${MAX_R} redova i ${MAX_C} kolona.`);
        return { g: rows.map((r) => [...r]) };
      },
      random(rnd) {
        const R = 1 + Math.floor(rnd() * MAX_R), C = 1 + Math.floor(rnd() * MAX_C), w = rnd() * 0.5, e = rnd() * 0.8;
        return { g: Array.from({ length: R }, () => Array.from({ length: C }, () => (rnd() < w ? "W" : rnd() < e ? "E" : "0"))) };
      },
      /** Nezavisno od scena: red i kolona kao tekst, isečeni na zidovima. */
      valid({ g }, ans) {
        const part = (line, i) => { const t = line.join(""), from = t.lastIndexOf("W", i) + 1, to = t.indexOf("W", i); return t.slice(from, to < 0 ? undefined : to).split("E").length - 1; };
        let best = 0;
        g.forEach((row, r) => row.forEach((v, c) => { if (v === "0") best = Math.max(best, part(row, c) + part(g.map((x) => x[c]), r)); }));
        return ans === best;
      },
    },
    scenes: [task, brute, four, single, close],
    compare: {
      nLabel: "strana table",
      layouts: [["mixed", "petina zidova"], ["open", "bez zidova"], ["walls", "pola zidova"], ["full", "skoro sve zauzeto"]],
      race: [10, 30, 100, 500],
      benchNote: "Tabla je kvadratna, n × n. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Od polja koja nisu zid, trećina su neprijatelji. „Skoro sve zauzeto“ znači da u svakom redu postoji samo jedno prazno polje, a ostalo su neprijatelji. Svaki poziv u grupi dobija drugačiju tablu. U vreme ulazi i oslobađanje table.",
      verdictTitle: "Izabrano: zatvaranje kolone",
      verdict(bench, num) {
        const row = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { brute_force: "gruba sila", four_passes: "četiri prolaza", one_pass: "jedan prolaz" }, kinds = { mixed: "petina zidova", open: "bez zidova", walls: "pola zidova", full: "skoro sve zauzeto" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.column_close * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.column_close)}`)));
        const m = row("mixed", 500), o = row("open", 500), w = row("walls", 500);
        return `<p>Najbolja složenost, O(m · n) vremena i O(n) memorije, i najkraće vreme na velikim tablama. Tablu 500 × 500 sa petinom zidova reši za ${t(m.column_close)}, a bez zidova za ${t(o.column_close)}.</p>
        <ul><li><b>Zašto ne jedan prolaz:</b> ista složenost, a na istim tablama ${t(m.one_pass)} i ${t(o.one_pass)}, dakle ${x(m.one_pass, m.column_close)} i ${x(o.one_pass, o.column_close)} puta duže. On gleda niz kolone i grana se na svakom polju.</li>
        <li><b>Zašto ne četiri prolaza:</b> ${t(m.four_passes)} i ${t(o.four_passes)}, uz 1 MB za tabelu. Svako polje se obradi četiri puta.</li>
        <li><b>Zašto ne gruba sila:</b> bez zidova joj treba ${t(o.brute_force)}. Kad su zidovi česti, pogledi su kratki, pa je sa ${t(w.brute_force)} brža od četiri prolaza (${t(w.four_passes)}), ali i dalje ${x(w.brute_force, w.column_close)} puta sporija od izabranog.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj tabli."}</li></ul>`;
      },
      article: [
        ["Šta koje rešenje pamti", `
          <table><thead><tr><th>rešenje</th><th>broj iz reda</th><th>broj iz kolone</th><th>gleda redove ispod</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>ispočetka za svako polje</td><td>ispočetka za svako polje</td><td>da</td></tr>
          <tr><td>četiri prolaza</td><td>levi i desni, u tabeli</td><td>gornji i donji, u tabeli</td><td>da</td></tr>
          <tr><td>jedan prolaz</td><td>jedan broj</td><td>po kolona jedan, unapred</td><td>da</td></tr>
          <tr><td>zatvaranje kolone</td><td>najveći po koloni</td><td>po kolona jedan, usput</td><td>ne</td></tr></tbody></table>`],
        ["Gledaj unapred ili sačekaj", `
          <p>Treće i četvrto rešenje polaze od istog zapažanja, i razlikuju se samo u trenutku kad se broj iz kolone sazna. Prvo ga traži na početku deonice, a drugo ga dočeka na kraju. Čekanje je moguće zato što se traži samo najveći zbir, a svi u grupi dobijaju isti dodatak.</p>
          <p>Kad bi trebalo vratiti zbir za <b>svako</b> polje, čekanje ne bi bilo dovoljno: tada su bolja četiri prolaza ili jedan prolaz.</p>`],
        ["Srodni zadaci", `
          <ul><li>${problem("0238", "product_of_array_except_self", "u_mestu", "Product of Array Except Self")}: isto razdvajanje na levo i desno, u jednom redu.</li>
          <li>${problem("0221", "maximal_square", "jedan-red", "Maximal Square")} i ${problem("0064", "minimum_path_sum", "", "Minimum Path Sum")}: i tamo je dovoljan jedan red brojeva umesto cele tabele, jer se stari posle upotrebe više ne čita.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Četiri odvojene tabele</b>, po jedna za smer. Isto što i četiri prolaza, uz četiri puta više memorije.</li>
          <li><b>Redni broj deonice za svako polje.</b> Prvo se svakoj deonici da broj i prebroje neprijatelji, a zatim se za svako prazno polje saberu dva člana. Tačno je i O(m · n), ali traži dve tabele, a jedan prolaz radi isto bez njih.</li>
          <li><b>${concept("prefiksni-zbirovi", "Prefiksni zbirovi")} i položaj najbližeg zida.</b> Broj u deonici se dobije oduzimanjem, ali za svako polje treba znati oba zida, pa je to više posla od samog brojanja.</li></ul>`],
      ],
    },
  });
})();
