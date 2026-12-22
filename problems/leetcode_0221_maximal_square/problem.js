// Maximal Square: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const spot = ([r, c]) => `(${r}, ${c})`;

  // ---------- račun ----------
  const MAX_R = 5, MAX_C = 7;
  const one = (g, r, c) => g[r]?.[c] === "1";
  const all = (g) => g.flatMap((row, r) => row.map((_, c) => [r, c]));
  const ones = (g) => all(g).filter(([r, c]) => one(g, r, c));
  /** Polja kvadrata strane s kome je (r, c) gornji levi ugao. */
  const square = (r, c, s) => Array.from({ length: s * s }, (_, i) => [r + Math.floor(i / s), c + (i % s)]);
  /** Isto, ali je (r, c) donji desni ugao. */
  const ending = (r, c, s) => square(r - s + 1, c - s + 1, s);
  const has = (cells, r, c) => !!cells?.some((p) => p[0] === r && p[1] === c);
  const full = (g, r, c, s) => square(r, c, s).every(([a, b]) => one(g, a, b));
  /** Strana najvećeg punog kvadrata koji se završava na svakom polju. */
  const sidesOf = (g) => g.map((row, r) => row.map((_, c) => { let s = 0; while (r - s >= 0 && c - s >= 0 && full(g, r - s, c - s, s + 1)) s++; return s; }));

  // ---------- crtanje ----------
  const S = 36, P = 42, TOP = 64, LEFT = 40, RIGHT = 414;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /** Tabla sa brojevima redova i kolona. `look(r, c)` daje { text, state }. */
  function board(key, x, rows, cols, title, look, { step = P, name = (i) => i } = {}) {
    const size = step - 6, out = [label(key + "t", x, TOP - 34, title)];
    for (let c = 0; c < cols; c++) out.push(mark.text(`${key}c${c}`, x + c * step + size / 2, TOP - 8, name(c), { anchor: "middle", cls: "label", size: 12 }));
    for (let r = 0; r < rows; r++) {
      out.push(mark.text(`${key}r${r}`, x - 8, TOP + r * step + size / 2 + 4, name(r), { anchor: "end", cls: "label", size: 12 }));
      for (let c = 0; c < cols; c++) { const o = look(r, c); out.push(mark.cell(`${key}${r}_${c}`, x + c * step, TOP + r * step, size, size, o.text, { size: 17, state: o.state })); }
    }
    return out;
  }
  const PANEL = 590;
  const panel = (lines, y = 120) => lines.map((t, i) => mark.text("p" + i, PANEL, y + i * 30, t, { anchor: "middle", cls: i ? "label" : "strong", size: i ? 14 : 20 }));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Zašto odlučuje najmanji od tri suseda", height: 340,
    lead: "U mreži nula i jedinica nađi najveći kvadrat od samih jedinica i vrati njegovu površinu.",
    frames({ g }) {
      const v = sidesOf(g), best = Math.max(...v.flat()), f = [], land = ones(g);
      const snap = (o) => f.push({ lines: [], ...o });
      snap({ lines: [`${g.length} × ${g[0].length}`, `jedinica: ${land.length}`], say: `Mreža ima ${g.length * g[0].length} ${plural(g.length * g[0].length, "polje", "polja", "polja")}, a jedinica je ${land.length}. Traži se kvadrat u kome nema nijedne nule.` });
      if (!best) { snap({ num: true, done: true, answer: 0, lines: ["odgovor: 0"], say: "Nema nijedne jedinice, pa nema ni kvadrata. Odgovor je 0." }); return f; }
      const [R, C] = all(g).find(([r, c]) => v[r][c] === best);
      snap({ found: ending(R, C, best), lines: [`strana ${best}`, `površina ${best} · ${best} = ${best * best}`], say: `Najveći je strane ${best}${all(g).filter(([r, c]) => v[r][c] === best).length > 1 ? " (nije jedini, ali je dovoljan jedan)" : ""}. <b>Vraća se površina, ${best * best}, a ne strana.</b> Duži pravougaonik ne pomaže: obe strane moraju da budu iste.` });
      snap({ num: true, lines: ["broj u polju je", "strana najvećeg kvadrata", "koji se tu završava"], say: "Umesto jednog teškog pitanja, mnogo malih: za svako polje, koliko velik kvadrat ima baš to polje kao <b>donji desni ugao</b>? Nula je nula. Najveći broj u celoj mreži je tražena strana." });
      if (best > 1) {
        const near = [["gore", [R - 1, C]], ["levo", [R, C - 1]], ["u uglu", [R - 1, C - 1]]], m = best - 1, value = ([r, c]) => v[r][c];
        snap({ num: true, focus: [R, C], look: near.map((x) => x[1]), lines: [`najmanji od tri: ${m}`, ...near.map(([t, p]) => `${t}: ${value(p)}`)], say: `Kako se broj dobija bez gledanja celog kvadrata? Polje ${spot([R, C])} ima tri već poznata suseda: gore ${value(near[0][1])}, levo ${value(near[1][1])}, u uglu ${value(near[2][1])}. Najmanji je ${m}, dakle <b>sva tri</b> sigurno imaju pun kvadrat strane ${m}.` });
        const words = ["Gornji pokriva desnu ivicu novog kvadrata.", "Levi pokriva donju ivicu.", "Onaj iz ugla pokriva gornji levi ugao, do kog prva dva ne stižu."];
        near.forEach(([t, p], i) => snap({ focus: [R, C], look: ending(...p, m), lines: [`sused ${t}`, `kvadrat strane ${m}`], say: `Kvadrat strane ${m} koji se završava ${t === "u uglu" ? "u uglu" : t}, na ${spot(p)}. ${words[i]}` }));
        const covers = ([r, c]) => near.filter(([, p]) => has(ending(...p, m), r, c)).length;
        snap({ focus: [R, C], covers: Object.fromEntries(ending(R, C, best).map((p) => [String(p), covers(p)])), lines: [`1 + ${m} = ${best}`, "broj u polju: koliko ga", "kvadrata pokriva"], say: `Sva tri zajedno: svako polje kvadrata strane ${best} je pokriveno bar jednom, osim samog ${spot([R, C])}. A na njemu je jedinica. Zato je kvadrat strane <b>1 + ${m}</b> pun, i nijedno polje u njemu nije moralo ponovo da se čita.` });
        const low = near.find(([, p]) => value(p) === m)[1];
        snap({ num: true, focus: [R, C], found: [low], lines: [`ne može ${best + 1}`, `jer ovde piše ${m}, a ne ${m + 1}`], say: `A zašto ne više? Kad bi se na ${spot([R, C])} završavao kvadrat strane ${best + 1}, svaki od tri suseda bi u njemu imao svoj kvadrat strane ${best}. Sused na ${spot(low)} ima samo ${m}. <b>Najmanji sused je i dovoljan i najviše što može.</b>` });
      }
      const trap = all(g).flatMap(([r, c]) => {
        if (!r || !c || !one(g, r, c)) return [];
        const near = [["gore", [r - 1, c]], ["levo", [r, c - 1]], ["u uglu", [r - 1, c - 1]]].map(([t, p]) => ({ t, p, s: v[p[0]][p[1]] })).sort((a, b) => a.s - b.s);
        if (near[0].s >= near[1].s) return [];
        const hole = square(r - near[1].s, c - near[1].s, near[1].s + 1).find(([a, b]) => !one(g, a, b));
        return [{ at: [r, c], near, hole }];
      }).sort((a, b) => (b.near[0].t === "u uglu") - (a.near[0].t === "u uglu") || b.near[1].s - a.near[1].s)[0];
      if (trap) {
        const [low, mid, high] = trap.near, two = mid.s + 1;
        snap({ focus: trap.at, look: [...ending(...mid.p, mid.s), ...ending(...high.p, mid.s)], hole: trap.hole, lines: ["dva suseda nisu dovoljna", `${mid.t} ${mid.s}, ${high.t} ${high.s}`, `a ${low.t} samo ${low.s}`], say: `Drugo mesto, ${spot(trap.at)}: ${mid.t} je ${mid.s}, ${high.t} ${high.s}. Samo po njima bi ovde bio kvadrat strane ${two}. Njihova dva kvadrata ne pokrivaju polje ${spot(trap.hole)}, a <b>baš tamo je nula</b>. Za nju zna samo treći sused, ${low.t}, sa ${low.s}. Tačno je 1 + ${low.s} = ${low.s + 1}. Najveći od tri bi pogrešio još više.` });
      }
      snap({ num: true, done: true, best, answer: best * best, lines: [`${best} · ${best} = ${best * best}`], say: `Najveći broj u mreži je ${best}, pa je odgovor ${best} · ${best} = ${best * best}.` });
      return f;
    },
    draw(f, { g }) {
      const v = sidesOf(g);
      return [...board("g", 60, g.length, g[0].length, f.num ? "strana kvadrata koji se tu završava" : f.covers ? "koliko kvadrata pokriva polje" : "mreža", (r, c) => {
        const text = f.num ? v[r][c] : f.covers?.[`${r},${c}`] ?? g[r][c];
        const state = f.focus && f.focus[0] === r && f.focus[1] === c ? "active" : f.hole && has([f.hole], r, c) ? "found" : has(f.found, r, c) ? "found" : has(f.look, r, c) || f.covers?.[`${r},${c}`] ? "compare" : f.done && f.best && v[r][c] === f.best ? "found" : one(g, r, c) ? "idle" : "dim";
        return { text, state };
      }, { step: 50 }), ...panel(f.lines)];
    },
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 0 1 0 0        0 1
1 0 1 1 1        1 0
1 1 1 1 1
1 0 0 1 0
-> 4             -> 1</pre>
        <p>U prvom je najveći kvadrat strane 2, pa je odgovor 4. Pravougaonik 2 × 3 u istoj mreži je veći, ali nije kvadrat. Najveći pravougaonik je drugi, teži zadatak: ${problem("0085", "maximal_rectangle", "", "Maximal Rectangle")}.</p>`],
      ["Zašto donji desni ugao", `
        <p>Svaki kvadrat ima tačno jedan donji desni ugao. Ako se za svako polje zna najveći kvadrat koji se tu završava, najveći od tih brojeva je odgovor, i nijedan kvadrat nije propušten. Kad se mreža čita red po red, susedi gore, levo i u uglu su već izračunati.</p>
        <p>To je ${concept("dinamicko-programiranje", "dinamičko programiranje")}: odgovor za polje se sastavlja od odgovora za manje kvadrate, umesto da se računa ispočetka.</p>`],
      ["Ceo dokaz u dva reda", `
        <p>Neka je m najmanji od tri suseda, a na polju je jedinica.</p>
        <ul><li><b>Bar 1 + m.</b> Tri kvadrata strane m, pomerena za jedno polje gore, levo i po dijagonali, zajedno sa samim poljem daju pun kvadrat strane m + 1.</li>
        <li><b>Najviše 1 + m.</b> Kvadrat strane m + 2 sadrži, za svakog od tri suseda, kvadrat strane m + 1 koji se kod njega završava. Onaj sa vrednošću m nema takav.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Površina, a ne strana.</b> Računa se sa stranama, a na kraju se množi. Sa stranom 1 se greška ne primeti, jer je 1 · 1 = 1.</li>
        <li><b>Znakovi, a ne brojevi.</b> U mreži je ${code("'1'")}, tipa ${code("char")}. Poređenje sa brojem 1 se u Rustu ne prevodi. U C-u i Javi se prevodi, a uvek je netačno, pa je odgovor 0.</li>
        <li><b>Sva tri suseda.</b> Bez ugla se ne vidi nula koja kvari samo gornji levi ugao, kao u početnom primeru.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Redova i kolona je od 1 do 300, pa polja ima najviše 90.000, a odgovor je najviše 90.000.</li>
        <li>Svi redovi su jednako dugi, a svako polje je ${code("'0'")} ili ${code("'1'")}.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba-sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Iz svakog ugla rasti dok može", height: 340,
    time: "O(m · n · min(m, n)²)", space: "O(1)",
    lead: "Svako polje je gornji levi ugao kvadrata koji raste za po jedan red i kolonu, dok ne naiđe na nulu ili ivicu mreže.",
    pro: "Nema nikakvu tabelu, i odmah se vidi da je tačno", con: "Ista polja čita iznova iz svakog ugla",
    why: [["Prednost", "Ne troši memoriju, a kad je mreža skoro prazna staje odmah."], ["Mana", "Na punoj mreži 300 × 300 pročita preko milijardu polja."]],
    frames({ g }) {
      const rows = g.length, cols = g[0].length, f = []; let best = 0, reads = 0, saidEdge = false, saidZero = false, saidRing = false;
      f.push({ best, reads, hl: ["for r in 0..rows {"], say: "Svako polje se redom uzima za gornji levi ugao. Sa nulom u uglu kvadrata nema, pa takva polja odmah otpadaju." });
      for (const [r, c] of ones(g)) {
        let s = 0, stop = null, edge = false;
        for (;;) {
          if (r + s >= rows || c + s >= cols) { edge = true; break; }
          const ring = [...Array.from({ length: s + 1 }, (_, i) => [r + s, c + i]), ...Array.from({ length: s + 1 }, (_, i) => [r + i, c + s])];
          const bad = ring.findIndex(([a, b]) => !one(g, a, b));
          reads += bad < 0 ? ring.length : bad + 1;
          if (bad >= 0) { stop = ring[bad]; break; }
          s++;
        }
        const record = s > best; best = Math.max(best, s);
        let say = `Ugao ${spot([r, c])}: kvadrat naraste do strane ${s}. ${edge ? `Dalje je ivica mreže.${saidEdge ? "" : " Tu se staje bez čitanja."}` : `Zaustavlja ga nula na ${spot(stop)}.`}`;
        if (!edge && !saidZero && s > 1) { saidZero = true; say += " Sve što je do nje pročitano sledeći ugao čita ponovo."; }
        if (s > 1 && !saidRing) { saidRing = true; say += " Pri svakom rastu se proverava samo nov red dole i nova kolona desno, jer je ostatak već proveren."; }
        if (edge) saidEdge = true;
        if (record) say += ` <b>Nov najveći: ${s}.</b>`;
        f.push({ at: [r, c], cells: square(r, c, s), stop, best, reads, record, hl: [record ? "best = best.max(side);" : edge ? "while r + side < rows" : "&& (0..=side).all(|i| matrix[r + side][c + i] == '1')"], say });
      }
      f.push({ best, reads, done: true, answer: best * best, hl: ["(best * best) as i32"], say: `Najveća strana je ${best}, pa je odgovor ${best * best}. ${ones(g).length ? `Pročitano je ${reads} ${plural(reads, "polje", "polja", "polja")} iz mreže koja ih ima ${rows * cols}${reads > rows * cols ? ": ista polja su čitana po više puta" : ""}.` : "Nijedna jedinica nije nađena."}` });
      return f;
    },
    draw: (f, { g }) => [...board("g", 60, g.length, g[0].length, "mreža", (r, c) => ({ text: g[r][c], state: f.at && f.at[0] === r && f.at[1] === c ? "active" : f.stop && has([f.stop], r, c) ? "active" : has(f.cells, r, c) ? (f.record ? "found" : "compare") : one(g, r, c) ? "idle" : "dim" }), { step: 50 }),
      ...panel([`najveća strana: ${f.best}`, `čitanja do sada: ${f.reads}`, ...(f.done ? [`površina: ${f.best * f.best}`] : [])])],
    article: [
      ["Ideja", `
        <p>${concept("gruba-sila", "Gruba sila")}, ali pažljiva. Kad je kvadrat strane k pun, za stranu k + 1 ne treba ponovo proveriti sve, nego samo novi donji red i novu desnu kolonu.</p>`],
      ["Zašto je tačno", `
        <p>Pun kvadrat strane k + 1 sadrži pun kvadrat strane k sa istim gornjim levim uglom. Zato se rast prekida na prvoj neuspeloj strani: nijedna veća ne može da uspe. Svaki kvadrat ima gornji levi ugao, a svi uglovi se probaju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n · min(m, n)²).</b> Do strane s se iz jednog ugla pročita s · (s + 1) polja. Na punoj mreži 300 × 300 to je ukupno 1.368.075.100 čitanja.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Gde se posao ponavlja", `
        <p>Ugao (0, 0) i ugao (1, 1) čitaju skoro iste jedinice. Sve što je prvi saznao, drugi ne zna. Ostala rešenja čuvaju baš to: dokle je koji kvadrat stigao.</p>`],
      ["Zamke", `
        <ul><li><b>Samo dijagonala.</b> Nije dovoljno proveriti novo polje u donjem desnom uglu: nula može da bude bilo gde u novom redu ili koloni.</li>
        <li><b>Redosled uslova.</b> Provera ivice mora da stoji ispred čitanja, inače indeks izađe iz mreže i program stane.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("any-i-all", "all")} staje čim naiđe na prvu nulu.</li>
        <li>${code("&&")} ne računa desnu stranu ako leva nije ispunjena, pa su čitanja bezbedna.</li>
        <li>${code("side")} je ${code("usize")}, jer učestvuje u indeksima. Pretvara se u ${code("i32")} tek na kraju.</li></ul>`],
    ],
  };

  /** Rečenica o tome odakle je došao broj u polju; zajednička za dva DP rešenja. */
  function because(near, value) {
    const low = Math.min(...near), names = ["gore", "levo", "u uglu"].filter((_, i) => near[i] === low);
    if (low === 0) return near.some((x) => x > 0) ? `Najmanji je 0 (${names.join(", ")}), pa je ${value}.` : "Sva tri su 0, pa je 1.";
    return names.length === 3 ? `Sva tri su ${low}, pa je 1 + ${low} = ${value}.` : `Najmanji je ${low} (${names.join(", ")}), pa je 1 + ${low} = ${value}.`;
  }
  const zeroNote = (skipped) => (skipped ? `${skipped === 1 ? "Nula pre ovog polja dobija" : "Nule pre ovog polja dobijaju"} 0. ` : "");

  // ---------- 2. cela tabela ----------
  const table = {
    id: "tabela", tab: "2. Cela tabela", name: "Cela tabela", file: "dp_table", title: "Za svako polje zapiši dokle kvadrat stiže", height: 340,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Zapažanje iz zadatka, prevedeno u kod: jedan prolaz kroz mrežu, a u tabelu se piše strana najvećeg kvadrata koji se završava na svakom polju.",
    pro: "Svako polje se čita jednom, a tabela na kraju kaže sve kvadrate, ne samo najveći", con: "Čuva sve redove, a gleda samo poslednji",
    why: [["Prednost", "Zbir svih brojeva u tabeli je broj svih punih kvadrata, bilo koje strane."], ["Mana", "Oko 360 KB za mrežu 300 × 300, a potreban je samo red iznad."]],
    frames({ g }) {
      const rows = g.length, cols = g[0].length, t = Array.from({ length: rows + 1 }, () => Array(cols + 1).fill(0)), f = [];
      let best = 0, skipped = 0, saidAbove = false, saidSquare = false;
      const snap = (o) => f.push({ t: t.map((row) => [...row]), best, ...o });
      snap({ upto: -1, hl: ["let mut side = vec![vec![0; cols + 1]; rows + 1];"], say: "Tabela ima red i kolonu više, popunjene nulama. Zato i polje na samoj ivici mreže ima sva tri suseda, i nema posebnog slučaja. Polje (r, c) mreže je u tabeli na (r + 1, c + 1)." });
      for (const [r, c] of all(g)) {
        if (!one(g, r, c)) { skipped++; continue; }
        const near = [t[r][c + 1], t[r + 1][c], t[r][c]], value = 1 + Math.min(...near), record = value > best;
        t[r + 1][c + 1] = value; best = Math.max(best, value);
        let say = `${zeroNote(skipped)}Polje ${spot([r, c])}: gore ${near[0]}, levo ${near[1]}, u uglu ${near[2]}. ${because(near, value)}`;
        if ((!r || !c) && !saidAbove) { saidAbove = true; say += " Na ivici mreže je bar jedan sused dodata nula, pa je tu najviše 1."; }
        if (value > 1 && !saidSquare) { saidSquare = true; say += " Levo je istaknut kvadrat koji je time dokazan, a pročitano je samo jedno njegovo polje."; }
        if (record && value > 1) say += ` <b>Nov najveći: ${value}.</b>`;
        snap({ at: [r, c], cells: ending(r, c, value), upto: r * cols + c, record, hl: ["side[r + 1][c + 1] = 1 + above.min(left).min(corner);", ...(record ? ["best = best.max(side[r + 1][c + 1]);"] : ["let (above, left) = (side[r][c + 1], side[r + 1][c]);", "let corner = side[r][c];"])], say });
        skipped = 0;
      }
      snap({ upto: rows * cols, done: true, answer: best * best, hl: ["best * best\n".trim()], say: `Tabela je puna. Najveći broj je ${best}, pa je odgovor ${best} · ${best} = ${best * best}. Svako polje mreže je pročitano tačno jednom.` });
      return f;
    },
    draw(f, { g }) {
      const cols = g[0].length, at = f.at, near = at ? [[at[0], at[1] + 1], [at[0] + 1, at[1]], at] : [];
      return [...board("g", LEFT, g.length, cols, "mreža", (r, c) => ({ text: g[r][c], state: at && at[0] === r && at[1] === c ? "active" : has(f.cells, r, c) ? "compare" : !one(g, r, c) ? "dim" : r * cols + c <= f.upto ? "seen" : "idle" })),
        ...board("t", RIGHT, g.length + 1, cols + 1, "side", (r, c) => {
          const edge = !r || !c, ready = edge || (r - 1) * cols + c - 1 <= f.upto, value = f.t[r][c];
          return { text: ready ? value : "", state: at && at[0] + 1 === r && at[1] + 1 === c ? (f.record ? "found" : "active") : has(near, r, c) ? "compare" : f.done && f.best && value === f.best ? "found" : edge || !ready ? "ghost" : "seen" };
        }),
        label("b", LEFT, 322, `najveća strana do sada: ${f.best}`)];
    },
    article: [
      ["Ideja", `
        <p>Za svako polje se pamti jedan broj, i on zamenjuje ceo kvadrat iza njega. To je cela ušteda ${concept("dinamicko-programiranje", "dinamičkog programiranja")}: gruba sila pita „da li su sve ove jedinice tu“, a ovde tri suseda to već znaju.</p>`],
      ["Zašto je tačno", `
        <p>Redom čitanja su gornji, levi i ugaoni sused uvek upisani pre polja koje ih traži. Da je 1 + najmanji od tri tačan odgovor, dokazano je u sceni „Zadatak“, sa obe strane: toliki kvadrat postoji, a veći ne može.</p>`],
      ["Dodati red i kolona", `
        <p>Bez njih bi prvi red i prva kolona bili poseban slučaj: tamo je odgovor sama vrednost polja. Nule oko tabele daju isto, jer je najmanji od tri tada 0, pa je rezultat 1. Cena je pomak od jednog mesta u indeksima, i to je mesto gde se ovde najlakše pogreši.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>: za najveću mrežu 90.000 polja, svako sa tri čitanja iz tabele. Gruba sila na istoj, punoj mreži čita 1,37 milijardi puta.</p>
        <p><b>Memorija, O(m · n)</b>: 301 · 301 brojeva od po četiri bajta, oko 362 KB.</p>`],
      ["Šta tabela još zna", `
        <p>Broj 3 u polju znači da se tu završavaju tri puna kvadrata: strane 1, 2 i 3. Zato je <b>zbir cele tabele broj svih punih kvadrata</b>, što je poseban LeetCode zadatak (Count Square Submatrices with All Ones). Iz mesta najvećeg broja se zna i gde je kvadrat.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("above.min(left).min(corner)")} je lanac od dve metode nad celim brojevima, bez ijednog ${code("if")}.</li>
        <li>Tip brojeva u tabeli nigde nije napisan. Izvodi se iz povratne vrednosti ${code("best * best")}, dakle ${code("i32")}.</li>
        <li>${code("vec![vec![0; cols + 1]; rows + 1]")} zauzima svaki red posebno, 301 put.</li></ul>`],
    ],
  };

  // ---------- 3. jedan red ----------
  const row = {
    id: "jedan-red", tab: "3. Jedan red", name: "Jedan red", file: "one_row", title: "Ista tabela, ali se red prepisuje preko sebe", height: 340,
    time: "O(m · n)", space: "O(n)",
    lead: "Novi red čita samo red iznad, pa je dovoljno pamtiti jedan. Levo od trenutnog mesta su već novi brojevi, a desno još stari.",
    pro: "Najkraći kod i najmanje memorije: jedan broj po koloni", con: "Stara vrednost iz ugla mora da se sačuva pre nego što nestane",
    why: [["Prednost", "Za 300 kolona 1.200 bajtova, i mreža sme da stiže red po red."], ["Mana", "I dalje jedno po jedno polje: svaki broj čeka onaj levo od sebe."]],
    frames({ g }) {
      const cols = g[0].length, sides = Array(cols).fill(0), f = []; let best = 0, skipped = 0, left = 0, corner = 0, saidCorner = false, saidMix = false;
      const snap = (o) => f.push({ sides: [...sides], best, ...o });
      snap({ upto: -1, used: null, hl: ["let mut sides = vec![0; matrix[0].len()];"], say: `Jedan broj za svaku od ${cols} ${plural(cols, "kolone", "kolone", "kolona")}. Iznad prvog reda nema ničega, pa su svi 0.` });
      g.forEach((line, r) => {
        left = 0; corner = 0;
        line.forEach((v, c) => {
          const above = sides[c], used = { corner, above, left }, value = v === "1" ? 1 + Math.min(above, left, corner) : 0;
          sides[c] = value; corner = above; left = value;
          if (v !== "1") { skipped++; return; }
          const record = value > best; best = Math.max(best, value);
          let say = `${zeroNote(skipped)}Polje ${spot([r, c])}. ${because([used.above, used.left, used.corner], value)}`;
          if (r && c && !saidMix) { saidMix = true; say += ` U nizu su sada brojevi iz dva reda: do kolone ${c} novi, a desno još iz reda ${r - 1}.`; }
          if (r && c && used.corner !== (c ? sides[c - 1] : 0) && !saidCorner) { saidCorner = true; say += ` <b>Ugao (${used.corner}) više nije u nizu</b>: na mestu ${c - 1} je već upisano ${sides[c - 1]}. Zato je pre upisa sačuvan sa strane.`; }
          if (record && value > 1) say += ` Nov najveći: ${value}.`;
          snap({ at: [r, c], cells: ending(r, c, value), upto: r * cols + c, used, record, hl: ["1 + above.min(left).min(corner)", ...(record ? ["best = best.max(new);"] : ["let above = *side;", "corner = above;"])], say });
          skipped = 0;
        });
      });
      snap({ upto: g.length * cols, done: true, used: null, answer: best * best, hl: ["best * best"], say: `Najveća strana je ${best}, odgovor ${best * best}. U nizu je na kraju samo poslednji red, pa se najveći morao pamtiti usput.` });
      return f;
    },
    draw(f, { g }) {
      const cols = g[0].length, at = f.at;
      const strip = f.sides.map((v, c) => mark.cell("s" + c, RIGHT + c * P, 110, S, S, v, { size: 17, state: at ? (c === at[1] ? (f.record ? "found" : "active") : c < at[1] ? "compare" : "seen") : f.done ? "seen" : "idle" }));
      const boxes = f.used ? [["corner", "u uglu"], ["above", "gore"], ["left", "levo"]].map(([k, t], i) => mark.cell("u" + k, RIGHT + i * 84, 220, 64, 36, f.used[k], { size: 17, state: Math.min(...Object.values(f.used)) === f.used[k] ? "found" : "idle", sub: t })) : [];
      return [...board("g", LEFT, g.length, cols, "mreža", (r, c) => ({ text: r < (at?.[0] ?? 0) - 1 || (f.done && r < g.length - 1) ? "" : g[r][c], state: at && at[0] === r && at[1] === c ? "active" : r < (at?.[0] ?? 0) - 1 || (f.done && r < g.length - 1) ? "ghost" : has(f.cells, r, c) ? "compare" : !one(g, r, c) ? "dim" : r * cols + c <= f.upto ? "seen" : "idle" })),
        label("st", RIGHT, 70, "sides"), ...(at ? [label("sm", RIGHT, 168, `do kolone ${at[1]} je red ${at[0]}${at[1] + 1 < cols ? `, dalje ${at[0] ? `red ${at[0] - 1}` : "početne nule"}` : ""}`)] : []),
        ...strip, ...boxes, ...(f.used ? [label("ut", RIGHT, 206, "tri suseda pre upisa")] : []),
        label("b", RIGHT, 306, `najveća strana do sada: ${f.best}`)];
    },
    article: [
      ["Ideja", `
        <p>Uobičajena ušteda kod tabela: ${concept("jedan-red-tabele", "jedan red tabele")}. Za svako polje su potrebna tri broja, a gde je koji u trenutku upisa:</p>
        <ul><li><b>gore</b> je još u nizu, na istom mestu, jer tu ništa nije upisano;</li>
        <li><b>levo</b> je upravo upisano;</li>
        <li><b>u uglu</b> je bilo na mestu levo, ali je pregaženo. Čuva ga promenljiva ${code("corner")}.</li></ul>`],
      ["Zašto je tačno", `
        <p>Na početku svakog reda niz sadrži tačno prethodni red tabele. Posle kolone c su mesta od 0 do c iz novog reda, a ostala iz starog. Računa se isti izraz sa ista tri broja kao u celoj tabeli, pa je i rezultat isti.</p>`],
      ["Nula mora da se upiše", `
        <p>U celoj tabeli se za nulu ne radi ništa, jer je tamo već 0. Ovde je na tom mestu broj iz prethodnog reda, i ako se ne pregazi, sledeći redovi misle da kvadrat ide kroz nulu. To je najčešća greška pri prelasku sa tabele na jedan red.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>, jednak broj koraka kao sa celom tabelom. <b>Memorija, O(n)</b>: 1.200 bajtova za 300 kolona, umesto oko 362 KB. Uz to mreža ne mora da stoji u memoriji: dovoljan je red po red.</p>`],
      ["Šta ga koči", `
        <p>Svaki broj zavisi od onog levo od njega, koji je upravo izračunat. Zato procesor ne može da obradi više kolona odjednom, koliko god ih imao na raspolaganju. Sledeće rešenje zavisnost levo-desno potpuno uklanja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("sides.iter_mut().zip(row)")} ide kroz niz i red mreže u korak, pa indeksa nema, a ni provera granica. Vidi ${concept("zip", "zip")}.</li>
        <li>Ovde dodatna kolona nula nije potrebna: ${code("left")} i ${code("corner")} na početku reda kreću od 0.</li>
        <li>${code("for row in &matrix")} samo pozajmljuje redove, pa se ništa ne premešta.</li></ul>`],
    ],
  };

  // ---------- 4. redovi bitova ----------
  const BIT = 20, STRIP = 316;
  const bits = {
    id: "bitovi", tab: "4. Redovi bitova", name: "Redovi bitova", file: "bit_rows", title: "Ceo red odjednom, a strana se udvostručuje", height: 440, best: true, technique: ["Bit packing", "Doubling"],
    time: "O(m · n)", space: "O(m · n / 64)",
    lead: "Red mreže se spakuje u bitove: 1 znači „ovde je gornji levi ugao punog kvadrata strane s“. Četiri takva ugla daju ugao većeg kvadrata, i to se računa za 64 kolone jednom operacijom.",
    pro: "Posle pakovanja nema nijedne petlje po poljima, ni grananja po vrednosti polja", con: "Više koda, i pomeranje preko granice reči; na sasvim maloj mreži bez prednosti",
    why: [["Zašto ovo", "Ista složenost kao kod tabele, a u merenju ubedljivo najbrže na velikim mrežama."], ["Kada ne", "Kad je mreža desetak puta desetak, ili treba broj za svako polje. Tada jedan red."]],
    frames({ g }) {
      const rows = g.length, cols = g[0].length, f = [];
      let now = g.map((r) => r.map((v) => +(v === "1"))), side = 1, step = 1, doubling = true, saidWhy = false, saidRow = false;
      const count = (m) => m.flat().filter(Boolean).length, places = (n) => `${n} ${plural(n, "mesto", "mesta", "mesta")}`;
      const snap = (o) => f.push({ now, side, step, ...o });
      snap({ raw: true, hl: ["for part in row.chunks(64) {", "corners.push(bits.fold(0, |word, bit| (word << 1) | bit));"], say: `Svaki red se spakuje u bitove, po 64 kolone u jedan ${code("u64")}. Ovde ceo red staje u jedan broj; za 300 kolona ih je pet. Od sada se polja više ne čitaju pojedinačno.` });
      if (!count(now)) { snap({ side: 0, done: true, answer: 0, hl: ["if corners.iter().all(|&word| word == 0) {"], say: "Svi brojevi su 0, dakle nema nijedne jedinice. Odgovor je 0." }); return f; }
      snap({ hl: ["let (mut side, mut step, mut doubling) = (1, 1, true);"], say: `Ista slika, drugo čitanje: jedinica sada znači „<b>ovde je gornji levi ugao</b> punog kvadrata strane s“. Za s = 1 je to sama mreža: takvih uglova ima ${count(now)}.` });
      while (step) {
        const want = side + step, at = (r, c) => now[r]?.[c] ?? 0, fits = want <= rows && want <= cols;
        const next = now.map((_, r) => now[0].map((_, c) => +(r + want <= rows && c + want <= cols && at(r, c) && at(r, c + step) && at(r + step, c) && at(r + step, c + step)))), ok = count(next) > 0;
        if (!fits) snap({ fail: true, next: null, hl: ["doubling = false;", "step = if doubling { side } else { step / 2 };"], say: `Pokušaj sa s = ${side} + ${step} = ${want}: toliki kvadrat ne staje u mrežu ${rows} × ${cols}. Korak se prepolovi${step === 1 ? ", i to je kraj" : ""}.` });
        else {
          const corners = ([r, c]) => [[r, c], [r, c + step], [r + step, c], [r + step, c + step]], alive = (p) => corners(p).filter(([r, c]) => at(r, c)).length;
          const pick = all(g).filter(([r, c]) => r + want <= rows && c + want <= cols).sort((a, b) => alive(b) - alive(a))[0], four = corners(pick);
          snap({ pick, four, cover: square(...pick, want), want, hl: ["out[i] &= out[i + step * words];"], say: `Ima li kvadrata strane ${side} + ${step} = ${want}? ${saidWhy ? "" : "Pokrivaju ga četiri manja, pomerena za korak desno, dole i oboje. "}Na primer sa uglom u ${spot(pick)}: ${alive(pick) === 4 ? `sva četiri ugla su 1, pa je i ceo kvadrat pun. ${saidWhy ? "" : "<b>Dovoljno je pogledati četiri polja, ma koliko kvadrat bio velik.</b>"}` : `od četiri ugla ${alive(pick) === 1 ? "je 1 samo jedan" : `je 1 na ${alive(pick)}`}, pa nije pun.`}` });
          saidWhy = true;
          const r = pick[0];
          snap({ pick, four, cover: square(...pick, want), want, strip: { r, lines: [now[r], now[r].map((_, c) => at(r, c + step)), now[r + step], now[r].map((_, c) => at(r + step, c + step))], sum: next[r] }, hl: ["let low = at(w + skip) >> shift;", "out.push(here & (low | high));"], say: `${saidRow ? `Isto za ceo red ${r}: presek četiri broja.` : `Isto pitanje za <b>ceo red ${r} odjednom</b>. Pomeraj za ${step} dovodi susedni ugao na isto mesto, pa presek četiri reda ima 1 tačno tamo gde su sva četiri ugla 1.`} ${next[r].some(Boolean) ? "Ostaju jedinice." : "U ovom redu ne ostaje ništa."}` });
          saidRow = true;
          snap({ next, ok, hl: ok ? ["side += step;", "std::mem::swap(&mut corners, &mut next);"] : ["doubling = false;", "step = if doubling { side } else { step / 2 };"], say: ok ? `Posle svih redova: kvadrata strane ${want} ima na ${places(count(next))}. Strana je sada ${want}${doubling ? `, pa se i korak udvostručuje na ${want}` : step > 1 ? `, a korak ide na ${step / 2}` : ""}.` : `Nijedna jedinica nije ostala: kvadrata strane ${want} nema. Slika za stranu ${side} je sačuvana, pa se ${step > 1 ? `od nje pokušava sa upola manjim korakom, ${step / 2}` : "ona i vraća: manjeg koraka nema"}.` });
          if (ok) { now = next; side = want; }
        }
        if (!fits || !ok) doubling = false;
        step = doubling ? side : step >> 1;
      }
      snap({ done: true, step: 0, answer: side * side, hl: ["(side * side) as i32"], say: `Korak je pao na nulu. Strana je ${side}, odgovor ${side * side}. ${count(now) > 1 ? `Uglova ima ${count(now)}, jer takvih kvadrata ima toliko.` : "Takav kvadrat je samo jedan."}` });
      return f;
    },
    draw(f, { g }) {
      const rows = g.length, cols = g[0].length, p = f.pick;
      const row = (key, i, t, list, state) => [label("b" + key, RIGHT - 24, STRIP + i * 24 + 14, t, { anchor: "end", size: 13 }), ...list.map((v, c) => mark.cell(`${key}_${c}`, RIGHT + c * (BIT + 4), STRIP + i * 24, BIT, BIT, v, { size: 13, state: v ? state : "dim" }))];
      const strip = f.strip && [["here", `red ${f.strip.r}`], ["right", `red ${f.strip.r}, pomeren za ${f.step}`], ["down", `red ${f.strip.r + f.step}`], ["both", `red ${f.strip.r + f.step}, pomeren za ${f.step}`]].flatMap(([k, t], i) => row(k, i, t, f.strip.lines[i], "compare"));
      return [...board("g", LEFT, rows, cols, f.raw ? "mreža" : f.done ? "kraj" : `uglovi kvadrata strane ${f.side}`, (r, c) => ({ text: f.now[r][c], state: has(f.four, r, c) ? (f.now[r][c] ? "found" : "active") : has(f.cover, r, c) ? "compare" : !f.now[r][c] ? "dim" : f.done ? "found" : "idle" })),
        ...(f.next ? board("n", RIGHT, rows, cols, `uglovi kvadrata strane ${f.side + f.step}`, (r, c) => ({ text: f.next[r][c], state: f.next[r][c] ? "found" : "dim" })) : []),
        ...(f.strip ? [...strip, ...row("sum", 4, "presek sva četiri", f.strip.sum, "found")] : []),
        ...(p && !f.strip ? panel([`${f.side} + ${f.step} = ${f.want}`, `ugao ${spot(p)}, korak ${f.step}`]) : []),
        ...(f.fail ? panel([`${f.side} + ${f.step} = ${f.side + f.step}`, "ne staje u mrežu"]) : []),
        ...(f.done ? panel([`strana ${f.side}`, `površina ${f.side * f.side}`]) : [])];
    },
    article: [
      ["Ideja", `
        <p>Pitanje „koliki je najveći kvadrat na ovom polju“ traži broj. Pitanje „da li ovde počinje kvadrat strane s“ traži samo da ili ne, a 64 takva odgovora staju u jedan ${code("u64")}. Zato se pita redom za razne s, ali za ceo red odjednom. To je ${concept("pakovanje-u-bite", "pakovanje u bite")}.</p>`],
      ["Zašto su dovoljna četiri ugla", `
        <p>Kvadrat strane s + k se pokriva sa četiri kvadrata strane s: jedan u svakom uglu. Između njih nema rupe dok je k najviše s. Kad bi korak bio veći, sredina bi ostala nepokrivena, i nula u njoj neprimećena. Zato korak nikad ne prelazi stranu.</p>
        <p>Obrnuto je očigledno: ako je veliki kvadrat pun, puna su i sva četiri mala u njemu.</p>`],
      ["Udvostručavanje, pa polovljenje", `
        <p>Strana raste 1, 2, 4, 8, dok kvadrat postoji (${concept("udvostrucavanje", "udvostručavanje")}). Prvi neuspeh kaže da je odgovor između s i 2s. Onda se od poslednje uspešne slike dodaju sve manji koraci, kao kod ${concept("binarna-pretraga", "binarne pretrage")}. To sme zato što je pitanje jednosmerno: ako postoji pun kvadrat strane s, postoji i svake manje.</p>
        <p>Za mrežu 300 × 300 je to najviše 17 prolaza.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Pakovanje pročita svako polje jednom, i to je najveći deo posla. Jedan prolaz posle toga dira najviše 300 · 5 = 1.500 reči, pa ih 17 prolaza ima najviše 25.500, prema 90.000 polja.</p>
        <p><b>Memorija, O(m · n / 64)</b>: dva niza od po 12.000 bajtova. To je više od jednog reda tabele, a oko 15 puta manje od cele.</p>`],
      ["Pomeranje preko granice reči", `
        <p>Kolona c je bit c, pa je „pogledaj step kolona desno“ pomeranje udesno u broju. Ono što nedostaje na vrhu reči stiže sa dna sledeće. Dva slučaja traže pažnju:</p>
        <ul><li>Kad je korak deljiv sa 64, dopuna bi trebalo da bude 0, a izraz ${code("high << 64")} u Rustu prekida program u debug prevodu. Zato su dva pomeraja: za 1, pa za najviše 63.</li>
        <li>Poslednja reč u redu ne sme da pozajmi bitove iz sledećeg reda. Zato se radi nad jednim redom, a iza njega se čita 0.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("row.get(w).copied().unwrap_or(0)")} je „reč ili nula“, bez posebnog uslova za kraj reda. Vidi ${concept("get", "get")}.</li>
        <li>Presek nadole ide u istom nizu, odozgo nadole: red ispod još nije menjan kad se čita.</li>
        <li>${concept("mem-swap", "mem::swap")} prihvata novu sliku samo kad nije prazna, pa je za neuspeo pokušaj stara i dalje tu, bez kopiranja.</li>
        <li>Pomoćna funkcija ${code("grow")} je unutar glavne, pa ceo blok može da se prekopira na LeetCode.</li></ul>`],
    ],
  };

  LC.start({
    number: 221, title: "Maximal Square", difficulty: "Srednje", url: "https://leetcode.com/problems/maximal-square/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "samo vežba: najveći pun kvadrat u mreži se retko traži; povezane oblasti pokriva njihova kartica",
      summary: "Površina najvećeg kvadrata od samih jedinica u mreži nula i jedinica.",
      topics: ["Dynamic programming", "Matrix"],
      techniques: ["Dynamic programming", "Brute force", "Rolling array", "Bit packing", "Doubling"],
      structures: ["Matrix", "Vec"],
      rust: ["any and all", "chunks", "fold", "get", "mem::swap", "Bit shifts", "zip"],
    },
    input: {
      fields: [{ id: "g", label: "redovi mreže, razdvojeni razmakom", size: 40 }],
      presets: [
        { label: "Nula u uglu i širok pravougaonik", values: { g: "011110 111110 111111 001111" } },
        { label: "LeetCode 1", values: { g: "10100 10111 11111 10010" } },
        { label: "LeetCode 2", values: { g: "01 10" } },
        { label: "Same jedinice", values: { g: "11111 11111 11111 11111 11111" } },
        { label: "Nula u sredini", values: { g: "1111111 1111111 1110111 1111111 1111111" } },
        { label: "Jedan red", values: { g: "1101111" } },
        { label: "Same nule", values: { g: "000 000" } },
      ],
      parse(q) {
        const rows = q.g.trim().split(/[\s,;/]+/).filter(Boolean);
        if (!rows.length) throw new Error("mreža: treba bar jedan red.");
        if (rows.some((r) => !/^[01]+$/.test(r))) throw new Error("mreža: svaki red je niz znakova 0 i 1.");
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("mreža: svi redovi moraju da budu jednako dugi.");
        if (rows.length > MAX_R || rows[0].length > MAX_C) throw new Error(`mreža: za prikaz treba najviše ${MAX_R} redova i ${MAX_C} kolona.`);
        return { g: rows.map((r) => [...r]) };
      },
      random(rnd) {
        const rows = 1 + Math.floor(rnd() * MAX_R), cols = 1 + Math.floor(rnd() * MAX_C), dense = 0.4 + rnd() * 0.6;
        return { g: Array.from({ length: rows }, () => Array.from({ length: cols }, () => (rnd() < dense ? "1" : "0"))) };
      },
      /** Nezavisno od scena: svaki kvadrat svake strane se proveri ceo. */
      valid({ g }, ans) {
        let best = 0;
        for (let s = 1; s <= Math.min(g.length, g[0].length); s++) for (let r = 0; r + s <= g.length; r++) for (let c = 0; c + s <= g[0].length; c++) if (g.slice(r, r + s).every((row) => !row.slice(c, c + s).includes("0"))) best = s * s;
        return ans === best;
      },
    },
    scenes: [task, brute, table, row, bits],
    compare: {
      nLabel: "strana mreže",
      layouts: [["random", "nasumično, pola jedinica"], ["dense", "retke nule"], ["full", "same jedinice"], ["empty", "same nule"]],
      race: [10, 30, 100, 300],
      benchNote: "Mreža je kvadratna, n × n. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u grupi dobija drugačiju slučajnu mrežu. „Retke nule“ znači da je nula u proseku svako dvestoto polje.",
      verdictTitle: "Izabrano: redovi bitova",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : v < 1e9 ? `${num(Math.round(v / 1e5) / 10)} ms` : `${num(Math.round(v / 1e8) / 10)} s`);
        const names = { brute_force: "gruba sila", dp_table: "cela tabela", one_row: "jedan red" }, kinds = { random: "nasumično", dense: "retke nule", full: "same jedinice", empty: "same nule" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((s) => bench[l].filter((b) => b[s] < b.bit_rows * 0.95).map((b) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[s])} prema ${t(b.bit_rows)}`)));
        const r = at("random", 300), f = at("full", 300), e = at("empty", 300);
        return `<p>Tri rešenja imaju istu složenost, O(m · n), pa odlučuje merenje. Na najvećoj mreži, 300 × 300, redovi bitova završe za ${t(r.bit_rows)} na slučajnoj mreži i za ${t(f.bit_rows)} kad su sve jedinice.</p>
        <ul><li><b>Zašto ne jedan red:</b> na istim mrežama je ${x(r.one_row, r.bit_rows)} i ${x(f.one_row, f.bit_rows)} puta sporiji. Troši najmanje memorije, 1.200 bajtova prema 24.000, i kod mu je mnogo kraći. Zato ostaje prvi izbor kad mreža nije velika ili kad stiže red po red.</li>
        <li><b>Zašto ne cela tabela:</b> računa isto što i jedan red, a ${x(r.dp_table, r.bit_rows)} i ${x(f.dp_table, f.bit_rows)} puta je sporija od izabranog.</li>
        <li><b>Zašto ne gruba sila:</b> na punoj mreži ${t(f.brute_force)}. Kad su same nule, staje na svakom polju odmah i treba joj ${t(e.brute_force)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 5 %: ${loses.join("; ")}.` : "ni na jednoj merenoj mreži nije sporije za više od 5 %."}</li></ul>`;
      },
      article: [
        ["Šta je koje rešenje zapamtilo", `
          <table><thead><tr><th>rešenje</th><th>pitanje</th><th>šta pamti</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>dokle raste kvadrat odavde</td><td>ništa</td></tr>
          <tr><td>cela tabela</td><td>koliki se kvadrat ovde završava</td><td>broj za svako polje</td></tr>
          <tr><td>jedan red</td><td>isto</td><td>broj za svaku kolonu</td></tr>
          <tr><td>redovi bitova</td><td>počinje li ovde kvadrat strane s</td><td>bit za svako polje</td></tr></tbody></table>`],
        ["Ista složenost, različito vreme", `
          <p>Sva tri linearna rešenja moraju da pročitaju svih 90.000 polja. Razlika je u tome šta se radi posle čitanja. Tabela i jedan red za svako polje porede tri broja, a svaki čeka rezultat levo od sebe. Na slučajnoj mreži se uz to ne može predvideti da li sledi nula ili jedinica.</p>
          <p>Kod bitova je po polju samo jedno poređenje i jedan pomeraj. Sve ostalo se radi nad rečima, a njih je 64 puta manje.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Velika mreža, samo najveći kvadrat:</b> redovi bitova.</li>
          <li><b>Mala mreža, ili mreža koja stiže red po red:</b> jedan red. To je i rešenje koje se najlakše napiše bez greške.</li>
          <li><b>Treba broj svih kvadrata ili najveći kod svakog polja:</b> tabela ili jedan red, jer bitovi znaju samo za strane koje su probane.</li>
          <li><b>Traži se pravougaonik, a ne kvadrat:</b> nijedno od ovih. Vidi ${problem("0085", "maximal_rectangle", "histogrami", "histogram po redu")}.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Histogram po redu</b>, kao u zadatku ${problem("0085", "maximal_rectangle", "histogrami", "Maximal Rectangle")}. Za svaki pravougaonik iz ${problem("0084", "largest_rectangle", "stek", "steka")} se uzme manja strana. I to je O(m · n), ali sa stekom za svaki red, a kvadratu ta opštost ne treba.</li>
          <li><b>Prefiksni zbirovi.</b> Zbir svakog kvadrata se dobije iz četiri broja, pa se proverava samo da li na polju postoji kvadrat za jedan veći od najboljeg. Takođe O(m · n), ali ponovo sa celom tabelom brojeva.</li>
          <li><b>Bitovi sa korakom 1.</b> Strana raste za po jedan umesto da se udvostručuje. Kod je kraći, ali puna mreža 300 × 300 traži 300 prolaza umesto 17.</li></ul>`],
      ],
    },
  });
})();
