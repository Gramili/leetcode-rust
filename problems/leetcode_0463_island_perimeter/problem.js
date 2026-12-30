// Island Perimeter: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const pairsText = (n) => `${n} ${plural(n, "par", "para", "parova")}`;
  const sides = (n) => `${n} ${plural(n, "stranica", "stranice", "stranica")}`;
  const spot = ([r, c]) => `(${r}, ${c})`;
  const has = (list, r, c) => !!list?.some((p) => p[0] === r && p[1] === c);
  const MAX_R = 6, MAX_C = 8;

  // ---------- račun, nezavisan od scena ----------
  const DIRS = [[-1, 0, "gore"], [1, 0, "dole"], [0, -1, "levo"], [0, 1, "desno"]];
  const isLand = (g, r, c) => g[r]?.[c] === 1;
  const lands = (g) => g.flatMap((row, r) => row.flatMap((v, c) => (v ? [[r, c]] : [])));
  /** Stranice ograde jednog polja: [red, kolona, smer 0–3]. */
  const fenceOf = (g, [r, c]) => DIRS.flatMap(([dr, dc], d) => (isLand(g, r + dr, c + dc) ? [] : [[r, c, d]]));
  const pairsOf = (g) => lands(g).flatMap(([r, c]) => [[r, c + 1], [r + 1, c]].filter((q) => isLand(g, ...q)).map((q) => [[r, c], q]));
  /** Polja iste vrste do kojih se stiže od zadatih. */
  function reach(g, from, value) {
    const out = [...from];
    for (const [r, c] of out) for (const [dr, dc] of DIRS) if (g[r + dr]?.[c + dc] === value && !has(out, r + dr, c + dc)) out.push([r + dr, c + dc]);
    return out;
  }
  const lakes = (g) => {
    const water = g.flatMap((row, r) => row.flatMap((v, c) => (v ? [] : [[r, c]])));
    const sea = reach(g, water.filter(([r, c]) => r === 0 || c === 0 || r === g.length - 1 || c === g[0].length - 1), 0);
    return water.filter((p) => !has(sea, ...p));
  };

  // ---------- crtanje ----------
  const S = 40, P = 48, X = 66, Y = 44, PANEL = 606, H = 346;
  const at = (r, c) => [X + c * P, Y + r * P];
  function grid(g, look) {
    const out = [];
    g[0].forEach((_, c) => out.push(mark.text("c" + c, at(0, c)[0] + S / 2, Y - 12, c, { anchor: "middle", cls: "label", size: 12 })));
    g.forEach((row, r) => { out.push(mark.text("r" + r, X - 12, at(r, 0)[1] + S / 2 + 4, r, { anchor: "end", cls: "label", size: 12 })); row.forEach((v, c) => { const o = look(r, c) ?? {}; out.push(mark.cell(`g${r}_${c}`, ...at(r, c), S, S, v, { size: 16, state: o.state ?? (v ? "idle" : "ghost") })); }); });
    return out;
  }
  /** Jedna stranica ograde: crta u razmaku između polja i vode. */
  function fence([r, c, d], state) {
    const [x, y] = at(r, c), a = -2, b = S + 2;
    const [x1, y1, x2, y2] = [[a, -4, b, -4], [a, S + 4, b, S + 4], [-4, a, -4, b], [S + 4, a, S + 4, b]][d];
    return mark.link(`f${r}_${c}_${d}`, x + x1, y + y1, x + x2, y + y2, { state });
  }
  /** Zajednička stranica: kratka veza preko razmaka između dva polja kopna. */
  const bond = ([p, q], state) => { const [x, y] = at(...p), m = S / 2; return p[0] === q[0] ? mark.link(`b${p}_${q}`, x + S, y + m, x + P, y + m, { state }) : mark.link(`b${p}_${q}`, x + m, y + S, x + m, y + P, { state }); };
  /** Redovi teksta desno od mreže; prvi je istaknut. */
  const panel = (lines) => lines.map((t, i) => mark.text("p" + i, PANEL, 120 + i * 30, t, { anchor: "middle", cls: i ? "label" : "strong", size: i ? 14 : 20 }));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ograda stoji između kopna i vode", height: H,
    lead: "Na mreži je jedno ostrvo od kvadratnih polja, 1 je kopno, a 0 voda. Kolika je dužina njegove obale? Stranica jednog polja je duga 1, a oko mreže je more.",
    frames({ g }) {
      const all = lands(g), f = [], ring = all.flatMap((p) => fenceOf(g, p)), pairs = pairsOf(g);
      f.push({ lines: [fields(all.length), "kopna"], say: `Mreža ${g.length} × ${g[0].length}, a kopna je ${fields(all.length)}. Sva su spojena preko stranica u jedno ostrvo.` });
      f.push({ around: all, lines: [`4 · ${all.length} = ${4 * all.length}`, "svako polje za sebe"], say: `Kad bi svako polje bilo ograđeno za sebe, trebalo bi 4 · ${all.length} = ${sides(4 * all.length)}. ${pairs.length ? "Ali ograda između dva susedna polja kopna ne razdvaja kopno od vode, nego kopno od kopna." : "Polje je samo jedno, pa nema suseda koji bi neku stranicu uklonio."}` });
      f.push({ ring, lines: [`ograda: ${ring.length}`, "kopno | voda"], say: `Ostaju samo stranice kojima je s jedne strane kopno, a s druge voda ili ivica mreže. Ima ih ${ring.length}.` });
      const bay = g.flatMap((row, r) => row.flatMap((v, c) => (v ? [] : [[r, c]]))).map((w) => [w, ring.filter(([r, c, d]) => r + DIRS[d][0] === w[0] && c + DIRS[d][1] === w[1])]).sort((a, b) => b[1].length - a[1].length)[0];
      if (bay && bay[1].length > 1) f.push({ ring, bay: bay[0], hot: bay[1], lines: [`${spot(bay[0])}: ${bay[1].length}`, "jedno polje vode", "više stranica"], say: `<b>Broje se stranice, a ne polja vode.</b> Voda ${spot(bay[0])} dodiruje kopno sa ${bay[1].length} strane, pa sama nosi ${sides(bay[1].length)} ograde. Ko prebroji polja vode uz obalu, dobije premalo.` });
      f.push({ ring, answer: ring.length, done: true, lines: [`odgovor: ${ring.length}`], say: `Obim ostrva je <b>${ring.length}</b>. Pitanje je kako do njega bez crtanja ograde.` });
      return f;
    },
    draw(f, { g }) {
      const lines = [];
      // Ograda oko svakog polja: zajednička stranica se crta jednom.
      for (const p of f.around ?? []) DIRS.forEach(([dr, dc], d) => { if (!(d % 2 === 0 && isLand(g, p[0] + dr, p[1] + dc))) lines.push(fence([...p, d], isLand(g, p[0] + dr, p[1] + dc) ? "compare" : "active")); });
      for (const x of f.ring ?? []) lines.push(fence(x, f.done ? "found" : f.hot ? (f.hot.some((y) => String(y) === String(x)) ? "compare" : "seen") : "active"));
      return [...lines, ...grid(g, (r, c) => (f.bay && f.bay[0] === r && f.bay[1] === c ? { state: "compare" } : g[r][c] ? { state: f.done ? "found" : "seen" } : null)), ...panel(f.lines)];
    },
    article: [
      ["Šta se traži", `
        <p>Primer sa LeetCode-a:</p>
        <pre>0 1 0 0
1 1 1 0   ->  16
0 1 0 0
1 1 0 0</pre>
        <p>Obim je broj jediničnih stranica na granici kopna. Unutrašnje linije mreže se ne računaju.</p>`],
      ["Kad stranica pripada ogradi", `
        <p>Svaka stranica polja kopna ima nešto s druge strane, i tu postoje tačno tri mogućnosti:</p>
        <ul><li><b>drugo kopno:</b> stranica je unutra, ne broji se;</li>
        <li><b>voda:</b> obala, broji se;</li>
        <li><b>kraj mreže:</b> i to je obala, jer je oko mreže more.</li></ul>
        <p>Treći slučaj se najlakše zaboravi. Ostrvo od jednog polja u mreži 1 × 1 nema nijedno polje vode oko sebe, a obim mu je 4.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Strane mreže su od 1 do 100, dakle najviše 10.000 polja.</li>
        <li>Ostrvo je tačno jedno: sva kopna su povezana gore, dole, levo ili desno.</li>
        <li>Nema jezera: do svakog polja vode se stiže sa mora.</li></ul>
        <p>Kopno koje se dodiruje samo uglom nije povezano tim dodirom, i nijedno rešenje ne gleda dijagonale.</p>`],
      ["Koje garancije su zaista potrebne", `
        <p>Samo obilazak koristi to da je ostrvo jedno. Druga dva rešenja saberu obim svih ostrva. Jezero nijedno od njih ne primećuje: unutrašnja obala se kod svih broji isto kao spoljašnja. Tačni brojevi su u poređenju.</p>`],
      ["Srodni zadaci", `
        <p>${problem("0200", "number_of_islands", "Number of Islands")} broji ostrva, i tamo obilazak mora. ${problem("0419", "battleships_in_a_board", "Battleships in a Board")} koristi isti račun kao treće rešenje ovde: polja manje dodiri. Visina vode koju zadržava obala je tema zadatka ${problem("0407", "trapping_rain_water_2", "Trapping Rain Water II")}.</p>`],
    ],
  };

  // ---------- 1. obilazak ----------
  const flood = {
    id: "obilazak", tab: "1. Obilazak", name: "Obilazak ostrva", file: "flood", technique: ["Flood fill", "Depth-first search"], title: "Hodaj po ostrvu i broj udarce u vodu", height: H,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Kreni od bilo kog polja kopna. Sa svakog polja pogledaj četiri strane: kopno se obilazi, a voda ili ivica znače jednu stranicu ograde.",
    pro: "Obilazi samo ostrvo, i lako usput da i njegovu površinu ili okvir", con: "Tabela viđenih polja i stek, a opštost ovde ničemu ne služi",
    why: [["Prednost", "Kad ostrva ima više, ovako se dobija obim baš jednog od njih."], ["Mana", "Pamti gde je bilo, iako za obim to nije potrebno."]],
    frames({ g }) {
      const f = [], start = lands(g)[0], seen = [start], stack = [start], ring = [], gone = [];
      const snap = (o) => f.push({ seen: [...seen], stack: [...stack], ring: [...ring], gone: [...gone], lines: [`ograda: ${ring.length}`, `na steku: ${stack.length}`, `obiđeno: ${gone.length}`], ...o });
      snap({ hl: ["let first = grid", "let mut stack = vec![(r, c)];"], say: `Mreža se čita red po red do prvog kopna, ${spot(start)}. Pošto je ostrvo jedno, odatle se stiže do svih ostalih. To polje se označi kao viđeno i ide na stek.` });
      let told = false;
      while (stack.length) {
        const p = stack.pop(), add = fenceOf(g, p), next = [], old = [];
        for (const [dr, dc] of DIRS) { const q = [p[0] + dr, p[1] + dc]; if (!isLand(g, ...q)) continue; if (has(seen, ...q)) old.push(q); else { seen.push(q); stack.push(q); next.push(q); } }
        ring.push(...add); gone.push(p);
        const words = add.map((x) => DIRS[x[2]][2]);
        snap({ at: p, fresh: add, hl: ["while let Some((r, c)) = stack.pop() {", ...(add.length ? ["fence += 1;"] : []), ...(next.length ? ["stack.push((y, x));"] : [])],
          say: `Sa steka silazi ${spot(p)}. ${add.length ? `Kopna nema ${join(words)}: plus ${add.length}.` : "Sa sve četiri strane je kopno, pa ograde nema."}${next.length ? ` Na stek ${next.length === 1 ? "ide" : "idu"} ${join(next.map(spot))}.` : ""}${old.length && !told ? ` Već viđen${old.length === 1 ? "o" : "a"} ${old.length === 1 ? "je" : "su"} ${join(old.map(spot))}: ne dodaje se ni ograda ni obilazak.` : ""}` });
        if (old.length) told = true;
      }
      snap({ answer: ring.length, done: true, lines: [`odgovor: ${ring.length}`, `obiđeno: ${gone.length}`], hl: ["while let Some((r, c)) = stack.pop() {"], say: `Stek je prazan, pa je celo ostrvo obiđeno. Svako polje je sišlo sa steka jednom i dodalo svoje spoljne stranice. Obim je <b>${ring.length}</b>.` });
      return f;
    },
    draw: (f, { g }) => [...f.ring.map((x) => fence(x, f.done ? "found" : f.fresh?.includes(x) ? "active" : "seen")), ...grid(g, (r, c) => (!g[r][c] ? null : { state: f.done ? "found" : f.at && f.at[0] === r && f.at[1] === c ? "active" : has(f.stack, r, c) ? "compare" : has(f.gone, r, c) ? "seen" : "idle" })), ...panel(f.lines)],
    article: [
      ["Ideja", `
        <p>${concept("popunjavanje-oblasti", "Popunjavanje oblasti")}, kao kod brojanja ostrva. Razlika je u tome šta se radi sa susedom koji nije kopno: tamo se preskoči, a ovde je baš on ono što se broji.</p>`],
      ["Zašto je tačno", `
        <p>Ostrvo je povezano, pa se od prvog polja stiže do svakog. Svako polje siđe sa steka tačno jednom, i tada pogleda sve četiri svoje stranice. Stranica ograde pripada samo jednom polju kopna, jer je s druge strane voda. Zato se svaka broji jednom.</p>`],
      ["Tri ishoda, a ne dva", `
        <p>Sused može da bude voda, neviđeno kopno ili viđeno kopno. Ako se viđeno kopno pomeša sa vodom, na primer kad se obiđena polja prepišu u 0, svaka unutrašnja stranica se pogrešno broji kao ograda. Zato se ovde mreža ne menja, nego se pamti posebna tabela. Ko ipak želi da piše po mreži, neka upiše 2, a ne 0.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Za prvo kopno se u najgorem slučaju pročita cela mreža, a zatim se svako polje ostrva obiđe jednom, sa četiri pogleda. Na punoj mreži 100 × 100 to je 40.000 pogleda. <b>Memorija, O(m · n)</b>: jedan bajt po polju za viđena, i stek.</p>`],
      ["Dubina ili širina", `
        <p>Red umesto steka daje ${concept("pretraga-u-sirinu", "obilazak u širinu")} i isti obim, jer redosled polja nije bitan. Rekurzija je najkraća za pisanje, ali na punoj mreži može da ide 10.000 poziva u dubinu. Zato je ovde stek običan ${code("Vec")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("find_map")} staje na prvom redu koji ima kopno i odmah vrati oba indeksa. Znak ${code("?")} u zatvorenju znači: u ovom redu nema ničega, probaj sledeći.</li>
        <li>${concept("let-else", "let else")} pokriva mrežu bez kopna, koju zadatak ne daje.</li>
        <li>${concept("wrapping-add", "wrapping_sub")} za red 0 daje ogroman broj, pa ga odbije isti uslov kao i red ispod poslednjeg.</li></ul>`],
    ],
  };

  // ---------- 2. četiri suseda ----------
  const four = {
    id: "susedi", tab: "2. Četiri suseda", name: "Četiri suseda", file: "four_neighbors", technique: ["Simulation", "Counting"], title: "Svako polje kaže koliko ograde nosi", height: H,
    time: "O(m · n)", space: "O(1)",
    lead: "Redosled polja nije bitan, pa obilazak ni ne treba. Dovoljno je pročitati mrežu red po red i za svako kopno prebrojati susede koji nisu kopno.",
    pro: "Prepisana definicija obima; bez dodatne memorije", con: "Četiri provere granica mreže za svako polje kopna",
    why: [["Prednost", "Kod se čita kao rečenica iz zadatka."], ["Mana", "Svaki par susednih polja se gleda dvaput, sa obe strane."]],
    frames({ g }) {
      const f = [], ring = [], done = [];
      let edge = false, zero = false;
      const snap = (o) => f.push({ ring: [...ring], gone: [...done], lines: [`ograda: ${ring.length}`], ...o });
      snap({ hl: ["let land = |r: usize, c: usize| {"], say: `Pomoćna funkcija ${code("land")} kaže da li je na zadatom mestu kopno. Za mesto van mreže odgovor je „nije“, pa ivica nije poseban slučaj.` });
      for (const p of lands(g)) {
        const add = fenceOf(g, p), out = add.filter(([r, c, d]) => !g[r + DIRS[d][0]] || g[r + DIRS[d][0]][c + DIRS[d][1]] === undefined);
        ring.push(...add); done.push(p);
        let more = "";
        if (out.length && !edge) { edge = true; more = ` ${out.length === add.length ? "Sve te strane su" : `Od toga ${out.length === 1 ? "je jedna" : `su ${out.length}`}`} van mreže, i broje se isto kao voda.`; }
        if (!add.length && !zero) { zero = true; more = " Polje usred ostrva ne doprinosi obimu."; }
        snap({ at: p, fresh: add, lines: [`ograda: ${ring.length}`, `ovde: +${add.length}`], hl: ["if cell == 1 {", ...add.map((x) => ["fence += i32::from(!land(r.wrapping_sub(1), c));", "fence += i32::from(!land(r + 1, c));", "fence += i32::from(!land(r, c.wrapping_sub(1)));", "fence += i32::from(!land(r, c + 1));"][x[2]])], say: `${spot(p)}: ${add.length ? `kopna nema ${join(add.map((x) => DIRS[x[2]][2]))}, pa plus ${add.length}.` : "kopno je sa sve četiri strane, pa plus 0."}${more}` });
      }
      snap({ answer: ring.length, done: true, lines: [`odgovor: ${ring.length}`, `polja: ${done.length}`], hl: ["for (r, row) in grid.iter().enumerate() {"], say: `Sva polja su pročitana. Zbir je <b>${ring.length}</b>. Polja vode nisu prikazivana, jer se na njima samo utvrdi da nisu kopno.` });
      return f;
    },
    draw: (f, { g }) => [...f.ring.map((x) => fence(x, f.done ? "found" : f.fresh?.includes(x) ? "active" : "seen")), ...grid(g, (r, c) => (!g[r][c] ? null : { state: f.done ? "found" : f.at && f.at[0] === r && f.at[1] === c ? "active" : has(f.gone, r, c) ? "seen" : "idle" })), ...panel(f.lines)],
    article: [
      ["Ideja", `
        <p>Obilazak pazi kojim redom ide i gde je već bio. Za obim je to suvišno: koliko ograde nosi jedno polje zavisi samo od njegova četiri suseda, a ne od puta kojim se do njega stiglo. Zato može običan prolaz kroz tabelu.</p>`],
      ["Zašto je tačno", `
        <p>Stranica ograde ima kopno s tačno jedne strane. Broji se dok se gleda to polje, i nijedan drugi put. Stranica između dva kopna se pogleda dvaput, ali se nijednom ne broji.</p>`],
      ["Ivica mreže", `
        <p>Najčešći oblik ovog rešenja ima uslove kao ${code("r == 0 || grid[r - 1][c] == 0")}, četiri puta, svaki sa svojom granicom. Tu se lako zameni red i kolona. Kad pristup ide kroz jednu funkciju koja za mesto van mreže kaže „nije kopno“, sve četiri provere imaju isti oblik.</p>
        <p>Drugi čest način je da se mreža okruži redom i kolonom vode. I to je ispravno, ali traži kopiju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>: svako polje se pročita, a kopno još pogleda četiri suseda. <b>Dodatna memorija, O(1)</b>.</p>`],
      ["Gde se gubi vreme", `
        <p>Svaki pogled prvo proveri red, pa kolonu, pa tek onda pročita polje. Na nepravilnoj obali procesor uz to ne može da pogodi da li je sledeće polje kopno.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("get", "get")} umesto uglastih zagrada vraća ${code("Option")}: van mreže je ${code("None")}, a ne prekid programa.</li>
        <li>${code("cell == Some(&1)")} poredi referencu sa referencom, jer ${code("get")} ne kopira polje.</li>
        <li>${code("i32::from(bool)")} daje 0 ili 1, pa zbir nema nijedno ${code("if")}. Vidi ${concept("i64-from", "i64::from")}.</li></ul>`],
    ],
  };

  // ---------- 3. četiri po polju manje dva po paru ----------
  const shared = {
    id: "parovi", tab: "3. 4 · polja − 2 · parovi", name: "4 · polja − 2 · parovi", file: "shared_edges", best: true, technique: ["Counting"], title: "Svaki par suseda poništi dve stranice", height: H,
    time: "O(m · n)", space: "O(1)",
    lead: "Svako polje donosi četiri stranice. Kad se dva polja dodiruju, zajednička stranica nestane iz oba, pa se oduzmu dve. Parovi se gledaju samo udesno i nadole, da se nijedan ne broji dvaput.",
    pro: "Dva obična brojanja, bez grananja po polju i bez provere ivice", con: "Formula traži jedan korak razmišljanja više nego definicija",
    why: [["Zašto je izabrano", "Isti jedan prolaz i O(1) memorije, a posao po polju je sabiranje koje procesor može da radi nad više polja odjednom."], ["Ključ", "Ograda se ne traži; izračuna se iz dva broja."]],
    frames({ g }) {
      const f = [], good = [], read = [];
      let cells = 0, first = true;
      const sum = () => `4 · ${cells} − 2 · ${good.length}`;
      const snap = (o) => f.push({ good: [...good], read: [...read], lines: [String(4 * cells - 2 * good.length), sum()], ...o });
      snap({ hl: ["let (mut cells, mut pairs) = (0, 0);"], say: "Vode se dva broja: koliko ima polja kopna, i koliko parova susednih polja kopna." });
      g.forEach((row, r) => {
        const here = lands(g).filter((p) => p[0] === r); if (!here.length) return;
        cells += here.length; read.push(...here);
        snap({ now: here, hl: ["let here = row.iter().sum::<i32>();", "cells += here;"], say: `Red ${r}: ${fields(here.length)} kopna, dakle za sada 4 · ${here.length} = ${sides(4 * here.length)} više.` });
        const side = pairsOf(g).filter(([a, b]) => a[0] === r && b[0] === r), down = pairsOf(g).filter(([a, b]) => a[0] === r && b[0] === r + 1);
        if (side.length) { good.push(...side); snap({ now: here, fresh: side, hl: ["pairs += row.windows(2)"], say: `U istom redu ${side.length === 1 ? "je" : "ima"} ${pairsText(side.length)}, pa minus ${2 * side.length}.${first ? " Zašto dva po paru: stranicu između njih su brojala oba polja, a ona uopšte nije ograda." : ""}` }); first = false; }
        if (down.length) { good.push(...down); snap({ now: [...here, ...down.map((x) => x[1])], fresh: down, hl: ["let both = row.iter().zip(below)", "pairs += both.sum::<i32>();"], say: `Sa redom ispod ${down.length === 1 ? "je" : "ima"} ${pairsText(down.length)}: minus ${2 * down.length}.${first ? " Zajedničku stranicu su brojala oba polja, a ona nije ograda." : ""} Polja iz reda ${r + 1} će biti dodata tek kad on dođe na red.` }); first = false; }
      });
      const total = 4 * cells - 2 * good.length;
      snap({ answer: total, done: true, lines: [`odgovor: ${total}`, sum()], ring: lands(g).flatMap((p) => fenceOf(g, p)), hl: ["4 * cells - 2 * pairs"], say: `4 · ${cells} − 2 · ${good.length} = <b>${total}</b>. Ograda je tek sada nacrtana, radi provere: računu nije bila potrebna.` });
      return f;
    },
    draw: (f, { g }) => [...(f.ring ?? []).map((x) => fence(x, "found")), ...f.good.map((x) => bond(x, f.fresh?.includes(x) ? "compare" : "seen")), ...grid(g, (r, c) => (!g[r][c] ? null : { state: f.done ? "found" : has(f.now, r, c) ? "active" : has(f.read, r, c) ? "seen" : "idle" })), ...panel(f.lines)],
    article: [
      ["Ideja", `
        <p>Umesto pitanja „gde je ograda“, prebroje se sve stranice, pa se izbace one koje nisu ograda. Oba broja su laka: polja se sabiraju, a parovi se vide iz dva susedna polja.</p>`],
      ["Dokaz prebrojavanjem", `
        <p>Neka je K broj polja kopna, P broj parova susednih polja kopna, a O obim. Prebroj sve parove (polje kopna, njegova stranica) na dva načina.</p>
        <ul><li><b>Po poljima:</b> svako ima četiri stranice, dakle 4 · K.</li>
        <li><b>Po stranicama:</b> stranica ograde pripada jednom polju kopna, pa se pojavi jednom. Stranica između dva kopna se pojavi dvaput. Dakle O + 2 · P.</li></ul>
        <p>Isti skup je prebrojan oba puta, pa je 4 · K = O + 2 · P, to jest <b>O = 4 · K − 2 · P</b>.</p>`],
      ["Šta dokaz ne koristi", `
        <p>Nigde se ne pominje da je ostrvo jedno, ni da nema jezera. Formula daje dužinu cele granice kopna i vode, ma kakav raspored bio. Ne smeta ni blok 2 × 2: on ima četiri polja i četiri para, pa je 16 − 8 = 8, što je tačno.</p>
        <p>Po tome se razlikuje od računa „polja manje dodiri“ iz zadatka ${problem("0419", "battleships_in_a_board", "Battleships in a Board")}, koji na bloku 2 × 2 greši. Tamo se broje oblici, a ovde stranice.</p>`],
      ["Zašto samo desno i dole", `
        <p>Svaki par ima levo i desno, odnosno gornje i donje polje. Ako se gleda samo od levog i od gornjeg, broji se jednom. Kad bi se gledala sva četiri suseda, svaki par bi se našao dvaput, i tada bi se oduzimalo po jedan, a ne po dva. Mešanje ta dva načina je najčešća greška.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>: svaki red se sabere jednom, i uporedi sa sobom i sa sledećim. Bolje ne može, jer svako nepročitano polje može da promeni obim. <b>Dodatna memorija, O(1)</b>. Najveći međurezultat je 4 · 10.000, pa je ${code("i32")} više nego dovoljan.</p>`],
      ["Zašto je brzo", `
        <p>U petljama po redu nema odluke koja zavisi od podataka: ${code("a & b")} je 1 kad su oba kopno, a inače 0, i to se samo sabira. Prevodilac takvu petlju sme da pretvori u naredbe koje obrađuju po nekoliko polja odjednom. Procesor unutar reda nema šta da pogađa. Jedina odluka je jedna po redu: red bez kopna ne može da ima parove, pa se posle zbira preskače. Bez toga bi se na skoro praznoj mreži tri puta čitala voda.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("windows", "windows(2)")} daje parove uzastopnih polja. Za red od jednog polja nema nijednog, bez posebnog uslova.</li>
        <li>${code("grid.get(r + 1)")} za poslednji red vraća ${code("None")}, pa ${concept("if-let", "if let")} preskoči poređenje.</li>
        <li>${concept("sum-i-product", "sum::<i32>()").replace("<i32>", "&lt;i32>")} traži tip rezultata, jer bi zbir mogao da bude i drugačiji.</li></ul>`],
    ],
  };

  LC.start({
    number: 463, title: "Island Perimeter", difficulty: "Lako", url: "https://leetcode.com/problems/island-perimeter/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "povezane-oblasti",
      summary: "Dužina obale jedinog ostrva na mreži kopna i vode.",
      topics: ["Array", "Grid traversal", "Matrix"],
      techniques: ["Counting", "Depth-first search", "Flood fill", "Simulation"],
      structures: ["Matrix", "Stack", "Vec"],
      rust: ["enumerate", "get", "if let", "let else", "position", "sum and product", "while let", "windows", "wrapping_add", "zip"],
    },
    input: {
      fields: [{ id: "g", label: "redovi mreže, 1 i 0, razdvojeni razmakom", size: 40 }],
      presets: [
        { label: "Zaliv i pun blok", values: { g: "1011 1010 1111 0011" } },
        { label: "LeetCode 1", values: { g: "0100 1110 0100 1100" } },
        { label: "LeetCode 2: jedno polje", values: { g: "1" } },
        { label: "LeetCode 3", values: { g: "10" } },
        { label: "Ostrvo usred mora", values: { g: "0000 0110 0000" } },
        { label: "Češalj: duga obala", values: { g: "1010101 1010101 1111111" } },
        { label: "Sve je kopno", values: { g: "1111 1111 1111" } },
      ],
      parse(q) {
        const rows = q.g.trim().split(/[\s,;/]+/).filter(Boolean);
        if (!rows.length) throw new Error("mreža: treba bar jedan red.");
        if (rows.some((r) => !/^[01]+$/.test(r))) throw new Error("mreža: svaki red je niz znakova 0 i 1.");
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("mreža: svi redovi moraju da budu jednako dugi.");
        if (rows.length > MAX_R || rows[0].length > MAX_C) throw new Error(`mreža: za prikaz najviše ${MAX_R} redova i ${MAX_C} kolona.`);
        const g = rows.map((r) => [...r].map(Number)), all = lands(g);
        if (!all.length) throw new Error("mreža: treba bar jedno polje kopna.");
        if (reach(g, [all[0]], 1).length !== all.length) throw new Error("mreža: ostrvo mora da bude jedno, povezano preko stranica.");
        const lake = lakes(g)[0];
        if (lake) throw new Error(`mreža: voda ${spot(lake)} je jezero, a zadatak garantuje da jezera nema.`);
        return { g };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), R = 1 + pick(MAX_R), C = 1 + pick(MAX_C), g = Array.from({ length: R }, () => Array(C).fill(0));
        const edge = [[pick(R), pick(C)]];
        for (let left = 1 + pick(R * C); left > 0 && edge.length; ) {
          const [r, c] = edge.splice(pick(edge.length), 1)[0];
          if (g[r][c]) continue;
          g[r][c] = 1; left--;
          for (const [dr, dc] of DIRS) if (g[r + dr]?.[c + dc] === 0) edge.push([r + dr, c + dc]);
        }
        for (const [r, c] of lakes(g)) g[r][c] = 1;
        return { g };
      },
      /** Nezavisno od scena: razlike susednih polja u mreži okruženoj vodom. */
      valid({ g }, ans) {
        const w = [Array(g[0].length + 2).fill(0), ...g.map((r) => [0, ...r, 0]), Array(g[0].length + 2).fill(0)];
        let n = 0;
        for (let r = 0; r + 1 < w.length; r++) for (let c = 0; c + 1 < w[0].length; c++) n += (w[r][c] ^ w[r + 1][c]) + (w[r][c] ^ w[r][c + 1]);
        return ans === n;
      },
    },
    scenes: [task, flood, four, shared],
    compare: {
      nLabel: "strana mreže",
      layouts: [["random", "nasumično ostrvo"], ["full", "sve kopno"], ["comb", "češalj"], ["speck", "jedno polje kopna"]],
      race: [1, 3, 10, 30, 100],
      benchNote: "Mreža je kvadratna, n × n, dakle do 10.000 polja. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Nasumična ostrva pokrivaju oko pola mreže i u grupi su različita; ostali rasporedi za datu veličinu imaju samo jednu mrežu. U vreme ulazi i oslobađanje ulaza.",
      verdictTitle: "Izabrano: 4 · polja − 2 · parovi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const kinds = { random: "nasumično", full: "sve kopno", comb: "češalj", speck: "jedno polje" }, names = { flood: "obilazak", four_neighbors: "četiri suseda" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.shared_edges * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.shared_edges)}`)));
        const r = at("random", 100), l = at("full", 100), s = at("speck", 100);
        return `<p>Sva tri rešenja su linearna. Račun preko parova uz to ne troši dodatnu memoriju i nema odluke za svako polje. Na nasumičnom ostrvu 100 × 100 traje ${t(r.shared_edges)}.</p>
        <ul><li><b>Zašto ne obilazak:</b> na istom ostrvu je ${x(r.flood, r.shared_edges)} puta sporiji, a kad je sve kopno ${x(l.flood, l.shared_edges)} puta, i traži tabelu viđenih polja i stek.</li>
        <li><b>Zašto ne četiri suseda:</b> ${x(r.four_neighbors, r.shared_edges)} puta sporije na nasumičnom ostrvu i ${x(l.four_neighbors, l.shared_edges)} puta kad je sve kopno, zbog četiri provere granica po polju. Kad je kopno samo jedno polje, odnos je ${x(s.four_neighbors, s.shared_edges)}.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj mreži."}</li></ul>`;
      },
      article: [
        ["Šta se dešava van garancija", `
          <p>Na dozvoljenim mrežama se sva tri slažu. Ove brojke proverava test ${code("outside_guarantees")}:</p>
          <table><thead><tr><th>mreža</th><th>obilazak</th><th>četiri suseda</th><th>4 · polja − 2 · parovi</th></tr></thead><tbody>
          <tr><td>${code("111 / 101 / 111")}, jezero</td><td>16</td><td>16</td><td>16</td></tr>
          <tr><td>${code("101")}, dva ostrva</td><td>4</td><td>8</td><td>8</td></tr>
          <tr><td>${code("00 / 00")}, bez kopna</td><td>0</td><td>0</td><td>0</td></tr></tbody></table>
          <p>Kod jezera je 12 spoljašnja obala, a 4 unutrašnja. Ako treba samo spoljašnja, nijedno od ova tri rešenja nije dovoljno: prvo se mora naći more.</p>`],
        ["Kada koje", `
          <ul><li><b>Treba dužina cele granice:</b> polja i parovi.</li>
          <li><b>Ostrva ima više, a treba obim svakog posebno:</b> obilazak, jer jedini zna kom ostrvu polje pripada.</li>
          <li><b>Mreža stiže red po red:</b> opet polja i parovi. Dovoljno je pamtiti prethodni red.</li></ul>`],
        ["Isti broj, treći pogled", `
          <p>Prođi kroz jedan red s leva nadesno. Svaki neprekidan niz kopna ima jednu levu i jednu desnu obalu, dakle dve uspravne stranice. Isto važi za kolone. Zato je obim i 2 · (nizovi u redovima + nizovi u kolonama). To nije nova ideja, nego ista formula: nizova u redovima ima koliko polja manje vodoravnih parova, a u kolonama koliko polja manje uspravnih.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Brojanje nizova</b> iz prethodnog odeljka, jer se svodi na isto oduzimanje.</li>
          <li><b>Rekurzivni obilazak i obilazak u širinu.</b> Isto što i prvo rešenje, sa drugim redosledom polja.</li>
          <li><b>Hodanje duž obale</b>, sa rukom na ogradi. Radi, jer jezera nema, i dodiruje samo obalu. Ali traži pravila za skretanje na svakom uglu, a prvo polje obale se ionako mora naći čitanjem mreže.</li></ul>`],
      ],
    },
  });
})();
