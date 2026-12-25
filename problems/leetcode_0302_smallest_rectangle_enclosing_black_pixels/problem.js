// Smallest Rectangle Enclosing Black Pixels: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const spot = ([r, c]) => `(${r}, ${c})`;
  const has = (list, r, c) => !!list?.some((p) => p[0] === r && p[1] === c);

  // ---------- račun, nezavisan od scena ----------
  const MAX_R = 6, MAX_C = 8;
  const black = (g, r, c) => g[r]?.[c] === "1";
  const blacks = (g) => g.flatMap((row, r) => row.flatMap((v, c) => (v === "1" ? [[r, c]] : [])));
  /** Prvi i poslednji red i kolona u kojima ima crnog; oba kraja se računaju. */
  const box = (cells) => ({ t: Math.min(...cells.map((p) => p[0])), b: Math.max(...cells.map((p) => p[0])), l: Math.min(...cells.map((p) => p[1])), r: Math.max(...cells.map((p) => p[1])) });
  const high = (q) => q.b - q.t + 1, wide = (q) => q.r - q.l + 1, area = (q) => high(q) * wide(q);
  const connected = (g) => {
    const all = blacks(g), seen = [all[0]];
    for (const [r, c] of seen) for (const p of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) if (black(g, ...p) && !has(seen, ...p)) seen.push(p);
    return seen.length === all.length;
  };

  // ---------- crtanje ----------
  const S = 34, P = 40, X = 70, Y = 48, PANEL = 602, LOW = 6;
  const at = (r, c) => [X + c * P, Y + r * P];
  function grid(g, look) {
    const out = [];
    g[0].forEach((_, c) => out.push(mark.text("c" + c, at(0, c)[0] + S / 2, Y - 14, c, { anchor: "middle", cls: "label", size: 12 })));
    g.forEach((row, r) => {
      out.push(mark.text("r" + r, X - 14, at(r, 0)[1] + S / 2 + 4, r, { anchor: "end", cls: "label", size: 12 }));
      row.forEach((v, c) => out.push(mark.cell(`g${r}_${c}`, ...at(r, c), S, S, v, { size: 16, state: look(r, c) })));
    });
    return out;
  }
  /** Okvir pravougaonika: četiri duži u razmacima između polja. */
  function frame(q, state) {
    const g = (P - S) / 2, x1 = X + q.l * P - g, x2 = X + (q.r + 1) * P - g, y1 = Y + q.t * P - g, y2 = Y + (q.b + 1) * P - g;
    return [mark.link("bt", x1, y1, x2, y1, { state }), mark.link("bb", x1, y2, x2, y2, { state }), mark.link("bl", x1, y1, x1, y2, { state }), mark.link("br", x2, y1, x2, y2, { state })];
  }
  /** Traka desno od slike (za redove) i ispod nje (za kolone); polje je { t, state } ili null. */
  const strips = (g, rows, cols) => [
    ...(rows ?? []).map((o, r) => mark.cell("sr" + r, X + g[0].length * P + LOW, at(r, 0)[1], S, S, o.t, { size: 13, state: o.state })),
    ...(cols ?? []).map((o, c) => mark.cell("sc" + c, at(0, c)[0], Y + g.length * P + LOW, S, S, o.t, { size: 13, state: o.state })),
  ];
  const panel = (lines) => lines.map((t, i) => mark.text("p" + i, PANEL, 116 + i * 32, t, { anchor: "middle", cls: i ? "label" : "strong", size: i ? 14 : 18 }));
  const bounds = (q) => [`redovi ${q.t} do ${q.b}`, `kolone ${q.l} do ${q.r}`];
  const HEIGHT = 340;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Redovi sa crnim poljem nemaju rupu", height: HEIGHT,
    lead: "Sva crna polja (1) čine jednu povezanu oblast, a jedno od njih je dato. Treba površina najmanjeg pravougaonika koji ih sve sadrži, i to bez čitanja cele slike.",
    frames({ g, x, y }) {
      const all = blacks(g), q = box(all), f = [];
      const rows = g.map((row) => row.includes("1")), cols = g[0].map((_, c) => g.some((row) => row[c] === "1"));
      const tell = (list) => list.map((v) => ({ t: v ? "da" : "ne", state: v ? "found" : "dim" }));
      f.push({ given: true, lines: [`dato: ${spot([x, y])}`, `red ${x}, kolona ${y}`], say: `Slika ${g.length} × ${g[0].length}, sa ${all.length} ${plural(all.length, "crnim poljem", "crna polja", "crnih polja")}. Dato je jedno od njih, ${spot([x, y])}: prvo ide red, pa kolona. Ne zna se da li je na ivici oblasti ili u njenoj sredini.` });
      f.push({ rows: tell(rows), lines: ["ima li red crno?", bounds(q)[0]], say: `Za visinu nije važno gde su crna polja u redu, nego samo <b>ima li ih</b>. Uz svaki red piše odgovor. Prvi red sa „da“ je ${q.t}, a poslednji ${q.b}, pa je visina ${q.b} − ${q.t} + 1 = ${high(q)}.` });
      f.push({ rows: tell(rows), cols: tell(cols), lines: ["ima li kolona crno?", bounds(q)[1]], say: `Isto za kolone, ispod slike. Prva sa „da“ je ${q.l}, a poslednja ${q.r}, pa je širina ${q.r} − ${q.l} + 1 = ${wide(q)}.` });
      f.push({ rows: tell(rows), cols: tell(cols), solid: true, lines: ["„da“ su uvek zajedno", "bez „ne“ između"], say: `Važno: odgovori „da“ stoje <b>jedan do drugog</b>, i u redovima i u kolonama. To nije slučajno. Da je između dva takva reda jedan bez crnog, oblast bi morala da ga preskoči, a tada ne bi bila povezana.` });
      let a = y, b = y; while (black(g, x, a - 1)) a--; while (black(g, x, b + 1)) b++;
      let c = x, d = x; while (black(g, c - 1, y)) c--; while (black(g, d + 1, y)) d++;
      const naive = { t: c, b: d, l: a, r: b };
      if (area(naive) < area(q)) f.push({ given: true, box: naive, bad: true, lines: [`${high(naive)} · ${wide(naive)} = ${area(naive)}`, "premalo"], say: `Zamka: krenuti od datog polja i u <b>njegovom</b> redu i koloni ići dok ima crnog. Tako se dobije ${high(naive)} · ${wide(naive)} = ${area(naive)}, a van okvira ostanu crna polja. Mora da se pita za ceo red i celu kolonu.` });
      f.push({ done: true, box: q, answer: area(q), lines: [`${high(q)} · ${wide(q)} = ${area(q)}`, ...bounds(q)], say: `Najmanji pravougaonik ide od reda ${q.t} do ${q.b} i od kolone ${q.l} do ${q.r}. Površina je ${high(q)} · ${wide(q)} = <b>${area(q)}</b>. U nju ulaze i bela polja unutar okvira.` });
      return f;
    },
    draw: (f, { g, x, y }) => [...(f.box ? frame(f.box, f.bad ? "compare" : "found") : []), ...grid(g, (r, c) => (f.given && r === x && c === y ? "active" : black(g, r, c) ? (f.done ? "found" : f.solid ? "seen" : f.bad && (r < f.box.t || r > f.box.b || c < f.box.l || c > f.box.r) ? "compare" : "idle") : "dim")), ...strips(g, f.rows, f.cols), ...panel(f.lines)],
    article: [
      ["Šta se traži", `
        <p>Primer sa LeetCode-a, sa datim poljem (0, 2):</p>
        <pre>0 0 1 0
0 1 1 0
0 1 0 0   -> 6</pre>
        <p>Crna polja su u redovima 0 do 2 i u kolonama 1 i 2, pa je odgovor 3 · 2 = 6. Stranice pravougaonika su paralelne sa ivicama slike.</p>`],
      ["Četiri broja su dovoljna", `
        <p>Pravougaonik određuju prvi i poslednji red i prva i poslednja kolona u kojima ima crnog. Svako rešenje na ovoj stranici traži baš ta četiri broja, i na kraju množi visinu i širinu. Razlika je samo u tome koliko polja pročita da bi ih našlo.</p>`],
      ["Zašto nema rupe", `
        <p>Uzmi dva crna polja, jedno u redu 1, drugo u redu 4. Oblast je povezana, pa od prvog do drugog vodi put preko crnih polja. Jedan korak menja red najviše za jedan. Zato put mora da prođe i kroz red 2 i kroz red 3, i u oba postoji crno polje. Za kolone važi isto.</p>
        <p>Kad se slika „pritisne“ na jednu ivicu, tako da od svakog reda ostane samo da ili ne, dobije se jedan neprekidan niz odgovora „da“. A u takvom nizu kraj može da se nađe ${concept("binarna-pretraga", "binarnom pretragom")}.</p>`],
      ["Zamke", `
        <ul><li><b>Unutar jednog reda rupa sme da postoji.</b> U početnom primeru red 3 ima belo polje između crnih. Bez rupe je niz odgovora po redovima, a ne sam red.</li>
        <li><b>x je red, a y kolona.</b> Obrnuto od uobičajenog crtanja, pa ih je lako zameniti. Na kvadratnoj slici se greška ponekad i ne primeti.</li>
        <li><b>Plus jedan.</b> Od reda 1 do reda 4 su četiri reda, a ne tri.</li>
        <li><b>Polja su znakovi.</b> U slici su ${code("'0'")} i ${code("'1'")}, a ne brojevi.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Slika ima od 1 do 100 redova i isto toliko kolona.</li>
        <li>Crna polja su tačno jedna oblast, povezana gore, dole, levo i desno, a polje (x, y) je crno. Zato odgovor uvek postoji i nije nula.</li>
        <li>Traži se rešenje brže od O(m · n), dakle ono koje ne čita svako polje.</li></ul>`],
    ],
  };

  // ---------- 1. ceo prolaz ----------
  const scan = {
    id: "ceo-prolaz", tab: "1. Ceo prolaz", name: "Ceo prolaz", file: "full_scan", technique: ["Brute force"], title: "Pročitaj sve i pamti krajnja mesta", height: HEIGHT,
    time: "O(m · n)", space: "O(1)",
    lead: "Svako polje se pročita jednom. Kad je crno, možda pomera jednu od četiri stranice pravougaonika. Posle poslednjeg polja su sve četiri na mestu.",
    pro: "Radi i kad crna polja nisu povezana, i ne treba mu dato polje", con: "Čita svako polje, a zadatak traži manje od toga",
    why: [["Prednost", "Jedino ne zavisi ni od čega što zadatak obećava o crnim poljima."], ["Mana", "Slika 100 × 100 su uvek 10.000 čitanja, i kad je crno samo jedno polje."]],
    frames({ g, x, y }) {
      const f = [], cols = g[0].length;
      let q = { t: x, b: x, l: y, r: y }, saidSame = false, saidEmpty = false;
      f.push({ row: -1, box: { ...q }, lines: ["okvir: jedno polje", ...bounds(q)], hl: ["let (mut top, mut bottom) = (x as usize, x as usize);", "let (mut left, mut right) = (y as usize, y as usize);"], say: `Okvir na početku sadrži samo dato polje ${spot([x, y])}. Ono je sigurno crno, pa ne treba smišljati početne vrednosti kao što je „beskonačno“.` });
      g.forEach((row, r) => {
        const here = range(cols).filter((c) => row[c] === "1"), old = q;
        if (here.length) q = { t: Math.min(q.t, r), b: Math.max(q.b, r), l: Math.min(q.l, here[0]), r: Math.max(q.r, here.at(-1)) };
        const moved = [["t", "gornja", "red"], ["b", "donja", "red"], ["l", "leva", "kolonu"], ["r", "desna", "kolonu"]].filter(([k]) => q[k] !== old[k]).map(([k, name, what]) => `${name} stranica ide na ${what} ${q[k]}`);
        let say;
        if (!here.length) { say = `Red ${r}: sve je belo.${saidEmpty ? "" : ` Ipak je pročitano svih ${cols} polja, jer se to ne zna unapred.`}`; saidEmpty = true; }
        else if (moved.length) say = `Red ${r}: crno je u ${here.length === 1 ? "koloni" : "kolonama"} ${join(here)}. ${join(moved).replace(/^./, (s) => s.toUpperCase())}.`;
        else { say = `Red ${r}: crno je u ${here.length === 1 ? "koloni" : "kolonama"} ${join(here)}, ali je sve već u okviru.${saidSame ? "" : " Ništa se ne pomera."}`; saidSame = true; }
        f.push({ row: r, box: { ...q }, moved: moved.length > 0, lines: [`pročitano: ${(r + 1) * cols}`, ...bounds(q)], hl: here.length ? ["top = top.min(r);", "bottom = bottom.max(r);", "left = left.min(c);", "right = right.max(c);"] : ["if pixel == '1' {"], say });
      });
      f.push({ row: g.length, box: q, done: true, answer: area(q), lines: [`${high(q)} · ${wide(q)} = ${area(q)}`, `pročitano: ${g.length * cols}`], hl: ["((bottom - top + 1) * (right - left + 1)) as i32"], say: `Visina ${high(q)}, širina ${wide(q)}, odgovor <b>${area(q)}</b>. Pročitano je svih ${fields(g.length * cols)}.` });
      return f;
    },
    draw: (f, { g }) => [...frame(f.box, f.done ? "found" : f.moved ? "active" : "seen"), ...grid(g, (r, c) => (r === f.row ? (black(g, r, c) ? "active" : "compare") : !black(g, r, c) ? "dim" : f.done ? "found" : r < f.row ? "seen" : "idle")), ...panel(f.lines)],
    article: [
      ["Ideja", `
        <p>Najmanji i najveći red i kolona među crnim poljima: četiri brojača, koji se popravljaju dok se slika čita. To je ${concept("gruba-sila", "gruba sila")} za ovaj zadatak, i jedino rešenje koje čitalac može da proveri jednim pogledom.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog pročitanog polja okvir je najmanji pravougaonik koji sadrži sva do tada pročitana crna polja i dato polje. Crno polje van okvira ga raširi tačno do sebe, a ono unutar okvira ne menja ništa.</p>`],
      ["Šta radi bolje od ostalih", `
        <p>Ne traži da crna polja budu povezana. Kad bi na slici bile dve odvojene mrlje, druga dva rešenja bi vratila pogrešan broj, bez ikakvog upozorenja. Ako povezanost nije garantovana, ovo je rešenje koje treba uzeti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>: za najveću sliku 10.000 polja. <b>Memorija, O(1)</b>: četiri broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("enumerate", "enumerate")} daje broj reda i kolone uz samo polje, pa nema indeksiranja ni provere granica.</li>
        <li>Računa se sa ${code("usize")}, a rezultat se tek na kraju pretvara u ${code("i32")}. Najviše 100 · 100 staje svuda.</li>
        <li>Dato polje služi samo kao početna vrednost. Bez njega bi najmanji red krenuo od ${code("usize::MAX")}.</li></ul>`],
    ],
  };

  // ---------- 2. obilazak ----------
  const SHOW = 7;
  const flood = {
    id: "obilazak", tab: "2. Obilazak oblasti", name: "Obilazak oblasti", file: "flood", technique: ["Flood fill", "Depth-first search"], title: "Od datog polja preko suseda", height: 370,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Oblast je povezana, a jedno njeno polje je poznato. Zato se do svih crnih polja stiže idući od suseda do suseda, i ostatak slike se ne čita.",
    pro: "Vreme zavisi od veličine oblasti, a ne od veličine slike", con: "Mora da poseti svako crno polje, i ona u sredini, koja okvir nikad ne pomere",
    why: [["Prednost", "Za sasvim malu oblast na velikoj slici je najbrže od tri."], ["Mana", "Kad je crno skoro sve, sporije je i od čitanja cele slike."]],
    frames({ g, x, y }) {
      const f = [], sunk = [[x, y]], stack = [[x, y]], read = new Set([`${x},${y}`]);
      let q = { t: x, b: x, l: y, r: y }, saidInner = false, saidWait = false;
      const snap = (o) => f.push({ stack: stack.map((p) => [...p]), sunk: sunk.map((p) => [...p]), box: { ...q }, ...o });
      snap({ lines: ["na steku: 1", ...bounds(q)], hl: ["image[x][y] = '0';", "let mut stack = vec![(x, y)];"], say: `Dato polje ${spot([x, y])} ide na stek i odmah se prebriše u belo. Tako ga niko neće staviti po drugi put.` });
      while (stack.length) {
        const [r, c] = stack.pop(), old = q, around = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]], added = [];
        const waits = around.find((p) => has(stack, ...p));
        q = { t: Math.min(q.t, r), b: Math.max(q.b, r), l: Math.min(q.l, c), r: Math.max(q.r, c) };
        const grew = JSON.stringify(q) !== JSON.stringify(old);
        for (const p of around) { if (g[p[0]]?.[p[1]] != null) read.add(String(p)); if (black(g, ...p) && !has(sunk, ...p)) { sunk.push(p); stack.push(p); added.push(p); } }
        let more = "";
        if (waits && !saidWait) { saidWait = true; more = ` Sused ${spot(waits)} već čeka na steku. Pošto je prebrisan kad je stavljen, ne ulazi ponovo.`; }
        else if (!grew && f.length > 1 && !saidInner) { saidInner = true; more = " Okvir se nije pomerio, ali polje je moralo da se poseti: kroz njega se stiže dalje."; }
        snap({ at: [r, c], added, grew, lines: [`pročitano: ${read.size}`, ...bounds(q)], hl: ["while let Some((r, c)) = stack.pop() {", ...(added.length ? ["stack.push((r, c));"] : [])], say: `Skida se ${spot([r, c])}. ${grew ? `Okvir se širi: redovi ${q.t} do ${q.b}, kolone ${q.l} do ${q.r}. ` : ""}${added.length ? `Na stek ${added.length === 1 ? "ide sused" : "idu susedi"} ${join(added.map(spot))}.` : "Novih crnih suseda nema."}${more}` });
      }
      snap({ done: true, answer: area(q), lines: [`${high(q)} · ${wide(q)} = ${area(q)}`, `pročitano: ${read.size} od ${g.length * g[0].length}`], hl: ["((bottom - top + 1) * (right - left + 1)) as i32"], say: `Stek je prazan. ${sunk.length === 1 ? "Posećeno je jedno jedino crno polje" : `Posećeno je ${sunk.length} crnih polja, svako jednom`}, a sa belim susedima ${plural(read.size, "je pročitano", "su pročitana", "je pročitano")} ${fields(read.size)} od ${g.length * g[0].length}. Odgovor je ${high(q)} · ${wide(q)} = <b>${area(q)}</b>.` });
      return f;
    },
    draw(f, { g }) {
      const cut = Math.max(0, f.stack.length - SHOW), shown = f.stack.slice(cut), x0 = 220;
      return [...frame(f.box, f.done ? "found" : f.grew ? "active" : "seen"),
        ...grid(g, (r, c) => (f.at && f.at[0] === r && f.at[1] === c ? "active" : !black(g, r, c) ? "dim" : f.done ? "found" : has(f.added, r, c) ? "found" : has(f.stack, r, c) ? "compare" : has(f.sunk, r, c) ? "seen" : "idle")),
        ...panel(f.lines),
        mark.text("ls", x0 - 12, 348, `stek, vrh desno${cut ? ` (+${cut})` : ""}`, { anchor: "end", cls: "label", size: 14 }),
        ...(shown.length ? shown.map((p, i) => mark.cell("s" + p, x0 + i * 54, 326, 48, 34, `${p[0]},${p[1]}`, { size: 14, state: has(f.added, ...p) ? "found" : "compare" })) : [mark.text("es", x0, 348, "prazan", { cls: "label", size: 13 })])];
    },
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("popunjavanje-oblasti", "popunjavanje oblasti")} iz zadatka ${problem("0200", "number_of_islands", "Number of Islands")}, samo što se ne broji nego meri. Svako posećeno polje je crno, pa se za njega uradi isto što i u celom prolazu: okvir se po potrebi proširi.</p>`],
      ["Zašto je tačno", `
        <p>Povezanost znači baš to da od datog polja do svakog crnog vodi put preko crnih suseda. Obilazak prati sve takve puteve, pa nijedno crno polje ne ostane neposećeno. Bela polja ga zaustavljaju, pa ne odlazi nigde van oblasti.</p>`],
      ["Zašto se polje briše pre stavljanja na stek", `
        <p>Do istog polja se stiže sa više strana. Da se briše tek pri skidanju, do tada bi ga svaki sused stavio još jednom, i stek bi mogao da bude nekoliko puta duži od oblasti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b> u najgorem slučaju, kad je sve crno: tada je to 10.000 polja, i oko svakog četiri provere. Tačnije, vreme prati broj crnih polja.</p>
        <p><b>Memorija, O(m · n)</b>, zbog steka. Zadatak traži manje od O(m · n) vremena, pa ovo rešenje na velikoj oblasti ne ispunjava zahtev.</p>`],
      ["Ne pišu se četiri obilaska, ni rekurzija", `
        <p>Jedan obilazak nalazi sve četiri stranice. Rekurzivni oblik bi bio kraći, ali dubina poziva može da bude jednaka broju crnih polja. ${concept("stek", "Stek")} na heap-u nema to ograničenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let mut image = image;")} uzima sliku kao promenljivu koja sme da se menja. Funkcija je već njen vlasnik, pa se ništa ne kopira.</li>
        <li>Levo od kolone 0 ${concept("wrapping-add", "wrapping_sub")} daje najveći mogući ${code("usize")}, i uslov ${code("c < cols")} ga odbija. Obično oduzimanje bi u razvojnoj verziji prekinulo program.</li></ul>`],
    ],
  };

  // ---------- 3. binarna pretraga ----------
  const SIDES = [
    { key: "t", rows: true, call: "let top = first(0, x, row_has);", name: "Gornja stranica", rising: true },
    { key: "b", rows: true, call: "let bottom = first(x + 1, image.len(), |r| !row_has(r));", name: "Donja stranica", rising: false },
    { key: "l", rows: false, call: "let left = first(0, y, col_has);", name: "Leva stranica", rising: true },
    { key: "r", rows: false, call: "let right = first(y + 1, image[0].len(), |c| !col_has(c));", name: "Desna stranica", rising: false },
  ];
  const halving = {
    id: "polovljenje", tab: "3. Binarna pretraga", name: "Binarna pretraga", file: "binary_search", best: true, technique: ["Binary search"], title: "Svaka stranica polovljenjem", height: HEIGHT,
    time: "O(m log n + n log m)", space: "O(1)",
    lead: "Iznad datog polja idu prvo redovi bez crnog, pa redovi sa crnim. Jedno pitanje o srednjem redu zato rešava polovinu ostalih. Isto važi na sve četiri strane.",
    pro: "Pročita samo nekoliko celih redova i kolona, bez dodatne memorije", con: "Tačno je samo zato što je oblast povezana",
    why: [["Zašto ovo", "Jedino ispunjava zahtev zadatka: u najgorem slučaju čita manje od m · n polja."], ["Kada ne", "Kad povezanost nije garantovana, tiho vraća pogrešan broj; tada ceo prolaz."]],
    frames({ g, x, y }) {
      const m = g.length, n = g[0].length, f = [], read = [], rows = Array(m).fill(null), cols = Array(n).fill(null), q = {};
      let told = 0;
      rows[x] = "da"; cols[y] = "da";
      const count = () => new Set(read.map(String)).size;
      const snap = (o) => f.push({ rows: [...rows], cols: [...cols], read: read.map((p) => [...p]), ...o });
      snap({ lines: [`dato: ${spot([x, y])}`, "pročitano: 0"], hl: ["let (x, y) = (x as usize, y as usize);"], say: `Za red ${x} i kolonu ${y} se bez čitanja zna da imaju crno, jer je dato polje u njima. O ostalima se ne zna ništa.` });
      for (const side of SIDES) {
        const known = side.rows ? rows : cols, home = side.rows ? x : y, end = side.rows ? m : n, word = side.rows ? "red" : "kolona", many = side.rows ? "redova" : "kolona";
        let low = side.rising ? 0 : home + 1, highEnd = side.rising ? home : end;
        const from = low, to = highEnd, where = side.rows ? (side.rising ? "iznad" : "ispod") : side.rising ? "levo" : "desno";
        if (from === to) { q[side.key] = low; snap({ side, low, high: highEnd, lines: [side.name, `${where} nema ništa`], hl: [side.call], say: `${side.name}: ${where} od datog polja nema više ${many}. Stranica je na samoj ivici slike, i ništa se ne čita.` }); continue; }
        snap({ side, low, high: highEnd, lines: [side.name, `kandidati: ${low === highEnd - 1 ? low : `${low} do ${highEnd - 1}`}`], hl: [side.call], say: `${side.name}. ${side.rising ? `Traži se prv${side.rows ? "i red" : "a kolona"} sa crnim, pre ${home}. Odgovori tu idu ovako: prvo samo „ne“, pa samo „da“.` : `Posle ${home} je obrnuto: prvo „da“, pa „ne“. Zato se traži prv${side.rows ? "i red" : "a kolona"} <b>bez</b> crnog.`}` });
        while (low < highEnd) {
          const mid = low + Math.floor((highEnd - low) / 2), line = side.rows ? range(n).map((c) => [mid, c]) : range(q.b - q.t).map((i) => [q.t + i, mid]);
          const stop = line.findIndex((p) => black(g, ...p)), now = stop < 0 ? line : line.slice(0, stop + 1), yes = stop >= 0;
          const before = known.map((v) => v != null);
          for (const p of now) read.push(p);
          if (yes) for (let i = Math.min(mid, home); i <= Math.max(mid, home); i++) known[i] = "da";
          else for (let i = side.rising ? 0 : mid; i < (side.rising ? mid + 1 : end); i++) known[i] = "ne";
          const gained = known.flatMap((v, i) => (v != null && !before[i] && i !== mid ? [i] : []));
          if (side.rising ? yes : !yes) highEnd = mid; else low = mid + 1;
          const why = gained.length ? (told++ ? ` Sa njim${side.rows ? "" : "e"} je rešeno i: ${gained.join(", ")}.` : ` Time se bez čitanja zna i za ${join(gained)}: ${yes ? "između dva „da“ ne može da bude „ne“" : "iza „ne“ ne može opet da bude „da“"}.`) : "";
          snap({ side, low, high: highEnd, mid, now, yes, lines: [side.name, `${word} ${mid}: ${yes ? "ima crno" : "sve belo"}`, `pročitano: ${count()} od ${m * n}`], hl: [`let middle = low + (high - low) / 2;`, ...(side.rows ? ["let row_has = |r: usize| image[r].contains(&'1');"] : ["let col_has = |c: usize| band.iter().any(|row| row[c] == '1');"]), (side.rising ? yes : !yes) ? "high = middle;" : "low = middle + 1;"],
            say: `Srednj${side.rows ? "i red" : "a kolona"} je ${mid}. ${yes ? `Čita se do prvog crnog, na ${spot(now.at(-1))}, i tu se staje: odgovor je „da“.` : `Pročitan${side.rows ? " je ceo" : "a je"}${side.rows ? "" : q.b - q.t === 1 ? ` samo u redu ${q.t}, jer je van njega sve belo` : ` samo od reda ${q.t} do ${q.b - 1}, jer je van njih sve belo`}, i crnog nema: „ne“.`}${why.replace("Sa njime", "Sa njom")}` });
        }
        q[side.key] = low;
        const last = side.rising ? low : low - 1;
        snap({ side, low, high: low, settled: true, lines: [side.name, `${side.key === "t" ? "top" : side.key === "b" ? "bottom" : side.key === "l" ? "left" : "right"} = ${low}`, `pročitano: ${count()} od ${m * n}`], hl: [side.call], say: side.rising ? `Kandidata više nema. Prv${side.rows ? "i red" : "a kolona"} sa crnim je ${last}${last === home ? side.rows ? ", baš onaj sa datim poljem" : ", baš ona sa datim poljem" : ""}.` : `Kandidata više nema. Prv${side.rows ? "i red" : "a kolona"} bez crnog je ${low}${low === end ? ", dakle odmah iza ivice slike" : ""}, pa je poslednj${side.rows ? "i" : "a"} sa crnim ${last}.` });
      }
      const w = { t: q.t, b: q.b - 1, l: q.l, r: q.r - 1 }, ans = area(w);
      snap({ done: true, box: w, answer: ans, lines: [`${high(w)} · ${wide(w)} = ${ans}`, `pročitano: ${count()} od ${m * n}`], hl: ["((bottom - top) * (right - left)) as i32"], say: `Visina je ${q.b} − ${q.t} = ${high(w)}, a širina ${q.r} − ${q.l} = ${wide(w)}. Nema plus jedan, jer su donja i desna granica već <b>iza</b> oblasti. Odgovor je <b>${ans}</b>, a ${plural(count(), "pročitano je", "pročitana su", "pročitano je")} ${fields(count())} od ${m * n}.` });
      return f;
    },
    draw(f, { g }) {
      const cell = (v, i, rows) => {
        const mine = f.side?.rows === rows && !f.done, open = mine && !f.settled && i >= f.low && i < f.high;
        return { t: v ?? "?", state: mine && i === f.mid ? "active" : open ? "compare" : v === "da" ? "found" : v === "ne" ? "dim" : "idle" };
      };
      return [...(f.box ? frame(f.box, "found") : []),
        ...grid(g, (r, c) => (has(f.now, r, c) ? (black(g, r, c) ? "found" : "active") : f.done && black(g, r, c) ? "found" : has(f.read, r, c) ? "seen" : black(g, r, c) ? "idle" : "dim")),
        ...strips(g, f.rows.map((v, i) => cell(v, i, true)), f.cols.map((v, i) => cell(v, i, false))), ...panel(f.lines)];
    },
    article: [
      ["Ideja", `
        <p>Na pitanje „ima li ovaj red crno polje“ odgovori idu redom ne, ne, da, da, da, ne. Ceo niz se menja samo na dva mesta, a dato polje pokazuje jedno mesto između njih. Sa svake strane datog polja ostaje samo jedna promena, i ona se nađe ${concept("binarna-pretraga", "polovljenjem")}.</p>
        <p>Isti oblik ima zadatak ${problem("0278", "first_bad_version", "First Bad Version")}. Ovde je razlika u tome što jedno pitanje košta čitanje celog reda ili kolone.</p>`],
      ["Zašto je tačno", `
        <p>Povezana oblast ne može da preskoči red: put od polja iz jednog reda do polja iz drugog prolazi kroz sve između. Zato iznad reda x, idući nadole, prvo idu redovi bez crnog, a posle prvog sa crnim svi ostali do x ga imaju. To je baš uslov koji polovljenje traži: <b>jedna jedina promena</b>.</p>
        <p>Dato polje je neophodno. Bez njega se ne zna gde u nizu ne, da, ne pasti u deo „da“, a srednji red sa odgovorom „ne“ ne govori da li je oblast iznad ili ispod.</p>`],
      ["Kolone samo između nađenih redova", `
        <p>Kad su gornja i donja stranica nađene, van njih je sve belo. Kolona se zato čita samo u delu ${code("image[top..bottom]")}. Na niskoj a širokoj oblasti je to mnogo manje posla, a odgovor je isti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m log n + n log m).</b> Za redove treba oko 2 · log₂ m pitanja od po najviše n polja, a za kolone 2 · log₂ n od po najviše m. Za 100 × 100 je to najviše 28 pitanja po 100 polja, dakle oko 2.800 umesto 10.000. Kad u redu ima crnog, čitanje stane na prvom. Na maloj slici, kao u početnom primeru, ušteda se jedva vidi: ona raste sa veličinom.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Zamke", `
        <ul><li><b>Jedan smer uslova za obe strane.</b> Iznad se traži prvi „da“, a ispod prvi „ne“. Zamena daje broj koji liči na tačan.</li>
        <li><b>Plus jedan.</b> Gornja granica je prvi red <b>sa</b> crnim, a donja prvi red <b>bez</b> crnog. Razlika je već visina.</li>
        <li><b>Prazan opseg.</b> Kad je dato polje na ivici, sa te strane nema šta da se pita. Funkcija ${code("first")} tada odmah vraća granicu, bez posebnog slučaja.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("first")} prima uslov kao ${concept("impl-fn", "impl Fn(usize) -> bool")}, pa ista petlja služi za sve četiri strane. Prevodilac za svaku pravi posebnu verziju, bez skrivenih poziva.</li>
        <li>${code("row_has")} se predaje dvaput. To sme, jer zatvorenje koje samo gleda sliku može da se kopira.</li>
        <li>${concept("any-i-all", "any")} i ${code("contains")} staju na prvom crnom polju.</li>
        <li>Za redove bi moglo i ${concept("partition-point", "partition_point")} nad delom ${code("image[..x]")}. Kolone u memoriji nisu niz, pa za njih ne može, i zato je ovde jedna sopstvena funkcija za oba.</li></ul>`],
    ],
  };

  LC.start({
    number: 302, title: "Smallest Rectangle Enclosing Black Pixels", difficulty: "Teško", url: "https://leetcode.com/problems/smallest-rectangle-enclosing-black-pixels/", strict: true,
    meta: {
      date: "2026-12-25",
      card: "povezane-oblasti",
      summary: "Površina najmanjeg pravougaonika oko jedne povezane crne oblasti, kad je dato jedno njeno polje.",
      topics: ["Array", "Grid traversal", "Matrix"],
      techniques: ["Binary search", "Brute force", "Depth-first search", "Flood fill"],
      structures: ["Matrix", "Stack", "Vec"],
      rust: ["any and all", "enumerate", "impl Fn", "push and pop", "while let", "wrapping_add"],
    },
    input: {
      fields: [{ id: "g", label: "redovi slike, razdvojeni razmakom", size: 46 }, { id: "at", label: "dato polje: red, kolona", size: 6 }],
      presets: [
        { label: "Rupa u datom redu", values: { g: "00000000 00010000 01110000 01011000 00001000 00000000", at: "3, 4" } },
        { label: "LeetCode 1", values: { g: "0010 0110 0100", at: "0, 2" } },
        { label: "LeetCode 2: jedno polje", values: { g: "1", at: "0, 0" } },
        { label: "Jedno polje na velikoj slici", values: { g: "00000000 00000000 00000000 00000010 00000000 00000000", at: "3, 6" } },
        { label: "Prsten", values: { g: "0000000 0111100 0100100 0111100 0000000", at: "2, 1" } },
        { label: "Od ugla do ugla", values: { g: "100000 110000 011100 000110 000011", at: "2, 2" } },
        { label: "Sve crno", values: { g: "11111 11111 11111", at: "1, 2" } },
      ],
      parse(v) {
        const rows = v.g.trim().split(/[\s,;/]+/).filter(Boolean);
        if (!rows.length) throw new Error("slika: treba bar jedan red.");
        if (rows.some((r) => !/^[01]+$/.test(r))) throw new Error("slika: svaki red je niz znakova 0 i 1.");
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("slika: svi redovi moraju da budu jednako dugi.");
        if (rows.length > MAX_R || rows[0].length > MAX_C) throw new Error(`slika: za prikaz treba najviše ${MAX_R} redova i ${MAX_C} kolona.`);
        const g = rows.map((r) => [...r]), spotText = v.at.replace(/[()]/g, "").split(",").map((s) => s.trim());
        if (spotText.length !== 2 || spotText.some((s) => !/^\d+$/.test(s))) throw new Error("dato polje: red i kolona, razdvojeni zarezom.");
        const [x, y] = spotText.map(Number);
        if (!black(g, x, y)) throw new Error("dato polje: mora da bude crno (1) i na slici.");
        if (!connected(g)) throw new Error("slika: crna polja moraju da budu jedna povezana oblast.");
        return { g, x, y };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), m = 1 + pick(MAX_R), n = 1 + pick(MAX_C), g = range(m).map(() => Array(n).fill("0")), list = [[pick(m), pick(n)]];
        g[list[0][0]][list[0][1]] = "1";
        for (let k = pick(2 * m * n); k > 0; k--) {
          const [r, c] = list[pick(list.length)], p = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]][pick(4)];
          if (g[p[0]]?.[p[1]] === "0") { g[p[0]][p[1]] = "1"; list.push(p); }
        }
        const [x, y] = list[pick(list.length)];
        return { g, x, y };
      },
      /** Po definiciji: najmanja površina među svim pravougaonicima van kojih nema crnog. */
      valid({ g }, ans) {
        const all = blacks(g), m = g.length, n = g[0].length;
        let best = Infinity;
        for (let t = 0; t < m; t++) for (let b = t; b < m; b++) for (let l = 0; l < n; l++) for (let r = l; r < n; r++) if (all.every(([i, j]) => i >= t && i <= b && j >= l && j <= r)) best = Math.min(best, (b - t + 1) * (r - l + 1));
        return ans === best;
      },
    },
    scenes: [task, scan, flood, halving],
    compare: {
      nLabel: "strana slike",
      layouts: [["blob", "nepravilna oblast, petina slike"], ["dot", "jedno crno polje"], ["thin", "stepenište od ugla do ugla"], ["full", "sve crno"]],
      race: [5, 10, 30, 100],
      benchNote: "Slika je kvadratna, n × n. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u grupi dobija drugačiju sliku ili drugo dato polje. U svako vreme ulazi i oslobađanje slike, jednako za sva rešenja; koliko je to, piše u zaključku.",
      verdictTitle: "Izabrano: binarna pretraga",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { full_scan: "ceo prolaz", flood: "obilazak oblasti" }, kinds = { blob: "nepravilna oblast", dot: "jedno crno polje", thin: "stepenište", full: "sve crno" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((s) => { const rows = bench[l].filter((b) => b[s] < b.binary_search * 0.95); return rows.length ? [`${names[s]}, ${kinds[l]}: ${rows.map((b) => `${t(b[s])} prema ${t(b.binary_search)} za n = ${num(b.n)}`).join(", ")}`] : []; }));
        const b = at("blob", 100), a = at("full", 100), d = at("dot", 30), w = at("thin", 100);
        return `<p>Jedino binarna pretraga u najgorem slučaju čita manje od m · n polja, a to zadatak i traži. Na slici 100 × 100 sa nepravilnom oblašću joj treba ${t(b.binary_search)}, celom prolazu ${t(b.full_scan)}, a obilasku ${t(b.flood)}.</p>
        <ul><li><b>Koliko od toga nije račun:</b> samo oslobađanje slike sa 100 redova traje ${t(b.only_drop)}, i ulazi u svako merenje. Razlika između rešenja je zato u stvari veća nego što izgleda.</li>
        <li><b>Zašto ne ceo prolaz:</b> uvek čita sve. Kad je sve crno, traje ${t(a.full_scan)} prema ${t(a.binary_search)}, jer binarna pretraga u svakom redu stane već na prvom polju.</li>
        <li><b>Zašto ne obilazak:</b> na istoj slici traje ${t(a.flood)}, ${x(a.flood, a.full_scan)} puta duže i od celog prolaza. Svako crno polje ide na stek i sa njega, a oko njega se gledaju četiri suseda.</li>
        <li><b>Gde izabrano gubi</b> za više od 5 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj slici."} Kad je crno samo jedno polje, obilazak pogleda njega i četiri suseda i gotov je, a binarna pretraga i dalje pita na sve četiri strane.</li>
        <li><b>Korak po korak od datog polja</b>, umesto polovljenja: ${t(d.walk_out)} prema ${t(d.binary_search)} za jedno crno polje na slici 30 × 30, ali ${t(w.walk_out)} prema ${t(w.binary_search)} na stepeništu 100 × 100.</li></ul>`;
      },
      article: [
        ["Šta ko koristi od onoga što je obećano", `
          <table><thead><tr><th>rešenje</th><th>povezanost</th><th>dato polje</th><th>koliko polja čita</th></tr></thead><tbody>
          <tr><td>ceo prolaz</td><td>ne treba</td><td>ne treba</td><td>sva</td></tr>
          <tr><td>obilazak oblasti</td><td>da stigne svuda</td><td>odatle kreće</td><td>crna i njihove susede</td></tr>
          <tr><td>binarna pretraga</td><td>da „da“ budu zajedno</td><td>deli niz na dva dela</td><td>nekoliko redova i kolona</td></tr></tbody></table>
          <p>Zadatak daje dve stvari više nego što je za rešavanje neophodno: povezanost i jedno crno polje. Kad se u postavci pojavi podatak koji prostom rešenju ne treba, to je obično trag ka bržem.</p>`],
        ["Kada koje", `
          <ul><li><b>Crno možda nije povezano</b>, na primer slika sa šumom ili sa više predmeta: ceo prolaz.</li>
          <li><b>Zna se da je predmet sasvim mali</b>, a slika velika: obilazak, ili korak po korak od datog polja.</li>
          <li><b>Povezano, a veličina se ne zna:</b> binarna pretraga.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Korak po korak od datog polja.</b> Red po red naviše dok ima crnog, pa isto na ostale tri strane. Ista ideja, sa običnom petljom umesto polovljenja. Na maloj oblasti pobeđuje, a na velikoj pročita skoro celu sliku.</li>
          <li><b>Korak koji se udvostručuje</b> (${concept("eksponencijalna-pretraga", "eksponencijalna pretraga")}): jedan red dalje, pa dva, pa četiri, a onda polovljenje u poslednjem skoku. U probnom merenju je na jednom crnom polju bio brži od izabranog, a na ostalim oblicima uglavnom isti ili sporiji. Najgori slučaj nije bolji, a koda ima više.</li>
          <li><b>Ceo prolaz koji staje ranije.</b> Od svake ivice ka unutra, do prvog reda i prve kolone sa crnim. Na velikoj oblasti je odličan, jer odmah naiđe na crno, a kad je oblast mala, opet pročita skoro sve.</li></ul>`],
      ],
    },
  });
})();
