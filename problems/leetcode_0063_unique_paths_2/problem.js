// Unique Paths II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, S = 46, P = 50, Y = 40, H = 392, OY = 322;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const paths = (n) => `${n} ${plural(n, "put", "puta", "puteva")}`;
  const obstacles = (n) => `${n} ${plural(n, "prepreka", "prepreke", "prepreka")}`;
  const spot = (r, c) => `(${r}, ${c})`;
  const choose = (a, b) => { let x = 1; for (let i = 1; i <= b; i++) x = (x * (a - b + i)) / i; return x; };
  const size = (g) => [g.length, g[0].length];

  /** Grane rekurzije redom: put i da li je stigao do cilja. Nezavisno od scena. */
  function branches(g) {
    const [m, n] = size(g), out = [], ok = (r, c) => r < m && c < n && !g[r][c];
    const walk = (r, c, way) => {
      const here = [...way, [r, c]];
      if (r === m - 1 && c === n - 1) return out.push({ way: here, end: true });
      if (!ok(r + 1, c) && !ok(r, c + 1)) return out.push({ way: here, end: false });
      if (ok(r + 1, c)) walk(r + 1, c, here);
      if (ok(r, c + 1)) walk(r, c + 1, here);
    };
    if (ok(0, 0)) walk(0, 0, []);
    return out;
  }

  // ---------- zajedničko crtanje ----------
  const left = (n) => C - (n * P - (P - S)) / 2;
  /** Tabela; prepreke su precrtana polja, a look(r, c) daje ostala. */
  function table(g, look) {
    const [m, n] = size(g), x0 = left(n), out = [];
    for (let c = 0; c < n; c++) out.push(mark.text("c" + c, x0 + c * P + S / 2, Y - 9, c, { anchor: "middle", cls: "label", size: 13 }));
    for (let r = 0; r < m; r++) {
      out.push(mark.text("r" + r, x0 - 11, Y + r * P + S / 2 + 5, r, { anchor: "end", cls: "label", size: 13 }));
      for (let c = 0; c < n; c++) {
        const o = { state: g[r][c] ? "ghost" : "idle", text: g[r][c] ? "✕" : "", ...look(r, c) };
        out.push(mark.cell(`v${r},${c}`, x0 + c * P, Y + r * P, S, S, o.text, { state: o.state, size: String(o.text).length > 2 ? 15 : 18 }));
      }
    }
    return out;
  }
  const note = (key, y, t) => mark.text(key, 20, y, t, { cls: "label", size: 15 });
  const line = (t, o = {}) => mark.text("line", C, OY + 48, t, { anchor: "middle", cls: "label", size: 14, ...o });
  const formula = (t) => mark.text("calc", C, OY + 8, t, { anchor: "middle", size: t.length > 55 ? 14 : 20 });
  const has = (list, r, c) => list.some(([a, b]) => a === r && b === c);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko puteva zaobilazi sve prepreke", height: H,
    lead: "Robot ide samo udesno i nadole, iz gornjeg levog u donji desni ugao. Neka polja su prepreke i na njih ne sme. Na koliko različitih načina može da stigne?",
    frames({ g }) {
      const [m, n] = size(g), all = branches(g), good = all.filter((b) => b.end), bad = all.filter((b) => !b.end), count = g.flat().filter(Boolean).length, f = [];
      f.push({ way: [], say: `Tabela ${m} × ${n}. ${count ? `Na njoj ${plural(count, "je", "su", "je")} ${obstacles(count)}, ${plural(count, "označena", "označene", "označeno")} sa ✕.` : "Prepreka nema."} U ulazu je prepreka 1, a slobodno polje 0.` });
      good.slice(0, 3).forEach((b, i) => f.push({ way: b.way, say: i ? `Još jedan put koji ne staje ni na jednu prepreku.` : `Jedan ispravan put od starta do cilja. I dalje ima ${m - 1} koraka nadole i ${n - 1} udesno, kao bez prepreka.` }));
      if (bad.length) f.push({ way: bad[0].way, bad: true, say: `Ćorsokak: sa polja ${spot(...bad[0].way.at(-1))} se ne može ni nadole ni udesno. Nazad se ne sme, pa se ovaj pokušaj ne broji.` });
      f.push({ way: [], ok: true, answer: good.length, say: good.length ? `Ukupno ${plural(good.length, "postoji", "postoje", "postoji")} ${paths(good.length)}.${count ? ` Bez prepreka bi ih bilo ${choose(m + n - 2, m - 1)}.` : ""}` : `${g[0][0] || g[m - 1][n - 1] ? "Prepreka je na samom startu ili cilju" : "Prepreke zatvaraju svaki prolaz"}, pa je odgovor 0. To nije greška u ulazu, nego dozvoljen slučaj.` });
      return f;
    },
    draw: (f, { g }) => { const [m, n] = size(g); return [...table(g, (r, c) => { const on = has(f.way, r, c); return { ...(!g[r][c] && !r && !c ? { text: "S" } : !g[r][c] && r === m - 1 && c === n - 1 ? { text: "C" } : {}), ...(on ? { state: f.bad ? "compare" : "active" } : f.ok && r === m - 1 && c === n - 1 && !g[r][c] ? { state: "found" } : {}) }; }), ...(f.ok ? [formula(`puteva: ${f.answer}`)] : [])]; },
    article: [
      ["Šta se traži", `
        <p>Isto pitanje kao u <a href="../leetcode_0062_unique_paths/index.html">Unique Paths</a>, sa jednom razlikom: neka polja su zauzeta. Put ne sme da stane ni na jedno od njih. Traži se broj puteva koji ostaju.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>0 0 0
0 1 0   ->  2      prepreka u sredini se zaobilazi gore ili dole
0 0 0

0 1
0 0     ->  1</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabela ima od 1 do 100 redova i od 1 do 100 kolona, a u poljima su samo 0 i 1.</li>
        <li>Odgovor nije veći od 2 · 10<sup>9</sup>. To važi samo za <b>odgovor</b>, ne i za brojeve koji nastanu usput. Ta razlika je glavna zamka ovog zadatka.</li>
        <li>Start i cilj <b>smeju</b> da budu prepreke. Tada je odgovor 0.</li></ul>`],
      ["Gde se greši", `
        <ul><li><b>Prva kolona i prvi red.</b> Bez prepreka su tu same jedinice, pa se često tako i upišu. Prepreka na ivici prekida sve iza sebe: početni primer ima prepreku na (2, 0), pa do (3, 0) ne vodi nijedan put.</li>
        <li><b>Start kao prepreka.</b> Upiše se 1 u start ne gledajući šta je tamo.</li>
        <li><b>Prelivanje u ćorsokaku.</b> Do polja iz kog se ne može do cilja sme da vodi ogroman broj puteva. Oni ne ulaze u odgovor, ali ih tabela svejedno sabira.</li></ul>`],
      ["Zašto formula više ne radi", `
        <p>Bez prepreka je put bio izbor mesta za korake nadole, i svaki izbor je važio. Sada neki izbori udaraju u prepreku. Formula ne zna koji, pa se mora ili gledati svako polje, ili od ukupnog broja oduzimati ono što prepreke kvare. Oba puta su prikazana.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Prođi svaki put i prebroj one koji stignu", height: H,
    time: "O(2ᵐ⁺ⁿ)", space: "O(m + n)",
    lead: "Sa svakog slobodnog polja probaj oba smera. Prepreka i izlazak iz tabele vraćaju nulu, a cilj jedinicu.",
    pro: "Najbrža kad prepreke ostave samo uzan prolaz", con: "Vreme raste sa brojem puteva, pa i onih koji nigde ne vode",
    why: [["Prednost", "Posećuje samo polja do kojih se zaista može stići."], ["Mana", "Na praznijoj tabeli je neupotrebljiva već od petnaestak redova."]],
    frames({ g }) {
      const [m, n] = size(g), all = branches(g), f = [], SHOW = 14, WALL = "if grid.get(row).and_then(|line| line.get(col)) != Some(&0) {";
      const SUM = "paths(grid, row + 1, col) + paths(grid, row, col + 1)", total = all.filter((b) => b.end).length;
      let good = 0, dead = 0;
      if (!all.length) { f.push({ way: [], good, dead, answer: 0, ok: true, hl: [WALL], say: "Na startu je prepreka. Prva provera odmah vraća 0 i ništa se ne obilazi." }); return f; }
      f.push({ way: [[0, 0]], good, dead, hl: [SUM], say: "Kreće se od starta. Prvi poziv ide nadole, drugi udesno, a rezultati se saberu." });
      all.forEach((b, i) => {
        if (b.end) good++; else dead++;
        if (i < SHOW || i === all.length - 1) f.push({ way: b.way, end: b.end, good, dead, hl: [b.end ? "if row == grid.len() - 1 && col == grid[0].len() - 1 {" : WALL], say: b.end
          ? `${good === 1 ? "Stiglo se do cilja. Ovaj put vredi 1, i taj broj se vraća unazad kroz sve pozive i sabira." : `Još jedan put stiže do cilja, ${good}. po redu.`}`
          : `Ćorsokak na ${spot(...b.way.at(-1))}: ${dead === 1 ? "i dole i desno je prepreka ili kraj tabele, pa oba poziva vraćaju 0. Ceo ovaj pokušaj je bio uzaludan." : "oba smera vraćaju 0."}` });
        else if (i === SHOW) f.push({ way: [], good, dead, hl: [SUM], say: `Tako se nastavlja. Preostale grane, njih ${all.length - SHOW - 1}, preskočene su u prikazu, ali program prolazi kroz svaku.` });
      });
      f.push({ way: [], good, dead, ok: true, answer: total, hl: ["paths(&grid, 0, 0)"], say: `Do cilja ${plural(total, "je stigao", "su stigla", "je stiglo")} ${paths(total)}${dead ? `, a ${dead} ${plural(dead, "pokušaj je završio", "pokušaja su završila", "pokušaja je završilo")} u ćorsokaku. I oni su koštali vremena` : ""}.` });
      return f;
    },
    draw: (f, { g }) => { const [m, n] = size(g); return [...table(g, (r, c) => { const on = has(f.way, r, c), last = f.way.at(-1); return on ? { state: f.end === false ? "compare" : f.end ? "found" : "active", text: last[0] === r && last[1] === c ? (f.end ? "1" : f.end === false ? "0" : "") : "" } : f.ok && r === m - 1 && c === n - 1 && !g[r][c] ? { state: "found", text: f.answer } : {}; }), note("good", 60, `stiglo: ${f.good}`), note("dead", 84, `ćorsokaka: ${f.dead}`)]; },
    article: [
      ["Ideja", `
        <p>Funkcija odgovara na pitanje: koliko puteva vodi od polja (row, col) do cilja? Ako je polje van tabele ili je prepreka, odgovor je 0. Ako je cilj, odgovor je 1. Inače je zbir odgovora za polje ispod i polje desno.</p>`],
      ["Zašto je tačno", `
        <p>Svaki put počinje korakom nadole ili udesno, pa se grupe ne mešaju i nijedan put ne ispada. Prepreka jednostavno doprinosi nulom, i tu nije potreban nikakav poseban slučaj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ᵐ⁺ⁿ).</b> Granica je ista kao bez prepreka. Prepreke mogu mnogo da smanje posao, ali i da ga sakriju: odgovor može da bude 0, a da se pre toga obiđu milioni puteva do zatvorenog cilja.</p>
        <p><b>Memorija, O(m + n).</b> Najviše toliko poziva čeka odjednom.</p>`],
      ["Kad je ipak najbrža", `
        <p>Ako su skoro sva polja prepreke i ostao je samo uzan hodnik, gruba sila prođe njime jednom i gotovo. Ostala rešenja za to vreme čitaju celu tabelu. Raspored „hodnik“ u poređenju meri baš to.</p>
        <p>Na to se ne može računati: ista tabela sa malo prepreka bi je zaustavila na satima.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("grid.get(row)")} vraća ${code("None")} za red koji ne postoji, umesto da program padne. ${code("and_then")} nastavlja samo ako red postoji, pa cela provera ivica i prepreke staje u jedno poređenje sa ${code("Some(&0)")}.</li>
        <li>${code("&0")}, a ne ${code("0")}, jer ${code("get")} daje referencu na broj.</li>
        <li>Tabela se prosleđuje kao ${concept("isecak", "isečak")} redova, pa se ništa ne kopira.</li></ul>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Pamćenje", name: "Rekurzija sa pamćenjem", file: "memo", title: "Nula je pravi odgovor, pa „ne znam“ mora da bude nešto drugo", height: H,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Svako polje se računa jednom. Prepreke i cilj su u tabeli od početka, pa funkcija ima samo tri mogućnosti: van tabele, poznato, nepoznato.",
    pro: "Računa samo dostižna polja i ne može da se prelije", con: "Cela tabela odgovora i poziv funkcije za svako polje",
    why: [["Prednost", "Ćorsokak se otkrije jednom, a ne iznova za svaki put."], ["Mana", "Rekurzija je sporija od petlje za isti broj polja."]],
    frames({ g }) {
      const [m, n] = size(g), f = [], known = g.map((r) => r.map((x) => (x ? 0 : null)));
      let calls = 0, hits = 0, wall = false, zero = false;
      if (known[m - 1][n - 1] === null) known[m - 1][n - 1] = 1;
      const snap = (o) => f.push({ known: known.map((r) => [...r]), calls, hits, ...o });
      const READ = "if let Some(ways) = memo[row][col] {", SAVE = "memo[row][col] = Some(down + right);";
      snap({ hl: ["(x == 1).then_some(0)", ".get_or_insert(1);"], say: `Tabela se popuni onim što se zna odmah: na preprekama je 0, na cilju ${known[m - 1][n - 1] ? "1" : "takođe 0, jer je i on prepreka"}. Prazna polja su ${code("None")}, dakle „još nije računato“.` });
      const walk = (r, c, open) => {
        calls++;
        if (r === m || c === n) return 0;
        if (known[r][c] !== null) {
          if (g[r][c]) { if (!wall) { wall = true; snap({ at: [r, c], open, hit: true, hl: [READ], say: `Na ${spot(r, c)} je prepreka. Njena nula je već upisana, pa je to običan poznat odgovor. Dalje se prepreke neće posebno prikazivati.` }); } return 0; }
          const goal = r === m - 1 && c === n - 1;
          if (!goal) hits++;
          snap({ at: [r, c], open, hit: true, hl: [READ], say: goal ? `Stiglo se do cilja, gde piše ${known[r][c]}.` : `Polje ${spot(r, c)} je već rešeno: ${known[r][c]}. ${hits === 1 ? "Samo se pročita, bez novog obilaska." : ""}` });
          return known[r][c];
        }
        if (f.length < 3) snap({ at: [r, c], open, hl: ["let down = paths(row + 1, col, memo);"], say: `Polje ${spot(r, c)} još nije rešeno. Prvo se pita polje ispod, pa polje desno.` });
        const inside = [...open, [r, c]], down = walk(r + 1, c, inside), right = walk(r, c + 1, inside);
        known[r][c] = down + right;
        snap({ at: [r, c], open, hl: [SAVE], say: `${spot(r, c)}: ispod ${down}, desno ${right}, zbir <b>${down + right}</b>.${down + right === 0 && !zero ? ` Ovo je ćorsokak, i nula je njegov <b>pravi</b> odgovor. Upisuje se ${code("Some(0)")}, pa se ni on više neće obilaziti.` : ""}` });
        if (down + right === 0) zero = true;
        return known[r][c];
      };
      const total = walk(0, 0, []);
      const never = known.flat().filter((x) => x === null).length;
      snap({ ok: true, answer: total, hl: ["paths(0, 0, &mut memo)"], say: `Odgovor je <b>${total}</b>, posle ${calls} ${plural(calls, "poziva", "poziva", "poziva")}.${never ? ` ${never} ${plural(never, "slobodno polje je ostalo prazno", "slobodna polja su ostala prazna", "slobodnih polja je ostalo prazno")}, jer se do ${plural(never, "njega", "njih", "njih")} sa starta ne može stići.` : ""}` });
      return f;
    },
    draw: (f, { g }) => [...table(g, (r, c) => { const here = f.at && f.at[0] === r && f.at[1] === c, v = f.known[r][c]; return { text: g[r][c] ? "✕" : v ?? "", state: here ? (f.hit ? "found" : "active") : f.ok && !r && !c ? "found" : f.open && has(f.open, r, c) ? "compare" : g[r][c] ? "ghost" : v === null ? "idle" : "seen" }; }), note("calls", 60, `poziva: ${f.calls}`), note("hits", 84, `pročitano: ${f.hits}`), line(f.open?.length ? "narandžasto: pozivi koji čekaju odgovor" : "")],
    article: [
      ["Ideja", `
        <p>${concept("memoizacija", "Pamćenje")} kao u zadatku bez prepreka, uz jednu doradu. Prepreke i cilj se upišu u tabelu odgovora pre nego što rekurzija krene. Funkcija zatim više ne mora da zna šta je prepreka: za nju je to samo polje čiji je odgovor već poznat.</p>`],
      ["Zašto Option, a ne nula", `
        <p>Bez prepreka od svakog polja vodi bar jedan put, pa je nula mogla da znači „nije računato“. Ovde postoje ćorsokaci, i njihov odgovor je zaista nula. Da se nula čita kao „ne znam“, ćorsokaci bi se računali iznova pri svakom dolasku i rekurzija bi opet bila spora. Rezultat bi bio tačan, pa se greška vidi samo po vremenu.</p>
        <p>${code("None")} i ${code("Some(0)")} su dve različite vrednosti, i tu zabune nema.</p>`],
      ["Zašto ovde nema prelivanja", `
        <p>Funkcija se zove samo za polja do kojih se <b>stiglo</b> od starta. Ako od takvog polja do cilja vodi x puteva, onda i od starta vodi bar x puteva, jer se na njih samo doda pređeni deo. Odgovor je najviše 2 · 10<sup>9</sup>, pa je toliko najviše i x. Petlja koja ide od starta tu osobinu nema.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Svako dostižno polje se računa jednom. Nedostižna se ne računaju uopšte.</p>
        <p><b>Memorija, O(m · n).</b> ${code("Option&lt;i32&gt;")} zauzima 8 bajtova umesto 4, jer mora negde da stoji i oznaka da li vrednost postoji. Za 100 × 100 je to 80 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(x == 1).then_some(0)")} daje ${code("Some(0)")} za prepreku i ${code("None")} za slobodno polje.</li>
        <li>${code("get_or_insert(1)")} upisuje 1 samo ako je mesto prazno. Tako cilj koji je prepreka zadrži svoju nulu bez posebnog ${code("if")}. Srodna metoda koja vrednost računa tek po potrebi je ${concept("get-or-insert-with", "get_or_insert_with")}.</li>
        <li>${concept("if-let", "if let")} istovremeno proverava da li odgovor postoji i vadi ga.</li></ul>`],
    ],
  };

  // ---------- 3. oduzimanje ----------
  const around = {
    id: "oduzimanje", tab: "3. Oduzimanje", name: "Oduzimanje prepreka", file: "around_obstacles", title: "Svi putevi, manje oni koji udare u prepreku", height: H,
    time: "O(m² · n²)", space: "O(m · n)",
    lead: "Za praznu tabelu broj puteva daje formula. Od njega se za svaku prepreku oduzmu putevi kojima je baš ona prva na koju naiđu.",
    pro: "Posao između prepreka ne zavisi od veličine tabele", con: "Kad je prepreka mnogo, poredi se svaka sa svakom",
    why: [["Prednost", "Isplati se kad je tabela ogromna, a prepreka malo."], ["Mana", "U tabeli od najviše 100 × 100 tu prednost ne stigne da pokaže."]],
    frames({ g }) {
      const [m, n] = size(g), f = [], END = "points[points.len() - 1].2 as i32";
      const snap = (o) => f.push({ pts: pts.map((p) => [...p]), ...o }), pts = [];
      if (g[0][0] || g[m - 1][n - 1]) { snap({ ok: true, answer: 0, hl: ["if grid[0][0] == 1 || grid[rows - 1][cols - 1] == 1 {"], say: "Na startu ili cilju je prepreka, pa puteva nema. Vraća se 0." }); return f; }
      const list = g.flatMap((r, a) => r.flatMap((x, b) => (x || (a === m - 1 && b === n - 1) ? [[a, b]] : [])));
      snap({ hl: ["let free = |down: usize, right: usize| choose[down + right][down];"], say: `Za praznu tabelu broj puteva između dva polja daje binomni koeficijent. Svi potrebni su unapred u Paskalovom trouglu. Na spisku za obradu ${plural(Math.max(1, list.length - 1), "je", "su", "je")} ${list.length > 1 ? `${obstacles(list.length - 1)} i cilj` : "samo cilj"}.` });
      list.forEach(([r, c], i) => {
        const goal = i === list.length - 1, all = choose(r + c, r), before = pts.filter(([, b]) => b <= c);
        snap({ at: [r, c], goal, calc: `C(${r + c}, ${r}) = ${all}`, hl: ["let mut clean = free(r, c);"], say: `${goal ? "Na redu je cilj" : `Prepreka ${spot(r, c)}`}. Kad drugih prepreka ne bi bilo, dovde bi ${plural(all, "vodio", "vodila", "vodilo")} ${paths(all)}.${before.length ? "" : " Nijedna ranija prepreka nije na putu, pa broj ostaje."}` });
        let clean = all;
        const parts = before.map(([a, b, w]) => { const t = w * choose(r - a + c - b, r - a); clean -= t; return [a, b, w, t]; });
        if (parts.length) snap({ at: [r, c], goal, from: before, calc: parts.length > 8 ? `${all} − ${all - clean} = ${clean}` : `${all}${parts.map((p) => ` − ${p[3]}`).join("")} = ${clean}`, hl: ["clean = clean.wrapping_sub(through);"], say: `Oduzimaju se putevi koji su pre toga udarili u prepreku: ${parts.slice(0, 4).map(([a, b, w, t]) => `preko ${spot(a, b)} ${w} · ${choose(r - a + c - b, r - a)} = ${t}`).join(", ")}${parts.length > 4 ? `, i tako za još ${parts.length - 4}` : ""}. Ostaje <b>${clean}</b>.${pts.length === before.length && i === before.length && parts.length && f.filter((x) => x.from).length === 0 ? " Prvi činilac je broj čistih puteva do te prepreke, a drugi broj svih puteva od nje dovde." : ""}` });
        pts.push([r, c, clean]);
      });
      const answer = pts.at(-1)[2];
      snap({ ok: true, answer, hl: [END], say: `Broj na cilju je odgovor: <b>${answer}</b>. ${list.length > 1 ? "Na ostalim obrađenim poljima su putevi kojima je ta prepreka prva." : "Prepreka nije bilo, pa je to ceo binomni koeficijent."}` });
      return f;
    },
    draw: (f, { g }) => [...table(g, (r, c) => { const p = f.pts.find(([a, b]) => a === r && b === c), here = f.at && f.at[0] === r && f.at[1] === c; return { ...(p ? { text: p[2], state: "seen" } : {}), ...(here ? { state: "active" } : f.from && has(f.from, r, c) ? { state: "compare" } : {}), ...(f.ok && p && p === f.pts.at(-1) ? { state: "found" } : {}) }; }), ...(f.calc ? [formula(f.calc)] : []), line(f.pts.length ? "broj na prepreci: putevi kojima je ona prva" : "")],
    article: [
      ["Ideja", `
        <p>Zaboravi prepreke i izbroj sve puteve. To je ${concept("binomni-koeficijenti", "binomni koeficijent")}, kao u zadatku Unique Paths. Zatim oduzmi loše. Svaki loš put negde <b>prvi put</b> udari u prepreku, pa se loši putevi mogu podeliti po toj prvoj prepreci.</p>
        <pre>čisti(X) = svi(start → X) − Σ čisti(P) · svi(P → X)
                           za svaku prepreku P pre X</pre>
        <p>Čisti putevi do P ne dodiruju nijednu raniju prepreku. Posle P je svejedno šta se dešava, jer je put već pokvaren.</p>`],
      ["Zašto se ništa ne oduzme dvaput", `
        <p>Put koji prelazi preko tri prepreke ima samo jednu <b>prvu</b>. Pripada dakle tačno jednoj grupi. Da se umesto toga oduzimalo „svi putevi kroz P“ za svako P, takav put bi bio oduzet triput, i moralo bi da se vraća nazad. Oba postupka imaju svoje mesto na stranici ${concept("ukljucivanje-i-iskljucivanje", "Uključivanje i isključivanje")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m² · n²)</b> u najgorem slučaju. Sa k prepreka radi se oko k² / 2 oduzimanja, a k može da bude skoro m · n. Za 100 × 100 i svako peto polje zauzeto to je 2.000 prepreka i dva miliona parova, a sama tabela ima 10.000 polja.</p>
        <p>Uz to ide i Paskalov trougao, oko (m + n) · m sabiranja. Čim tabela mora cela da se pročita da bi se prepreke našle, jedan red tabele je uvek u prednosti.</p>
        <p><b>Memorija, O(m · n)</b> za trougao i spisak prepreka.</p>`],
      ["Kad ovo ima smisla", `
        <p>Kad su prepreke date kao <b>spisak</b>, a tabela ima, na primer, 100.000 × 100.000 polja. Tada se polja ne mogu ni pročitati, a kamoli popuniti, dok je za 1.000 prepreka dovoljno pola miliona oduzimanja. Takvi zadaci obično traže odgovor po nekom modulu, a koeficijenti se računaju preko faktorijela.</p>`],
      ["Brojevi koji ne staju nigde", `
        <p>Za tabelu 100 × 100 trougao sadrži brojeve sa više od 50 cifara. Ipak se čuvaju samo njihova poslednja 32 bita. Sabiranje, oduzimanje i množenje poštuju ostatak pri deljenju sa 2<sup>32</sup>, pa je i konačan rezultat tačan do na taj ostatak. Pravi odgovor je manji od 2<sup>32</sup>, dakle jednak je svom ostatku.</p>
        <p>Deljenje tu osobinu nema. Zato se koeficijenti ovde grade sabiranjem, a ne formulom sa deljenjem iz prošlog zadatka.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("wrapping-add", "wrapping_add, wrapping_sub i wrapping_mul")} kažu da je prelivanje namerno. Običan ${code("+")} bi u probnoj verziji programa prekinuo rad.</li>
        <li>${code("free")} je zatvorenje: vidi ${code("choose")} iz okoline, pa ga ne treba prosleđivati.</li>
        <li>${code("for &(pr, pc, before) in &points")} odmah raspakuje trojku i kopira brojeve iz nje. Uslov ${code("pr <= r")} ne mora da se proverava, jer su prepreke na spisku red po red.</li></ul>`],
    ],
  };

  // ---------- 4. jedan red ----------
  const row = {
    id: "jedan_red", tab: "4. Jedan red", name: "Jedan red tabele", file: "one_row", best: true, technique: ["Dynamic programming", "Rolling array"], title: "Saberi odozgo i sleva, a na prepreci upiši nulu", height: H,
    time: "O(m · n)", space: "O(n)",
    lead: "Do polja se stiže odozgo ili sleva. Prepreka briše zbir, a sve ostalo radi isto kao u praznoj tabeli, uključujući prvi red i prvu kolonu.",
    pro: "Jedan prolaz, jedan red memorije, bez posebnih slučajeva", con: "Čita celu tabelu i kad je skoro sva zazidana",
    why: [["Zašto ovo", "Vreme zavisi samo od veličine tabele, nikad od rasporeda prepreka."], ["Na šta paziti", "Brojevi u ćorsokaku smeju da se preliju, i to mora da bude namerno."]],
    frames({ g }) {
      const [m, n] = size(g), f = [], ways = Array(n).fill(0), done = [];
      const snap = (o) => f.push({ ways: [...ways], done: done.map((r) => [...r]), ...o });
      ways[0] = 1;
      let wall = false, zero = false, add = 0;
      snap({ r: -1, hl: ["ways[0] = 1;"], say: `Pre tabele se zamisli još jedan red, sa jednim jedinim putem, tačno iznad starta. Tako start ne mora da bude poseban slučaj: i do njega se „stiže odozgo“.` });
      for (let r = 0; r < m; r++) {
        done.push([]);
        let l = 0;
        for (let c = 0; c < n; c++) {
          const above = ways[c], from = l; l = g[r][c] ? 0 : above + l; ways[c] = l; done[r].push(l);
          const first = !g[r][c] && add++ === 0;
          snap({ r, c, hl: g[r][c] ? ["left = sum & (cell - 1);"] : ["let sum = above.wrapping_add(left);"], say: g[r][c]
            ? `${spot(r, c)} je prepreka: zbir ${above} + ${from} se briše i upisuje se <b>0</b>.${wall ? "" : " Desni i donji sused će tu nulu prosto sabrati, i nijedna druga provera ne treba."}`
            : `${spot(r, c)}: odozgo ${above}, sleva ${from}, ukupno <b>${l}</b>.${first ? " Levo od prve kolone nema ničega, pa je „sleva“ nula." : l === 0 && !zero ? (c === 0 ? " Prepreka iznad je prekinula prvu kolonu, i nijedan put više ne silazi njome." : " Dovde se ne može stići.") : ""}` });
          if (g[r][c]) wall = true; else if (l === 0) zero = true;
        }
      }
      snap({ r: m - 1, c: n - 1, ok: true, answer: ways[n - 1], hl: ["ways[ways.len() - 1]"], say: `Poslednji broj u redu je odgovor: <b>${ways[n - 1]}</b>. Svako od ${m * n} polja je pročitano tačno jednom.` });
      return f;
    },
    draw(f, { g }) {
      const [, n] = size(g), x0 = left(n);
      return [...table(g, (r, c) => {
        const v = f.done[r]?.[c], here = r === f.r && c === f.c, wall = g[r][c];
        return { text: wall ? "✕" : v ?? "", state: f.ok ? (here ? "found" : wall ? "ghost" : "dim") : here ? "active" : !wall && ((r === f.r - 1 && c === f.c) || (r === f.r && c === f.c - 1)) ? "compare" : wall ? "ghost" : r < f.r - 1 || (r === f.r - 1 && c < f.c) ? "dim" : v === undefined ? "idle" : "seen" };
      }),
      mark.text("wl", x0 - 11, OY + 5, "ways", { anchor: "end", size: 15 }),
      ...f.ways.map((v, c) => mark.cell("w" + c, x0 + c * P, OY - 18, S, 36, v, { size: v > 99 ? 14 : 16, state: f.ok && c === n - 1 ? "found" : !f.ok && f.r >= 0 && c === f.c ? "active" : !f.ok && f.r >= 0 && c === f.c - 1 ? "compare" : "idle" })),
      line("u memoriji je samo red ways; bledo je već zaboravljeno")];
    },
    article: [
      ["Ideja", `
        <p>Isto kao u praznoj tabeli: broj puteva do polja je zbir broja iznad i broja levo. Prepreka dobija 0, jer na nju ne staje nijedan put. Njeni susedi tu nulu sabiraju kao svaki drugi broj, pa se uticaj prepreke sam širi.</p>
        <p>Čuva se samo jedan red; zašto je to dovoljno piše na stranici ${concept("jedan-red-tabele", "Jedan red tabele")}.</p>`],
      ["Bez posebnih slučajeva", `
        <p>Uobičajeno rešenje ima tri petlje: prvi red, prva kolona, pa ostatak. U prve dve se lako pogreši, jer prepreka na ivici gasi sve iza sebe. Ovde se iznad tabele doda zamišljen red <code>1 0 0 0…</code>, a levo od nje zamišljena nula (${code("left = 0")} na početku svakog reda). Sva polja onda rade po istom pravilu, pa i start koji je prepreka daje tačan odgovor.</p>`],
      ["Prelivanje je dozvoljeno", `
        <p>Do polja iz kog se ne može do cilja sme da vodi bilo koliko puteva. Zamisli tabelu 100 × 100 bez prepreka, osim zida tik ispred cilja sa jednim prolazom uz ivicu: odgovor je mali, a u sredini se sabiraju brojevi sa pedesetak cifara. Običan ${code("+")} bi tada prekinuo program.</p>
        <p>${code("wrapping_add")} zadrži samo poslednja 32 bita. To ne kvari odgovor: ogroman broj se negde na putu do cilja pomnoži nulom, odnosno završi iza prepreke, a pravi odgovor staje u 32 bita i zato izlazi tačan. Uzimanje tipa ${code("i64")} ne bi pomoglo, jer ni on nije dovoljno širok.</p>`],
      ["Maska umesto grananja", `
        <p>Procesor unapred pogađa na koju će stranu ${code("if")} otići. Kad su prepreke razbacane, pogađa loše i svaki promašaj košta. Zato se zbir briše računom: ${code("cell - 1")} je −1 za slobodno polje i 0 za prepreku. U zapisu broja −1 su svi bitovi jedinice, pa ${code("sum &amp; -1")} ostavlja zbir, a ${code("sum &amp; 0")} daje nulu.</p>
        <p>Isto značenje ima red ${code("left = if cell == 1 { 0 } else { sum };")}, i on je čitljiviji. Ako brzina nije važna, slobodno uzmi njega.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Jedno sabiranje po polju, najviše 10.000. Vreme ne zavisi od broja ni rasporeda prepreka.</p>
        <p><b>Memorija, O(n).</b> Najviše 100 brojeva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("ways.iter_mut().zip(line)")} istovremeno ide kroz red odgovora i red tabele. ${concept("zip", "zip")} uklanja indekse, a sa njima i provere granica.</li>
        <li>${code("above")} je promenljiva referenca na mesto u ${code("ways")}. Pre upisa se kroz nju čita broj iz gornjeg reda, a posle se istim putem upisuje nov.</li>
        <li>O ${code("wrapping_add")} i srodnim metodama: ${concept("wrapping-add", "wrapping_add")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 63, title: "Unique Paths II", difficulty: "Srednje", url: "https://leetcode.com/problems/unique-paths-ii/",
    meta: {
      date: "2026-12-13",
      card: "najjeftiniji-put",
      summary: "Broj puteva udesno i nadole kroz tabelu u kojoj su neka polja zauzeta.",
      topics: ["Binomial coefficients", "Grid traversal", "Array", "Bit manipulation", "Recursion"],
      techniques: ["Dynamic programming", "Brute force", "Rolling array", "Memoization", "Recursion", "Inclusion-exclusion"],
      structures: ["Matrix", "Vec"],
      rust: ["enumerate", "if let", "Slice", "wrapping_add", "zip"],
    },
    input: {
      fields: [{ id: "grid", label: "obstacleGrid", size: 40 }],
      presets: [
        { label: "Ćorsokak i prepreka na ivici", values: { grid: "0 0 0 0 0; 0 0 1 0 0; 1 0 0 0 1; 0 0 1 0 0" } },
        { label: "LeetCode 1", values: { grid: "0 0 0; 0 1 0; 0 0 0" } },
        { label: "LeetCode 2", values: { grid: "0 1; 0 0" } },
        { label: "Zazidan cilj", values: { grid: "0 0 0 0; 0 0 0 1; 0 0 1 0" } },
        { label: "Hodnik", values: { grid: "0 1 1 1; 0 1 1 1; 0 0 0 0" } },
        { label: "Bez prepreka", values: { grid: "0 0 0 0; 0 0 0 0; 0 0 0 0" } },
        { label: "Prepreka na startu", values: { grid: "1 0; 0 0" } },
      ],
      parse(v) {
        const g = v.grid.replace(/\]\s*,\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((r) => r.split(/[\s,]+/).filter(Boolean).map((t) => { if (t !== "0" && t !== "1") throw new Error("obstacleGrid: u polju sme da bude samo 0 ili 1."); return +t; })).filter((r) => r.length);
        if (!g.length) throw new Error("obstacleGrid: potrebno je bar jedno polje.");
        if (g.length > 5 || g[0].length > 7) throw new Error("obstacleGrid: za prikaz treba najviše 5 redova i 7 kolona.");
        if (g.some((r) => r.length !== g[0].length)) throw new Error("obstacleGrid: svi redovi moraju da budu iste dužine. Razdvajaju se sa ;");
        return { g };
      },
      random(rnd) { const r = (k) => Math.floor(rnd() * k), m = 1 + r(5), n = 1 + r(7), rare = 2 + r(8); return { g: Array.from({ length: m }, () => Array.from({ length: n }, () => (r(rare) ? 0 : 1))) }; },
      valid: ({ g }, v) => v === branches(g).filter((b) => b.end).length,
    },
    scenes: [task, brute, memo, around, row],
    compare: {
      nLabel: "broj redova i kolona",
      layouts: [["few", "malo prepreka"], ["many", "svako peto polje"], ["corridor", "samo hodnik uz ivicu"]],
      race: [5, 8, 10],
      benchNote: "Tabela je n × n. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji raspored prepreka, osim kod hodnika. Merene su samo tabele čiji odgovor poštuje granicu zadatka; zato velike tabele sa malo slučajnih prepreka imaju i jedan zid pri dnu, sa uskim prolazom. Gruba sila je do 10 × 10, a oduzimanje kod mnogo prepreka do 30 × 30, jer posle toga traju predugo.",
      verdictTitle: "Izabrano: jedan red tabele",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), us = (v) => num(Math.round(v / 100) / 10), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const a = at("few", 100), b = at("many", 100), h = at("corridor", 100), s = at("few", 10), t = at("many", 30);
        return `<p>Najbolja složenost, najmanje memorije, i vreme koje ne zavisi od prepreka. Za 100 × 100, najviše što zadatak dozvoljava, traje ${us(a.one_row)} µs kad je prepreka malo i ${us(b.one_row)} µs kad ih je mnogo.</p>
        <ul><li><b>Gde izabrano gubi:</b> kad prepreke ostave samo hodnik. Gruba sila tada prođe pravo kroz njega za ${us(h.brute_force)} µs, a jedan red pročita svih 10.000 polja za ${us(h.one_row)} µs, dakle ${x(h.one_row / h.brute_force)} puta duže. To se ne može iskoristiti, jer već na tabeli 10 × 10 sa malo prepreka gruba sila traje ${us(s.brute_force)} µs prema ${x(s.one_row)} ns.</li>
        <li><b>Zašto ne pamćenje:</b> ista složenost, i jedino koje preskače nedostižna polja, ali svako polje plaća pozivom funkcije. Za 100 × 100 je ${x(a.memo / a.one_row)} puta sporije kad je prepreka malo, a ${x(b.memo / b.one_row)} puta kad ih je mnogo.</li>
        <li><b>Zašto ne oduzimanje:</b> kad je prepreka malo, za 100 × 100 je ${x(a.around_obstacles / a.one_row)} puta sporije, jer i ono mora da pročita celu tabelu i da napravi trougao. Kad je svako peto polje zauzeto, već za 30 × 30 je sporije ${x(t.around_obstacles / t.one_row)} puta.</li></ul>`;
      },
      article: [
        ["Šta su prepreke promenile", `
          <p>U zadatku <a href="../leetcode_0062_unique_paths/index.html">Unique Paths</a> je pobedila formula, a jedan red tabele je bio dobra rezerva. Ovde je obrnuto. Pravilo „odozgo plus sleva“ je preživelo bez ijedne promene, samo sa nulom na prepreci. Formula je preživela tek uz oduzimanje, i izgubila svoju prednost.</p>
          <p>To je česta pojava: rešenje koje koristi posebnu osobinu zadatka je brže, ali opštije rešenje lakše podnosi promene.</p>`],
        ["Od starta ili od cilja", `
          <p>Pamćenje broji puteve <b>od polja do cilja</b>, a jedan red <b>od starta do polja</b>. Odgovor je isti, ali se usputni brojevi razlikuju. Prvo računa samo polja do kojih se može stići, pa mu brojevi ostaju mali. Drugo računa i puteve koji završe u ćorsokaku, pa mora da računa na prelivanje.</p>`],
        ["Kako čitati raspored sa hodnikom", `
          <p>Linija grube sile tu raste najsporije od svih: hodnik ima oko 2n polja, a tabela n². Već za n = 30 je ispred svih. Ostala dva rasporeda pokazuju zašto je to varljivo. Njena linija tamo nestaje posle n = 10.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Upis u samu tabelu.</b> Funkcija dobija tabelu u vlasništvo, pa brojevi puteva mogu da se pišu preko nula i jedinica, bez ijednog novog niza. To je isti postupak; ušteda je najviše 100 brojeva. Takvo rešenje je prikazano uz sledeći zadatak, Minimum Path Sum.</li>
          <li><b>Cela tabela m × n.</b> Isti račun sa više memorije.</li>
          <li><b>Provera dostižnosti pre brojanja.</b> Pretraga može da izbaci ćorsokake, i onda prelivanja nema. To je još jedan prolaz da bi se izbegla jedna reč u kodu.</li>
          <li><b>Klasično uključivanje i isključivanje po svim podskupovima prepreka.</b> Podskupova ima 2<sup>k</sup>, pa je upotrebljivo samo za dvadesetak prepreka.</li></ul>`],
      ],
    },
  });
})();
