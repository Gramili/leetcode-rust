// Trapping Rain Water II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const units = (n) => `${n} ${plural(n, "jedinica", "jedinice", "jedinica")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const all = (xs, state) => Object.fromEntries(xs.map((v) => [v, state]));
  const sum = (xs) => xs.reduce((a, b) => a + b, 0);
  const MAX_R = 5, MAX_C = 6;

  // ---------- račun ----------
  /** Tabela u jednom nizu; susedi redom gore, dole, levo, desno, kao u Rustu. */
  function read({ g }) {
    const R = g.length, C = g[0].length, h = g.flat(), row = (i) => Math.floor(i / C), col = (i) => i % C;
    const edge = h.map((_, i) => row(i) === 0 || col(i) === 0 || row(i) === R - 1 || col(i) === C - 1);
    const near = h.map((_, i) => [row(i) > 0 ? i - C : -1, row(i) < R - 1 ? i + C : -1, col(i) > 0 ? i - 1 : -1, col(i) < C - 1 ? i + 1 : -1].filter((x) => x >= 0));
    return { R, C, h, edge, near, row, col, spot: (i) => `(${row(i)}, ${col(i)})` };
  }
  /** Put od polja do ivice samo preko polja ne viših od `top`, ili null. */
  function escape(t, from, top) {
    if (t.h[from] > top) return null;
    const back = { [from]: -1 }, line = [from];
    for (const i of line) {
      if (t.edge[i]) { const p = []; for (let x = i; x !== -1; x = back[x]) p.push(x); return p.reverse(); }
      for (const x of t.near[i]) if (!(x in back) && t.h[x] <= top) { back[x] = i; line.push(x); }
    }
    return null;
  }
  /** Nivo po definiciji: najniža visina sa koje se stiže do ivice. Nezavisno od scena. */
  const levels = (t) => { const tops = [...new Set(t.h)].sort((a, b) => a - b); return t.h.map((_, i) => tops.find((v) => escape(t, i, v))); };
  const waterOf = (t) => sum(levels(t).map((v, i) => v - t.h[i]));
  /** Pogrešan račun: samo pravo levo-desno i gore-dole, kao zadatak 42 dva puta. */
  function straight(t) {
    const side = (i, step, stop) => { let m = t.h[i]; for (let x = i; !stop(x);) { x += step; m = Math.max(m, t.h[x]); } return m; };
    return t.h.map((_, i) => {
      const L = side(i, -1, (x) => t.col(x) === 0), D = side(i, 1, (x) => t.col(x) === t.C - 1), U = side(i, -t.C, (x) => t.row(x) === 0), B = side(i, t.C, (x) => t.row(x) === t.R - 1);
      return { v: Math.min(L, D, U, B), L, D, U, B };
    });
  }

  /**
   * Sva tri rešenja od ivice, istim redom kao u Rustu. Korak: ko je izašao, sa kog nivoa, ko je dodat.
   * heap: jedna gomila; stack: potopljeni na stek; buckets: po stek za svaki nivo.
   */
  function flood(t, kind) {
    const level = t.h.map(() => null), out = [], done = [], steps = [];
    let border = [], pool = [], water = 0;
    const put = (i, v) => { level[i] = v; border.push(i); };
    t.h.forEach((v, i) => { if (t.edge[i]) put(i, v); });
    const snap = (o) => ({ level: [...level], border: [...border], pool: [...pool], done: [...done], water, ...o });
    const start = snap({});
    while (border.length || pool.length) {
      let at, fromPool = false;
      if (pool.length) { at = pool.pop(); fromPool = true; } else {
        const least = Math.min(...border.map((i) => level[i])), same = border.filter((i) => level[i] === least);
        at = kind === "buckets" ? same.at(-1) : Math.min(...same);
        border = border.filter((i) => i !== at);
      }
      const L = level[at], fresh = [];
      for (const x of t.near[at]) if (level[x] == null) {
        fresh.push(x); water += Math.max(0, L - t.h[x]);
        if (kind === "stack" && t.h[x] <= L) { level[x] = L; pool.push(x); } else put(x, Math.max(L, t.h[x]));
      }
      done.push(at);
      steps.push(snap({ at, L, fresh, fromPool }));
    }
    // Uzastopni koraci koji ne nađu nikog su jedan kadar.
    for (const s of steps) { const last = out.at(-1); if (!s.fresh.length && last && !last.fresh.length) out[out.length - 1] = { ...s, group: [...last.group, s.at] }; else out.push({ ...s, group: [s.at] }); }
    return { start, steps: out, pops: steps.length };
  }

  // ---------- crtanje ----------
  const S = 44, P = 52, Y = 50, LX = 36, RX = 420;
  const at = (t, i, x) => [x + t.col(i) * P + ((MAX_C - t.C) * P) / 2, Y + t.row(i) * P];
  const under = (t) => Y + t.R * P + 20;
  const table = (t, x, key, title, values, look) => [mark.text(key + "_", x + ((MAX_C - t.C) * P) / 2, 34, title, { cls: "label", size: 14 }),
    ...values.map((v, i) => { const [a, b] = at(t, i, x); return mark.cell(key + i, a, b, S, S, v ?? "", { size: 17, state: look(i) }); })];
  const line = (key, y, s, o = {}) => mark.text(key, W / 2, y, s, { anchor: "middle", cls: "strong", size: 16, ...o });
  const heights = (t, look) => table(t, LX, "h", "visina tla", t.h, look);
  /** Nivo vode: zeleno je pod vodom, prigušeno je suvo, prazno još nije poznato. */
  const surface = (t, level, look = {}) => table(t, RX, "v", "nivo", level.map((v) => (v === Infinity ? "∞" : v)), (i) => look[i] ?? (level[i] == null ? "ghost" : level[i] === Infinity ? "idle" : level[i] > t.h[i] ? "found" : "seen"));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Voda beži preko najniže prepreke, i kad je put kriv", height: 364,
    lead: "Svako polje tabele je stub sa datom visinom. Posle kiše voda stoji tamo odakle ne može da oteče preko ivice. Voda prelazi gore, dole, levo i desno. Koliko je ima ukupno?",
    frames(input) {
      const t = read(input), { h, edge, spot } = t, L = levels(t), f = [], blank = h.map(() => null), rim = range(h.length).filter((i) => edge[i]), inner = range(h.length).filter((i) => !edge[i]);
      f.push({ level: blank, st: {}, note: `${t.R} × ${t.C}`, say: `Broj je visina tla na tom polju. Oko tabele nema zida: sve što pređe ivicu je otišlo. Desno će pisati do koje visine stoji voda.` });
      f.push({ level: h.map((v, i) => (edge[i] ? v : null)), st: all(rim, "compare"), note: "na ivici vode nema", say: `Sa ivičnog polja voda odmah otiče, pa je tamo nivo jednak visini tla. ${inner.length ? `Ostaje da se nađe nivo za ${fields(inner.length)} unutra.` : "Ova tabela je uža od tri polja, pa unutrašnjosti nema."}` });
      const S2 = straight(t), bad = inner.find((i) => S2[i].v > L[i]), pick = bad ?? inner.find((i) => L[i] > h[i]);
      if (pick != null) {
        if (bad != null) {
          const s = S2[bad], rowCol = range(h.length).filter((i) => i !== bad && (t.row(i) === t.row(bad) || t.col(i) === t.col(bad)));
          f.push({ level: blank, st: { ...all(rowCol, "compare"), [bad]: "active" }, note: `levo ${s.L}, desno ${s.D}, gore ${s.U}, dole ${s.B} → ${s.v}`, say: `<b>Zamka: zadatak 42 po redu, pa po koloni.</b> Za polje ${spot(bad)}, visine ${h[bad]}, najviši levo je ${s.L}, desno ${s.D}, gore ${s.U}, dole ${s.B}. Najmanji od ta četiri je ${s.v}, pa bi voda stajala do ${s.v}.` });
        }
        const p = escape(t, pick, L[pick]);
        f.push({ level: h.map((v, i) => (i === pick ? L[i] : null)), st: { ...all(p, "found"), [pick]: "active" }, note: `put: ${p.map((i) => h[i]).join(" → ")}, najviše ${L[pick]}`, say: `${bad != null ? "Ali voda ume da <b>skrene</b>. Ovim putem" : `Polje ${spot(pick)} je visoko ${h[pick]}. Ovim putem`} stiže do ivice, a najviše što usput pređe je ${L[pick]}. Nižeg puta nema, pa je nivo <b>${L[pick]}</b>${bad != null ? `, a ne ${S2[bad].v}` : ""}. Nivo polja je najmanja moguća najviša prepreka na putu do ivice.` });
      }
      const total = waterOf(t), parts = inner.filter((i) => L[i] > h[i]).map((i) => L[i] - h[i]), wrong = sum(S2.map((s, i) => s.v - h[i]));
      f.push({ level: L, st: {}, wet: true, answer: total, note: parts.length ? `${parts.join(" + ")}${parts.length > 1 ? ` = ${total}` : ""}` : "vode nema: 0", say: `Odgovor je <b>${total}</b>. ${parts.length ? "Na svakom zelenom polju je nivo iznad tla, i sabiraju se razlike." : "Nigde nivo nije iznad tla."}${wrong !== total ? ` Račun samo po redovima i kolonama bi dao ${wrong}.` : ""}` });
      return f;
    },
    draw(f, input) { const t = read(input); return [...heights(t, (i) => f.st[i] ?? (f.wet && f.level[i] > t.h[i] ? "found" : "idle")), ...surface(t, f.level), line("note", under(t) + 6, f.note)]; },
    article: [
      ["Zadatak svojim rečima", `
        <p>Tabela je teren odozgo, a broj je visina. Pada kiša dok sve udubine ne budu pune, i višak oteče. Traži se zapremina onoga što ostane. Sa LeetCode-a:</p>
        <pre>1 4 3 1 3 2          3 3 3 3 3
3 2 1 3 2 4  ->  4   3 2 2 2 3
2 3 3 2 3 1          3 2 1 2 3  ->  10
                     3 2 2 2 3
                     3 3 3 3 3</pre>`],
      ["Do koje visine stoji voda", `
        <p>Uoči jedno polje i sve puteve od njega do ivice. Svaki put ima svoju najvišu prepreku. Voda bira onaj kod kog je ta prepreka <b>najniža</b>, i do te visine stoji:</p>
        <pre>nivo(polje) = najmanje, po svim putevima do ivice,
              od najveće visine na putu</pre>
        <p>U put se računa i samo polje, pa nivo nikad nije ispod tla. Takvo „najmanje od najvećih“ se zove ${concept("minimaks", "minimaks")}.</p>`],
      ["Zašto zadatak 42 dva puta ne radi", `
        <p>U ${problem("0042", "trapping_rain_water", "zadatku 42")} su stubovi u jednom redu, pa od svakog vode samo dva puta: levo i desno. Dovoljna su dva maksimuma.</p>
        <p>U tabeli puteva ima mnogo, i smeju da skreću. Račun po redu i po koloni gleda samo četiri prava. Zato nivo može da ispadne <b>previsok</b>: sva četiri prava su zatvorena, a kriv put je otvoren. Prenizak ne može biti, jer su i četiri prava putevi. Početni primer ima baš takvo polje.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabela ima od 1 do 200 redova i od 1 do 200 kolona, dakle najviše 40.000 polja.</li>
        <li>Visine su od 0 do 20.000. Zbir je najviše 198 · 198 · 20.000, oko 784 miliona, i staje u ${code("i32")}.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Tabela uža od tri.</b> Svako polje je na ivici i odgovor je nula. Kod koji ide od 1 do ${code("rows - 2")} mora da pazi da oduzimanje ne ode ispod nule.</li>
        <li><b>Dijagonala nije prolaz.</b> Voda ne curi kroz ugao između dva stuba.</li>
        <li><b>Susedne udubine nisu nužno na istom nivou.</b> Između njih može da stoji greben viši od obe.</li></ul>`],
    ],
  };

  // ---------- 1. ponavljanje prolaza ----------
  const passes = {
    id: "prolazi", tab: "1. Ponavljanje prolaza", name: "Ponavljanje prolaza", file: "repeat_passes", technique: ["Repeated passes", "Forward and backward passes"], title: "Kreni od previše vode i puštaj višak", height: 364,
    time: "O(m² · n²)", space: "O(m · n)",
    lead: "Zamisli da unutra voda stoji do neba. Svako polje spušta svoj nivo na najniži susedni, ali ne ispod tla. Prolazi se ponavljaju, čas napred, čas unazad, dok se nešto menja.",
    pro: "Samo petlje i jedna tabela; do 10 × 10 polja je u merenju najbrže", con: "Broj prolaza zavisi od oblika terena, i može da bude ogroman",
    why: [["Prednost", "Kad je pravi nivo blizu ivice, dovoljno je nekoliko prolaza, a svaki je vrlo jeftin."], ["Mana", "Kroz krivudav hodnik se vest o izlazu širi sporo, prolaz po prolaz."]],
    frames(input) {
      const t = read(input), { h, edge, spot, near } = t, level = h.map((v, i) => (edge[i] ? v : Infinity)), f = [];
      const snap = (o) => f.push({ level: [...level], look: {}, ...o });
      if (t.R < 3 || t.C < 3) {
        snap({ level: h.map(() => null), note: `${t.R} × ${t.C}`, hl: ["if rows < 3 || cols < 3 {"], say: "Tabela je uža od tri polja, pa je svako polje na ivici." });
        snap({ answer: 0, note: "odgovor: 0", hl: ["return 0; // svako polje je na ivici"], say: "Unutrašnjosti nema, i nema šta da zadrži vodu. Odgovor je <b>0</b>." });
        return f;
      }
      snap({ note: "unutra: voda do neba", hl: ["row[1..cols - 1].fill(i32::MAX);"], say: "Na ivici je nivo jednak visini. Unutra je zasad beskonačan. To je sigurno previše, i odatle se nivo samo <b>spušta</b>." });
      let forward = true, changed = true, pass = 0, told = false;
      const inner = range(h.length).filter((i) => !edge[i]);
      while (changed) {
        changed = false; pass++;
        for (const i of forward ? inner : [...inner].reverse()) {
          const lowest = near[i].reduce((b, x) => (level[x] < level[b] ? x : b)), next = Math.max(h[i], level[lowest]);
          if (next >= level[i]) continue;
          const old = level[i]; level[i] = next; changed = true;
          const again = old !== Infinity && !told; if (again) told = true;
          snap({ at: i, from: lowest, look: { [lowest]: "compare", [i]: "active" }, note: `prolaz ${pass}, ${forward ? "napred" : "unazad"}`, hl: ["let next = low.max(height_map[r][c]);", "level[r][c] = next;"], say: `${spot(i)}: najniži susedni nivo je ${level[lowest]}, a tlo je ${h[i]}. ${h[i] >= level[lowest] ? `Tlo je bar toliko visoko, pa je nivo ${next} i polje je suvo.` : `Voda se spušta ${old === Infinity ? "" : `sa ${old} `}na <b>${next}</b>.`}${again ? " Ovo polje je već bilo spušteno, ali je tek sada našlo bolji izlaz. Zato jedan prolaz nije dovoljan." : ""}` });
        }
        if (!changed) snap({ note: `prolaz ${pass}: ništa se nije promenilo`, stop: true, hl: ["while changed {"], say: `Prolaz ${pass} nije promenio ništa. I naredni bi video isto stanje, pa se staje.` });
        forward = !forward;
      }
      const total = sum(level.map((v, i) => v - h[i]));
      snap({ answer: total, wet: true, note: `odgovor: ${total}, prolaza: ${pass}`, hl: ["cells.map(|(top, bottom)| top - bottom).sum()"], say: `Zbir razlika nivoa i tla je <b>${total}</b>. Prolaza je bilo ${pass}, a svaki je pregledao ${plural(inner.length, "jedino unutrašnje polje", "sva unutrašnja polja", "sva unutrašnja polja")}, i ono što je odavno gotovo.` });
      return f;
    },
    draw(f, input) { const t = read(input); return [...heights(t, (i) => (i === f.at ? "active" : f.wet && f.level[i] > t.h[i] ? "found" : "idle")), ...surface(t, f.level, f.look), line("note", under(t) + 6, f.note)]; },
    article: [
      ["Ideja", `
        <p>Tačan nivo zadovoljava prosto pravilo: jednak je najnižem susednom nivou, ili visini tla ako je ono više. Ako negde pravilo ne važi, popravi ga. Kad svuda važi, gotovo je. To je ${concept("ponavljanje-prolaza", "ponavljanje prolaza")}.</p>`],
      ["Zašto je tačno", `
        <ul><li><b>Nikad ne spusti previše.</b> Na početku je svaki upisan nivo bar koliko pravi. Ako to važi za susede, važi i posle popravke: put polja do ivice ide preko nekog suseda, pa je pravi nivo najmanje od suseda, ograničeno tlom.</li>
        <li><b>Ne stane prerano.</b> Uzmi najbolji put od polja do ivice. Prvo polje do ivice posle jednog prolaza ima tačan nivo, ono do njega najkasnije posle još jednog, i tako redom.</li></ul>`],
      ["Zašto se kreće odozgo, a ne odozdo", `
        <p>Pravilo može da važi i kad je nivo <b>prenizak</b>. Neka su dva susedna polja visine 1, a oko njih zid visine 5. Ako oba kažu 1, svako se poziva na drugo, i ništa se ne menja. Tačan nivo je 5. Ko krene od visine tla, zaglavi se baš u takvom stanju. Odozgo se do njega ne stiže, jer nivo nikad ne padne ispod pravog.</p>`],
      ["Zašto naizmenično napred i unazad", `
        <p>U prolazu napred se nova vrednost odmah koristi za polja desno i dole. Zato izlaz levo ili gore pomogne celom redu u jednom prolazu, a izlaz desno samo jednom polju po prolazu. Prolaz unazad radi obrnuto. Kad se smenjuju, sporo ostaju samo putevi koji često menjaju smer.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m² · n²)</b> u najgorem slučaju: polja ima m · n, a i prolaza može da bude srazmerno tome, kad jedini izlaz krivuda kroz celu tabelu. Na otvorenom terenu ih je svega nekoliko. <b>Memorija, O(m · n)</b>: tabela nivoa.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("i32::MAX")} glumi beskonačno. Bezbedno je jer se ovde samo poredi; sabiranje bi se prelilo. Vidi ${concept("i32-min-i-max", "i32::MIN and i32::MAX")}.</li>
        <li><code>rows - 1</code> je oduzimanje neoznačenih brojeva. Rani izlaz za uske tabele ga ovde čini i smislenim, jer unutrašnjost onda sigurno postoji.</li></ul>`],
    ],
  };

  // ---------- zajednički kadrovi za tri rešenja od ivice ----------
  const added = (t, s) => s.fresh.map((x) => (t.h[x] < s.L ? `${t.spot(x)} je visine ${t.h[x]}, pa voda stoji do ${s.L}: <b>+${s.L - t.h[x]}</b>` : t.h[x] === s.L ? `${t.spot(x)} je baš visine ${s.L}, suvo` : `${t.spot(x)} je visine ${t.h[x]}, viši od nivoa: suvo, i nova prepreka`)).join("; ");
  const nothing = (t, s) => (s.group.length === 1 ? `${t.spot(s.at)}, nivo ${s.L}, nema neviđenog suseda.` : `${fields(s.group.length)}, sa ${new Set(s.group.map((i) => s.level[i])).size === 1 ? "nivoom" : "nivoima"} ${join([...new Set(s.group.map((i) => s.level[i]))])}, ${plural(s.group.length, "nema", "nemaju", "nema")} neviđenog suseda.`);
  const looks = (f, t) => (i) => (f.done && f.answer != null ? (f.level[i] > t.h[i] ? "found" : "seen") : i === f.at ? "active" : f.fresh?.includes(i) ? "found" : f.pool?.includes(i) ? "found" : f.border.includes(i) ? "compare" : f.done.includes(i) ? "seen" : "idle");
  const sortedLevels = (f) => f.border.map((i) => f.level[i]).sort((a, b) => a - b).join(" ");

  // ---------- 2. gomila ----------
  const heap = {
    id: "gomila", tab: "2. Gomila od ivice", name: "Gomila od ivice", file: "heap", technique: ["Dijkstra's algorithm", "Minimax"], title: "Najniže polje na granici je konačno", height: 396,
    time: "O(m · n log(m · n))", space: "O(m · n)",
    lead: "Kreće se od ivice, gde je nivo poznat, i granica se pomera ka unutra. Uvek se nastavlja od polja sa najnižim nivoom, jer kroz njega voda prvo beži.",
    pro: "Svako polje se obradi jednom, bez obzira na oblik terena", con: "Kroz gomilu prolaze i sva potopljena polja, iako se njihov red zna unapred",
    why: [["Prednost", "Poznat algoritam uz jednu izmenu: umesto zbira se pamti najveće."], ["Mana", "Svako stavljanje i vađenje iz gomile košta nekoliko poređenja i premeštanja."]],
    frames(input) {
      const t = read(input), run = flood(t, "heap"), f = [], total = waterOf(t);
      let first = true;
      f.push({ ...run.start, note: "voda: 0", hl: ["border.push(Reverse((height_map[r][c], r, c)));"], say: `Granica je na početku cela ivica${t.R > 2 && t.C > 2 ? "" : ", a to su ovde sva polja"}. Tu je nivo poznat, jednak visini. Gomila uvek daje polje sa <b>najnižim</b> nivoom.` });
      for (const s of run.steps) {
        const proof = first && s.fresh.length; if (proof) first = false;
        f.push({ ...s, note: `voda: ${s.water}`, hl: s.fresh.length ? ["water += (level - height).max(0);", "border.push(Reverse((level.max(height), y, x)));"] : ["while let Some(Reverse((level, r, c))) = border.pop() {"], say: s.fresh.length ? `Najniži na granici je ${t.spot(s.at)}, nivo ${s.L}. ${proof ? `Svaki drugi izlaz vodi preko granice, dakle preko bar ${s.L}. Zato je nivo njegovih suseda odmah <b>konačan</b>. ` : ""}Sused ${added(t, s)}.` : `${nothing(t, s)}${s.level.every((v) => v != null) && !s.border.length ? " Sva polja su viđena, i gomila je prazna." : ""}` });
      }
      f.push({ ...run.steps.at(-1), at: null, fresh: [], answer: total, note: `odgovor: ${total}`, hl: ["pub fn trap_rain_water"], say: `Odgovor je <b>${total}</b>. Kroz gomilu je prošlo ${plural(run.pops, "jedno polje", `${run.pops} polja`, `${run.pops} polja`)}, svako tačno jednom.` });
      return f;
    },
    draw(f, input) { const t = read(input); return [...heights(t, looks(f, t)), ...surface(t, f.level), line("note", under(t) + 6, f.note), line("q", under(t) + 34, f.border.length ? `u gomili: ${sortedLevels(f)}` : "gomila je prazna", { cls: "label", size: 14 })]; },
    article: [
      ["Ideja", `
        <p>${concept("dajkstrin-algoritam", "Dajkstrin algoritam")} traži najjeftiniji put, i uvek nastavlja od najjeftinijeg poznatog mesta. Ovde je cena puta njegova najviša prepreka, a početak je cela ivica odjednom. U kodu se menja samo jedan izraz: umesto ${code("cena + korak")} stoji ${code("level.max(height)")}.</p>`],
      ["Zašto je najniže polje na granici konačno", `
        <p>Granica su polja u gomili. Ona odvajaju neviđena polja od spoljašnjosti: ko god iz unutrašnjosti krene ka ivici, mora da pređe preko nekog od njih.</p>
        <p>Neka je na granici najniži nivo L, i neka je y neviđen sused tog polja, visine h.</p>
        <ul><li><b>Do max(h, L) sigurno može:</b> iz y se pređe na najniže polje, a odatle do ivice preko prepreke L.</li>
        <li><b>Niže ne može:</b> svaki put iz y prelazi granicu preko nekog polja. Njegov nivo je bar L, a to znači da nijedan put odatle ne izlazi ispod L. Uz to se mora i sa samog y, visine h.</li></ul>
        <p>Zato je nivo za y tačno max(h, L), i odmah je konačan. Kad bi se uzelo bilo koje drugo polje granice, sa nivoom M većim od L, prvi zaključak bi i dalje važio, a drugi ne bi: možda postoji niži izlaz sa druge strane.</p>`],
      ["Zašto se nivo nikad ne popravlja", `
        <p>U običnom Dajkstrinom algoritmu mesto može da uđe u gomilu više puta, sa sve manjom cenom. Ovde svaki sused dobija nivo koji zavisi samo od njegove visine i trenutnog L, a L u toku rada nikad ne opada. Prvi koji ga nađe daje mu najmanju vrednost. Zato je dovoljna oznaka „viđeno“ pri <b>ulasku</b> u gomilu, i nema zastarelih zapisa.</p>`],
      ["Zamka: visina umesto nivoa", `
        <p>U gomilu ide ${code("level.max(height)")}, a ne ${code("height")}. Ako potopljeno polje uđe sa svojom visinom, ispadne niže od vode oko sebe, i susedi iza njega dobiju premali nivo. U drugom primeru sa LeetCode-a odgovor bi bio 9 umesto 10: sredina bi dobila nivo 2, a ne 3.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n log(m · n))</b>: svako polje jednom uđe i jednom izađe. Za 40.000 polja logaritam je oko 15. <b>Memorija, O(m · n)</b>: oznake i gomila.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("binaryheap", "BinaryHeap")} daje najveći element, pa je sve umotano u ${concept("reverse", "Reverse")}. Nivo je prvi član trojke, jer se trojke porede redom.</li>
        <li>${code("r.wrapping_sub(1)")} za red 0 daje ogroman broj, i uslov ${code("y >= rows")} ga odbaci. Tako jedna provera pokriva obe ivice. Vidi ${concept("wrapping-add", "wrapping_add")}.</li></ul>`],
    ],
  };

  // ---------- 3. gomila i stek ----------
  const pool = {
    id: "gomila_i_stek", tab: "3. Gomila i stek", name: "Gomila i stek", file: "heap_and_stack", technique: ["Dijkstra's algorithm", "Flood fill"], title: "Potopljeno polje ne mora da čeka red", height: 414,
    time: "O(m · n log(m · n))", space: "O(m · n)",
    lead: "Kad voda prekrije suseda, njegov nivo je isti kao trenutni. Od trenutnog nižeg nema, pa bi iz gomile izašao među prvima. Zato ide na običan stek, a u gomilu samo ono što viri.",
    pro: "Gomila ostaje mala kad je mnogo polja pod vodom", con: "Dve strukture umesto jedne; na suvom terenu skoro sve i dalje ide kroz gomilu",
    why: [["Prednost", "Jezero se popuni običnim razlivanjem, bez logaritma."], ["Mana", "Najgori slučaj ostaje isti: kad visine rastu ka unutra, ništa nije potopljeno."]],
    frames(input) {
      const t = read(input), run = flood(t, "stack"), f = [], total = waterOf(t);
      let told = false, pushed = t.h.filter((_, i) => t.edge[i]).length, spared = 0;
      f.push({ ...run.start, note: "voda: 0", hl: ["border.push(Reverse((height[at], at as u32)));"], say: "Početak je isti: cela ivica je u gomili, i kreće se od najnižeg." });
      for (const s of run.steps) {
        const wet = s.fresh.filter((x) => t.h[x] <= s.L), dry = s.fresh.length - wet.length; pushed += dry; spared += wet.length;
        const why = wet.length && !told; if (why) told = true;
        f.push({ ...s, note: `voda: ${s.water}`, hl: s.fresh.length ? [...(wet.length ? ["pool.push(to as u32);"] : []), ...(dry ? ["border.push(Reverse((height[to], to as u32)));"] : [])] : ["while let Some(Reverse((level, start))) = border.pop() {"], say: s.fresh.length ? `${s.fromPool ? "Sa steka" : "Iz gomile"} izlazi ${t.spot(s.at)}, nivo ${s.L}. Sused ${added(t, s)}.${why ? ` ${wet.length === 1 ? "To polje ide" : "Polja koja nisu iznad nivoa idu"} na <b>stek</b>: nivo je ${s.L}, a ništa u gomili nije niže.` : ""}` : nothing(t, s) });
      }
      f.push({ ...run.steps.at(-1), at: null, fresh: [], answer: total, note: `odgovor: ${total}`, hl: ["pub fn trap_rain_water"], say: `Odgovor je <b>${total}</b>. Kroz gomilu je prošlo ${fields(pushed)}, a preko steka ${fields(spared)}.` });
      return f;
    },
    draw(f, input) { const t = read(input); return [...heights(t, looks(f, t)), ...surface(t, f.level), line("note", under(t) + 6, f.note), line("q", under(t) + 34, f.border.length ? `u gomili: ${sortedLevels(f)}` : "gomila je prazna", { cls: "label", size: 14 }), line("s", under(t) + 56, f.pool.length ? `na steku: ${f.pool.map((i) => t.spot(i)).join(" ")}` : "stek je prazan", { cls: "label", size: 14 })]; },
    article: [
      ["Ideja", `
        <p>Gomila postoji da bi odgovorila na pitanje ko je najniži. Za polje koje je upravo potopljeno odgovor je već poznat: njegov nivo je L, a L je najmanje što trenutno postoji. Čim je odgovor poznat, gomila se ne mora pitati.</p>`],
      ["Zašto redosled na steku nije važan", `
        <p>Na steku su samo polja istog nivoa L. Dokaz iz prethodnog rešenja traži samo da se nastavi od nekog polja sa <b>najnižim</b> nivoom, a kad ih je više jednakih, svejedno je od kog. Zato može i red umesto steka. Stek je uzet jer je običan ${code("Vec")}.</p>
        <p>U gomilu se vraća tek kad se stek isprazni. Dotle se sa nivoa L razlije sve što može, kao kod ${concept("popunjavanje-oblasti", "popunjavanja oblasti")}.</p>`],
      ["Polje jednako nivou", `
        <p>Uslov je ${code("height[to] <= level")}. Polje tačno na nivou nije pod vodom, ali mu je nivo i dalje L, pa i ono sme na stek. Doprinos vodi mu je nula.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n log(m · n))</b> u najgorem slučaju, kad svako polje viri. Ako je k polja pod vodom, ona koštaju O(k), a samo ostala imaju logaritam. <b>Memorija, O(m · n).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela se prepiše u jedan niz, a mesto (r, c) je broj ${code("r * cols + c")}. U gomili je zato par od dva broja po 4 bajta, umesto trojke od 24.</li>
        <li>${code("at % cols")} vraća kolonu, i služi samo da se ne pređe iz jednog reda u drugi preko leve ili desne ivice.</li></ul>`],
    ],
  };

  // ---------- 4. kante ----------
  const buckets = {
    id: "kante", tab: "4. Kante po visini", name: "Kante po visini", file: "buckets", best: true, technique: ["Dijkstra's algorithm", "Direct addressing"], title: "Nivo samo raste, pa se kante prazne redom", height: 430,
    time: "O(m · n + H)", space: "O(m · n + H)",
    lead: "Visine su celi brojevi do 20.000. Umesto gomile postoji po jedna kanta za svaki nivo. Prazne se redom, od najniže, i nikad se ne vraća na nižu.",
    pro: "Nema poređenja ni logaritma; u merenju najbrže na velikim tabelama, osim u činiji", con: "Radi samo za cele brojeve ograničene veličine, i zauzima mesto za svaku moguću visinu",
    why: [["Zašto je izabrano", "Najbolja složenost za ograničenja iz zadatka, i u merenju najkraće vreme na nasumičnim i krivudavim terenima od 30 × 30 naviše."], ["Ključ", "Novo polje nikad nema nivo niži od trenutnog, pa se kante samo listaju napred."]],
    frames(input) {
      const t = read(input), run = flood(t, "buckets"), f = [], total = waterOf(t);
      let told = false, jumped = null;
      f.push({ ...run.start, now: null, note: "voda: 0", hl: ["border.put(height[at], at);"], say: "Svako ivično polje ide u kantu svoje visine. Ispod tabela su kante, a pod svakom piše koliko polja je u njoj. Crtane su samo visine koje postoje u tabeli." });
      for (const s of run.steps) {
        const up = jumped != null && s.L > jumped, same = s.fresh.some((x) => t.h[x] <= s.L) && !told; if (same) told = true;
        jumped = s.L;
        f.push({ ...s, now: s.L, note: `voda: ${s.water}`, hl: s.fresh.length ? ["water += (level - height[to]).max(0);", "border.put(level.max(height[to]), to);"] : ["return Some((level as i32, at));"], say: s.fresh.length ? `${up ? `Niže kante su prazne, i prelazi se na ${s.L}. ` : ""}Iz kante ${s.L} izlazi ${t.spot(s.at)}. Sused ${added(t, s)}.${same ? ` Potopljeno ide u <b>istu</b> kantu ${s.L}, koja se upravo prazni. U nižu ne može ništa, jer nivo nije manji od trenutnog.` : ""}` : nothing(t, s) });
      }
      f.push({ ...run.steps.at(-1), at: null, fresh: [], now: null, answer: total, note: `odgovor: ${total}`, hl: ["pub fn trap_rain_water"], say: `Odgovor je <b>${total}</b>. Svako od ${t.h.length} polja je jednom ušlo u kantu i jednom izašlo, bez ijednog poređenja sa drugim poljem.` });
      return f;
    },
    draw(f, input) {
      const t = read(input), tops = [...new Set(t.h)].sort((a, b) => a - b), y = under(t) + 28, w = Math.min(46, Math.floor((W - 100) / tops.length)), x0 = 80 + (W - 100 - w * tops.length) / 2;
      const m = [...heights(t, looks(f, t)), ...surface(t, f.level), line("note", under(t) + 6, f.note), mark.text("kl", 16, y + 17, "kanta", { cls: "label", size: 13 }), mark.text("kc", 16, y + 42, "polja", { cls: "label", size: 13 })];
      tops.forEach((v, k) => {
        const c = f.border.filter((i) => f.level[i] === v).length;
        m.push(mark.cell("k" + v, x0 + k * w, y, w - 3, 24, v, { size: w < 30 ? 11 : 14, state: v === f.now ? "active" : c ? "compare" : "ghost" }), mark.text("c" + v, x0 + k * w + (w - 3) / 2, y + 42, c, { anchor: "middle", cls: c ? "strong" : "label", size: 13 }));
      });
      return m;
    },
    article: [
      ["Ideja", `
        <p>Gomila ume da primi bilo šta bilo kojim redom. Ovde to nije potrebno: posle nivoa L nikad ne stiže ništa niže od L. Kad je ulaz tako uređen, a vrednosti su mali celi brojevi, dovoljan je niz kanti i pokazivač koji ide samo napred. Dajkstrin algoritam sa kantama je poznat i kao <b>Dajalov algoritam</b> (Dial, 1969).</p>`],
      ["Zašto se nikad ne vraća", `
        <p>U kantu se stavlja ${code("level.max(height[to])")}, a to je bar ${code("level")}. Zato su sve niže kante, kad su jednom prazne, prazne zauvek. Dokaz da je najniže polje konačno ostaje isti kao kod gomile, jer se i ovde uvek uzima najniži nivo.</p>
        <p>Potopljena polja padaju u kantu koja se upravo prazni, pa stek iz prethodnog rešenja ovde nastane sam od sebe.</p>`],
      ["Kanta bez sopstvenog niza", `
        <p>Do 20.001 zaseban ${code("Vec")} bi bio skup. Umesto toga su polja iste kante nanizana kao povezana lista: ${code("first[level]")} kaže koje je prvo, a ${code("next[at]")} koje je iza njega. Svako polje je u najviše jednoj kanti, pa je za sve kante zajedno dovoljan jedan niz ${code("next")}.</p>
        <p>Broj 0 znači „nema“, pa su polja zapisana uvećana za jedan. Tako su nizovi ispravni čim su popunjeni nulama.</p>`],
      ["Zašto postoji i niz bitova", `
        <p>U tabeli 5 × 5 sa visinama do 20.000 je najviše 25 kanti u upotrebi. Listanje praznih, jedne po jedne, trajalo bi mnogo duže od samog posla. Zato za svaku kantu postoji jedan bit, a 64 prazne se preskoče jednim poređenjem. Prva puna u grupi se nađe sa ${concept("trailing-zeros-i-count-ones", "trailing_zeros")}.</p>
        <p>Izraz ${code("*bits &= *bits - 1")} ${concept("brisanje-najnizeg-bita", "briše najniži uključen bit")}, a to je baš kanta koja se upravo ispraznila.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n + H)</b>, gde je H najveća visina: svako polje jednom, i svaka kanta najviše jednom. <b>Memorija, O(m · n + H)</b>: za najveću tabelu i visine do 20.000 oko 440 KB. Zavisnost od H je i ograničenje: za visine do milijarde ovo ne dolazi u obzir, a gomila radi bez izmene.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Struktura i njene metode su unutar funkcije, pa se rešenje kopira u jednom komadu. Vidi ${concept("impl-i-metode", "impl and methods")}.</li>
        <li>${code("while let Some(bits) = self.busy.get_mut(self.word)")} ide kroz reči dok ih ima. Posle poslednje ${code("get_mut")} vrati ${code("None")} i petlja se završi.</li>
        <li>Glavna petlja ne zna za kante: ima samo ${code("put")} i ${code("pop")}, pa je ista kao sa gomilom.</li></ul>`],
    ],
  };

  LC.start({
    number: 407, title: "Trapping Rain Water II", difficulty: "Teško", url: "https://leetcode.com/problems/trapping-rain-water-ii/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "najjeftiniji-put",
      summary: "Koliko vode ostane na terenu zadatom tabelom visina, kad višak oteče preko ivice.",
      topics: ["Graph", "Grid traversal", "Matrix"],
      techniques: ["Dijkstra's algorithm", "Direct addressing", "Flood fill", "Forward and backward passes", "Minimax", "Repeated passes"],
      structures: ["BinaryHeap", "Matrix", "Stack", "Vec"],
      rust: ["BinaryHeap", "Bit shifts", "fill", "i32::MIN and i32::MAX", "impl and methods", "Reverse", "trailing_zeros and count_ones", "while let", "wrapping_add"],
    },
    input: {
      fields: [{ id: "g", label: "tabela, redovi razdvojeni sa /", size: 44 }],
      presets: [
        { label: "Zamka: voda skreće", values: { g: "7 7 5 9 4 / 7 2 2 9 5 / 9 1 9 1 7 / 5 3 9 4 4" } },
        { label: "LeetCode 1", values: { g: "1 4 3 1 3 2 / 3 2 1 3 2 4 / 2 3 3 2 3 1" } },
        { label: "LeetCode 2: činija", values: { g: "3 3 3 3 3 / 3 2 2 2 3 / 3 2 1 2 3 / 3 2 2 2 3 / 3 3 3 3 3" } },
        { label: "Ostrvo u jezeru", values: { g: "5 5 5 5 5 / 5 1 1 1 5 / 5 1 9 1 5 / 5 1 1 1 4 / 5 5 5 5 5" } },
        { label: "Krivudav hodnik", values: { g: "9 9 9 9 9 9 / 0 0 0 0 0 9 / 9 9 9 9 0 9 / 9 0 0 0 0 9 / 9 9 9 9 9 9" } },
        { label: "Uže od tri: nema unutrašnjosti", values: { g: "5 0 5 1 / 5 0 5 1" } },
      ],
      parse(q) {
        const g = q.g.split("/").map((row) => row.split(/[\s,;[\]]+/).filter(Boolean).map((s) => { if (!/^\d{1,2}$/.test(s)) throw new Error(`tabela: „${s}“ nije ceo broj od 0 do 99.`); return Number(s); })).filter((row) => row.length);
        if (!g.length) throw new Error("tabela: treba bar jedno polje.");
        if (g.some((row) => row.length !== g[0].length)) throw new Error("tabela: svi redovi moraju da budu iste dužine.");
        if (g.length > MAX_R || g[0].length > MAX_C) throw new Error(`tabela: za prikaz najviše ${MAX_R} redova i ${MAX_C} kolona.`);
        return { g };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), R = 1 + pick(MAX_R), C = 1 + pick(MAX_C), top = [2, 5, 10, 100][pick(4)];
        return { g: range(R).map(() => range(C).map(() => pick(top))) };
      },
      valid: (input, ans) => ans === waterOf(read(input)),
    },
    scenes: [task, passes, heap, pool, buckets],
    compare: {
      nLabel: "strana tabele",
      layouts: [["random", "nasumične visine"], ["low", "visine 0–9"], ["terrain", "brežuljci"], ["bowl", "činija"], ["spiral", "spirala"]],
      race: [5, 10, 30],
      benchNote: "Tabela je kvadratna, n × n, dakle do 40.000 polja. Visine su do 20.000, osim kod „0–9“. Brežuljci su zbir nekoliko talasa, činija ima visoku ivicu i nasumično dno, a spirala je hodnik od ivice do sredine između visokih zidova. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Tabele u grupi su različite; kod spirale se razlikuje samo visina zida. U vreme ulazi i oslobađanje ulaza.",
      verdictTitle: "Izabrano: kante po visini",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const kinds = { random: "nasumično", low: "0–9", terrain: "brežuljci", bowl: "činija", spiral: "spirala" }, names = { repeat_passes: "prolazi", heap: "gomila", heap_and_stack: "gomila i stek" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => { const k = Object.keys(names).filter((k) => r[k] < r.buckets * 0.97).sort((a, b) => r[a] - r[b])[0]; return k ? [`${kinds[l]}, n = ${num(r.n)}: ${names[k]} ${t(r[k])} prema ${t(r.buckets)}`] : []; }));
        const N = 200, r = at("random", N), s = at("spiral", N), b = at("bowl", N), h = at("terrain", N), small = at("random", 5);
        return `<p>Za ograničenja iz zadatka ima najbolju složenost, O(m · n + H). Na nasumičnoj tabeli 200 × 200 traje ${t(r.buckets)}.</p>
        <ul><li><b>Zašto ne gomila i stek:</b> na istoj tabeli ${t(r.heap_and_stack)}, ${x(r.heap_and_stack, r.buckets)} puta sporije, a na brežuljcima ${x(h.heap_and_stack, h.buckets)} puta. Kad visine nisu mali celi brojevi, to je pravi izbor.</li>
        <li><b>Koliko vredi stek:</b> obična gomila traži ${t(r.heap)}. Deo razlike je i zapis tabele u jednom nizu: gomila nad takvim nizom, bez steka, traje ${t(r.flat_heap)}.</li>
        <li><b>Zašto ne ponavljanje prolaza:</b> na spirali 200 × 200 traje ${t(s.repeat_passes)} prema ${t(s.buckets)}. U činiji je obrnuto, ${t(b.repeat_passes)} prema ${t(b.buckets)}, jer je tu ceo bazen na istom nivou: prvi prolaz ga postavi, a drugi samo proveri.</li>
        <li><b>Male tabele:</b> za 5 × 5 sa visinama do 20.000 kante traže ${t(small.buckets)}, a prolazi ${t(small.repeat_passes)}. Zauzimanje i listanje kanti tada je veći deo posla.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %, i od koga najviše: ${loses.length ? `${loses.join("; ")}.` : "nigde."}</li></ul>`;
      },
      article: [
        ["Isto pravilo, četiri redosleda", `
          <table><thead><tr><th>rešenje</th><th>ko je sledeći</th><th>koliko puta se polje računa</th></tr></thead><tbody>
          <tr><td>ponavljanje prolaza</td><td>sva polja redom</td><td>u svakom prolazu</td></tr>
          <tr><td>gomila</td><td>najniži na granici, iz gomile</td><td>jednom</td></tr>
          <tr><td>gomila i stek</td><td>isti nivo sa steka, ostalo iz gomile</td><td>jednom</td></tr>
          <tr><td>kante</td><td>najniža kanta koja nije prazna</td><td>jednom</td></tr></tbody></table>`],
        ["Kada koje", `
          <ul><li><b>Celobrojne visine malog opsega:</b> kante.</li>
          <li><b>Decimalne ili ogromne visine:</b> gomila i stek. Tako se obično i popunjavaju udubine u stvarnim modelima terena, pre računanja kuda teče voda.</li>
          <li><b>Mala tabela:</b> prolazi, ili bilo šta; sve traje mikrosekunde.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0042", "trapping_rain_water", "Trapping Rain Water")} je ista stvar u jednom redu: ivica su dva kraja, a „nastavi od nižeg“ se tamo vidi kao dva pokazivača. ${problem("0378", "kth_smallest_element_in_a_sorted_matrix", "Kth Smallest Element in a Sorted Matrix")} takođe vadi polja tabele redom po veličini, iz granice koja se širi. Tamo je granica niz početaka redova, a ovde zatvoren prsten.</p>
          <p>Isto pravilo bez vode: prelaz preko planine sa najnižim najvišim prevojem, ili put kojim najširi teret može da prođe, gde se traži najveće od najmanjih.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Zadatak 42 po redovima i kolonama.</b> Nije tačan; prikazan je na tabu „Zadatak“.</li>
          <li><b>Union-Find po rastućoj visini.</b> Polja se dodaju od najnižeg i spajaju u jezera, dok jezero ne dodirne ivicu. Tačno je, ali traži sortiranje, spajanje i brojanje polja po jezeru za isti rezultat.</li>
          <li><b>Pretraga nivoa za svako polje posebno.</b> Razlivanje od svakog polja za svaku visinu. Služi u testovima kao provera, jer je doslovna definicija, a za veliku tabelu je prespora.</li>
          <li><b>Red umesto steka.</b> Ista ideja kao treće rešenje; redosled polja istog nivoa nije važan.</li></ul>`],
      ],
    },
  });
})();
