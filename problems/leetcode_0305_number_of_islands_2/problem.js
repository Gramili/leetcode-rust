// Number of Islands II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const isles = (n) => `${n} ${plural(n, "ostrvo", "ostrva", "ostrva")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const spot = ([r, c]) => `(${r}, ${c})`;
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const has = (list, p) => !!list?.some((q) => same(p, q));

  // ---------- račun, nezavisan od scena ----------
  const MAX_M = 4, MAX_N = 6, MAX_K = 10;
  const near = ([a, b], [c, d]) => Math.abs(a - c) + Math.abs(b - d) === 1;
  /** Polja kopna posle prvih `k` dodavanja, bez ponavljanja, redom dodavanja. */
  const landAfter = (ps, k) => ps.slice(0, k).filter((p, i, all) => all.findIndex((q) => same(p, q)) === i);
  /** Ostrva kao grupe polja, redom prvog dodatog polja. */
  function groups(land) {
    const left = [...land], out = [];
    while (left.length) { const g = [left.shift()]; for (const p of g) for (let i = 0; i < left.length;) if (near(p, left[i])) g.push(...left.splice(i, 1)); else i++; out.push(g); }
    return out;
  }
  const bonds = (land) => land.flatMap((p, i) => land.slice(0, i).filter((q) => near(p, q)).map((q) => (q[0] < p[0] || q[1] < p[1] ? [q, p] : [p, q])));

  // ---------- crtanje ----------
  const S = 38, P = 50, X = 80, Y = 40, PANEL = 575;
  const at = ([r, c]) => [X + c * P, Y + r * P];
  /** Mreža. `look(p)` daje { text, state } za polje. */
  function grid({ m, n }, look) {
    const out = [];
    for (let c = 0; c < n; c++) out.push(mark.text("c" + c, at([0, c])[0] + S / 2, Y - 10, c, { anchor: "middle", cls: "label", size: 12 }));
    for (let r = 0; r < m; r++) {
      out.push(mark.text("r" + r, X - 10, at([r, 0])[1] + S / 2 + 4, r, { anchor: "end", cls: "label", size: 12 }));
      for (let c = 0; c < n; c++) { const o = look([r, c]); out.push(mark.cell(`g${r}_${c}`, ...at([r, c]), S, S, o.text ?? "", { size: 16, state: o.state })); }
    }
    return out;
  }
  /** Crtica u razmaku između dva susedna polja. */
  function bond([a, b], state) {
    const [ax, ay] = at(a), [bx, by] = at(b), dr = b[0] - a[0], dc = b[1] - a[1], h = S / 2;
    return mark.link(`b${a}_${b}`, ax + h + dc * h, ay + h + dr * h, bx + h - dc * h, by + h - dr * h, { state });
  }
  const isBond = (list, b) => !!list?.some((x) => (same(x[0], b[0]) && same(x[1], b[1])) || (same(x[0], b[1]) && same(x[1], b[0])));
  const panel = (lines) => lines.map((t, i) => mark.text("p" + i, PANEL, 92 + i * 32, t, { anchor: "middle", cls: i ? "label" : "strong", size: i ? 14 : 20 }));
  /** Dva reda na dnu: polja koja se dodaju i odgovor posle svakog. */
  function log({ ps }, now, answer, y, done) {
    const x = (i) => 128 + i * 60;
    return [mark.text("la", 116, y + 20, "dodaje se", { anchor: "end", cls: "label", size: 14 }), mark.text("lb", 116, y + 58, "ostrva", { anchor: "end", cls: "label", size: 14 }),
      ...ps.map((p, i) => mark.cell("q" + i, x(i), y, 52, 30, `${p[0]},${p[1]}`, { size: 14, state: done ? "seen" : i === now ? "active" : i < now ? "seen" : "idle" })),
      ...ps.map((_, i) => mark.cell("w" + i, x(i), y + 38, 52, 30, answer[i] ?? "", { size: 16, state: answer[i] == null ? "ghost" : done || i === now ? "found" : "seen" }))];
  }
  const BASE = 262, HEIGHT = 340;

  // ---------- zadatak ----------
  const LETTERS = "ABCDEFGHIJKLMNOPQR";
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Novo polje ume i da smanji broj ostrva", height: HEIGHT,
    lead: "Mreža je na početku sva voda. Polja se jedno po jedno pretvaraju u kopno, i posle svakog treba reći koliko je ostrva. Ostrvo je kopno povezano gore, dole, levo ili desno.",
    frames(input) {
      const { ps, m, n } = input, f = [], answer = [];
      f.push({ now: -1, land: [], answer: [], lines: ["ostrva: 0"], say: `Mreža ${m} × ${n}, sva pod vodom. Stiže ${ps.length} ${plural(ps.length, "polje", "polja", "polja")}, jedno po jedno, i posle svakog se upisuje broj ostrva.` });
      let loop = null, saidJoin = false;
      ps.forEach((p, i) => {
        const old = landAfter(ps, i), land = landAfter(ps, i + 1), before = groups(old), after = groups(land);
        answer.push(after.length);
        if (has(old, p)) { f.push({ now: i, land, at: p, answer: [...answer], lines: [`ostrva: ${after.length}`, "već je kopno"], say: `Polje ${spot(p)} je <b>već kopno</b>. Spisak sme da sadrži isto polje dvaput. Ništa se ne menja, ali odgovor mora da se upiše i za njega.` }); return; }
        const around = old.filter((q) => near(p, q)), touched = before.filter((g) => g.some((q) => near(p, q)));
        if (around.length > touched.length && !loop) loop = { i, p, around, touched: touched.length, before: before.length, after: after.length, land };
        let say = `Novo kopno na ${spot(p)}. `;
        if (!touched.length) say += "Nijedan sused nije kopno, pa je to novo ostrvo: plus jedan.";
        else if (touched.length === 1) say += `Dodiruje samo jedno ostrvo i postaje njegov deo. Broj ostaje ${after.length}.`;
        else { say += `Dodiruje ${touched.length} različita ostrva, i sva postaju jedno. ${saidJoin ? "Broj opet pada" : "<b>Kopna je više, a ostrva manje</b>"}: sa ${before.length} na ${after.length}.`; saidJoin = true; }
        f.push({ now: i, land, at: p, with: around, answer: [...answer], lines: [`ostrva: ${after.length}`, touched.length ? `${before.length} + 1 − ${touched.length}` : `${before.length} + 1`], say });
      });
      if (loop) f.push({ now: loop.i, land: loop.land, at: loop.p, with: loop.around, answer: [...answer], lines: [`${loop.before} + 1 − ${loop.around.length} = ${loop.before + 1 - loop.around.length}`, `a tačno je ${loop.after}`], say: `Zamka, u koraku ${loop.i + 1}: oduzeti jedan za <b>svakog suseda</b>. Polje ${spot(loop.p)} je imalo ${loop.around.length} suseda na kopnu, ali ${loop.touched === 1 ? "su svi bili na istom ostrvu" : `na samo ${loop.touched} ostrva`}. Oduzimaju se različita ostrva, a ne susedi.` });
      f.push({ now: ps.length, land: landAfter(ps, ps.length), done: true, answer, lines: [`ostrva: ${answer.at(-1)}`, "odgovor je ceo red"], say: `Odgovor je <b>[${answer.join(", ")}]</b>, po jedan broj za svako dodato polje. Pravilo je svuda isto: plus jedan za novo polje, minus jedan za svako <b>različito</b> ostrvo koje dodirne.` });
      return f;
    },
    draw(f, input) {
      const gs = groups(f.land), hot = (b) => f.at && b.some((p) => same(p, f.at)) && f.with;
      return [...bonds(f.land).map((b) => bond(b, hot(b) ? "active" : "seen")),
        ...grid(input, (p) => { const g = gs.findIndex((x) => has(x, p)); return g < 0 ? { state: "dim", text: "" } : { text: LETTERS[g], state: f.done ? "found" : f.at && same(p, f.at) ? "active" : has(f.with, p) ? "compare" : "seen" }; }),
        ...panel(f.lines), ...log(input, f.now, f.answer, BASE, f.done)];
    },
    article: [
      ["Šta se traži", `
        <p>Primer sa LeetCode-a, mreža 3 × 3:</p>
        <pre>polja:   (0,0) (0,1) (1,2) (2,1)
odgovor:   1     1     2     3</pre>
        <p>Zadatak je nastavak zadatka ${problem("0200", "number_of_islands", "Number of Islands")}. Tamo je mreža gotova i pita se jednom. Ovde se menja, i pita se posle svake promene.</p>`],
      ["Šta jedno polje može da uradi", `
        <p>Novo polje ima najviše četiri suseda, pa dodiruje od nula do četiri ostrva. Pravilo pokriva sve slučajeve odjednom: broj ostrva poraste za jedan, pa se smanji za broj različitih ostrva koja polje dodiruje. Ukupna promena je zato od +1 do −3.</p>
        <p>Sve se dešava oko tog jednog polja. Ostatak mreže se ne menja, i ne bi trebalo da se čita.</p>`],
      ["Pravo pitanje", `
        <p>Koja su ostrva oko novog polja <b>različita</b>? Dva suseda mogu da budu na istom ostrvu, povezana negde daleko, a da se to iz okoline polja uopšte ne vidi. Sva rešenja se razlikuju samo po tome kako odgovaraju na to pitanje.</p>`],
      ["Zamke", `
        <ul><li><b>Ponovljeno polje.</b> Drugi put ne sme da doda ostrvo, ali mora da ostavi svoj broj u odgovoru.</li>
        <li><b>Minus jedan za svakog suseda.</b> Pogrešno čim novo polje zatvori krug.</li>
        <li><b>Kraj reda i početak sledećeg.</b> Ako se polja broje redom, polje iza poslednjeg u redu je prvo u sledećem. U nizu su jedno do drugog, a na mapi nisu.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>m i n su od 1 do 10.000, ali je i proizvod m · n najviše 10.000. Mreža može da bude i jedan jedini red.</li>
        <li>Dodatih polja, k, ima od 1 do 10.000, i sva su u mreži.</li>
        <li>Kao dodatno pitanje se traži rešenje u O(k · log(m · n)).</li></ul>`],
    ],
  };

  // ---------- 1. brojanje ispočetka ----------
  const recount = {
    id: "ispocetka", tab: "1. Brojanje ispočetka", name: "Brojanje ispočetka", file: "recount", technique: ["Brute force", "Flood fill"], title: "Posle svakog polja cela mreža", height: HEIGHT,
    time: "O(k · m · n)", space: "O(m · n)",
    lead: "Posle svakog dodatog polja se pusti gotovo rešenje zadatka 200: mreža se pročita, i svako ostrvo se obiđe i potopi. Ništa se ne pamti od prethodnog brojanja.",
    pro: "Ništa novo ne treba smisliti, i radi i kad kopno opet postane voda", con: "Jedno novo polje, a pregleda se svih m · n",
    why: [["Prednost", "Jedino bi bez izmene radilo i kad bi polja mogla da se uklanjaju."], ["Mana", "Na najvećem ulazu je to 10.000 čitanja mreže od 10.000 polja."]],
    frames(input) {
      const { ps, m, n } = input, f = [], answer = [], all = m * n;
      let work = 0, told = false;
      f.push({ now: -1, land: [], answer: [], lines: ["ostrva: 0", "pregledano: 0"], hl: ["let mut land = vec![false; rows * cols];"], say: `Pamti se samo gde je kopno. Broj ostrva se ne pamti, nego se svaki put računa.` });
      ps.forEach((p, i) => {
        const land = landAfter(ps, i + 1), gs = groups(land), old = has(landAfter(ps, i), p);
        answer.push(gs.length); work += all;
        const again = land.length - (old ? 0 : 1);
        const extra = again && !told ? ` Od toga je ${fields(again)} kopna obiđeno i prošli put, sa istim ishodom.` : "";
        if (again) told = true;
        f.push({ now: i, land, at: p, gs, answer: [...answer], lines: [`ostrva: ${gs.length}`, `pregledano: ${work}`], hl: ["land[position[0] as usize * cols + position[1] as usize] = true;", "let mut dry = land.clone();", "islands += 1;"],
          say: `${old ? `Polje ${spot(p)} je već bilo kopno. Upis ništa ne menja, a brojanje se ipak radi` : `Dodaje se ${spot(p)}, pa se kopija mreže čita od početka`}: svih ${fields(all)}. ${gs.length === 1 ? `Nađeno je jedno ostrvo, veličine ${gs[0].length}.` : `${plural(gs.length, "Nađeno je", "Nađena su", "Nađeno je")} ${isles(gs.length)}, veličine ${join(gs.map((g) => g.length))}.`}${extra}` });
      });
      f.push({ now: ps.length, land: landAfter(ps, ps.length), gs: groups(landAfter(ps, ps.length)), done: true, answer, lines: [`${ps.length} · ${all} = ${work}`, "pregledanih polja"], hl: ["answer.push(islands);"], say: `Odgovor je <b>[${answer.join(", ")}]</b>. Pregledano je ${ps.length} · ${all} = ${work} polja, a promenilo se najviše ${ps.length}.` });
      return f;
    },
    draw: (f, input) => [...bonds(f.land).map((b) => bond(b, "seen")), ...grid(input, (p) => { const g = f.gs?.findIndex((x) => has(x, p)) ?? -1; return g < 0 ? { state: f.now >= 0 && !f.done ? "idle" : "dim" } : { text: g + 1, state: f.done ? "found" : same(p, f.at) ? "active" : "compare" }; }), ...panel(f.lines), ...log(input, f.now, f.answer, BASE, f.done)],
    article: [
      ["Ideja", `
        <p>Zadatak se svede na onaj koji je već rešen: ${concept("popunjavanje-oblasti", "popunjavanje oblasti")} nad trenutnom mrežom, k puta. Brojevi na slici su redni brojevi kojima su ostrva nađena u tom brojanju; u sledećem mogu da budu drugačiji.</p>`],
      ["Zašto je tačno", `
        <p>Svako brojanje kreće od pravog stanja mreže i ne oslanja se ni na šta ranije. Greška iz jednog koraka zato ne može da se prenese u sledeći. To ga čini dobrom proverom za ostala dva rešenja, i u testovima ima baš tu ulogu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · m · n).</b> Najgore je 10.000 dodavanja u mreži od 10.000 polja: sto miliona pregledanih polja, plus obilasci.</p>
        <p><b>Memorija, O(m · n)</b>: mreža, njena kopija i stek.</p>`],
      ["Kada je ipak pravi izbor", `
        <p>Kad se dodaje samo nekoliko polja, ili kad polja mogu i da nestanu. Druga dva rešenja pamte spojena ostrva, a spojeno ne umeju da razdvoje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("land.clone()")} pravi novu kopiju u svakom krugu, jer obilazak potapa polja. ${code("clone_from")} bi ponovo koristio istu memoriju; na redu veličine to ne menja ništa.</li>
        <li>Susedi su niz parova (postoji li, koje je). ${concept("wrapping-add", "wrapping_sub")} sprečava prekid programa za red 0, a vrednost se tada i ne čita.</li></ul>`],
    ],
  };

  // ---------- 2. prepisivanje oznaka ----------
  const around = ({ m, n }, [r, c]) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < m && b < n);
  const relabel = {
    id: "oznake", tab: "2. Prepisivanje oznaka", name: "Prepisivanje oznaka", file: "relabel", technique: [], title: "Manje ostrvo dobija broj većeg", height: HEIGHT,
    time: "O(m · n + k log k)", space: "O(m · n)",
    lead: "Na svakom polju piše broj njegovog ostrva, pa je pitanje „je li to isto ostrvo“ jedno poređenje. Kad se dva spoje, polja manjeg se prepišu na broj većeg.",
    pro: "U svakom trenutku se zna i spisak polja svakog ostrva", con: "Spajanje dira svako polje manjeg ostrva, a svako ostrvo ima svoj spisak",
    why: [["Prednost", "Odmah odgovara i na pitanje koja su polja na istom ostrvu."], ["Mana", "Na velikim ulazima oko dva puta sporije od Union-Find-a, a ponekad i više."]],
    frames(input) {
      const { ps } = input, f = [], answer = [], label = {}, cells = [];
      let count = 0, writes = 0, told = false, saidSame = false;
      const snap = (o) => f.push({ label: { ...label }, count, answer: [...answer], ...o });
      const sizes = () => cells.flatMap((c, i) => (c.length ? [`${i}: ${c.length}`] : [])).slice(0, 5);
      snap({ now: -1, lines: ["ostrva: 0"], hl: ["let mut label = vec![WATER; rows * cols];", "let mut cells: Vec<Vec<u32>> = Vec::new();"], say: "Dve strane istog podatka: za svako polje broj njegovog ostrva, a za svako ostrvo spisak njegovih polja. Oba su na početku prazna." });
      ps.forEach((p, i) => {
        if (label[p] != null) { answer.push(count); snap({ now: i, at: p, lines: [`ostrva: ${count}`, "već je kopno"], hl: ["if label[here] == WATER {"], say: `Na ${spot(p)} već piše broj ${label[p]}, dakle kopno je od ranije. Upisuje se isti odgovor, ${count}.` }); return; }
        label[p] = cells.length; cells.push([p]); count++; writes++;
        const land = around(input, p).filter((q) => label[q] != null);
        if (!land.length) answer.push(count);
        snap({ now: i, at: p, lines: [`ostrva: ${count}`, `novo ostrvo broj ${label[p]}`], hl: ["islands += 1;", "cells.push(vec![here as u32]);"], say: `Polje ${spot(p)} dobija sledeći slobodan broj, ${label[p]}, i zasad je ostrvo za sebe. ${land.length ? "Sad se gledaju susedi." : "Suseda na kopnu nema."}` });
        land.forEach((q, k) => {
          const last = k === land.length - 1;
          if (label[q] === label[p]) { if (last) answer.push(count); snap({ now: i, at: p, other: [q], lines: [`ostrva: ${count}`, `${label[q]} = ${label[p]}: isto ostrvo`], hl: ["if !exists || label[next] == WATER || label[next] == label[here] {"], say: `Na susedu ${spot(q)} piše ${label[q]}, isto kao na novom polju. ${saidSame ? "Bez promene." : "Već su jedno ostrvo, pa ova veza <b>zatvara krug</b> i ništa se ne oduzima."}` }); saidSame = true; return; }
          const a = label[p], b = label[q], [big, small] = cells[a].length < cells[b].length ? [b, a] : [a, b], sa = cells[small].length, sb = cells[big].length, moved = cells[small];
          for (const c of moved) label[c] = big;
          cells[big].push(...moved); cells[small] = []; count--; writes += moved.length;
          if (last) answer.push(count);
          snap({ now: i, at: p, moved, other: [q], lines: [`ostrva: ${count}`, `${small} → ${big}: prepisano ${sa}`, `polja po ostrvu: ${sizes().join(", ")}`], hl: ["let moved = std::mem::take(&mut cells[small]);", "label[cell as usize] = big as u32;", "islands -= 1;"],
            say: `Sused ${spot(q)} je na ostrvu ${b}, a novo polje na ${a}. ${sa === sb ? `Jednako su ${sa === 1 ? "velika, po jedno polje" : `velika, po ${sa}`}, pa ostaje broj onog na kom je novo polje, ${big}.` : `Ostrvo ${small} ima ${fields(sa)}, a ${big} ima ${sb}, pa se prepisuje manje.`}${told ? "" : " <b>Prepisuje se uvek manje</b>, da veliko ostrvo ne bi moralo da se menja posle svakog polja."} Ostrva je jedno manje.` });
          told = true;
        });
      });
      snap({ now: ps.length, done: true, answer, lines: [`ostrva: ${count}`, `upisa oznaka: ${writes}`], hl: ["answer.push(islands);"], say: `Odgovor je <b>[${answer.join(", ")}]</b>. Oznaka je upisana ukupno ${writes} ${plural(writes, "put", "puta", "puta")}, na ${fields(Object.keys(label).length)} kopna.` });
      return f;
    },
    draw(f, input) {
      const land = Object.keys(f.label).map((k) => k.split(",").map(Number));
      return [...bonds(land).map((b) => bond(b, f.other && isBond(f.other.map((q) => [q, f.at]), b) ? "active" : "seen")),
        ...grid(input, (p) => (f.label[p] == null ? { state: "dim" } : { text: f.label[p], state: f.done ? "found" : has(f.moved, p) ? "found" : f.at && same(p, f.at) ? "active" : has(f.other, p) ? "compare" : "seen" })),
        ...panel(f.lines), ...log(input, f.now, f.answer, BASE, f.done)];
    },
    article: [
      ["Ideja", `
        <p>Pitanje „jesu li ova dva suseda na istom ostrvu“ treba da bude jeftino, pa se odgovor drži već napisan: na svakom polju stoji broj ostrva. Skuplje je spajanje, jer brojevi jednog ostrva moraju da se prepišu.</p>`],
      ["Zašto manje u veće", `
        <p>Zamisli jedno ostrvo koje raste polje po polje. Kad bi se svaki put prepisivalo staro ostrvo, a ne novo polje, posao bi bio 1 + 2 + 3 + … , dakle kvadratan. Kad se prepisuje manje, svaki put je to jedno polje.</p>
        <p>U opštem slučaju: kad se neko polje prepiše, prelazi u ostrvo koje je bar dvaput veće od njegovog dotadašnjeg. Ostrvo ne može da ima više od k polja, pa se jedno polje prepiše najviše log₂ k puta. Za 10.000 polja je to najviše 13 puta po polju.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog koraka dva polja imaju isti broj tačno kad su na istom ostrvu. Novo polje dobije broj koji niko nema. Svaka veza ka drugom broju prepiše jedan od njih na drugi, i to svuda, jer se za ostrvo zna ceo spisak polja. Broj ostrva se smanji baš tada, i nikad više.</p>`],
      ["Odnos prema Union-Find-u", `
        <p>Ovo je ista struktura u starijem obliku. Ovde je traženje jedan korak, a spajanje dugačko. Kod ${concept("disjunktni-skupovi", "Union-Find-a")} je spajanje jedan upis, a traženje ide putem od nekoliko koraka. Pravilo „manji pod veći“ je u oba, iz istog razloga.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n + k log k)</b>: priprema mreže, pa prepisivanja. <b>Memorija, O(m · n)</b>: oznake, i spiskovi koji zajedno imaju onoliko brojeva koliko ima kopna.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("mem-take", "mem::take")} izvadi spisak manjeg ostrva i na njegovom mestu ostavi prazan. Bez toga bi u istom trenutku trebalo menjati dva člana niza ${code("cells")}, a to prevodilac ne dozvoljava.</li>
        <li>${concept("extend", "extend")} dopiše polja na kraj većeg spiska.</li>
        <li>Svako novo polje pravi mali ${code("Vec")}, dakle bar jedan zahtev za memoriju po polju. Tu odlazi dobar deo vremena.</li></ul>`],
    ],
  };

  // ---------- 3. union-find ----------
  const TOP = 262;
  const unionFind = {
    id: "skupovi", tab: "3. Union-Find", name: "Union-Find", file: "union_find", best: true, technique: ["Union-Find"], title: "Spajanje je jedan upis", height: 420,
    time: "O(m · n + k · α(m · n))", space: "O(m · n)",
    lead: "Svako ostrvo ima jedno polje koje ga predstavlja, a ostala pokazuju ka njemu. Dva suseda su na istom ostrvu ako imaju istog predstavnika. Spajanje samo prevezuje jednog predstavnika na drugog.",
    pro: "Svako dodavanje dira samo nekoliko polja, i broj ostrva je uvek pri ruci", con: "Ume samo da spaja: polje koje bi opet postalo voda ne može da se izbaci",
    why: [["Zašto ovo", "Najbolje vreme u najgorem slučaju, i najbrže čim mreža nije skoro prazna."], ["Kada ne", "Kad kopno može i da nestane, ili kad je mreža ogromna a polja malo."]],
    frames(input) {
      const { ps, m, n } = input, f = [], answer = [], parent = Array(m * n).fill(null), size = Array(m * n).fill(1), used = [], idle = [];
      const id = ([r, c]) => r * n + c, spotOf = (v) => [Math.floor(v / n), v % n];
      const root = (x) => { while (parent[x] !== x) x = parent[x]; return x; }, find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
      let count = 0, told = false, saidLoop = false;
      const snap = (o) => f.push({ parent: [...parent], roots: parent.map((v, i) => (v == null ? null : root(i))), used: [...used], idle: [...idle], count, answer: [...answer], ...o });
      snap({ now: -1, lines: ["ostrva: 0"], hl: ["let mut parent = vec![WATER; rows * cols];", "let mut size = vec![1_u32; rows * cols];"], say: `Polje (r, c) ima broj r · ${n} + c. U nizu ${code("parent")} za svako piše na koga pokazuje; prazno je voda. Na mapi će na svakom polju pisati broj njegovog predstavnika.` });
      ps.forEach((p, i) => {
        const here = id(p);
        if (parent[here] != null) { answer.push(count); snap({ now: i, at: p, lines: [`ostrva: ${count}`, "već je kopno"], hl: ["if parent[here] == WATER {"], say: `Mesto ${here} u nizu nije prazno: ${spot(p)} je već kopno. Bez ove provere bi se polje opet proglasilo za svoje ostrvo i <b>otkinulo od svog predstavnika</b>. Odgovor je i dalje ${count}.` }); return; }
        parent[here] = here; count++;
        const land = around(input, p).filter((q) => parent[id(q)] != null);
        if (!land.length) answer.push(count);
        let mine = here;
        snap({ now: i, at: p, hot: [here], lines: [`ostrva: ${count}`, `polje ${here} je svoj predstavnik`], hl: ["parent[here] = here as u32;", "islands += 1;"], say: `${spot(p)} je polje broj ${here}. Pokazuje na sebe, dakle zasad je ostrvo za sebe: plus jedan. ${land.length ? `${land.length === 1 ? "Sused na kopnu je" : "Susedi na kopnu su"} ${join(land.map(spot))}.` : "Suseda na kopnu nema."}` });
        land.forEach((q, k) => {
          const last = k === land.length - 1, other = find(id(q));
          if (other === mine) { idle.push([q, p]); if (last) answer.push(count); snap({ now: i, at: p, other: [q], hot: [mine], lines: [`ostrva: ${count}`, `predstavnik je već ${mine}`], hl: ["let other = find(&mut parent, next as u32);", "if other != root {"], say: `Predstavnik suseda ${spot(q)} je ${other}, a to je i predstavnik novog polja. ${saidLoop ? "Opet krug, bez promene." : "Veza <b>zatvara krug</b>: ostrvo je već jedno, i broj se ne menja."}` }); saidLoop = true; return; }
          const [big, small] = size[mine] < size[other] ? [other, mine] : [mine, other], sa = size[small], sb = size[big];
          parent[small] = big; size[big] += size[small]; count--; used.push([q, p]); const was = mine; mine = big;
          if (last) answer.push(count);
          snap({ now: i, at: p, other: [q], hot: [small, big], changed: small, lines: [`ostrva: ${count}`, `parent[${small}] = ${big}`], hl: ["let other = find(&mut parent, next as u32);", "parent[small as usize] = big;", "islands -= 1;"],
            say: `Predstavnik suseda ${spot(q)} je ${other}, a novog polja ${was}. Različiti su, pa se ostrva spajaju: minus jedan. ${told ? `Upisuje se samo na mesto ${small}.` : `Manje ostrvo ide pod veće${sa === sb ? "; ovde su jednaka, pa ostaje predstavnik novog polja" : ""}. Menja se <b>jedan broj</b> u nizu, na mestu ${small}, a cela grupa prelazi sa njim.`}` });
          told = true;
        });
      });
      snap({ now: ps.length, done: true, answer, lines: [`ostrva: ${count}`, `spajanja: ${used.length}`], hl: ["answer.push(islands);"], say: `Odgovor je <b>[${answer.join(", ")}]</b>. Različitih polja je bilo ${parent.filter((v) => v != null).length}, a veza koje su zaista spajale ${used.length}: ${parent.filter((v) => v != null).length} − ${used.length} = ${count}.` });
      return f;
    },
    draw(f, input) {
      const { m, n } = input, total = m * n, w = Math.min(29, 680 / total), x0 = (W - total * w) / 2;
      const touch = (b) => f.other && isBond(f.other.map((q) => [q, f.at]), b);
      return [...f.used.map((b) => bond(b, touch(b) ? "active" : "seen")), ...f.idle.map((b) => bond(b, touch(b) ? "compare" : "ghost")),
        ...grid(input, (p) => { const v = f.roots[p[0] * n + p[1]]; return v == null ? { state: "dim" } : { text: v, state: f.done ? "found" : f.at && same(p, f.at) ? "active" : has(f.other, p) ? "compare" : "seen" }; }),
        ...panel(f.lines), mark.text("lp", PANEL, 218, "ispod: niz parent, polje po polje", { anchor: "middle", cls: "label", size: 13 }),
        ...f.parent.map((v, i) => mark.text("ix" + i, x0 + i * w + w / 2, TOP, i, { anchor: "middle", cls: "label", size: 11 })),
        ...f.parent.map((v, i) => mark.cell("pa" + i, x0 + i * w + 1, TOP + 8, w - 2, 26, v ?? "", { size: 13, state: v == null ? "ghost" : f.changed === i ? "found" : f.hot?.includes(i) ? "active" : "seen" })),
        ...log(input, f.now, f.answer, 330, f.done)];
    },
    article: [
      ["Ideja", `
        <p>${concept("disjunktni-skupovi", "Union-Find")} je struktura baš za ovu vrstu pitanja: grupe se samo spajaju, a između spajanja se pita da li su dva člana u istoj. U zadatku ${problem("0200", "number_of_islands", "Number of Islands")} je bila jedna od mogućnosti, i izgubila je od običnog obilaska. Ovde obilazak mora k puta ispočetka, a Union-Find samo nastavlja.</p>`],
      ["Zašto je tačno", `
        <p>Brojač se menja na dva mesta. Novo polje je najpre samo svoje ostrvo: plus jedan. Zatim se redom gledaju susedi na kopnu. Ako sused ima drugog predstavnika, to je do tog trenutka bilo drugo ostrvo, i sada više nije: minus jedan. Ako ima istog, već su spojeni, i ne dešava se ništa.</p>
        <p>Predstavnik novog polja se posle svakog spajanja osveži (${code("root = big")}). Zato drugi sused istog ostrva bude prepoznat, iako su pre dodavanja oba bila „neko drugo ostrvo“.</p>`],
      ["Zašto su traženja kratka", `
        <p>Dva pravila drže puteve kratkim. Manje ostrvo ide pod veće, pa put ne može da bude duži od log₂ broja polja. Uz to ${code("find")} svako polje kroz koje prođe prevezuje na „dedu“. Zajedno daju O(α), a α je za svaku mrežu koja staje u memoriju najviše 4.</p>
        <p>Dodatno pitanje iz zadatka traži O(k · log(m · n)). To se dobija već sa jednim od dva pravila.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n + k · α(m · n)).</b> Prvi deo je popunjavanje dva niza na početku, a drugi najviše četiri traženja za svako dodato polje.</p>
        <p><b>Memorija, O(m · n)</b>: dva niza po 4 bajta za svako polje mreže, najviše 80.000 bajtova.</p>`],
      ["Zamke", `
        <ul><li><b>Ponovljeno polje.</b> ${code("parent[here] = here")} na polju koje je već kopno odvoji ga od ostrva, i sve što na njega pokazuje ode sa njim.</li>
        <li><b>Nula kao oznaka za vodu.</b> Polje (0, 0) ima broj 0, pa bi se mešalo sa vodom. Zato je voda ${code("u32::MAX")}.</li>
        <li><b>Pogrešna širina.</b> Broj polja je r · n + c, gde je n broj <b>kolona</b>. Sa m umesto n kod radi na kvadratnim mrežama, a na ostalima ne.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("find")} prima ${code("&mut [u32]")}, jer usput skraćuje put. Zato se poziva pre poređenja, u posebnoj naredbi.</li>
        <li>Niz od četiri para (postoji li, broj suseda) stoji na stack-u, bez zauzimanja memorije.</li>
        <li>${concept("with-capacity", "with_capacity")} odmah uzme mesto za k odgovora, jer se tačna dužina zna.</li></ul>`],
    ],
  };

  LC.start({
    number: 305, title: "Number of Islands II", difficulty: "Teško", url: "https://leetcode.com/problems/number-of-islands-ii/", strict: true,
    meta: {
      date: "2026-12-25",
      card: "povezane-oblasti",
      summary: "Voda se polje po polje pretvara u kopno, a posle svakog dodavanja se vraća broj ostrva.",
      topics: ["Graph", "Grid traversal", "Matrix"],
      techniques: ["Brute force", "Flood fill", "Union-Find"],
      structures: ["Matrix", "Stack", "Union-Find", "Vec"],
      rust: ["const", "extend", "mem::take", "push and pop", "while let", "with_capacity", "wrapping_add"],
    },
    input: {
      fields: [{ id: "size", label: "mreža: redova, kolona", size: 6 }, { id: "ps", label: "polja [r,c]", size: 50 }],
      presets: [
        { label: "Spajanje, ponavljanje i krug", values: { size: "3, 4", ps: "[0,0] [0,2] [1,1] [0,1] [0,1] [1,0] [2,3] [1,3] [1,2]" } },
        { label: "LeetCode 1", values: { size: "3, 3", ps: "[0,0] [0,1] [1,2] [2,1]" } },
        { label: "LeetCode 2: jedno polje", values: { size: "1, 1", ps: "[0,0]" } },
        { label: "Četiri ostrva odjednom", values: { size: "3, 3", ps: "[0,1] [1,0] [1,2] [2,1] [1,1]" } },
        { label: "Prsten", values: { size: "3, 3", ps: "[0,0] [0,1] [0,2] [1,2] [2,2] [2,1] [2,0] [1,0]" } },
        { label: "Jedan red", values: { size: "1, 6", ps: "[0,0] [0,2] [0,4] [0,1] [0,3]" } },
        { label: "Kraj i početak reda", values: { size: "2, 3", ps: "[0,2] [1,0]" } },
      ],
      parse(q) {
        const dims = q.size.split(/[,x×\s]+/).filter(Boolean).map(Number), text = q.ps.trim();
        if (dims.length !== 2 || dims.some((v) => !Number.isInteger(v) || v < 1)) throw new Error("mreža: dva cela broja, broj redova i broj kolona.");
        const [m, n] = dims;
        if (m > MAX_M || n > MAX_N) throw new Error(`mreža: za prikaz treba najviše ${MAX_M} reda i ${MAX_N} kolona.`);
        if (!/^\[?\s*(\[\s*\d+\s*,\s*\d+\s*\][\s,]*)+\]?$/.test(text)) throw new Error("polja: piši ih kao [0,1] [1,2].");
        const ps = [...text.matchAll(/(\d+)\s*,\s*(\d+)\s*\]/g)].map((x) => [Number(x[1]), Number(x[2])]);
        if (ps.length > MAX_K) throw new Error(`polja: za prikaz ih treba najviše ${MAX_K}.`);
        const out = ps.find(([r, c]) => r >= m || c >= n);
        if (out) throw new Error(`polja: ${spot(out)} nije u mreži ${m} × ${n}.`);
        return { m, n, ps };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), m = 1 + pick(MAX_M), n = 1 + pick(MAX_N);
        return { m, n, ps: range(1 + pick(MAX_K)).map(() => [pick(m), pick(n)]) };
      },
      /** Nezavisno od scena: posle svakog polja rekurzivno potapanje cele mreže. */
      valid({ m, n, ps }, ans) {
        return ans.length === ps.length && ps.every((_, i) => {
          const g = range(m).map(() => Array(n).fill(false));
          for (const [r, c] of ps.slice(0, i + 1)) g[r][c] = true;
          const sink = (r, c) => !!g[r]?.[c] && ((g[r][c] = false), sink(r + 1, c), sink(r - 1, c), sink(r, c + 1), sink(r, c - 1), true);
          let count = 0;
          for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) if (sink(r, c)) count++;
          return ans[i] === count;
        });
      },
    },
    scenes: [task, recount, relabel, unionFind],
    compare: {
      nLabel: "broj dodatih polja",
      layouts: [["random", "nasumičan red, cela mreža"], ["rows", "red po red, jedno ostrvo raste"], ["pairs", "stalno se spajaju dva jednaka ostrva"], ["sparse", "mreža 100 × 100, malo polja"]],
      race: [16, 100, 1024],
      benchNote: "U prva dva rasporeda mreža ima onoliko polja koliko se dodaje, u trećem je jedan red. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Nasumični rasporedi su u svakom pozivu drugačiji. U vreme ulazi i oslobađanje spiska polja, jednako za sva rešenja. Brojanje ispočetka za najveće ulaze nije mereno.",
      verdictTitle: "Izabrano: Union-Find",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { recount: "brojanje ispočetka", relabel: "prepisivanje oznaka" }, kinds = { random: "nasumičan red", rows: "red po red", pairs: "jednaka ostrva", sparse: "mreža 100 × 100" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((s) => { const rows = bench[l].filter((b) => b[s] != null && b[s] < b.union_find * 0.95); return rows.length ? [`${names[s]}, ${kinds[l]}: ${rows.map((b) => `${t(b[s])} prema ${t(b.union_find)} za ${num(b.n)} dodatih polja`).join(", ")}`] : []; }));
        const r = at("random", 1024), R = at("random", 10000), p = at("pairs", 10000), s = at("sparse", 16);
        return `<p>Za 10.000 polja dodatih nasumičnim redom u mrežu 100 × 100 treba mu ${t(R.union_find)}, dakle oko ${num(Math.round(R.union_find / 10000))} ns po polju.</p>
        <ul><li><b>Zašto ne brojanje ispočetka:</b> već za 1.024 polja traje ${t(r.recount)} prema ${t(r.union_find)}, ${x(r.recount, r.union_find)} puta duže. Za deset puta više polja u deset puta većoj mreži razlika bi bila još oko deset puta veća.</li>
        <li><b>Zašto ne prepisivanje oznaka:</b> ${x(R.relabel, R.union_find)} puta sporije na istom ulazu, i ${x(p.relabel, p.union_find)} puta kad se stalno spajaju dva jednako velika ostrva, što je za njega najgori red dodavanja.</li>
        <li><b>Gde izabrano gubi</b> za više od 5 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom ulazu."} Kad se u veliku mrežu doda samo nekoliko polja, najviše vremena ode na popunjavanje dva niza za polja koja će ostati voda. Sa jednim nizom umesto dva bilo bi ${t(s.one_array)}, a na 10.000 nasumičnih polja ${t(R.one_array)}, prema ${t(R.union_find)} za izabrani oblik.</li></ul>`;
      },
      article: [
        ["Dva načina da se pamti ko je sa kim", `
          <table><thead><tr><th>rešenje</th><th>isto ostrvo?</th><th>spajanje</th></tr></thead><tbody>
          <tr><td>brojanje ispočetka</td><td>obilazak cele mreže</td><td>ne postoji, samo novo polje</td></tr>
          <tr><td>prepisivanje oznaka</td><td>jedno poređenje</td><td>svako polje manjeg ostrva</td></tr>
          <tr><td>Union-Find</td><td>nekoliko koraka do predstavnika</td><td>jedan upis</td></tr></tbody></table>
          <p>Prepisivanje oznaka plaća unapred, da bi pitanje bilo besplatno. Union-Find odlaže posao, i veliki deo se nikad ni ne uradi: polje na koje se više niko ne pozove ostane sa starim roditeljem.</p>`],
        ["Isti zadatak, drugi pobednik", `
          <p>U zadatku ${problem("0200", "number_of_islands", "Number of Islands")} je izabrana poplava, a Union-Find je na većini mreža bio sporiji. Razlika je samo u tome kada se pita. Jedno pitanje nad gotovom mrežom je posao za obilazak. Pitanje posle svake promene je posao za strukturu koja pamti šta je već saznato.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Union-Find sa heš mapom</b> umesto nizova. Pamti samo kopno, pa ne zavisi od veličine mreže. Potreban je kad je mreža ogromna, na primer milion puta milion. Ovde mreža ima najviše 10.000 polja, i na svim merenim ulazima je bio više puta sporiji, osim kad se u mrežu 100 × 100 doda samo šesnaest polja.</li>
          <li><b>Jedan niz umesto dva.</b> Predstavnik umesto na sebe čuva veličinu ostrva, sa minusom. Upola manje memorije, a kod se teže čita.</li>
          <li><b>Obilazak samo oko novog polja.</b> Od svakog suseda krenuti u obilazak, da se vidi jesu li povezani. Ne dira ostatak mreže, ali jedno veliko ostrvo se i dalje obilazi posle svakog polja, pa je najgori slučaj isti kao kod brojanja ispočetka.</li>
          <li><b>Uklanjanje polja.</b> Ako su sve promene poznate unapred, uklanjanje se rešava čitanjem spiska unazad: ono što je bilo uklanjanje postaje dodavanje. Ako nisu, potrebne su znatno složenije strukture.</li></ul>`],
      ],
    },
  });
})();
