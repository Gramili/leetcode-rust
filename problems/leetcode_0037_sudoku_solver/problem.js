// Sudoku Solver: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const X0 = 36, Y0 = 36, STEP = 40, CELL = 37, GAP = 5; // tabla
  const PX = 432, PS = 35, PC = 32; // trake desno od table
  const MID = PX + (9 * PS - 3) / 2, H = 432, ALL = 0x1ff;
  const LIMIT = 3e6; // posle ovoliko upisa stranica prestaje da broji
  const num = (n) => n.toLocaleString("sr-Latn-RS");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const times = (n, one, few, many) => `${num(n)} ${plural(n, one, few, many)}`;
  const writesText = (n) => times(n, "upis", "upisa", "upisa");
  const cellsText = (n) => times(n, "polje", "polja", "polja");

  // ---------- pravila table ----------
  const pos = (at) => `(${Math.floor(at / 9)}, ${at % 9})`;
  const squareOf = (r, c) => Math.floor(r / 3) * 3 + Math.floor(c / 3);
  /** Red, kolona i kvadrat polja, kao brojevi od 0 do 26. */
  const UNITS = Array.from({ length: 81 }, (_, at) => { const r = Math.floor(at / 9), c = at % 9; return [r, 9 + c, 18 + squareOf(r, c)]; });
  const MEMBERS = Array.from({ length: 27 }, (_, u) => [...Array(81).keys()].filter((at) => UNITS[at].includes(u)));
  const unitIn = (u) => `u ${["redu", "koloni", "kvadratu"][Math.floor(u / 9)]} ${u % 9}`;
  const ones = (m) => { let n = 0; for (; m; m &= m - 1) n++; return n; };
  const low = (m) => 32 - Math.clz32(m & -m); // najmanja cifra iz maske
  const digitsOf = (m) => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => m & (1 << (d - 1)));
  const usedOf = (b) => { const used = Array(27).fill(0); b.forEach((d, at) => { if (d) for (const u of UNITS[at]) used[u] |= 1 << (d - 1); }); return used; };
  const freeAt = (used, at) => { const [r, c, q] = UNITS[at]; return ALL & ~(used[r] | used[c] | used[q]); };
  const emptyOf = (b) => [...Array(81).keys()].filter((at) => !b[at]);
  const clash = (b) => MEMBERS.some((cells) => { const d = cells.map((at) => b[at]).filter(Boolean); return new Set(d).size < d.length; });

  /** Nezavisna provera: do `limit` rešenja, uvek polje sa najmanje mogućnosti. */
  function solutions(given, limit) {
    const b = [...given], used = usedOf(b), left = emptyOf(b), out = [];
    (function go() {
      if (!left.length) { out.push(b.join("")); return; }
      let best = 0, n = 10;
      for (let i = 0; i < left.length && n > 1; i++) { const k = ones(freeAt(used, left[i])); if (k < n) { n = k; best = i; } }
      const [at] = left.splice(best, 1);
      for (const d of digitsOf(freeAt(used, at))) {
        if (out.length >= limit) break;
        b[at] = d; for (const u of UNITS[at]) used[u] ^= 1 << (d - 1);
        go();
        b[at] = 0; for (const u of UNITS[at]) used[u] ^= 1 << (d - 1);
      }
      left.splice(best, 0, at);
    })();
    return out;
  }

  // ---------- tri postupka; svaki javlja svaki svoj korak ----------
  const STOP = { stop: true };
  /** Vraćanje unazad. `fewest` bira polje sa najmanje mogućnosti, istim redom kao Rust kod. */
  function search(given, fewest, visit) {
    const s = { b: [...given], used: usedOf(given), writes: 0, undone: 0, depth: 0 }, empty = emptyOf(given);
    const flip = (at, d) => { for (const u of UNITS[at]) s.used[u] ^= 1 << (d - 1); };
    const solve = (from) => {
      if (from === empty.length) { visit("done", s); return true; }
      if (fewest) {
        let best = from, n = 10;
        for (let i = from; i < empty.length; i++) { const k = ones(freeAt(s.used, empty[i])); if (k < n) { n = k; best = i; } }
        [empty[from], empty[best]] = [empty[best], empty[from]];
      }
      const at = empty[from], free = freeAt(s.used, at);
      for (let d = 1; d <= 9; d++) if (free & (1 << (d - 1))) {
        if (s.writes >= LIMIT) throw STOP;
        s.writes++; s.depth++; s.b[at] = d; flip(at, d);
        visit("put", s, { at, d, free });
        if (solve(from + 1)) return true;
        s.undone++; s.depth--; s.b[at] = 0; flip(at, d);
      }
      visit("dead", s, { at, free });
      return false;
    };
    try { solve(0); } catch (e) { if (e !== STOP) throw e; s.stopped = true; }
    return s;
  }

  /** Širenje ograničenja: dva pravila u krug, pa pretpostavka. */
  function propagate(given, visit) {
    const s = { writes: 0, guesses: 0, wrong: 0, depth: 0, level: 0 };
    const solve = (b, used, empty) => {
      const put = (at, d) => { b[at] = d; for (const u of UNITS[at]) used[u] |= 1 << (d - 1); s.writes++; };
      const tell = (kind, more) => { s.b = b; s.depth = emptyOf(given).length - empty.length; visit(kind, s, { used, ...more }); };
      for (;;) {
        const before = empty.length, first = [], second = [];
        let stuck = null;
        empty = empty.filter((at) => {
          const free = freeAt(used, at);
          if (!free) stuck ??= at;
          if (ones(free) !== 1) return true;
          put(at, low(free)); first.push(at); return false;
        });
        if (first.length) tell("only_digit", { placed: first });
        const once = Array(27).fill(0), twice = Array(27).fill(0);
        for (const at of empty) { const free = freeAt(used, at); for (const u of UNITS[at]) { twice[u] |= once[u] & free; once[u] |= free; } }
        const bad = once.findIndex((m, u) => (used[u] | m) !== ALL);
        if (stuck != null || bad >= 0) { tell("fail", { stuck, unit: bad, digit: bad < 0 ? null : low(ALL & ~(used[bad] | once[bad])) }); return false; }
        empty = empty.filter((at) => {
          const only = freeAt(used, at) & UNITS[at].reduce((m, u) => m | (once[u] & ~twice[u]), 0);
          if (!only) return true;
          const d = low(only);
          second.push([at, UNITS[at].find((u) => once[u] & ~twice[u] & (1 << (d - 1)))]); put(at, d); return false;
        });
        if (second.length) tell("only_place", { placed: second.map(([at]) => at), why: second[0] });
        if (empty.length === before) break;
      }
      if (!empty.length) { tell("done"); return true; }
      let at = empty[0];
      for (const o of empty) if (ones(freeAt(used, o)) < ones(freeAt(used, at))) at = o;
      const free = freeAt(used, at), rest = empty.filter((o) => o !== at);
      for (const d of digitsOf(free)) {
        const b2 = [...b], u2 = [...used];
        b2[at] = d; for (const u of UNITS[at]) u2[u] |= 1 << (d - 1);
        s.writes++; s.guesses++; s.level++;
        s.b = b2; s.depth = emptyOf(given).length - rest.length;
        visit("guess", s, { used: u2, at, d, free });
        if (solve(b2, u2, rest)) return true;
        s.wrong++; s.level--;
      }
      s.b = b; s.depth = emptyOf(given).length - empty.length;
      visit("spent", s, { used, at, free });
      return false;
    };
    solve([...given], usedOf(given), emptyOf(given));
    return s;
  }

  /** Pravila tačnog pokrivanja: 81 polje, pa cifra u redu, koloni i kvadratu. */
  const RULES = Array.from({ length: 729 }, (_, ch) => { const at = Math.floor(ch / 9), d = ch % 9, r = Math.floor(at / 9), c = at % 9; return [at, 81 + r * 9 + d, 162 + c * 9 + d, 243 + squareOf(r, c) * 9 + d]; });
  const CHOICES = Array.from({ length: 324 }, () => []);
  RULES.forEach((rules, ch) => rules.forEach((r) => CHOICES[r].push(ch)));
  const ruleName = (r) => (r < 81 ? `polje ${pos(r)}` : `cifra ${(r % 9) + 1} ${unitIn(Math.floor((r - 81) / 9))}`);
  function cover(given, visit) {
    const met = Array(324).fill(false), left = Array(324).fill(9), blocked = Array(729).fill(0);
    const s = { b: [...given], writes: 0, undone: 0, depth: 0 };
    const change = (ch, by) => { for (const r of RULES[ch]) { met[r] = by > 0; for (const o of CHOICES[r]) { blocked[o] += by; if (blocked[o] === (by > 0 ? 1 : 0)) for (const q of RULES[o]) left[q] -= by; } } };
    given.forEach((d, at) => { if (d) change(at * 9 + d - 1, 1); });
    const solve = () => {
      let rule = -1;
      for (let r = 0; r < 324; r++) if (!met[r] && (rule < 0 || left[r] < left[rule])) rule = r;
      if (rule < 0) { visit("done", s); return true; }
      const options = CHOICES[rule].filter((ch) => !blocked[ch]);
      for (const ch of options) {
        const at = Math.floor(ch / 9);
        change(ch, 1); s.writes++; s.depth++; s.b[at] = (ch % 9) + 1;
        visit("put", s, { rule, options, ch, at });
        if (solve()) return true;
        change(ch, -1); s.undone++; s.depth--; s.b[at] = 0;
      }
      visit("dead", s, { rule, options });
      return false;
    };
    solve();
    return s;
  }

  // ---------- sabiranje kadrova ----------
  /** Prvi prolaz samo broji korake i pamti značajne, drugi pravi kadrove od
      izabranih. Tako brojači ostaju tačni i kad se koraci preskoče. */
  function summarize(run, frame, [head, mid, tail]) {
    let total = 0, best = -1;
    const marks = [];
    const end = run((kind, s) => { if (s.depth > best || kind === "dead" || kind === "fail") marks.push([total, s.depth > best, kind]); best = Math.max(best, s.depth); total++; });
    let chosen = null;
    if (total > head + mid + tail) {
      const between = marks.filter(([i]) => i >= head && i < total - tail), records = between.filter(([, r]) => r);
      const pool = records.length >= mid / 2 ? records : between;
      chosen = new Set([...Array(head).keys(), ...Array.from({ length: tail }, (_, i) => total - 1 - i)]);
      // Prva dva zastoja iz sredine se uvek vide, zajedno sa korakom posle njih.
      for (const [i] of between.filter(([, , kind]) => kind === "dead" || kind === "fail").slice(0, 2)) chosen.add(i).add(i + 1);
      for (let k = 0; k < mid && pool.length; k++) chosen.add(pool[Math.floor(((k + 0.5) * pool.length) / mid)][0]);
    }
    const f = [];
    let i = 0, last = -1;
    run((kind, s, more) => { if (!chosen || chosen.has(i)) { f.push(frame(kind, s, more ?? {}, i - last - 1, f)); last = i; } i++; });
    return { frames: f, end, total };
  }
  const skipped = (gap, s) => (gap > 0 ? `(Preskočenih sličnih koraka: ${num(gap)}. Brojači desno su tačni.) ` : "");

  // ---------- zajedničko crtanje ----------
  const px = (c) => X0 + c * STEP + Math.floor(c / 3) * GAP;
  const py = (r) => Y0 + r * STEP + Math.floor(r / 3) * GAP;
  /** Tabla; `look(at)` po potrebi daje { state, text, size } za polje. */
  function grid(given, b, look = () => null) {
    const m = [];
    for (let i = 0; i < 9; i++) m.push(mark.text("ch" + i, px(i) + CELL / 2, Y0 - 12, i, { anchor: "middle", cls: "label", size: 13 }), mark.text("rh" + i, X0 - 12, py(i) + 24, i, { anchor: "end", cls: "label", size: 13 }));
    for (let i = 0; i < 81; i++) {
      const o = look(i) ?? {};
      m.push(mark.cell("b" + i, px(i % 9), py(Math.floor(i / 9)), CELL, CELL, o.text ?? (b[i] || ""), { size: o.size ?? 20, state: o.state ?? (given[i] ? "idle" : b[i] ? "seen" : "ghost") }));
    }
    return m;
  }
  const lines = (list, y = 24) => list.map((t, i) => mark.text("line" + i, PX, y + i * 24, t, { cls: "label", size: 15 }));
  const formula = (t, y = 400) => (t ? [mark.text("formula", MID, y, t, { anchor: "middle", cls: "strong", size: 17 })] : []);
  const strip = (key, y, label, items) => [mark.text(key + "l", PX, y - 9, label, { cls: "label", size: 14 }), ...items.map((it, i) => mark.cell(key + i, PX + i * PS, y, PC, PC, it.text, { size: 17, state: it.state, sub: it.sub }))];
  /** Devet cifara: koje smeju, koje su probane, a koja je upisana. */
  const digitStrip = (at, free, d, dead) => strip("d", 150, `cifre za polje ${pos(at)}`, [1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => ({ text: x, state: !(free & (1 << (x - 1))) ? "ghost" : dead || x < d ? "compare" : x === d ? "found" : "active" })));
  const legend = [mark.text("leg1", PX, 208, "isprekidano: ne sme, već je viđeno", { cls: "label", size: 13 }), mark.text("leg2", PX, 227, "narandžasto: probano, pa povučeno", { cls: "label", size: 13 })];
  const stats = (f, m) => lines([`upisa: ${num(f.writes)}`, `povučeno: ${num(f.undone)}`, `popunjeno: ${f.depth} od ${m}`]);
  const SOLVED = "Svako polje je popunjeno, a pravila su proveravana pri svakom upisu. Tabla je rešena.";

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Popuni tablu do kraja", height: H, fromLeft: true,
    lead: "Data je tabla za sudoku. Popuni prazna polja tako da svaki <b>red</b>, svaka <b>kolona</b> i svaki <b>kvadrat 3 × 3</b> imaju sve cifre od 1 do 9. Garantovano je da postoji tačno jedno rešenje. Tabla se menja na mestu.",
    frames({ b, solution }) {
      const used = usedOf(b), empty = emptyOf(b), sol = [...solution].map(Number), f = [];
      f.push({ b, say: `Zadatih cifara ima ${81 - empty.length}, a praznih polja ${empty.length}. Taj broj označavamo sa m, i od njega zavisi koliko posla ima.` });
      if (empty.length) {
        const count = (at) => ones(freeAt(used, at)), at = empty[0];
        f.push({ b, at, free: freeAt(used, at), say: `Prvo prazno polje je ${pos(at)}. Sve što već stoji u njegovom redu, koloni i kvadratu otpada, a od devet cifara ${count(at) === 1 ? "ostaje samo jedna" : "ostaju"}: ${digitsOf(freeAt(used, at)).join(", ")}.` });
        const single = empty.find((a) => count(a) === 1);
        if (single != null) f.push({ b, at: single, free: freeAt(used, single), say: `Polje ${pos(single)} ima samo jednu mogućnost, ${low(freeAt(used, single))}. Tu nema pogađanja, cifra je iznuđena. To je prvo pravilo svakog ko rešava sudoku.` });
        let hidden = null;
        for (let u = 0; u < 27 && !hidden; u++) for (let d = 1; d <= 9 && !hidden; d++) {
          const places = MEMBERS[u].filter((a) => !b[a] && freeAt(used, a) & (1 << (d - 1)));
          if (places.length === 1 && count(places[0]) > 1) hidden = { u, d, at: places[0] };
        }
        if (hidden) f.push({ b, at: hidden.at, free: freeAt(used, hidden.at), unit: hidden.u, say: `Polje ${pos(hidden.at)} ima više mogućnosti: ${digitsOf(freeAt(used, hidden.at)).join(", ")}. Ipak je i ono iznuđeno: ${hidden.d} ${unitIn(hidden.u)} ne može nigde drugde. To je drugo pravilo, i lako se previdi ako se gledaju samo mogućnosti jednog polja.` });
      }
      f.push({ b: sol, solved: true, answer: solution, text: "jedino rešenje", say: `Ovo je rešenje.${empty.length ? " Ako iznuđenih polja ponestane, mora da se pogađa, pa da se po potrebi vrati nazad. U tome se rešenja razlikuju." : " Tabla je bila već popunjena."}` });
      return f;
    },
    draw(f, { b }) {
      const m = [...grid(b, f.b, (i) => (i === f.at ? { state: "active" } : f.solved && !b[i] ? { state: "found" } : f.unit != null && MEMBERS[f.unit].includes(i) ? { state: "seen" } : null)), ...lines([`praznih polja: m = ${emptyOf(b).length}`])];
      if (f.at != null) m.push(...strip("d", 150, `cifre za polje ${pos(f.at)}`, [1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => ({ text: x, state: f.free & (1 << (x - 1)) ? "active" : "ghost" }))));
      return [...m, ...formula(f.text, 240)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Ovo je obična sudoku zagonetka. Funkcija dobija tablu i treba da je popuni. Ništa se ne vraća, nego se menja ista tabla.</p>
        <p>U <a href="../leetcode_0036_valid_sudoku/index.html">prethodnom zadatku</a> je trebalo samo proveriti da li su upisane cifre u skladu sa pravilima. Ovde treba naći one koje nedostaju.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Postoji tačno jedno rešenje.</b> Ne mora da se razmišlja šta vratiti ako ga nema, i sme se stati čim se nađe prvo.</li>
        <li><b>Tabla je 9 × 9</b>, a znakovi su cifre od 1 do 9 i tačka.</li>
        <li>Da bi rešenje bilo jedinstveno, mora da bude zadato bar 17 cifara. Dokazano je da sa 16 ne može. Praznih polja zato ima <b>najviše 64</b>.</li></ul>`],
      ["Zašto ne može bez pogađanja", `
        <p>Lake table se reše samo zaključivanjem: nađe se polje na koje sme jedna cifra, upiše se, pa to otkrije sledeće. Kod težih se u jednom trenutku zaglavi. Nijedno polje više nije iznuđeno jednostavnim pravilima.</p>
        <p>Tada se nešto pretpostavi i ide dalje. Ako se naiđe na protivrečnost, pretpostavka je bila pogrešna i sve posle nje mora da se poništi. To je <a href="../../concepts/vracanje-unazad.html">vraćanje unazad</a>, i koriste ga sva četiri rešenja.</p>`],
      ["Zašto je složenost O(9ᵐ)", `
        <p>Na svako od m praznih polja u najgorem slučaju mogu da se probaju sve cifre, pa je gornja granica 9 · 9 · … · 9, dakle <b>O(9ᵐ)</b>. Za 64 prazna polja to je broj od preko šezdeset cifara.</p>
        <p>Stvarni broj koraka je neuporedivo manji, jer pravila odbacuju skoro sve još pre upisa. Granica je ista za sva četiri rešenja, pa ne govori koje je bolje. Zato ovde presuđuje merenje, i to na teškim tablama.</p>`],
      ["Četiri rešenja", `
        <ol><li>Redom: prazna polja se popunjavaju od gornjeg levog do donjeg desnog.</li>
        <li>Najmanje mogućnosti prvo: uvek se bira polje na koje sme najmanje cifara.</li>
        <li>Tačno pokrivanje: pravila i upisi postaju tabela, a rešava ih opšti postupak, Algoritam X.</li>
        <li>Širenje ograničenja: prvo se upiše sve što je iznuđeno, a pogađa se samo kad više ništa nije.</li></ol>`],
    ],
  };

  // ---------- zajednički kadar za prva dva rešenja ----------
  const shot = (s, more) => ({ b: [...s.b], writes: s.writes, undone: s.undone, depth: s.depth, ...more });
  const prev = (free, d) => digitsOf(free).filter((x) => x < d);
  function deadSay(at, free) {
    return free ? `Polje ${pos(at)}: probane su sve cifre koje smeju (${digitsOf(free).join(", ")}), i nijedna nije dovela do rešenja.` : `Na polje ${pos(at)} ne sme nijedna cifra.`;
  }

  // ---------- 1. redom ----------
  const inOrder = {
    id: "redom", tab: "1. Redom", name: "Redom", file: "in_order", title: "Prvo slobodno polje, prva cifra koja sme", height: H, fromLeft: true,
    time: "O(9ᵐ)", space: "O(m)",
    lead: "Prazna polja se popunjavaju redom. Na svako se upiše najmanja cifra koja sme, pa se ide dalje. Kad se zaglavi, vrati se na prethodno polje i tamo se proba sledeća cifra.",
    pro: "Najkraće rešenje, bez ijedne dodatne strukture", con: "Redosled polja ne zavisi od table, pa ume da traje sekundama",
    why: [["Prednost", "Cela ideja staje u jednu rekurziju i jednu proveru."], ["Mana", "Greška sa početka otkrije se tek posle hiljada uzaludnih upisa."]],
    frames({ b, solution }) {
      let firstDead = true;
      const { frames: f, end } = summarize((v) => search(b, false, v), (kind, s, { at, d, free }, gap, done) => {
        const pre = skipped(gap, s);
        if (kind === "put") {
          const before = prev(free, d);
          return shot(s, { at, d, free, hl: before.length ? ["for digit in '1'..='9'", "board[row][col] = digit;"] : ["if fits(board, at, digit)", "board[row][col] = digit;", "if solve(board, at + 1)"], say: pre + (!done.length ? `Prvo prazno polje je ${pos(at)}. Cifre se probaju od 1 naviše. Najmanja koja sme je ${d}, pa se upisuje. To je samo pretpostavka: da li je dobra, saznaće se tek kasnije.` : before.length ? `Polje ${pos(at)}: ${before.join(", ")} ${before.length > 1 ? "su probane" : "je probana"}, pa je na redu ${d}.` : `Polje ${pos(at)}: najmanja cifra koja sme je ${d}.${free & (free - 1) ? "" : " Ujedno je i jedina."}`) });
        }
        if (kind === "dead") {
          const more = firstDead ? " Greška je dakle napravljena ranije. Funkcija vraća <code>false</code>, a prethodno polje briše svoju cifru i proba sledeću." : " Vraćamo se na prethodno polje.";
          firstDead = false;
          return shot(s, { at, free, dead: true, hl: ["board[row][col] = '.';", "        false"], say: pre + deadSay(at, free) + more });
        }
        return shot(s, { solved: true, answer: s.b.join(""), text: "rešeno", hl: ["let Some(at) = next else"], say: pre + `${SOLVED} Trebalo je ${writesText(s.writes)} za ${cellsText(s.depth)}, a ${num(s.undone)} ${plural(s.undone, "je povučen", "su povučena", "je povučeno")}.` });
      }, [12, 8, 5]);
      if (end.stopped) {
        f.push({ ...f.at(-1), at: null, d: null, dead: false, writes: end.writes, undone: end.undone, depth: end.depth, b: [...end.b], text: "stranica ovde prestaje da broji", hl: ["if solve(board, at + 1)"], say: `Posle ${writesText(end.writes)} kraja još nema. Ova tabla je veoma nepovoljna za pretragu redom, pa animacija ovde prestaje da broji. Rust rešenje bi nastavilo dok ne završi.` });
        f.push({ b: [...solution].map(Number), writes: end.writes, undone: end.undone, depth: emptyOf(b).length, solved: true, partial: true, answer: solution, text: "rešenje, posle mnogo više upisa", hl: ["let Some(at) = next else"], say: "Do ovog rešenja bi na kraju stigla i pretraga redom. Ovde je preuzeto iz bržeg postupka, a stvaran broj upisa je veći od prikazanog." });
      }
      return f;
    },
    draw(f, { b }) {
      const m = [...grid(b, f.b, (i) => (i === f.at ? { state: f.dead ? "compare" : "found" } : f.solved && !b[i] ? { state: "found" } : null)), ...(f.partial ? lines([`upisa: više od ${num(f.writes)}`]) : stats(f, emptyOf(b).length))];
      if (f.at != null) m.push(...digitStrip(f.at, f.free, f.d, f.dead), ...legend);
      return [...m, ...formula(f.text, 300)];
    },
    article: [
      ["Ideja", `
        <p>Uzmi prvo prazno polje i upiši najmanju cifru koja ne krši pravila. Zatim reši ostatak table na isti način. Ako ostatak ne može da se reši, cifra je bila pogrešna, pa je obriši i probaj sledeću.</p>
        <p>To je <a href="../../concepts/vracanje-unazad.html">vraćanje unazad</a> u najčistijem obliku, isto kao kod <a href="../leetcode_0022_generate_parentheses/index.html">zagrada</a>: izaberi, idi dublje, povuci izbor.</p>`],
      ["Zašto je tačno", `
        <p>Za svako polje se probaju sve cifre koje smeju, pa nijedna mogućnost ne može da se propusti. Grana se odbacuje samo kad neko polje nema nijednu cifru, a takva tabla sigurno nema rešenje.</p>
        <p>Kad praznih polja više nema, svaki upis je prošao proveru. Tabla je zato ispravna i puna, dakle rešena.</p>`],
      ["Zašto ume da bude sporo", `
        <p>Redosled polja je unapred određen i ne zavisi od table. Ako je cifra u prvom redu pogrešna, to se možda vidi tek u petom. U međuvremenu se isprobaju svi načini da se popuni sve između, i svi su uzaludni.</p>
        <p>Na tabli iz primera „Protiv pretrage redom“ prvi red je sasvim prazan, a u rešenju glasi 987654321. Pošto se cifre probaju od 1 naviše, prava se uvek nađe poslednja. Potrebno je 69.175.316 upisa za 64 polja.</p>`],
      ["Zamke", `
        <ul><li><b>Povlačenje.</b> Ako se zaboravi <code>board[row][col] = '.'</code>, pogrešna cifra ostaje i kvari sve kasnije provere.</li>
        <li><b>Povratna vrednost.</b> Funkcija mora da javi da li je uspela. Bez toga bi se posle pronađenog rešenja nastavilo, a tabla bi na kraju ostala prazna kao na početku.</li>
        <li><b>Kvadrat.</b> Gornje levo polje kvadrata je <code>row / 3 * 3</code>. Množenje ne poništava deljenje, jer deljenje odbacuje ostatak.</li></ul>`],
      ["Složenost sa brojevima", `
        <p>Gornja granica je <b>O(9ᵐ)</b>. Dubina rekurzije je broj praznih polja, najviše 64, pa je dodatna memorija <b>O(m)</b>.</p>
        <p>Svaka provera čita 27 polja, a za svako polje se proverava svih devet cifara. Ta cena je stalna i mnogo je manji problem od broja upisa.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Pomoćnim funkcijama je dovoljan isečak <code>&amp;mut [Vec&lt;char&gt;]</code>. <code>&amp;mut Vec</code> stoji samo u potpisu koji propisuje LeetCode.</li>
        <li><a href="../../concepts/let-else.html"><code>let else</code></a> razdvaja kraj rekurzije od običnog puta: ako praznog polja nema, odmah se izlazi.</li>
        <li><code>'1'..='9'</code> je opseg znakova, i može da se obilazi kao i opseg brojeva.</li></ul>`],
    ],
  };

  // ---------- 2. najmanje mogućnosti prvo ----------
  const fewest = {
    id: "najmanje_mogucnosti", tab: "2. Najmanje mogućnosti", name: "Najmanje mogućnosti prvo", file: "fewest_first", title: "Uvek polje na koje sme najmanje cifara", height: H, fromLeft: true,
    time: "O(9ᵐ)", space: "O(m)",
    lead: "Isto vraćanje unazad, ali se polje bira pametnije: ono na koje sme najmanje cifara. Skupovi iskorišćenih cifara su bitmaske, pa se mogućnosti prebroje jednom naredbom.",
    pro: "Mala izmena, a mnogo manje pogrešnih upisa", con: "Ne vidi cifru koja ima samo jedno mesto",
    why: [["Prednost", "Iznuđena polja se popune prva, a pogađa se tamo gde je šansa najveća."], ["Mana", "Posle svakog upisa se ponovo pregledaju sva prazna polja."]],
    frames({ b }) {
      let firstDead = true;
      return summarize((v) => search(b, true, v), (kind, s, { at, d, free }, gap, done) => {
        const pre = skipped(gap, s), counts = Object.fromEntries(emptyOf(s.b).map((a) => [a, ones(freeAt(s.used, a))]));
        if (kind === "put") {
          const before = prev(free, d), n = ones(free);
          return shot(s, { at, d, free, counts, hl: done.length ? ["board[row][col] = char::from", "if solve(board, used"] : ["min_by_key(count)", "empty.swap(0, i);", "let bit = free"], say: pre + (!done.length ? `Za svako prazno polje je prebrojano koliko cifara sme na njega. Polje ${pos(at)} ima najmanje, ${n}, pa ide prvo. Upisana je cifra ${d}. Sitni brojevi u praznim poljima su nova prebrojavanja, posle ovog upisa.` : before.length ? `Polje ${pos(at)}: posle ${before.join(", ")} na redu je ${d}.` : n === 1 ? `Polje ${pos(at)} ima samo jednu mogućnost, ${d}.${done.length < 4 ? " Ovde se ništa ne pogađa." : ""}` : `Iznuđenih polja nema, pa se pogađa. Najmanje mogućnosti ima ${pos(at)}: ${digitsOf(free).join(", ")}. Šansa da prva bude prava je otprilike jedan prema ${n}, bolja nego na bilo kom drugom polju.`) });
        }
        if (kind === "dead") {
          const more = firstDead ? " Takvo polje ima najmanje mogućnosti od svih, pa se bira odmah i greška se otkriva čim nastane. Pretraga redom bi je videla tek kad stigne do njega." : " Vraćamo se.";
          firstDead = false;
          return shot(s, { at, free, dead: true, counts, hl: free ? ["// povuci cifru", "        false"] : ["while free != 0", "        false"], say: pre + deadSay(at, free) + (free ? " Vraćamo se." : more) });
        }
        return shot(s, { solved: true, answer: s.b.join(""), text: "rešeno", hl: ["let Some(i) ="], say: pre + `${SOLVED} Trebalo je ${writesText(s.writes)} za ${cellsText(s.depth)}, a ${num(s.undone)} ${plural(s.undone, "je povučen", "su povučena", "je povučeno")}.` });
      }, [12, 10, 5]).frames;
    },
    draw(f, { b }) {
      const m = [...grid(b, f.b, (i) => (i === f.at ? { state: f.dead ? "compare" : "found" } : f.solved && !b[i] ? { state: "found" } : !f.b[i] ? { text: f.counts[i] + "×", size: 12, state: f.counts[i] === 0 ? "compare" : "ghost" } : null)), ...stats(f, emptyOf(b).length)];
      if (f.at != null) m.push(...digitStrip(f.at, f.free, f.d, f.dead), ...legend, mark.text("leg3", PX, 246, "2× u praznom polju: dve mogućnosti", { cls: "label", size: 13 }));
      return [...m, ...formula(f.text, 300)];
    },
    article: [
      ["Ideja", `
        <p>Sva prazna polja jednom moraju da se popune, pa je redosled slobodan. Najbolje je početi od onog na koje sme najmanje cifara. To pravilo se zove <a href="../../concepts/najmanje-mogucnosti-prvo.html">najmanje mogućnosti prvo</a>.</p>
        <p>Polje sa jednom mogućnošću uopšte ne grana pretragu. Polje sa nula mogućnosti odmah otkriva da je neka ranija cifra pogrešna. Oba slučaja se sama nađu na početku reda.</p>`],
      ["Zašto je tačno", `
        <p>Menja se samo redosled polja, a ne i to šta se na njima probava. Na izabrano polje se i dalje stavljaju sve cifre koje smeju. Zato se nijedno rešenje ne može propustiti, kojim god redom išli.</p>`],
      ["Skup kao broj", `
        <p>Za svaki red, kolonu i kvadrat postoji po jedna <a href="../../concepts/bitmaska.html">bitmaska</a> iskorišćenih cifara. Unija te tri su cifre koje ne smeju, a komplement unije one koje smeju.</p>
        <p><code>count_ones</code> kaže koliko ih ima, a <code>trailing_zeros</code> koja je najmanja. Oba su jedna ili nekoliko mašinskih naredbi, pa izbor polja ne košta mnogo.</p>`],
      ["Zamke", `
        <ul><li><b>Tri skupa i tabla moraju da se menjaju zajedno.</b> Zato to radi jedna metoda, <code>flip</code>. Pošto <code>^</code> sam sebe poništava, isti poziv i upisuje i briše.</li>
        <li><b>Višak bitova.</b> <code>!</code> okreće svih 16 bitova. Bez <code>&amp; 0b1_1111_1111</code> bi se pojavile i „cifre“ od 10 do 16.</li>
        <li><b>Slabost.</b> Pravilo gleda samo polja. Ako neka cifra u redu ima samo jedno mesto, a na to mesto smeju i druge cifre, ono to ne primećuje i pogađa bez potrebe. To popravlja poslednje rešenje.</li></ul>`],
      ["Složenost sa brojevima", `
        <p>Granica ostaje <b>O(9ᵐ)</b>, jer niko ne garantuje da će uvek postojati polje sa malo mogućnosti. Spisak praznih polja i rekurzija su <b>O(m)</b>.</p>
        <p>Svaki korak pregleda najviše 64 polja. To je skuplji korak nego u prvom rešenju, ali ih ima mnogo manje.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>empty.swap(0, i)</code> dovede izabrano polje na početak, pa rekurzija dobija <code>&amp;mut empty[1..]</code>. Nije potrebno brisanje iz sredine niti kopija spiska.</li>
        <li><code>free &amp; free.wrapping_neg()</code> ostavlja samo najnižu jedinicu. <code>wrapping_neg</code> je negacija u dvojnom komplementu koja radi i za tip bez znaka. Više na stranici <a href="../../concepts/trailing-zeros-i-count-ones.html">trailing_zeros i count_ones</a>.</li>
        <li><code>#[derive(Default)]</code> pravi <code>Used</code> u kome su svi nizovi popunjeni nulama.</li></ul>`],
    ],
  };

  // ---------- 3. tačno pokrivanje ----------
  const exact = {
    id: "tacno_pokrivanje", tab: "3. Tačno pokrivanje", name: "Tačno pokrivanje", file: "exact_cover", title: "Svako pravilo ispuni tačno jednim upisom", height: H, fromLeft: true,
    time: "O(9ᵐ)", space: "O(m)",
    lead: "Sudoku se prevede u opštiji zadatak: od 729 mogućih upisa izaberi one koji svako od 324 pravila ispunjavaju <b>tačno jednom</b>. Zatim se uvek rešava pravilo sa najmanje preostalih mogućnosti.",
    pro: "Polja i cifre su ravnopravni, i radi za mnoge druge zagonetke", con: "Svaki upis menja na stotine brojača",
    why: [["Prednost", "Vidi i polje sa jednom cifrom i cifru sa jednim mestom, jednim istim pravilom."], ["Mana", "Priprema i održavanje tabele skupi su i kad je tabla laka."]],
    frames({ b }) {
      let first = true, firstDead = true, placeSeen = false;
      return summarize((v) => cover(b, v), (kind, s, { rule, options, ch, at }, gap) => {
        const pre = skipped(gap, s), spots = options?.map((o) => Math.floor(o / 9));
        const opts = options && (rule < 81 ? `cifre ${options.map((o) => (o % 9) + 1).join(", ")}` : `polja ${spots.map(pos).join(", ")}`);
        if (kind === "put") {
          const i = options.indexOf(ch), n = options.length;
          const extra = rule >= 81 && n === 1 && !placeSeen ? " Ovde se vidi prednost: samo polje možda prima i druge cifre, ali ova cifra nema gde drugde." : "";
          if (extra) placeSeen = true;
          const say = first ? `Pravila ima 324: svako polje mora da se popuni, i svaka cifra mora da se pojavi u svakom redu, koloni i kvadratu. Najmanje mogućnosti ima pravilo „${ruleName(rule)}“, samo ${n}. Biramo upis ${(ch % 9) + 1} na polje ${pos(at)}. On ispunjava četiri pravila odjednom.` : i ? `Pravilo „${ruleName(rule)}“: prethodna mogućnost nije uspela, pa je na redu ${(ch % 9) + 1} na polju ${pos(at)}.` : n === 1 ? `Pravilo „${ruleName(rule)}“ ima samo jednu mogućnost: ${(ch % 9) + 1} na polje ${pos(at)}.${extra}` : `Nijedno pravilo nije iznuđeno. Najmanje mogućnosti ima „${ruleName(rule)}“: ${opts}. Pokušavamo prvu.`;
          first = false;
          return shot(s, { rule, spots, at, name: ruleName(rule), n, hl: i || n > 1 ? ["min_by_key(|&rule| self.left[rule])", "if self.blocked[choice] == 0", "self.pick(choice);"] : ["min_by_key(|&rule| self.left[rule])", "self.pick(choice);"], say: pre + say });
        }
        if (kind === "dead") {
          const more = firstDead ? " Zato neki raniji upis mora da se povuče. <code>undo</code> vraća sve brojače koje je <code>pick</code> promenio." : " Povlačimo prethodni upis.";
          firstDead = false;
          return shot(s, { rule, spots, dead: true, name: ruleName(rule), n: options.length, hl: ["self.undo(choice);", "            false"], say: pre + (options.length ? `Pravilo „${ruleName(rule)}“: nijedna mogućnost nije uspela.` : `Pravilo „${ruleName(rule)}“ više ne može da se ispuni.`) + more });
        }
        return shot(s, { solved: true, answer: s.b.join(""), text: "sva pravila ispunjena", hl: ["let Some(rule) = tightest else"], say: pre + `Nijedno pravilo nije ostalo, pa je tabla rešena. Trebalo je ${writesText(s.writes)} za ${cellsText(s.depth)}, a ${num(s.undone)} ${plural(s.undone, "je povučen", "su povučena", "je povučeno")}.` });
      }, [12, 10, 5]).frames;
    },
    draw(f, { b }) {
      const met = 4 * (81 - f.b.filter((d) => !d).length);
      const m = [...grid(b, f.b, (i) => (i === f.at ? { state: "found" } : f.solved && !b[i] ? { state: "found" } : f.dead && f.rule < 81 && i === f.rule ? { state: "compare" } : f.dead && f.rule >= 81 && MEMBERS[Math.floor((f.rule - 81) / 9)].includes(i) && !f.b[i] ? { state: "compare" } : f.spots?.includes(i) ? { state: "active" } : null)), ...stats(f, emptyOf(b).length), mark.text("met", PX, 112, `ispunjenih pravila: ${met} od 324`, { cls: "label", size: 15 })];
      if (f.name) m.push(mark.text("rl", PX, 160, "pravilo koje se rešava", { cls: "label", size: 14 }), mark.cell("rule", PX, 169, 9 * PS - 3, 38, f.name, { size: 17, state: f.dead ? "compare" : "active" }), mark.text("rn", PX, 232, `mogućih upisa za njega: ${f.n}`, { cls: "label", size: 15 }));
      return [...m, ...formula(f.text, 300)];
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje gleda samo polja: koliko cifara sme na njih. Može da se pita i obrnuto: koliko mesta ima neka cifra u redu. Umesto da se to dopisuje kao poseban slučaj, oba pitanja se svedu na isto.</p>
        <p>Napravimo spisak svih pravila. Ima ih 324:</p>
        <ul><li>81: na svakom polju je neka cifra;</li><li>81: svaki red ima svaku cifru;</li><li>81: svaka kolona ima svaku cifru;</li><li>81: svaki kvadrat ima svaku cifru.</li></ul>
        <p>Mogućih upisa ima 81 · 9 = 729, i svaki ispunjava tačno četiri pravila, po jedno iz svake grupe. Treba izabrati upise tako da svako pravilo bude ispunjeno <b>tačno jednom</b>. To je zadatak tačnog pokrivanja, a postupak koji ga rešava je <a href="../../concepts/algoritam-x.html">Algoritam X</a> Donalda Knuta.</p>`],
      ["Zašto je tačno", `
        <p>„Tačno jednom“ govori dve stvari. Bar jednom: nijedno polje nije prazno i nijedna cifra ne nedostaje. Najviše jednom: nijedna se ne ponavlja. To je zajedno ceo sudoku, pa su rešenja dva zadatka ista.</p>
        <p>Sama pretraga je vraćanje unazad. Za izabrano pravilo probaju se svi upisi koji ga ispunjavaju. Jedan od njih mora da bude deo rešenja, pa se ništa ne propušta.</p>`],
      ["Kako rade brojači", `
        <p>Kad se upis izabere, njegova četiri pravila su ispunjena. Svi drugi upisi za ta pravila sada smetaju, jer bi ih ispunili po drugi put. Takav upis je blokiran, i ne računa se više kao mogućnost ni za jedno od svoja četiri pravila.</p>
        <p>Isti upis može da bude blokiran iz više razloga odjednom. Zato <code>blocked</code> broji razloge, a nije samo da ili ne. Brojevi mogućnosti se menjaju samo kad se sa nula pređe na jedan, i pri povlačenju kad se vrati na nulu.</p>`],
      ["Zamke", `
        <ul><li><b>Povlačenje mora da bude tačan obrt.</b> Ako bi <code>blocked</code> bio <code>bool</code>, povlačenje jednog upisa bi oslobodilo i one koje blokira neki drugi.</li>
        <li><b>Brojevi pravila.</b> Četiri grupe po 81 moraju da se ne preklapaju. Zato svaka počinje od svog broja: 0, 81, 162 i 243.</li>
        <li><b>Zadate cifre.</b> I one su upisi. Biraju se na početku, i nikad se ne povlače.</li></ul>`],
      ["Složenost sa brojevima", `
        <p>Granica je ista, <b>O(9ᵐ)</b>. Tabele imaju stalnu veličinu: 324 + 324 + 729 bajtova. Uz to ide rekurzija dubine najviše m, pa je dodatna memorija <b>O(m)</b>.</p>
        <p>Korak je skup. Izbor pravila čita 324 brojača, a jedan upis obiđe 4 · 9 = 36 drugih i za svaki tek blokirani promeni 4 brojača. Zato se ovo isplati tek kad ušteđeno pogađanje to nadoknadi.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>std::array::from_fn</code> pravi niz stalne dužine računajući svaki član iz njegovog mesta. Nema ni <code>Vec</code>-a ni alokacije.</li>
        <li>Knut koristi dvostruko povezane liste, poznate kao „plešući linkovi“ (Dancing Links). U Rustu bi to bili indeksi u nizovima. Ovde je tabela mala i pravilna, pa brojači rade isti posao jednostavnije.</li>
        <li>Pomoćne funkcije <code>rules</code> i <code>choices</code> računaju tabelu umesto da je čuvaju.</li></ul>`],
    ],
  };

  // ---------- 4. širenje ograničenja ----------
  const list = (f, at) => `${f.b[at]} na ${pos(at)}`;
  const some = (b, cells) => cells.slice(0, 4).map((at) => `${b[at]} na ${pos(at)}`).join(", ") + (cells.length > 4 ? ` i još ${cells.length - 4}` : "");
  const spread = {
    id: "sirenje_ogranicenja", tab: "4. Širenje ograničenja", name: "Širenje ograničenja", file: "propagation", best: true, technique: ["Constraint propagation", "Minimum remaining values", "Bitmask", "Backtracking"], title: "Upiši sve što je iznuđeno, pa tek onda pogađaj", height: H, fromLeft: true,
    time: "O(9ᵐ)", space: "O(m²)",
    lead: "Dva pravila se ponavljaju dok god nešto daju: <b>polje sa jednom mogućom cifrom</b> i <b>cifra sa jednim mogućim mestom</b>. Tek kad oba stanu, pretpostavi se jedna cifra i sve se ponovi.",
    pro: "Najmanje pogađanja, a svaki krug je jeftin", con: "Svaka pretpostavka nosi svoju kopiju stanja",
    why: [["Zašto baš ovo", "Većinu tabli reši bez ijedne pretpostavke, a na teškima ih je malo."], ["Šta košta", "Kopija je mala: 54 bajta maski i spisak praznih polja."]],
    frames({ b }) {
      const seenKinds = new Set(), told = (k) => { const was = seenKinds.has(k); seenKinds.add(k); return was; };
      return summarize((v) => propagate(b, v), (kind, s, { placed, why, stuck, unit, digit, at, d, free }, gap) => {
        const pre = skipped(gap, s), base = { kind, b: [...s.b], writes: s.writes, guesses: s.guesses, wrong: s.wrong, level: s.level, depth: s.depth };
        if (kind === "only_digit") return { ...base, placed, hl: ["if free.count_ones() == 1", "put(board, &mut used, at, free);"], say: pre + `Prvo pravilo: ${some(s.b, placed)}.${told(kind) ? "" : " Na svako od tih polja smela je samo jedna cifra u trenutku kad je stiglo na red. Upis odmah menja maske, pa polja koja dolaze kasnije u istom prolazu već vide nove zabrane."}` };
        if (kind === "only_place") return { ...base, placed, hl: ["let single = units(at)", "if only != 0"], say: pre + `Drugo pravilo: ${some(s.b, placed)}.${told(kind) ? "" : ` Na primer, ${s.b[why[0]]} ${unitIn(why[1])} nema drugog mesta osim polja ${pos(why[0])}, iako na njega možda smeju i druge cifre. Najmanje mogućnosti prvo ovo ne vidi.`}` };
        if (kind === "guess") { const i = digitsOf(free).indexOf(d); return { ...base, at, guess: true, hl: ["let mut guess = used;", "put(board, &mut guess, at, free);", "empty.clone()"], say: pre + (i ? `Pošto je prethodna pretpostavka pala, na polje ${pos(at)} ide ${d}.${i === ones(free) - 1 && s.level === 1 ? " To je poslednja mogućnost, pa je ova cifra sigurno tačna." : ""} Maske i spisak praznih polja su kopija od pre pretpostavke, pa ništa ne mora da se briše.` : `Nijedno pravilo više ne pomaže, pa mora da se pogađa. Polje ${pos(at)} prima ${digitsOf(free).join(", ")}. Pretpostavimo ${d}.`) }; }
        if (kind === "fail") return { ...base, at: stuck, unit: stuck == null ? unit : null, hl: ["if stuck || (0..27).any", "return false;"], say: pre + (stuck != null ? `Na polje ${pos(stuck)} ne sme nijedna cifra.` : `Cifra ${digit} ${unitIn(unit)} nema više nijedno mesto.`) + (told(kind) ? " Pretpostavka otpada." : " Pretpostavka je dakle bila pogrešna. Otkrivena je iz samih pravila, bez daljeg pogađanja.") };
        if (kind === "spent") return { ...base, at, spent: true, hl: ["free &= free - 1;", "        false"], say: pre + `Nijedna cifra za polje ${pos(at)} nije uspela. Pogrešna je pretpostavka na višem nivou, pa se vraćamo na nju.` };
        return { ...base, solved: true, answer: s.b.join(""), text: "rešeno", hl: ["return true; // praznih"], say: pre + `Praznih polja više nema i tabla je rešena. ${s.guesses ? `Trebalo je ${times(s.guesses, "pretpostavka", "pretpostavke", "pretpostavki")}, od toga ${s.wrong ? `${num(s.wrong)} ${plural(s.wrong, "pogrešna", "pogrešne", "pogrešnih")}` : "nijedna pogrešna"}.` : "Nijedna cifra nije pogođena nasumice, sve su iznuđene."}` };
      }, [14, 12, 5]).frames;
    },
    draw(f, { b }) {
      const used = usedOf(f.b);
      const m = grid(b, f.b, (i) => (f.placed?.includes(i) ? { state: "found" } : i === f.at ? { state: f.guess ? "active" : "compare" } : f.unit != null && MEMBERS[f.unit].includes(i) ? { state: "compare" } : f.solved && !b[i] ? { state: "found" } : !f.b[i] ? { text: ones(freeAt(used, i)) + "×", size: 12, state: "ghost" } : null));
      m.push(...lines([`upisa: ${num(f.writes)}`, `pretpostavki: ${num(f.guesses)}, pogrešnih: ${num(f.wrong)}`, `popunjeno: ${f.depth} od ${emptyOf(b).length}`]));
      const step = { only_digit: 0, only_place: 1, guess: 2, spent: 2, fail: 3 }[f.kind];
      ["1. polje sa jednom cifrom", "2. cifra sa jednim mestom", "3. pretpostavka", "protivrečnost: nazad"].forEach((t, i) => m.push(mark.cell("p" + i, PX, 118 + i * 46, 9 * PS - 3, 38, t, { size: 16, state: i === step ? (f.kind === "fail" || f.kind === "spent" ? "compare" : f.kind === "guess" ? "active" : "found") : "ghost" })));
      m.push(mark.text("lv", PX, 324, `pretpostavki na koje se trenutno oslanja: ${f.level}`, { cls: "label", size: 14 }));
      return [...m, ...formula(f.text, 366)];
    },
    article: [
      ["Ideja", `
        <p>Čovek ne rešava sudoku isprobavanjem. Prvo traži polja i cifre koji su iznuđeni. Svaki upis steže pravila oko sebe, pa često iznudi sledeći, i lanac se nastavlja. To se zove <a href="../../concepts/sirenje-ogranicenja.html">širenje ograničenja</a>.</p>
        <p>Dva pravila su dovoljna:</p>
        <ol><li><b>Polje sa jednom cifrom.</b> Red, kolona i kvadrat su već zauzeli ostalih osam.</li>
        <li><b>Cifra sa jednim mestom.</b> U nekoj celini preostalo je samo jedno polje na koje ona sme.</li></ol>
        <p>Kad nijedno ne daje ništa, pretpostavi se cifra na polju sa najmanje mogućnosti, pa pravila ponovo krenu.</p>`],
      ["Zašto je tačno", `
        <p>Oba pravila upisuju samo ono što mora da važi u <b>svakom</b> rešenju koje se slaže sa dosadašnjom tablom. Ništa se ne gubi. Grana se odbacuje samo kad polje nema cifru ili cifra nema mesto, a tada rešenja u njoj sigurno nema.</p>
        <p>Kod pretpostavke se redom probaju sve cifre koje smeju na to polje, pa je pretraga potpuna kao i u prvom rešenju.</p>`],
      ["Kako se nađe cifra sa jednim mestom", `
        <p>Trebalo bi za svaku od 27 celina i svaku cifru prebrojati mesta. To je 243 brojanja. Bitmaske to urade u jednom prolazu kroz prazna polja, sa dva broja po celini:</p>
        <pre>twice |= once &amp; free     cifre viđene bar dvaput
once  |= free            cifre viđene bar jednom</pre>
        <p>Cifra koja je u <code>once</code>, a nije u <code>twice</code>, ima tačno jedno mesto. Svih devet cifara se broji odjednom, jer svaka ima svoj bit. Ako neke nema ni u <code>once</code> ni među upisanima, mesta više nema, i grana otpada.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled dva reda iznad.</b> Ako se prvo promeni <code>once</code>, svaka cifra odmah izgleda kao da je viđena dvaput.</li>
        <li><b>Zastareli podaci.</b> U drugom pravilu su <code>once</code> i <code>twice</code> izračunati pre upisa. Zato se pre svakog upisa proverava i sadašnja maska: <code>free(&amp;used, at) &amp; single</code>.</li>
        <li><b>Prljava tabla.</b> Pogrešna pretpostavka ostavlja svoje cifre na tabli. To ne smeta, jer se stanje čita iz maski i spiska praznih polja, a sledeći pokušaj iste cifre prepiše. Na kraju na svakom polju stoji ona iz uspešne grane. Kad tabla ne bi imala rešenje, ostala bi prljava, ali zadatak garantuje da ima.</li></ul>`],
      ["Složenost sa brojevima", `
        <p>Gornja granica je i dalje <b>O(9ᵐ)</b>, jer niko ne može da obeća da će pravila pomoći. Jedan krug je jeftin: dva prolaza kroz najviše 64 prazna polja, sa po nekoliko operacija nad bitovima.</p>
        <p>Svaki nivo pretpostavke kopira spisak praznih polja. Nivoa može da bude najviše m, a spisak se stalno skraćuje, pa je memorija <b>O(m²)</b>. U brojkama: najviše 64 · 65 / 2 = 2080 mesta, odnosno oko 17 kilobajta, a u praksi je nivoa tek nekoliko.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/retain.html"><code>retain</code></a> radi dve stvari odjednom: upisuje iznuđenu cifru i izbacuje polje iz spiska. Zatvaranje sme da menja <code>used</code> i <code>board</code>, jer ih <code>retain</code> ne dira.</li>
        <li><code>[u16; 27]</code> ima <code>Copy</code>, pa je <code>let mut guess = used</code> prava kopija. Zato nema ni povlačenja.</li>
        <li><code>free &amp;= free - 1</code> briše najnižu jedinicu. Zajedno sa <code>trailing_zeros</code> to je uobičajen obilazak bitmaske, objašnjen na stranici <a href="../../concepts/trailing-zeros-i-count-ones.html">trailing_zeros i count_ones</a>.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Kad pretraga traje predugo, retko pomaže da se isti koraci samo ubrzaju. Više vredi da ih bude manje. Dva načina rade skoro uvek: prvo izvuci sve što je sigurno, a kad moraš da pogađaš, pogađaj tamo gde je mogućnosti najmanje.</p>`],
    ],
  };

  // ---------- slučajne table ----------
  const FULL = "534678912672195348198342567859761423426853791713924856961537284287419635345286179";
  const shuffled = (rnd, a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const inputOf = (b) => ({ b, solution: solutions(b, 1)[0] });

  LC.start({
    number: 37, title: "Sudoku Solver", difficulty: "Teško", url: "https://leetcode.com/problems/sudoku-solver/",
    meta: {
      date: "2026-12-13", card: "čeka: Raspored uz ograničenja", summary: "Popuni sudoku tablu tako da svaki red, kolona i kvadrat imaju sve cifre.",
      topics: ["Bit manipulation", "Recursion"],
      techniques: ["Algorithm X", "Bitmask", "Minimum remaining values", "Constraint propagation", "Backtracking"],
      structures: ["Matrix", "Array", "Vec"],
      rust: ["any and all", "let else", "Bit shifts", "retain", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "board", label: "board", size: 46 }],
      presets: [
        { label: "Teža: mora da se pogađa", values: { board: "5...4.9.. ..7.63... 1..7..56. ....8.79. ..1...... .4...612. .5..9.... ...4..... 32......8" } },
        { label: "LeetCode: sve je iznuđeno", values: { board: "53..7.... 6..195... .98....6. 8...6...3 4..8.3..1 7...2...6 .6....28. ...419..5 ....8..79" } },
        { label: "Poznata teška tabla", values: { board: "1....7.9. .3..2...8 ..96..5.. ..53..9.. .1..8...2 6....4... 3......1. .4......7 ..7...3.." } },
        { label: "Mnogo pretpostavki", values: { board: "8........ ..36..... .7..9.2.. .5...7... ....457.. ...1...3. ..1....68 ..85...1. .9....4.." } },
        { label: "Protiv pretrage redom", values: { board: "......... .....3.85 ..1.2.... ...5.7... ..4...1.. .9....... 5......73 ..2.1.... ....4...9" } },
        { label: "Samo tri prazna polja", values: { board: "534678912 672195348 19.342567 859761423 426.53791 713924856 961537284 28741963. 345286179" } },
      ],
      parse(v) {
        const t = v.board.replace(/[\s,"'[\]]/g, "").replace(/0/g, ".");
        if (!/^[1-9.]*$/.test(t)) throw new Error("board: dozvoljene su samo cifre od 1 do 9 i tačka za prazno polje.");
        if (t.length !== 81) throw new Error(`board: potreban je 81 znak, red po red, a ima ih ${t.length}. Razmaci se ne broje.`);
        const b = [...t].map((c) => (c === "." ? 0 : +c));
        if (clash(b)) throw new Error("board: neka cifra se već ponavlja u redu, koloni ili kvadratu.");
        if (b.filter(Boolean).length < 17) throw new Error("board: sa manje od 17 cifara rešenje ne može da bude jedinstveno.");
        const found = solutions(b, 2);
        if (found.length !== 1) throw new Error(found.length ? "board: tabla ima više od jednog rešenja, a zadatak garantuje tačno jedno." : "board: tabla nema rešenje.");
        return { b, solution: found[0] };
      },
      random(rnd) {
        const map = shuffled(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]), b = [...FULL].map((c) => map[+c - 1]), want = 4 + Math.floor(rnd() * 42);
        let n = 0;
        for (const at of shuffled(rnd, Array(81).keys())) {
          if (n === want) break;
          const was = b[at];
          b[at] = 0;
          if (solutions(b, 2).length > 1) b[at] = was; else n++;
        }
        return inputOf(b);
      },
      valid({ b, solution }, answer) {
        const a = [...answer].map(Number);
        return a.length === 81 && a.every((d, at) => d >= 1 && d <= 9 && (!b[at] || b[at] === d)) && !clash(a) && answer === solution;
      },
    },
    scenes: [task, inOrder, fewest, exact, spread],
    compare: {
      nLabel: "broj praznih polja m",
      layouts: [["usual", "obične table"], ["hard", "teške table"], ["against", "protiv pretrage redom"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Kad jedan prolaz traje duže od sekunde, uzeta su tri. Obične table: po 100 različitih, sa nasumično obrisanim ciframa. Teške: po 24, napravljene od nekoliko poznatih teških tabli zamenom cifara, redova i kolona. Treći raspored je jedna tabla, kojoj su za manje m gornji redovi već popunjeni. Sve imaju tačno jedno rešenje.",
      verdictTitle: "Izabrano: širenje ograničenja",
      verdict(bench, num) {
        const last = (l) => bench[l].at(-1), x = (r, f) => r[f] / r.propagation, show = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const time = (ns) => (ns >= 1e9 ? `${num(Math.round(ns / 1e8) / 10)} s` : ns >= 1e6 ? `${num(Math.round(ns / 1e5) / 10)} ms` : `${num(Math.round(ns / 100) / 10)} µs`);
        const all = [...bench.usual, ...bench.hard, ...bench.against], span = (rows, f) => { const r = rows.map((q) => x(q, f)); return `od ${show(Math.min(...r))} do ${show(Math.max(...r))}`; };
        const lost = Object.entries(bench).flatMap(([, rows]) => rows).filter((r) => ["in_order", "fewest_first", "exact_cover"].some((f) => r[f] < r.propagation));
        const h = last("hard"), a = last("against"), slow = Math.max(...all.map((r) => r.propagation));
        return `<p>Sva četiri rešenja imaju istu gornju granicu, O(9ᵐ), pa odlučuje merenje. ${lost.length ? `Širenje ograničenja je najbrže u ${all.length - lost.length} od ${all.length} izmerenih redova.` : "Širenje ograničenja je najbrže u svakom izmerenom redu, i na lakim i na teškim tablama."} Njegov najsporiji red je ${time(slow)} po tabli, i to na poznatim teškim tablama.</p>
        <ul><li><b>Zašto ne redom:</b> na lakim tablama je prihvatljivo, ali na tabli smišljenoj protiv njega traje ${time(a.in_order)}, prema ${time(a.propagation)}. Na teškima sa 64 prazna polja u proseku treba ${time(h.in_order)}.</li>
        <li><b>Zašto ne najmanje mogućnosti:</b> ${span(bench.usual, "fewest_first")} puta sporije na običnim tablama, a ${span(bench.hard, "fewest_first")} puta na teškim. Ne vidi cifru sa jednim mestom, pa pogađa i kad ne mora. Kod je zato kraći, i to je najbolji izbor ako ti je jednostavnost važnija.</li>
        <li><b>Zašto ne tačno pokrivanje:</b> pogađa retko, ali mu je svaki korak skup. Na običnim tablama je ${span(bench.usual, "exact_cover")} puta sporije, a na teškim ${span(bench.hard, "exact_cover")} puta.</li>
        <li><b>Gde izabrano može da izgubi:</b> na pojedinačnim tablama. Merenja su proseci više tabli, a među teškima ima i takvih na kojima tačno pokrivanje pogodi bolji put i završi ranije.</li></ul>`;
      },
      article: [
        ["Broj upisa i cena upisa", `
          <p>Vreme je proizvod dva broja: koliko upisa treba i koliko jedan košta. Evo prebrojanih upisa na četiri table; isti su na svakom računaru.</p>
          <table><thead><tr><th>tabla</th><th>redom</th><th>najmanje mogućnosti</th><th>tačno pokrivanje</th><th>širenje</th></tr></thead><tbody>
          <tr><td>LeetCode primer, m = 51</td><td>4.208</td><td>51</td><td>51</td><td>51</td></tr>
          <tr><td>početni primer ovde, m = 57</td><td>1.089</td><td>171</td><td>84</td><td>113</td></tr>
          <tr><td>„Mnogo pretpostavki“, m = 60</td><td>49.558</td><td>9.689</td><td>1.471</td><td>2.000</td></tr>
          <tr><td>„Protiv pretrage redom“, m = 64</td><td>69.175.316</td><td>2.686</td><td>64</td><td>64</td></tr></tbody></table>
          <p>Tačno pokrivanje ima najmanje upisa. Širenje ograničenja ih ima nešto više, ali su većinom iznuđeni i upisuju se u istom prolazu, bez ponovnog izbora polja. Zato na kraju pobeđuje.</p>`],
        ["Kako čitati grafikon", `
          <p>Osa je broj praznih polja. Obe ose su logaritamske, pa prava linija ne znači stalno vreme, nego stalan stepen rasta.</p>
          <p>Na <b>običnim tablama</b> se linija pretrage redom naglo odvaja kad praznih polja bude više od četrdesetak. Do tada je dovoljno zadatih cifara da se greške brzo otkriju.</p>
          <p>Na <b>teškim tablama</b> broj praznih polja ne određuje težinu. Tabla sa 60 ume da bude mnogo teža od one sa 64, jer je važno gde su cifre, a ne koliko ih ima.</p>
          <p>Treći raspored pokazuje koliko malo treba da se pretraga redom pokvari: razlika između dve susedne tačke je samo jedan popunjen red.</p>`],
        ["Zašto složenost ovde ne pomaže", `
          <p>O(9ᵐ) je ista granica za sva četiri rešenja, i sva četiri su daleko ispod nje. Za sudoku proizvoljne veličine ne zna se postupak koji bi bio uvek brz: zadatak je NP-potpun.</p>
          <p>Zato se ovakvi zadaci porede merenjem, i to na tablama koje su teške. Samo na lakima bi i prvo rešenje delovalo sasvim dobro.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Razgovor za posao:</b> napiši rešenje redom, pa dodaj izbor polja sa najmanje mogućnosti. To je mala izmena sa velikim učinkom.</li>
          <li><b>Mnogo tabli ili nepoznate table:</b> širenje ograničenja.</li>
          <li><b>Druge zagonetke</b> u kojima se nešto pokriva tačno jednom, na primer slaganje pločica ili <a href="../leetcode_0051_n_queens/index.html">raspored dama</a>: tačno pokrivanje, jer se menja samo spisak pravila.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Redom, ali sa bitmaskama.</b> Isti broj upisa kao prvo rešenje, samo jeftinija provera. Tabla smišljena protiv njega bi i dalje bila nepremostiva.</li>
          <li><b>Plešući linkovi.</b> Knutova izvedba Algoritma X povezanim listama. Ista ideja kao treće rešenje.</li>
          <li><b>Ljudske tehnike</b>, kao što su parovi i „X-krilo“. Dodatno smanjuju broj pretpostavki, ali svaka traži još koda, a pretpostavke su ovde već jeftine.</li>
          <li><b>Sve table odjednom.</b> Isprobavanje svih popunjavanja bez provere usput je O(9ᵐ) doslovno, i ne bi završilo ni za dvadesetak praznih polja.</li></ul>`],
      ],
    },
  });
})();
