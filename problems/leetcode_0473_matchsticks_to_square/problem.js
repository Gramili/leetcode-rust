// Matchsticks to Square: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const list = (a) => (a.length < 2 ? String(a[0] ?? "") : `${a.slice(0, -1).join(", ")} i ${a.at(-1)}`);
  const MAX_COUNT = 10, MAX_SIDE = 14, SHOWN = 26;

  // ---------- račun ----------
  /** Štapići dobijaju slova redom kojim su dati; `v` je dužina. */
  const named = (sticks) => sticks.map((v, i) => ({ v, id: String.fromCharCode(65 + i) }));
  const down = (sticks) => named(sticks).sort((a, b) => b.v - a.v);
  const sideOf = (sticks) => sum(sticks) / 4;
  const inSet = (items, set) => items.filter((_, i) => (set >> i) & 1);
  const letters = (items, set) => inSet(items, set).map((x) => x.id).sort().join("") || "∅";
  const calls = (n) => `${n} ${plural(n, "poziva", "poziva", "poziva")}`;

  /** Štapić po štapić na jednu od četiri strane, isto kao backtracking.rs. */
  function placing(sticks) {
    const s = down(sticks), side = sideOf(sticks), room = Array(4).fill(side), on = s.map(() => -1), out = [];
    let count = 0, undone = false;
    const push = (e) => out.push({ on: [...on], room: [...room], count, ...e });
    const go = (at, last) => {
      count++;
      if (at === s.length) return true;
      const len = s[at].v, from = at && s[at - 1].v === len ? last : 0;
      let any = false;
      for (let i = from; i < 4; i++) {
        if (room[i] < len) continue;
        const twin = room.slice(from, i).indexOf(room[i]);
        if (twin >= 0) continue;
        any = true;
        room[i] -= len; on[at] = i;
        push({ kind: "put", at, i, back: undone, same: from > 0, twins: room.some((r, k) => k > i && r === room[i] + len) });
        undone = false;
        if (go(at + 1, i)) return true;
        room[i] += len; on[at] = -1; undone = true;
      }
      if (!any) push({ kind: "stuck", at });
      return false;
    };
    const ok = go(0, 0);
    return { s, side, out, ok, count };
  }

  /** Strana po strana, uz pamćenje neuspeha, isto kao remembered.rs. */
  function filling(sticks) {
    const s = down(sticks), n = s.length, side = sideOf(sticks), failed = new Map(), out = [], groups = [];
    let count = 0, undone = false, hits = 0;
    const push = (e) => out.push({ groups: groups.map((g) => [...g]), failed: [...failed], count, hits, ...e });
    const go = (used, from, room) => {
      count++;
      if (!room) {
        if (used + 1 === 1 << n) return true;
        let first = 0;
        while ((used >> first) & 1) first++;
        groups.push([first]);
        push({ kind: "open", at: first, back: undone, used: used | (1 << first), room: side - s[first].v });
        undone = false;
        if (go(used | (1 << first), first + 1, side - s[first].v)) return true;
        groups.pop(); undone = true;
        return false;
      }
      const known = failed.get(used) ?? 0, open = (i) => !((used >> i) & 1) && s[i].v <= room;
      let last = 0, any = false;
      for (let i = from; i < n - known; i++) {
        const len = s[i].v;
        if (!open(i) || len === last) continue;
        any = true;
        groups.at(-1).push(i);
        push({ kind: "put", at: i, back: undone, used: used | (1 << i), room: room - len });
        undone = false;
        if (go(used | (1 << i), i + 1, room - len)) return true;
        groups.at(-1).pop(); undone = true;
        if (len === room) break;
        last = len;
      }
      if (range(n).some((i) => i >= Math.max(from, n - known) && open(i))) { hits++; push({ kind: "hit", used, room, known }); } else if (!any) push({ kind: "stuck", used, room });
      failed.set(used, Math.max(known, n - from));
      return false;
    };
    const ok = s[0].v <= side && go(0, 0, 0);
    return { s, side, out, ok, count, hits, failed: [...failed], groups };
  }

  /** Nezavisno od scena: svi mogući zbirovi četiri strane, uređeni, bez prelaska četvrtine. */
  function possible(sticks) {
    const side = sideOf(sticks);
    if (side % 1) return false;
    let states = new Set(["0,0,0,0"]);
    for (const v of sticks) states = new Set([...states].flatMap((t) => { const a = t.split(",").map(Number); return range(4).map((i) => a.map((x, k) => (k === i ? x + v : x))).filter((b) => Math.max(...b) <= side).map((b) => b.sort((x, y) => x - y).join()); }));
    return states.size > 0;
  }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, big = 18) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: big });
  /** Štapići u redu: u polju je dužina, a ispod slovo. */
  const row = (items, look) => items.map((x, i) => mark.cell("s" + x.id, (W - items.length * 62 + 14) / 2 + i * 62, 14, 48, 34, x.v, { size: 18, state: look(i, x), sub: x.id }));
  /** Četiri strane kao trake, a svaki štapić u njima širok koliko je dugačak. */
  function bars(items, side, groups, look, y = 96) {
    const u = Math.min(40, 430 / side), x0 = 160;
    return range(4).flatMap((g) => {
      const parts = groups[g] ?? [], top = y + g * 40, left = side - sum(parts.map((i) => items[i].v));
      let at = 0;
      return [label("n" + g, 60, top + 21, `${g + 1}. strana`), mark.cell("box" + g, x0 - 2, top - 2, side * u + 2, 34, "", { state: "ghost" }),
        ...parts.map((i) => { const x = x0 + at * u; at += items[i].v; return mark.cell("b" + items[i].id, x, top, items[i].v * u - 2, 30, items[i].v, { size: 16, state: look(i, g), over: true }); }),
        label("r" + g, x0 + side * u + 14, top + 21, left ? `fali ${left}` : "puna")];
    });
  }
  /** Pravi kvadrat od četiri grupe štapića. */
  function square(items, side, groups) {
    const L = 168, T = 26, x0 = (W - L) / 2, y0 = 124, u = L / side;
    return groups.flatMap((parts, g) => {
      let at = 0;
      return parts.map((i) => {
        const v = items[i].v, a = at * u, w = v * u - 2;
        at += v;
        const box = [[x0 + a, y0 - T, w, T - 4], [x0 + L + 4, y0 + a, T - 4, w], [x0 + a, y0 + L + 4, w, T - 4], [x0 - T, y0 + a, T - 4, w]][g];
        return mark.cell("q" + items[i].id, ...box, v, { size: Math.min(15, w + 1), state: "found" });
      });
    });
  }

  /** Zbir koji se ne deli sa četiri: isti kraj za sva rešenja. */
  const uneven = (sticks, hl) => [
    { uneven: 1, hl: ["let total: i32 = matchsticks.iter().sum();"], say: `Zbir svih dužina je ${sum(sticks)}. Kvadrat ima četiri jednake strane, pa zbir mora da se deli sa 4.` },
    { uneven: 2, done: true, answer: false, hl: [hl], say: `${sum(sticks)} se ne deli sa 4, pa je odgovor <b>ne može</b>. Traženje i ne počinje.` },
  ];
  const drawUneven = (f, sticks) => [...row(named(sticks), () => (f.done ? "dim" : "idle")), center("d", 130, f.done ? "odgovor: ne može" : `zbir: ${sum(sticks)}`, f.done ? 22 : 18)];
  const verdictText = (ok) => `odgovor: ${ok ? "može" : "ne može"}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Četiri jednake strane od svih štapića", height: 350,
    lead: "Dati su štapići raznih dužina. Može li od njih da se složi <b>kvadrat</b>? Štapići se nastavljaju jedan na drugi, ne smeju da se lome, i <b>svaki</b> mora da se upotrebi.",
    frames({ sticks }) {
      const items = down(sticks), total = sum(sticks), side = total / 4, f = [];
      f.push({ say: `Broj štapića je ${sticks.length}. U polju je dužina, a slovo ispod služi da se razlikuju štapići iste dužine.` });
      if (side % 1) { f.push({ total: true, done: true, answer: false, say: `Zbir je ${total}, i ne deli se sa 4. Strana bi morala da ima dužinu ${String(side).replace(".", ",")}, a sve dužine su celi brojevi. Odgovor je <b>ne može</b>.` }); return f; }
      f.push({ total: true, say: `Zbir je ${total}, pa svaka strana mora da ima tačno ${total} : 4 = <b>${side}</b>. Dužina strane se, dakle, ne bira.` });
      if (items[0].v > side) { f.push({ total: true, done: true, answer: false, say: `Štapić ${items[0].id} ima dužinu ${items[0].v}, duži je od cele strane, a ne sme da se prelomi. Odgovor je <b>ne može</b>.` }); return f; }
      const first = [[], [], [], []], room = Array(4).fill(side);
      let stuck = -1;
      items.forEach((x, i) => { const g = room.findIndex((r) => r >= x.v); if (g < 0) { if (stuck < 0) stuck = i; } else if (stuck < 0) { room[g] -= x.v; first[g].push(i); } });
      const { ok, out } = placing(sticks);
      if (stuck >= 0) f.push({ total: true, groups: first, stuck, say: `Prva pomisao: od najdužeg, svaki na prvu stranu na koju staje. Štapić ${items[stuck].id}, dužine ${items[stuck].v}, na kraju ne staje nigde. Ukupno mesta ima dovoljno, ali je rasuto po stranama. ${ok ? "To ipak ne znači da kvadrat ne postoji." : "To samo po sebi još nije dokaz da kvadrat ne postoji."}` });
      if (ok) {
        const end = out.at(-1).on, groups = range(4).map((g) => range(items.length).filter((i) => end[i] === g));
        f.push({ total: true, groups, good: true, say: `${stuck >= 0 ? "Drugačiji raspored uspeva" : "Štapići se raspodele"}: ${groups.map((g) => g.map((i) => items[i].v).join(" + ")).join("; ")}. Svaka strana ima ${side}.` });
        f.push({ total: true, groups, square: true, done: true, answer: true, say: "Odgovor je <b>može</b>. Traži se samo da ili ne. Redosled štapića na strani nije važan, kao ni to koja je strana koja." });
      } else f.push({ total: true, done: true, answer: false, say: `Odgovor je <b>ne može</b>: nijedan raspored ne daje četiri strane po ${side}, iako se zbir deli sa 4 i nijedan štapić nije predugačak. Ta dva uslova su potrebna, ali nisu dovoljna.` });
      return f;
    },
    draw(f, { sticks }) {
      const items = down(sticks), side = sideOf(sticks), m = [];
      if (f.square) return [...square(items, side, f.groups), center("e", 218, `strana ${side}`, 16), center("d", 336, verdictText(true), 22)];
      m.push(...row(items, (i) => (i === f.stuck ? "compare" : f.done ? "dim" : "idle")));
      if (f.groups) m.push(...bars(items, side, f.groups, () => (f.good ? "found" : "seen")));
      if (f.done) m.push(center("d", 200, verdictText(f.answer), 22));
      else if (f.total) m.push(center("d", f.groups ? 300 : 130, `zbir ${sum(sticks)}, strana ${side}`));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Od 1, 1, 2, 2 i 2 može: strane su 2, 2, 2 i 1 + 1. Od 3, 3, 3, 3 i 4 ne može: zbir je 16, strana bi bila 4, a trojka nema čime da se dopuni. Štapića ima od 1 do 15, a dužine su od 1 do 100 miliona.</p>`],
      ["Šta se vidi odmah", `
        <ul><li><b>Zbir se ne deli sa 4.</b> Tada kvadrata nema.</li>
        <li><b>Najduži štapić je duži od strane.</b> Ni tada ga nema. Ovim su pokriveni i ulazi sa manje od četiri štapića: tada je najduži uvek duži od četvrtine zbira.</li></ul>
        <p>Posle toga nema prečice. Podela na jednake grupe je u opštem slučaju težak problem, i svako poznato rešenje u najgorem slučaju raste eksponencijalno sa brojem štapića. Zato ih je najviše 15.</p>`],
      ["Zašto nije dovoljno naći jednu stranu", `
        <p>U zadatku ${problem("0416", "partition_equal_subset_sum", "zadatak", "Partition Equal Subset Sum")} su tražene dve jednake grupe. Tamo je dovoljno naći jednu, jer sve ostalo automatski čini drugu. Ovde to ne važi: kad se nađe jedna strana, od ostatka treba napraviti još tri, a loše izabrana prva može to da onemogući.</p>`],
      ["Zašto tabela po zbiru ne pomaže", `
        <p>U zadatku 416 se pamtilo koji su zbirovi mogući. Dužine su tamo bile do 100. Ovde su do 100 miliona, pa bi tabela po dužini bila ogromna. Zato se umesto zbirova nabrajaju <b>skupovi štapića</b>: njih je najviše 2<sup>15</sup> = 32.768, ma koliko štapići bili dugački.</p>`],
    ],
  };

  // ---------- 1. vraćanje unazad ----------
  const backtracking = {
    id: "vracanje_unazad", tab: "1. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", technique: ["Backtracking", "Pruning", "Skipping duplicates"], title: "Štapić po štapić, na jednu od četiri strane", height: 330,
    time: "O(4ⁿ)", space: "O(n)",
    lead: "Štapići se uzimaju od najdužeg. Svaki se proba na stranama na koje staje, a ako ostali posle toga ne mogu da se smeste, skida se i ide na sledeću. Preskaču se izbori koji su isti kao već proban.",
    pro: "Kad kvadrat postoji, najčešće ga nađe brzo; ne pravi nikakvu tabelu", con: "Kad kvadrata nema, a štapići su slične dužine, proba stotine hiljada rasporeda",
    why: [["Prednost", "Najbliže je onome kako bi se slagalo rukama, i odmah se zna i raspored."], ["Mana", "Isti skup štapića se smešta na mnogo načina, a svaki put se ostatak rešava iznova."]],
    frames({ sticks }) {
      if (sideOf(sticks) % 1) return uneven(sticks, "if total % 4 != 0 {");
      const { s, side, out, ok, count } = placing(sticks), f = [], told = {}, once = (key, t) => (told[key] ? "" : ((told[key] = true), t));
      f.push({ on: s.map(() => -1), room: Array(4).fill(side), count: 0, hl: ["sticks.sort_unstable_by(|a, b| b.cmp(a));"], say: `Od najdužeg: ${s.map((x) => x.v).join(", ")}. Strana je ${side}. Za dugačke ima najmanje mesta, pa se greška vidi ranije nego kad se počne od kratkih.` });
      out.slice(0, SHOWN).forEach((e) => {
        const x = s[e.at];
        if (e.kind === "stuck") { f.push({ ...e, hl: ["if room[i] < len || room[from..i].contains(&room[i]) {"], say: `Štapić ${x.id}, dužine ${x.v}, ne staje ${told.stuck ? "nigde" : "ni na jednu stranu koja dolazi u obzir"}.${once("stuck", " Raspored se odavde ne može završiti, pa se poslednji izbor povlači.")}` }); return; }
        const r = e.room[e.i], where = `${e.i + 1}. stranu`;
        f.push({ ...e, hl: e.back ? ["room[i] += len;", "room[i] -= len;"] : ["room[i] -= len;"], say: `${e.back ? `Povratak: ${x.id} (${x.v}) sada ide na ${where}` : `${x.id} (${x.v}) ide na ${where}`}, ${r ? `kojoj ${plural(r, "fali", "fale", "fali")} još ${r}` : "i ona je puna"}.${e.twins ? once("twin", " Strane kojima fali isto toliko su međusobno jednake, pa se od njih proba samo prva.") : ""}${e.same ? once("same", ` Prethodni štapić je iste dužine. Zato ovaj ne ide na stranu pre njegove: zamena dva jednaka štapića ne daje nov raspored.`) : ""}` });
      });
      const more = out.length - SHOWN;
      f.push({ ...(ok ? out.at(-1) : { on: s.map(() => -1), room: Array(4).fill(side) }), kind: "end", count, done: true, answer: ok, hl: [ok ? "let Some(&len) = sticks.get(at) else {" : "place(&sticks, 0, &mut [total / 4; 4], 0)"], say: `${more > 0 ? `Još ${more} ${plural(more, "korak nije prikazan", "koraka nisu prikazana", "koraka nije prikazano")}. ` : ""}${ok ? `Svi štapići su smešteni, a zbir je tačno četiri strane, pa su sve pune. Odgovor je <b>može</b>, posle ${calls(count)}.` : `Svi izbori su isprobani, i nijedan nije uspeo. Odgovor je <b>ne može</b>, posle ${calls(count)}.`}` });
      return f;
    },
    draw(f, { sticks }) {
      if (f.uneven) return drawUneven(f, sticks);
      const s = down(sticks), side = sideOf(sticks), groups = range(4).map((g) => range(s.length).filter((i) => f.on[i] === g));
      return [
        ...row(s, (i) => (f.done ? (f.answer ? "found" : "dim") : i === f.at ? (f.kind === "stuck" ? "compare" : "active") : f.on[i] >= 0 ? "seen" : "idle")),
        ...bars(s, side, groups, (i) => (f.done ? "found" : i === f.at ? "active" : "seen")),
        label("k", 20, 306, `poziva: ${f.count}`),
        center("d", 306, f.done ? verdictText(f.answer) : f.kind === "stuck" ? "ne staje, nazad" : `strana je ${side}`, f.done ? 22 : 18),
      ];
    },
    article: [
      ["Ideja", `
        <p>Za svaki štapić postoje četiri mogućnosti, po jedna za svaku stranu. ${concept("vracanje-unazad", "Vraćanje unazad")} ih obilazi redom, i čim neka ne vodi do kraja, vraća se i proba sledeću.</p>`],
      ["Zašto je dovoljno da svi stanu", `
        <p>Zbir svih štapića je tačno četiri strane. Ako su svi smešteni, a nijedna strana nije prekoračena, nijedna ne može ni da bude kraća: ono što bi njoj falilo, negde bi bilo viška. Zato na kraju nema posebne provere.</p>`],
      ["Jednake strane", `
        <p>Dve strane kojima fali isto toliko se ni po čemu važnom ne razlikuju. Ako štapić na jednoj nije uspeo, neće ni na drugoj: svaki raspored bi mogao da se prepiše tako da te dve strane zamene uloge. Na početku su sve četiri prazne, pa najduži štapić uvek ide na prvu. To je ${concept("simetrija", "simetrija")}, i ona sama smanji posao do 24 puta.</p>`],
      ["Jednaki štapići", `
        <p>Ako su štapići C i D iste dužine, raspored „C na drugoj, D na trećoj“ je isti kao obrnut. Zato svaki sledeći iz grupe jednakih ne sme na stranu <b>pre</b> one na kojoj je prethodni. Svaka raspodela te grupe može da se zapiše tim redom, pa se ništa ne gubi. Vidi ${concept("preskakanje-duplikata", "Skipping duplicates")}.</p>`],
      ["Najgori ulaz, nađen merenjem", `
        <p>Kad kvadrat postoji, postupak obično stane brzo. Teško je kad ga <b>nema</b>. Najgori ulaz je tražen programom: polazi se od slučajnih 15 štapića bez rešenja, menja se po jedan ili dva, i zadržava se svaka izmena koja poveća broj poziva.</p>
        <p>Tako je nađen ulaz sa 330.426 poziva: trinaest štapića dužine od 149 do 176, i još dva, od 300 i 308. Strana je 659. Uz 308 fali 351, a dva kraća daju najviše 341, dok su tri uvek previše. Ta strana, dakle, ne može da se dopuni. Ovo rešenje to ne primeti: ono pita samo <b>gde staje sledeći</b> štapić, pa ostale razmešta na sve načine. To je najgori <b>nađeni</b> ulaz; nije dokazano da goreg nema.</p>`],
      ["Složenost", `
        <p>Neka je n broj štapića. <b>Vreme, O(4ⁿ)</b> kao gornja granica; za 15 je to oko milijardu, a preskakanje jednakih strana to dosta smanji. <b>Memorija, O(n)</b> za dubinu rekurzije.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("let-else", "let else")} uz ${code("get")} spaja dve stvari: uzmi štapić, ili završi ako ih više nema.</li>
        <li>Četiri strane su niz ${code("[i32; 4]")}, bez zauzimanja memorije. Menja se u mestu, i posle povratka se vraća na staro.</li>
        <li>Najveći zbir je 15 puta 100 miliona, dakle 1,5 milijardi, i još staje u ${code("i32")}.</li></ul>`],
    ],
  };

  // ---------- 2. tabela po skupovima ----------
  const table = {
    id: "podskupovi", tab: "2. Tabela po skupovima", name: "Tabela po skupovima", file: "subset_table", technique: ["Bitmask", "Bitmask DP", "Dynamic programming"], title: "Za svaki skup štapića jedan broj", height: 402,
    time: "O(n · 2ⁿ)", space: "O(2ⁿ)",
    lead: "Strane se pune redom, jedna po jedna. Za svaki <b>skup</b> iskorišćenih štapića se pamti samo koliko je dugačka započeta strana, ili da se do tog skupa ne može stići. Kako su štapići raspoređeni ne mora da se pamti.",
    pro: "Posao ima čvrstu granicu za svaki ulaz: najviše 15 · 32.768 koraka", con: "Ne prekida se ranije: tabela se popunjava cela i kad je kvadrat očigledan",
    why: [["Prednost", "Kratak kod bez rekurzije, a najgori slučaj je poznat unapred."], ["Mana", "Obilazi i skupove koji ničemu ne vode. Za mnogo sitnih štapića su dostižni skoro svi."]],
    frames({ sticks }) {
      if (sideOf(sticks) % 1) return uneven(sticks, "if total % 4 != 0 {");
      const items = named(sticks), side = sideOf(sticks), n = items.length, all = (1 << n) - 1, built = Array(all + 1).fill(-1), f = [], told = {}, once = (key, t) => (told[key] ? "" : ((told[key] = true), t));
      built[0] = 0;
      f.push({ built: [...built], seen: 0, hl: ["built[0] = 0;"], say: `Svako polje je jedan skup, a njih je 2 na ${n}, dakle ${all + 1}. Prvo je prazan skup: nijedan štapić nije iskorišćen, a započeta strana ima dužinu 0.` });
      const step = (set) => {
        const news = [], again = [];
        if (built[set] < 0) return { news, again };
        items.forEach((x, i) => { if (!((set >> i) & 1) && built[set] + x.v <= side) { const to = set | (1 << i); (built[to] < 0 ? news : again).push(to); built[to] = (built[set] + x.v) % side; } });
        return { news, again };
      };
      const detail = Math.min(4, all);
      for (let set = 0; set < detail; set++) {
        const done = built[set], { news, again } = step(set);
        const who = `Skup ${letters(items, set)}`;
        const say = done < 0 ? `${who}: do njega se nije stiglo, jer bi štapići prešli kraj strane kojim god redom. Preskače se.`
          : set === 0 ? `Iz praznog skupa se dodaje po jedan štapić${news.length < n ? " koji nije duži od strane" : ""}. ${news.length ? `Svaki daje nov skup, a u polju je dužina započete strane.${inSet(items, news.reduce((a, b) => a | b, 0)).some((x) => x.v === side) ? ` Štapić od ${side} odmah napuni celu, pa tu piše 0: sledeći počinje novu.` : ""}` : "Nijedan ne staje."}`
          : `${who}: započeta strana ima ${done}. ${news.length ? `Do pune fali ${side - done}, pa ${plural(news.length, "nastaje", "nastaju", "nastaje")} ${news.length} ${plural(news.length, "nov skup", "nova skupa", "novih skupova")}.` : "Nijedan nov skup."}${again.length ? ` ${once("again", `Skup ${letters(items, again[0])} je već bio upisan preko drugog štapića, i dobija <b>isti</b> broj. Uvek je tako: taj broj zavisi samo od zbira skupa.`)}` : ""}`;
        f.push({ built: [...built], set, news, seen: set + 1, hl: done < 0 ? ["if done < 0 {"] : ["built[set | 1 << i] = (done + len) % side;"], say });
      }
      for (let k = 2; k < n; k++) {
        const start = 1 << k, end = Math.min(all, 2 * start), before = [...built];
        for (let set = start; set < end; set++) step(set);
        const news = range(all + 1).filter((t) => before[t] < 0 && built[t] >= 0);
        f.push({ built: [...built], news, seen: end, hl: ["for set in 0..all {"], say: `${once("block", "Dalje isto, po grupama. ")}Obrađeni su i svi skupovi u kojima je ${items[k].id} poslednji štapić po slovu. ${news.length ? `Novih dostižnih: ${news.length}.` : "Ništa novo nije dostignuto."}${once("order", " Svaki korak vodi u veći broj, jer se bit samo dodaje. Zato je polje gotovo pre nego što dođe na red.")}` });
      }
      const ok = built[all] === 0, reached = built.filter((x) => x >= 0).length;
      f.push({ built: [...built], seen: all, done: true, answer: ok, hl: ["built[all] == 0"], say: ok ? `Poslednje polje je skup svih štapića, i do njega se stiglo. Odgovor je <b>može</b>. Dostižno je ${reached} od ${all + 1} skupova.` : `Poslednje polje, skup svih štapića, ostalo je prazno. Odgovor je <b>ne može</b>. Dostižno je ${reached} od ${all + 1} skupova.` });
      return f;
    },
    draw(f, { sticks }) {
      if (f.uneven) return drawUneven(f, sticks);
      const items = named(sticks), n = items.length, low = Math.min(5, n), cols = 1 << low, rows = 1 << (n - low), h = rows > 16 ? 8 : rows > 8 ? 15 : 24, x0 = (W - cols * 22) / 2, y0 = 100, all = (1 << n) - 1, news = new Set(f.news ?? []);
      const m = row(items, (i) => (f.set != null && (f.set >> i) & 1 ? "active" : f.done ? (f.answer ? "found" : "dim") : "idle"));
      f.built.forEach((v, t) => m.push(mark.cell("t" + t, x0 + (t % cols) * 22, y0 + Math.floor(t / cols) * h, 20, h - 2, v < 0 || rows > 16 ? "" : v, { size: rows > 8 ? 10 : 13, state: f.done && t === all ? (f.answer ? "found" : "compare") : t === f.set ? "active" : news.has(t) ? "found" : v < 0 ? "ghost" : "seen" })));
      m.push(label("h", W / 2, 88, `polje: skup štapića; ${rows > 16 ? "dostižni su popunjeni" : "broj u njemu: dužina započete strane"}, a strana je ${sideOf(sticks)}`, { size: 13, anchor: "middle" }));
      m.push(center("d", 384, f.done ? verdictText(f.answer) : f.set != null ? `skup ${letters(items, f.set)}` : `obrađeno skupova: ${f.seen}`, f.done ? 22 : 18));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Zamisli da se strane pune jedna po jedna: sledeća počinje tek kad je prethodna puna. Tada u svakom trenutku postoji najviše jedna započeta strana. Skup iskorišćenih štapića je ${concept("bitmaska", "bitmaska")}, i za svaki od 2ⁿ skupova se zapiše jedan broj. To je ${concept("dp-nad-podskupovima", "Bitmask DP")}.</p>`],
      ["Zašto je dovoljan samo skup", `
        <p>Izgleda da nešto nedostaje: isti skup može da se rasporedi po stranama na mnogo načina, a mi ne znamo na koji. Evo zašto to nije važno.</p>
        <p>Neka je S zbir skupa, a L dužina strane. Strane se pune redom i nijedna se ne prelazi, pa je sve što je iskorišćeno raspoređeno na nekoliko punih strana i jednu započetu. Kad je k punih, a u započetoj r, gde je r manje od L, važi S = k · L + r. Deljenje sa ostatkom ima samo jedno takvo rešenje: <b>k je količnik, a r ostatak</b> pri deljenju S sa L. Oba broja, dakle, slede iz samog skupa.</p>
        <p>A šta može dalje? To zavisi od tri stvari: koji su štapići ostali, koliko je započeta strana dugačka i koliko praznih strana ima. Prvo je dopuna skupa, a drugo i treće su r i 4 − k. Koji štapići leže na punim stranama ne menja ništa. Zato dva različita rasporeda istog skupa imaju potpuno isti nastavak, i dovoljno je zapamtiti jedan bit: može li se do skupa uopšte stići.</p>`],
      ["Zašto redosled punjenja nije ograničenje", `
        <p>Svaki gotov kvadrat može da se složi i ovako: uzmi štapiće prve strane, pa druge, treće i četvrte. Pri tome nijedna strana nije prekoračena, pa tabela taj put sigurno nađe. Obrnuto, put koji stigne do punog skupa ima zbir 4 · L, dakle četiri pune strane.</p>`],
      ["Zašto se obilazi redom po broju", `
        <p>Dodavanje štapića dodaje bit, pa je nov skup uvek veći broj. Kad petlja stigne do nekog skupa, svi manji su obrađeni, a samo oni mogu da vode u njega.</p>`],
      ["Šta tačno piše u polju", `
        <p>Ostatak S pri deljenju sa L bi mogao da se izračuna i iz zbira. Ono što se ne vidi iz zbira je da li postoji redosled bez prelaska strane, i to kaže vrednost −1. Na primer, za stranu 9 skup od dužina 4, 4 i 3 ima zbir 11, pa bi ostatak bio 2, ali se nikojim redom ne dobija tačno 9, i skup je nedostižan.</p>`],
      ["Složenost", `
        <p>Neka je n broj štapića. <b>Vreme, O(n · 2ⁿ)</b>: za 15 štapića najviše 491.520 koraka, bez obzira na dužine. <b>Memorija, O(2ⁿ)</b>: 32.768 brojeva, 128 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("set | 1 << i")} se čita kao ${code("set | (1 << i)")}: ${concept("pomeranje-bitova", "pomeranje")} vezuje jače od ${code("|")}. A ${code("set >> i & 1 == 0")} je ${code("((set >> i) & 1) == 0")}, za razliku od jezika C.</li>
        <li>${code("vec![-1; all + 1]")}: tip ${code("i32")} se zaključuje iz sabiranja sa dužinama.</li></ul>`],
    ],
  };

  // ---------- 3. polovine ----------
  const LIMIT = 12, COLS = 6, CHIPS = 30;
  const halves = {
    id: "polovine", tab: "3. Strane, pa polovine", name: "Strane, pa polovine", file: "halves", technique: ["Bitmask", "Complement lookup"], title: "Prvo sve moguće strane, pa dve i dve", height: 360,
    time: "O(2ⁿ + s²)", space: "O(2ⁿ)",
    lead: "Kvadrat su dve polovine, a svaka polovina dve strane. Zato se prvo nađu <b>svi</b> skupovi sa zbirom jednakim strani. Zatim se spajaju po dva bez zajedničkih štapića. Kad su i spoj i sve što je van njega polovine, kvadrat je složen.",
    pro: "Bez rekurzije i bez redosleda punjenja; brže od tabele po skupovima u svakom merenom rasporedu od 12 i 15 štapića", con: "Zbir se računa za svaki skup, i ideja važi samo za četiri strane",
    why: [["Prednost", "Kad je mogućih strana malo, spajanja gotovo da i nema."], ["Mana", "Za tri ili pet jednakih grupa ovako ne može: tabela po skupovima radi za svaki broj."]],
    frames({ sticks }) {
      if (sideOf(sticks) % 1) return uneven(sticks, "if total % 4 != 0 {");
      const items = named(sticks), side = sideOf(sticks), all = (1 << items.length) - 1, sides = [], half = new Map(), f = [], told = {}, once = (key, t) => (told[key] ? "" : ((told[key] = true), t));
      const name = (set) => letters(items, set), lens = (set) => inSet(items, set).map((x) => x.v).join(" + ");
      f.push({ sides: [], halves: 0, hl: ["let mut sides: Vec<usize> = Vec::new();"], say: `Obilaze se svi skupovi, njih ${all + 1}, redom po broju. Traže se oni sa zbirom ${side}: samo oni mogu da budu strana.` });
      let win = null, skipped = 0;
      for (let set = 1; set <= all && !win; set++) {
        if (sum(inSet(items, set).map((x) => x.v)) !== side) continue;
        const free = sides.filter((o) => !(o & set)), fresh = [];
        for (const o of free) {
          const two = o | set;
          if (!half.has(two)) fresh.push(two);
          half.set(two, [o, set]);
          if (half.has(all ^ two)) { win = [o, set, ...half.get(all ^ two)]; break; }
        }
        sides.push(set);
        if (sides.length > LIMIT && !win) { skipped++; continue; }
        f.push({ sides: [...sides], now: set, free, halves: half.size, hl: win ? ["if half[all ^ two] {"] : free.length ? ["half[two] = true;"] : ["sides.push(set);"], say: `${skipped ? `Još ${skipped} ${plural(skipped, "moguća strana nije prikazana", "moguće strane nisu prikazane", "mogućih strana nije prikazano")} pojedinačno. ` : ""}${name(set)}: ${lens(set)} = ${side}, moguća strana. ${!free.length ? (sides.length > 1 ? "Sa svakom ranijom ima zajednički štapić, pa se ne spaja ni sa jednom." : "Prva je, pa još nema sa čim da se spoji.") : `Bez zajedničkih štapića ${plural(free.length, "je", "su", "je")} ${free.length} ${plural(free.length, "ranija", "ranije", "ranijih")}: ${list(free.slice(0, 5).map(name))}${free.length > 5 ? " i druge" : ""}. ${win ? `Spoj sa ${name(win[0])} je polovina, a sve van njega je polovina koja je <b>već nađena</b>.` : `${once("half", "Svaki takav par je polovina kvadrata. ")}${fresh.length ? `Novih polovina: ${fresh.length}.` : "Te polovine su već poznate, od drugih strana."}`}`}` });
        skipped = 0;
      }
      const end = skipped ? `Još ${skipped} ${plural(skipped, "moguća strana nije prikazana", "moguće strane nisu prikazane", "mogućih strana nije prikazano")} pojedinačno. ` : "";
      f.push({ sides: [...sides], win, halves: half.size, done: true, answer: !!win, hl: [win ? "return true;" : "for set in 1..=all {"], say: win ? `Četiri strane su ${list(win.map(name))}, svaki štapić je u tačno jednoj, i odgovor je <b>može</b>.` : `${end}Svi skupovi su pregledani. Mogućih strana je ${sides.length}, a polovina ${half.size}. ${half.size ? "Nijedna nema drugu polovinu od preostalih štapića" : "Bez ijedne polovine nema ni kvadrata"}. Odgovor je <b>ne može</b>.` });
      return f;
    },
    draw(f, { sticks }) {
      if (f.uneven) return drawUneven(f, sticks);
      const items = named(sticks), four = f.win ? f.sides.filter((x) => f.win.includes(x)) : [];
      const shown = f.sides.length <= CHIPS ? f.sides : [...four, ...f.sides.filter((x) => !four.includes(x))].slice(0, CHIPS);
      const m = row(items, (i) => (f.now && (f.now >> i) & 1 ? "active" : f.done ? (f.answer ? "found" : "dim") : "idle"));
      m.push(label("h", 38, 96, `moguće strane: ${f.sides.length}${f.sides.length > CHIPS ? `, prikazano ${CHIPS}` : ""}`), label("p", W - 38, 96, `polovina: ${f.halves}`, { anchor: "end" }));
      shown.forEach((set, i) => m.push(mark.cell("c" + set, 38 + (i % COLS) * 116, 108 + Math.floor(i / COLS) * 38, 104, 30, letters(items, set), { size: 15, state: f.done ? (four.includes(set) ? "found" : "dim") : set === f.now ? "active" : f.free?.includes(set) ? "compare" : "seen" })));
      m.push(center("d", 334, f.done ? verdictText(f.answer) : f.now ? `nova moguća strana: ${letters(items, f.now)}` : `traži se zbir ${sideOf(sticks)}`, f.done ? 22 : 18));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto da se kvadrat gradi štapić po štapić, gradi se od većih delova. Moguća strana je svaki skup sa zbirom L. Par takvih skupova bez zajedničkih štapića je polovina. Dve polovine koje zajedno imaju sve štapiće su kvadrat.</p>`],
      ["Zašto je tačno", `
        <p>Ako kvadrat postoji, njegove četiri strane su među nađenim skupovima. Poslednja od njih na koju petlja naiđe spaja se sa nekom od ostalih, a preostale dve su tada već spojene u drugu polovinu. Zato je provera komplementa sigurno uspešna, najkasnije u tom trenutku.</p>
        <p>Obrnuto, kad uslov uspe, postoje četiri skupa sa zbirom L, svaki par bez zajedničkih štapića, i to je kvadrat.</p>`],
      ["Zašto se pita za komplement", `
        <p>Kad je polovina poznata, druga polovina nije bilo koja, nego tačno ono što je ostalo: ${code("all ^ two")}. Umesto da se traži među svim polovinama, pročita se jedno polje. To je ${concept("trazenje-dopune", "Complement lookup")}.</p>`],
      ["Zbirovi svih skupova", `
        <p>Zbir skupa je zbir istog skupa bez najnižeg štapića, plus taj štapić. ${code("set & (set - 1)")} je manji broj, pa je njegov zbir već izračunat. Za svaki skup je to jedno sabiranje, a ne do 15. Vidi ${concept("brisanje-najnizeg-bita", "brisanje najnižeg bita")}.</p>`],
      ["Po čemu je drugačije", `
        <p>Tabela po skupovima ide od jednog skupa ka većem, i pita „može li se dovde stići“. Ovde redosled dodavanja ne postoji, a najveći posao, računanje zbirova, ne zavisi od dužina. Cena je što se koristi baš broj četiri, kao dva puta dva.</p>`],
      ["Složenost", `
        <p>Neka je n broj štapića, a s broj mogućih strana. <b>Vreme, O(2ⁿ + s²)</b>. Za slučajne dužine je s malo. Najveće je kad ima mnogo jednakih štapića, a tada se i rešenje često nađe pre kraja. <b>Memorija, O(2ⁿ)</b>: 32.768 zbirova od četiri bajta i isto toliko oznaka od jednog, ukupno 160 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("trailing_zeros")} daje mesto najnižeg štapića u skupu; vidi ${concept("trailing-zeros-i-count-ones", "trailing_zeros and count_ones")}.</li>
        <li>Petlja čita ${code("&sides")}, a nov skup se dodaje tek posle nje. Unutar petlje to Rust ne bi ni dozvolio.</li></ul>`],
    ],
  };

  // ---------- 4. strana po strana, uz pamćenje ----------
  const remembered = {
    id: "pamcenje", tab: "4. Uz pamćenje", name: "Strana po strana, uz pamćenje", file: "remembered", best: true, technique: ["Backtracking", "Bitmask", "Bitmask DP", "Memoization", "Pruning", "Skipping duplicates"], title: "Vraćanje unazad koje isti skup ne rešava dvaput", height: 390,
    time: "O(n · 2ⁿ)", space: "O(2ⁿ)",
    lead: "Spoj prva dva rešenja. Puni se jedna po jedna strana, i svaku počinje <b>najduži slobodan</b> štapić. Kad skup iskorišćenih propadne, to se zapiše. Pošto nastavak zavisi samo od skupa, sledeći put se odmah odustaje.",
    pro: "Staje čim nađe kvadrat, a u najgorem slučaju nema više koraka od tabele po skupovima", con: "Za najviše 15 štapića samo pamćenje retko pomogne, a priprema tabele se plaća uvek",
    why: [["Zašto je izabrano", "Jedino spaja čvrstu granicu, n · 2ⁿ, sa ranim prekidom. Ulaz koji je najteži za vraćanje unazad ovde je lak."], ["Kada gubi", "Na nekim ulazima je obično vraćanje unazad brže, jer nema tabelu, ili zato što mu drugi redosled proba više odgovara."]],
    frames({ sticks }) {
      if (sideOf(sticks) % 1) return uneven(sticks, "if total % 4 != 0 || sticks[0] > side {");
      const { s, side, out, ok, count, hits, failed, groups } = filling(sticks), f = [], told = {}, once = (key, t) => (told[key] ? "" : ((told[key] = true), t));
      f.push({ groups: [], failed: [], count: 0, hl: ["sticks.sort_unstable_by(|a, b| b.cmp(a));"], say: `Od najdužeg: ${s.map((x) => x.v).join(", ")}. Strana je ${side}. Ovoga puta se ne pita „gde ide ovaj štapić“, nego „čime se dopunjava ova strana“.` });
      if (s[0].v > side) { f.push({ groups: [], failed: [], count: 0, done: true, answer: false, hl: ["if total % 4 != 0 || sticks[0] > side {"], say: `Štapić ${s[0].id} ima ${s[0].v}, duži je od strane, i ne sme da se prelomi. Odgovor je <b>ne može</b>.` }); return f; }
      out.slice(0, SHOWN).forEach((e) => {
        const x = s[e.at], back = e.back ? `Povratak na ${e.groups.length}. stranu. ` : "";
        if (e.kind === "open") f.push({ ...e, hl: ["return self.fill(used | 1 << first, first + 1, room);"], say: `${back}${e.groups.length}. stranu počinje ${x.id} (${x.v}), najduži slobodan.${once("open", " Negde mora da bude, a strane koje su još prazne su sve jednake. Zato drugi početak ne treba ni probati.")} ${e.room ? `Fali još ${e.room}.` : "Sam je popuni."}` });
        else if (e.kind === "put") f.push({ ...e, hl: ["if self.fill(used | 1 << i, i + 1, room - len) {"], say: `${back}Dodaje se ${x.id} (${x.v}), ${e.room ? `fali još ${e.room}` : "i strana je puna"}.${once("order", " Sledeći za ovu stranu mogu da budu samo štapići posle njega. Tako se isti skup ne slaže više puta, drugim redom.")}` });
        else if (e.kind === "hit") f.push({ ...e, hl: ["let known = self.failed[used] as usize;"], say: `Skup ${letters(s, e.used)} je već bio ovde, raspoređen drugačije, i nije uspeo. Fali opet ${e.room}, a ostali su isti štapići, pa bi i ishod bio isti. Nastavak se preskače.` });
        else f.push({ ...e, hl: ["if used >> i & 1 == 1 || len > room || len == last_len {"], say: `Fali ${e.room}, a nijedan slobodan štapić koji je na redu ne staje. ${once("fail", "Neuspeh se zapiše uz skup iskorišćenih, i poslednji štapić se skida.")}` });
      });
      const more = out.length - SHOWN;
      f.push({ groups: ok ? groups : [], failed, hits, count, kind: "end", done: true, answer: ok, hl: [ok ? "if used + 1 == 1 << n {" : ".fill(0, 0, 0)"], say: `${more > 0 ? `Još ${more} ${plural(more, "korak nije prikazan", "koraka nisu prikazana", "koraka nije prikazano")}. ` : ""}${ok ? `Svi štapići su iskorišćeni, a svaka strana je puna. Odgovor je <b>može</b>, posle ${calls(count)}.` : `Isprobano je sve što dolazi u obzir. Odgovor je <b>ne može</b>, posle ${calls(count)}.`} Zapisanih neuspeha: ${failed.length}.${hits ? ` Beleška je ${hits} ${plural(hits, "put", "puta", "puta")} prekinula nastavak.` : ""}` });
      return f;
    },
    draw(f, { sticks }) {
      if (f.uneven) return drawUneven(f, sticks);
      const s = down(sticks), side = sideOf(sticks), used = new Set(f.groups.flat()), stop = f.kind === "hit" || f.kind === "stuck";
      const m = row(s, (i) => (f.done ? (f.answer ? "found" : "dim") : i === f.at ? "active" : used.has(i) ? "seen" : "idle"));
      if (s[0].v <= side) m.push(...bars(s, side, f.groups, (i, g) => (f.done ? "found" : i === f.at ? "active" : stop && g === f.groups.length - 1 ? "compare" : "seen")));
      // Poslednjih šest zapisanih neuspeha; onaj koji je prekinuo nastavak se uvek vidi.
      let notes = f.failed.map(([set]) => set);
      if (f.kind === "hit") notes = [...notes.filter((x) => x !== f.used), f.used];
      notes = notes.slice(-6);
      m.push(label("h", 20, 282, notes.length ? `nije uspelo (skupova: ${f.failed.length})` : "nije uspelo: još ništa"), label("k", W - 20, 282, `poziva: ${f.count}`, { anchor: "end" }));
      notes.forEach((set, i) => m.push(mark.cell("f" + set, 20 + i * 122, 294, 110, 28, letters(s, set), { size: 14, state: f.kind === "hit" && set === f.used ? "compare" : "dim" })));
      m.push(center("d", 366, f.done ? verdictText(f.answer) : f.kind === "hit" ? "već poznato: ne može" : f.kind === "stuck" ? "nema čime da se dopuni, nazad" : `strana je ${side}`, f.done ? 22 : 18));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Vraćanje unazad staje rano, ali isti skup rešava više puta. Tabela svaki skup reši jednom, ali ih obiđe sve. Ovde se obilazi kao u prvom rešenju, a pamti kao u drugom. To je ${concept("memoizacija", "pamćenje rezultata")}, sa skupom iskorišćenih štapića kao ključem.</p>`],
      ["Zašto stranu počinje najduži slobodan", `
        <p>On mora da bude na nekoj od strana koje još nisu počete. Sve su prazne i jednake, pa može da se uzme baš prva. Ako ni tako ne ide, ne ide nikako, i drugi početak se ne proba. Time otpadaju i svi rasporedi koji se razlikuju samo po redosledu strana.</p>`],
      ["Zašto sme da se pamti po skupu", `
        <p>Dokaz je u drugoj sceni, „Tabela po skupovima“: broj punih strana i dužina započete slede iz zbira skupa. Ovde postoji i treći podatak, od kog mesta se nastavlja, jer se strana dopunjava samo štapićima posle poslednjeg dodatog.</p>
        <p>Zato se uz skup pamti koliko je <b>poslednjih</b> štapića već probano. Ako se kasnije stigne sa istim skupom, probaju se samo oni ispred njih. Svako mesto se za svaki skup tako proba najviše jednom, i odatle granica n · 2ⁿ.</p>`],
      ["Kad štapić tačno popuni stranu, a ne uspe", `
        <p>Tada se ne probaju ni kraći umesto njega. Neka fali 5, i neka petica nije uspela. Kad bi uspelo sa 3 + 2, petica bi bila na nekoj kasnijoj strani. Zameni ih: 5 ovamo, 3 + 2 tamo. Obe strane imaju istu dužinu kao pre, pa bi uspelo i sa peticom, a nije. U probnom merenju je ovo pravilo na najtežim nađenim ulazima smanjilo vreme za trećinu do dve petine.</p>`],
      ["Koliko pamćenje stvarno donosi", `
        <p>Za 15 štapića iznenađujuće malo. Program je isprobao sve ulaze do 9 štapića, sa dužinama do 30 i zbirom do 100: beleška nijednom nije prekinula nastavak. Tek među ulazima od 10 štapića ima takvih, i jedan je među primerima na ovoj stranici. Veći deo ubrzanja daju redosled, najduži slobodan na početku strane i pravilo o tačnoj dopuni. Isti kod bez pamćenja je izmeren, i brojke su u poređenju: na većini ulaza je i brži, jer ne priprema tabelu.</p>
        <p>Pamćenje je ovde osiguranje. Bez njega ostaje samo gruba granica O(4ⁿ), a sa njim je najgori slučaj ograničen i za ulaz koji nije pronađen.</p>`],
      ["Najgori nađeni ulaz", `
        <p>Tražen je istim postupkom kao u prvoj sceni. Sa 15 štapića, dužine od 2 do 33, nađeno je najviše 2.951 poziva. Ulaz sa kojim se prvo rešenje muči 330.426 poziva ovde traži 82: strana sa najdužim štapićem, od 308, ne može da se dopuni, a to se ovde proverava prvo.</p>`],
      ["Složenost", `
        <p>Neka je n broj štapića. <b>Vreme, O(n · 2ⁿ)</b>, najviše 491.520 proba za 15 štapića. <b>Memorija, O(2ⁿ)</b>: jedan bajt po skupu, 32 KB, i rekurzija do dubine 20.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Struktura ${code("Search")} drži ono što se kroz rekurziju ne menja, pa funkcija ima tri parametra umesto šest. I ona i ${concept("impl-i-metode", "impl blok")} su unutar glavne funkcije.</li>
        <li>${code("trailing_ones")} daje broj uzastopnih jedinica na kraju, a to je baš mesto prvog slobodnog štapića.</li>
        <li>Tabela počinje nulama, a nula znači „ništa nije probano“. Zato se pamti broj probanih <b>od kraja</b>, a ne mesto od kog je probano: početna vrednost je odmah ispravna.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 473, title: "Matchsticks to Square", difficulty: "Srednje", url: "https://leetcode.com/problems/matchsticks-to-square/",
    meta: {
      date: "2026-12-30",
      card: "izbor-do-zbira",
      summary: "Da li od svih datih štapića, bez lomljenja, može da se složi kvadrat.",
      topics: ["Array", "Dynamic programming", "Subsets"],
      techniques: ["Backtracking", "Bitmask", "Bitmask DP", "Complement lookup", "Dynamic programming", "Memoization", "Pruning", "Skipping duplicates"],
      structures: ["Bitmask", "Vec"],
      rust: ["Bit shifts", "impl and methods", "let else", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "sticks", label: "matchsticks", size: 30 }],
      presets: [
        { label: "Najduži prvo zapadne", values: { sticks: "3, 9, 2, 4, 9, 3, 2, 4" } },
        { label: "LeetCode 1", values: { sticks: "1, 1, 2, 2, 2" } },
        { label: "LeetCode 2", values: { sticks: "3, 3, 3, 3, 4" } },
        { label: "Beleška prekine nastavak", values: { sticks: "11, 10, 10, 10, 9, 2, 1, 1, 1, 1" } },
        { label: "Zbir nije deljiv sa 4", values: { sticks: "3, 3, 4, 4, 1" } },
        { label: "Predugačak štapić", values: { sticks: "1, 1, 2, 8" } },
        { label: "Mnogo jednakih", values: { sticks: "1, 1, 1, 1, 1, 1, 1, 1" } },
      ],
      parse(v) {
        const t = v.sticks.split(/[\s,]+/).filter(Boolean);
        if (!t.length || t.length > MAX_COUNT || t.some((x) => !/^\d{1,2}$/.test(x) || +x < 1)) throw new Error(`matchsticks: za prikaz treba od 1 do ${MAX_COUNT} prirodnih brojeva.`);
        if (sum(t.map(Number)) > 4 * MAX_SIDE) throw new Error(`matchsticks: za prikaz zbir sme da bude najviše ${4 * MAX_SIDE}.`);
        return { sticks: t.map(Number) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_COUNT), most = Math.max(1, Math.floor((4 * MAX_SIDE - 3) / n)), top = 1 + Math.floor(rnd() * Math.min(most, 14));
        const sticks = range(n).map(() => 1 + Math.floor(rnd() * top));
        // većinom ulazi sa zbirom deljivim sa 4, jer su ostali gotovi odmah
        if (rnd() < 0.85) sticks[0] += (4 - (sum(sticks) % 4)) % 4;
        return { sticks };
      },
      valid: ({ sticks }, ans) => ans === possible(sticks),
    },
    scenes: [task, backtracking, table, halves, remembered],
    compare: {
      nLabel: "štapića",
      race: [6, 9, 12, 15],
      layouts: [["yes", "kvadrat postoji"], ["any", "slučajne dužine"], ["near", "najteže nađeno za prvo rešenje"], ["spread", "najteže nađeno za izabrano"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K; svaki poziv dobija druge štapiće, a sat se čita oko cele serije. „Kvadrat postoji“ su četiri strane od 100, isečene na slučajnim mestima. Slučajne dužine su od 1 do 100, uz zbir deljiv sa 4. Dva najteža rasporeda su nađena unapred, penjanjem po broju poziva, posebno za svaki broj štapića; pri svakom pozivu se izmešaju i pomnože slučajnim brojem, što broj koraka ne menja. U njima kvadrata nema.",
      verdictTitle: "Izabrano: strana po strana, uz pamćenje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const y = at("yes", 15), a = at("any", 15), w = at("near", 15), z = at("spread", 15), names = { backtracking: "vraćanje unazad", subset_table: "tabela po skupovima", halves: "strane, pa polovine" }, where = { yes: "kvadrat postoji", any: "slučajne dužine", near: "najteže za prvo", spread: "najteže za izabrano" };
        const loses = Object.keys(where).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.remembered * 0.9).map((k) => `${names[k]}, ${where[l]}, n = ${r.n}: ${t(r[k])} prema ${t(r.remembered)}`)));
        const worst = (k) => Math.max(...Object.keys(where).map((l) => at(l, 15)[k]));
        return `<p>Granica O(n · 2ⁿ) važi za svaki ulaz, a rani prekid ostaje. Za 15 štapića je najduže izmereno vreme ${t(worst("remembered"))}. Kod vraćanja unazad je ${t(worst("backtracking"))}, kod tabele po skupovima ${t(worst("subset_table"))}, a kod polovina ${t(worst("halves"))}.</p>
        <ul><li><b>Zašto ne obično vraćanje unazad:</b> na svom najtežem nađenom ulazu od 15 štapića traje ${t(w.backtracking)}, a izabrano na istom ${t(w.remembered)}. Na slučajnim dužinama je ${t(a.backtracking)} prema ${t(a.remembered)}.</li>
        <li><b>Zašto ne tabela po skupovima:</b> ista granica, ali bez ranog prekida: ${t(y.subset_table)} i kad kvadrat postoji, prema ${t(y.remembered)}. Kad i u njoj svaku stranu počinje prvi slobodan štapić, traje ${t(y.table_first)}.</li>
        <li><b>Zašto ne polovine:</b> zbir svakog skupa se računa skoro uvek, pa je za 15 štapića između ${t(Math.min(...Object.keys(where).map((l) => at(l, 15).halves)))} i ${t(worst("halves"))}, i kad je ulaz lak.</li>
        <li><b>Šta donosi samo pamćenje:</b> isti kod bez njega traje ${t(y.no_memory)}, ${t(a.no_memory)}, ${t(w.no_memory)} i ${t(z.no_memory)} u četiri rasporeda, a sa njim ${t(y.remembered)}, ${t(a.remembered)}, ${t(w.remembered)} i ${t(z.remembered)}. Plaća se priprema tabele, a dobija granica za najgori slučaj.</li>
        <li><b>Gde izabrano gubi za više od 10 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}.</li></ul>`;
      },
      article: [
        ["Od čega zavisi posao", `
          <table><thead><tr><th>rešenje</th><th>teško je kad</th><th>lako je kad</th></tr></thead><tbody>
          <tr><td>vraćanje unazad</td><td>kvadrata nema, a dužine su slične i različite</td><td>kvadrat postoji, ili ima mnogo jednakih štapića</td></tr>
          <tr><td>tabela po skupovima</td><td>ima mnogo sitnih štapića: dostižni su skoro svi skupovi</td><td>štapići su dugi u odnosu na stranu</td></tr>
          <tr><td>strane, pa polovine</td><td>gotovo uvek isto</td><td>kvadrat se nađe u prvim skupovima</td></tr>
          <tr><td>strana po strana, uz pamćenje</td><td>dužine su ravnomerno raspoređene od sitnih do krupnih, a kvadrata nema</td><td>najduži štapići imaju malo načina da se dopune</td></tr></tbody></table>`],
        ["Isto pitanje za k grupa", `
          <p>Broj četiri se u izabranom rešenju pojavljuje samo u deljenju zbira. Za k jednakih grupa se zameni sa k, i sve ostalo važi: i dokaz da je dovoljan skup, i najduži slobodan na početku grupe. Tako se deli teret na jednake kutije, ili poslovi na računare kad svi moraju da završe u istom trenutku.</p>
          <p>U praksi se češće pita koliko <b>najmanje</b> može da ima najopterećenija grupa. To je drugo pitanje: jednaka podela ne mora da postoji, a dobra raspodela uvek postoji.</p>`],
        ["Srodni zadaci", `
          <p>${problem("0416", "partition_equal_subset_sum", "zadatak", "Partition Equal Subset Sum")} su dve grupe umesto četiri, i mnogo više brojeva, ali malih. U zadatku ${problem("0465", "optimal_account_balancing", "redosled", "Optimal Account Balancing")} se traži što više grupa sa zbirom nula, i tamo takođe zbir skupa zamenjuje znanje o rasporedu. Kako se skupovi nabrajaju, pokazuje ${problem("0078", "subsets", "bitmaske", "Subsets")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Isto to bez pamćenja.</b> Izmereno je, a brojke su gore. Nije zasebna scena, jer je razlika jedan niz.</li>
          <li><b>Tabela po skupovima, odozgo.</b> Rekurzija sa pamćenjem koja u svaku stranu dodaje štapiće bilo kojim redom. Ista granica, a više skupova nego kad je red zadat.</li>
          <li><b>Podskupovi preostalih za svaku stranu.</b> Za svaki skup proći sve njegove podskupove sa zbirom L. To je O(3ⁿ), oko 14 miliona za 15 štapića; nije mereno.</li>
          <li><b>Dva susedna jednaka štapića spojiti u jedan.</b> Nije tačno: spojeni bi morali da budu na istoj strani.</li></ul>`],
      ],
    },
  });
})();
