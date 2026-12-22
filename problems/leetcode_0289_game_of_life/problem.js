// Game of Life: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const living = (n) => `${n} ${plural(n, "živ sused", "živa suseda", "živih suseda")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const spot = ([r, c]) => `(${r}, ${c})`.replaceAll("-", "−");
  const has = (list, r, c) => !!list?.some((p) => p[0] === r && p[1] === c);
  const copy = (b) => b.map((row) => [...row]);
  const range = (n) => Array.from({ length: n }, (_, i) => i);

  // ---------- račun ----------
  const MAX_R = 5, MAX_C = 6;
  const around = ([r, c]) => [-1, 0, 1].flatMap((dr) => [-1, 0, 1].flatMap((dc) => (dr || dc ? [[r + dr, c + dc]] : [])));
  const count = (b, p) => around(p).filter(([r, c]) => b[r]?.[c] === 1).length;
  const rule = (old, n) => (n === 3 || (n === 2 && old === 1) ? 1 : 0);
  /** Tačan odgovor pravo iz pravila, nezavisno od scena. */
  const expected = (b) => b.map((row, r) => row.map((v, c) => rule(v, count(b, [r, c]))));
  const cells = (b, v = 1) => b.flatMap((row, r) => row.flatMap((x, c) => (x === v ? [[r, c]] : [])));
  const total = (b) => b.flat().reduce((s, v) => s + v, 0);
  const fate = (old, n) => (old ? (n < 2 ? "umire, jer je usamljeno" : n > 3 ? "umire, jer mu je pretesno" : "ostaje živo") : n === 3 ? "oživi" : "ostaje mrtvo");

  // ---------- crtanje ----------
  const S = 36, P = 42, Y = 78;
  /** Tabla sa levim gornjim uglom u (x0, y0). `text(r, c)` i `look(r, c)` daju sadržaj i stanje polja. */
  function grid(key, x0, y0, b, look, text = (r, c) => b[r][c]) {
    const out = [];
    for (let c = 0; c < b[0].length; c++) out.push(mark.text(`${key}c${c}`, x0 + c * P + S / 2, y0 - 9, c, { anchor: "middle", cls: "label", size: 12 }));
    b.forEach((row, r) => {
      out.push(mark.text(`${key}r${r}`, x0 - 9, y0 + r * P + S / 2 + 4, r, { anchor: "end", cls: "label", size: 12 }));
      row.forEach((v, c) => out.push(mark.cell(`${key}${r}_${c}`, x0 + c * P, y0 + r * P, S, S, text(r, c), { size: 16, state: look(r, c) ?? (v ? "seen" : "dim") })));
    });
    return out;
  }
  const PANEL = 540;
  const panel = (lines, y = 110) => lines.map((t, i) => mark.text("p" + i, PANEL, y + i * 30, t, { anchor: "middle", cls: i ? "label" : "strong", size: i ? 14 : 20 }));
  const title = (key, x, t) => mark.text(key, x, 38, t, { cls: "label", size: 14 });
  const LEFT = 56, RIGHT = 440;

  // ---------- zadatak ----------
  /** Pogrešan način: upis pravo u tablu, uz čitanje već upisanih brojeva. */
  function careless(b) {
    const a = copy(b);
    a.forEach((row, r) => row.forEach((v, c) => { a[r][c] = rule(v, count(a, [r, c])); }));
    return a;
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Sva polja se menjaju u istom trenutku", height: 310,
    lead: "Svako polje je živo (1) ili mrtvo (0), i ima do osam suseda, sa uglovima. Od broja <b>živih</b> suseda zavisi šta će biti u sledećem koraku. Tabla se menja u mestu.",
    frames({ b }) {
      const f = [], next = expected(b), rows = b.length, cols = b[0].length, wrong = careless(b);
      const all = b.flatMap((row, r) => row.map((v, c) => ({ p: [r, c], v, n: count(b, [r, c]) })));
      f.push({ lines: [`tabla ${rows} × ${cols}`, `živih: ${total(b)}`], say: `Tabla ima ${fields(rows * cols)}, a ${plural(total(b), "živo je", "živa su", "živih je")} ${total(b)}. Pravilo je isto za sva, i gleda samo susede.` });
      const show = (o, say) => o && f.push({ at: o.p, lines: [`polje ${spot(o.p)}`, living(o.n), fate(o.v, o.n)], say });
      const stay = all.find((o) => o.v && (o.n === 2 || o.n === 3)), die = all.find((o) => o.v && o.n > 3) ?? all.find((o) => o.v && o.n < 2), born = all.find((o) => !o.v && o.n === 3), none = all.find((o) => !o.v && o.n !== 3);
      show(stay, stay && `Živo polje ${spot(stay.p)} ima ${living(stay.n)}. Sa dva ili tri ostaje živo.`);
      show(die, die && `Živo polje ${spot(die.p)} ima ${living(die.n)}. ${die.n > 3 ? "Više od tri je previše, pa umire." : "Manje od dva je premalo, pa umire."}`);
      show(born, born && `Mrtvo polje ${spot(born.p)} ima tačno tri živa suseda, pa <b>oživi</b>. Sa dva ili četiri ostalo bi mrtvo.`);
      if (!born) show(none, none && `Mrtvo polje ${spot(none.p)} ima ${living(none.n)}. Oživi samo sa tačno tri, pa ostaje mrtvo.`);
      const bad = all.filter(({ p: [r, c] }) => wrong[r][c] !== next[r][c]).map((o) => o.p);
      if (bad.length) f.push({ wrong, bad, lines: [], say: `<b>Zamka:</b> ako se polja obrade redom i odmah upišu, kasnija broje već promenjene susede. Desno je šta se tada dobije. ${bad.length === 1 ? `Pogrešno je polje ${spot(bad[0])}` : `Pogrešnih polja je ${bad.length}`}.` });
      f.push({ next, answer: next, lines: [], say: `Ovo je tačno sledeće stanje: ${plural(total(next), "živo je", "živa su", "živih je")} ${total(next)}. Svako rešenje mora da sačuva staro stanje dok ga neko još čita, a razlikuju se po tome <b>gde ga čuva</b>.` });
      return f;
    },
    draw(f, { b }) {
      const near = f.at ? around(f.at) : [];
      const m = [title("tl", LEFT, "sada"), ...grid("a", LEFT, Y, b, (r, c) => (f.at && r === f.at[0] && c === f.at[1] ? "active" : has(near, r, c) && b[r][c] ? "compare" : undefined))];
      const other = f.wrong ?? f.next;
      if (other) m.push(title("tr", RIGHT, f.wrong ? "upis odmah, pogrešno" : "sledeći korak"), ...grid("b", RIGHT, Y, other, (r, c) => (f.bad ? (has(f.bad, r, c) ? "compare" : undefined) : other[r][c] ? "found" : undefined)));
      return [...m, ...panel(f.lines)];
    },
    article: [
      ["Pravila", `
        <ul><li>Živo polje sa manje od dva živa suseda umire.</li>
        <li>Živo polje sa dva ili tri živa suseda ostaje živo.</li>
        <li>Živo polje sa više od tri živa suseda umire.</li>
        <li>Mrtvo polje sa tačno tri živa suseda oživi.</li></ul>
        <p>Kraće: <b>sa tri je živo u svakom slučaju, sa dva ostaje kakvo jeste, inače je mrtvo.</b> Tako je napisano i u kodu.</p>
        <p>Pravila je smislio Džon Konvej 1970. Primer su ${concept("celularni-automat", "celularnog automata")}: mreža u kojoj svako polje gleda samo susede, a iz toga nastaju oblici koji miruju, trepere ili putuju.</p>`],
      ["Primer sa LeetCode-a", `
        <pre>0 1 0        0 0 0
0 0 1   ->   1 0 1
1 1 1        0 1 1
0 0 0        0 1 0</pre>
        <p>To je jedrilica. Posle četiri koraka izgleda isto, samo je jedno polje niže i desno.</p>`],
      ["U čemu je teškoća", `
        <p>Pravilo je lako. Teško je što se sva polja menjaju <b>istovremeno</b>, a program ih obrađuje jedno po jedno. Kad polje dobije novo stanje, njegovi desni i donji susedi još nisu obrađeni, i njima treba staro.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabla ima od 1 do 25 redova i od 1 do 25 kolona.</li>
        <li>Svako polje je 0 ili 1.</li>
        <li>Van table nema ničega: polje u uglu ima tri suseda, a ne osam.</li></ul>
        <p>Dodatna pitanja: može li bez druge table, i šta ako je tabla beskonačna? Na prvo odgovaraju drugo i četvrto rešenje, a na drugo treće.</p>`],
    ],
  };

  // ---------- 1. kopija ----------
  const full = {
    id: "kopija", tab: "1. Kopija table", name: "Kopija table", file: "full_copy", technique: ["Simulation"], title: "Čita se staro, upisuje se novo", height: 310,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Cela tabla se prepiše sa strane. Susedi se broje samo u kopiji, pa u pravu tablu sme da se upisuje bilo kojim redom.",
    pro: "Najlakše za pisanje i proveru; radi za svako pravilo", con: "Još jedna cela tabla u memoriji",
    why: [["Prednost", "Čitanje i upis su potpuno razdvojeni, pa greška sa redosledom nije moguća."], ["Mana", "Zadatak pita može li bez toga, a može."]],
    frames({ b }) {
      const f = [], a = copy(b), next = expected(b);
      let told = false;
      f.push({ a: copy(a), start: true, hl: ["let old = board.clone();"], say: "Pre prve promene se napravi kopija. Od sada se iz nje samo čita, a u tablu samo upisuje." });
      b.forEach((row, r) => row.forEach((v, c) => {
        const n = count(b, [r, c]), first = r === 0 && c === 0;
        a[r][c] = next[r][c];
        let more = "";
        const changed = around([r, c]).find(([y, x]) => b[y]?.[x] != null && a[y][x] !== b[y][x]);
        if (!told && changed) { told = true; more = ` Sused ${spot(changed)} je u tabli već promenjen, ali se čita iz kopije, gde i dalje piše ${b[changed[0]][changed[1]]}.`; }
        f.push({ a: copy(a), at: [r, c], hl: first ? ["around += cell;", "around -= old[r][c];"] : ["board[r][c] = i32::from(lives);"], say: `${first ? `Polje ${spot([r, c])} je u uglu, pa se kvadrat 3 × 3 oko njega odseče na ivici. ` : `Polje ${spot([r, c])}: `}${first ? `Ima ${living(n)}` : living(n)}, ${v ? "živo" : "mrtvo"} ${fate(v, n)}.${more}` });
      }));
      f.push({ a: copy(a), done: true, answer: copy(a), hl: ["pub fn game_of_life"], say: `Sva polja su obrađena. Kopija više nije potrebna. Živih je bilo ${total(b)}, a sada ih je ${total(a)}.` });
      return f;
    },
    draw(f, { b }) {
      const done = (r, c) => f.at && (r < f.at[0] || (r === f.at[0] && c <= f.at[1])), near = f.at ? around(f.at) : [];
      return [title("tl", LEFT, "old: kopija, samo se čita"), ...grid("a", LEFT, Y, b, (r, c) => (f.at && r === f.at[0] && c === f.at[1] ? "active" : has(near, r, c) && b[r][c] ? "compare" : f.done ? "ghost" : undefined)),
        title("tr", RIGHT, "board: samo se upisuje"), ...grid("b", RIGHT, Y, f.a, (r, c) => (f.start ? undefined : f.at && r === f.at[0] && c === f.at[1] ? "active" : done(r, c) || f.done ? (f.a[r][c] ? "found" : "dim") : "ghost"))];
    },
    article: [
      ["Ideja", `
        <p>Dve table, sa jasnom podelom posla: jedna je „pre“, druga „posle“. To je uobičajen oblik svake ${concept("simulacija", "simulacije")} u kojoj se sve menja istovremeno. Kad se radi mnogo koraka, table samo menjaju uloge, pa se kopija ne pravi iznova.</p>`],
      ["Zašto je tačno", `
        <p>Novo stanje polja zavisi samo od starih stanja njega i suseda. Sva se čitaju iz kopije, a kopija se ne menja. Zato ni redosled nije važan: tabla bi mogla da se obradi i od kraja.</p>`],
      ["Kvadrat 3 × 3 umesto osam provera", `
        <p>Uobičajen kod ide kroz osam pomeraja i za svaki pita da li je na tabli. Ovde se odmah uzme deo reda od c − 1 do c + 1, odsečen na ivici, i sve u njemu sabere. U zbir uđe i samo polje, pa se na kraju oduzme.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>: za svako polje najviše devet čitanja. Za 25 × 25 je to 625 polja i oko 5.300 čitanja.</p>
        <p><b>Memorija, O(m · n)</b>: kopija ima 625 brojeva od po četiri bajta, uz zasebno zauzimanje za svaki red.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljeno oduzimanje.</b> Bez njega živo polje broji i sebe, pa sa dva suseda izgleda kao da ih ima tri.</li>
        <li><b>Samo četiri suseda.</b> Uglovi se ovde računaju, za razliku od zadataka sa kretanjem po mreži.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("clone", "clone")} nad ${code("Vec<Vec<i32>>")} pravi pravu, duboku kopiju: nov spoljni niz i nov niz za svaki red.</li>
        <li>${code("r.saturating_sub(1)")} na redu 0 ostaje 0, a ${code("rows.min(r + 2)")} seče donju ivicu.</li></ul>`],
    ],
  };

  // ---------- 2. drugi bit ----------
  const second = {
    id: "drugi_bit", tab: "2. Drugi bit", name: "Drugi bit", file: "second_bit", technique: ["In-place modification", "Bit packing"], title: "Staro i novo stanje u istom broju", height: 310,
    time: "O(m · n)", space: "O(1)",
    lead: "Polje je broj od 32 bita, a koristi samo jedan. Novo stanje se upiše u sledeći bit, pa staro ostane čitljivo. Na kraju se svi brojevi pomere za jedno mesto udesno.",
    pro: "Bez dodatne memorije, za tablu bilo koje veličine", con: "Broji susede polje po polje, kao i kopija, a radi samo ako u broju ima slobodnih bitova",
    why: [["Prednost", "Jedino rešenje bez dodatne memorije koje ne zavisi od širine table."], ["Mana", "Po brzini je blizu kopije: isto brojanje, a umesto prepisivanja još jedan prolaz."]],
    frames({ b }) {
      const f = [], next = expected(b), rows = b.length, cols = b[0].length;
      let told = false, k = 0;
      f.push({ made: 0, hl: ["pub fn game_of_life"], say: `U svakom polju je 0 ili 1, dakle zauzet je samo bit 0. Bit 1 je slobodan, i u njega će ići novo stanje. Na slici će obrađeno polje imati dve cifre: <b>levo novo, desno staro</b>.` });
      b.forEach((row, r) => row.forEach((v, c) => {
        k++;
        const n = count(b, [r, c]), first = k === 1, changed = around([r, c]).find(([y, x]) => b[y]?.[x] != null && y * cols + x < k - 1 && next[y][x] !== b[y][x]);
        let more = "";
        if (!told && changed) { told = true; more = ` Sused ${spot(changed)} je već obrađen i u njemu piše ${next[changed[0]][changed[1]]}${b[changed[0]][changed[1]]}. Izraz ${code("& 1")} uzima samo desnu cifru, dakle <b>staro stanje</b>.`; }
        f.push({ made: k, at: [r, c], hl: more ? ["around += cell & 1;"] : ["board[r][c] |= i32::from(lives) << 1;"], say: `Polje ${spot([r, c])}: ${living(n)}, ${v ? "živo" : "mrtvo"} ${fate(v, n)}. ${first ? `Ispred stare cifre ${v} dopisuje se ${next[r][c]}.` : `Piše ${next[r][c]}${v}.`}${more}` });
      }));
      f.push({ made: k, ready: true, hl: ["for cell in board.iter_mut().flatten() {"], say: "Sva polja nose oba stanja. Staro više nikome ne treba." });
      f.push({ made: k, done: true, answer: next, hl: ["*cell >>= 1;"], say: `Pomeranje za jedno mesto udesno odbaci staru cifru, a nova siđe na njeno mesto. Tabla je gotova, i ${rows * cols === 1 ? "polje ima" : "polja opet imaju"} samo 0 ili 1.` });
      return f;
    },
    draw(f, { b }) {
      const next = expected(b), cols = b[0].length, near = f.at ? around(f.at) : [], made = (r, c) => r * cols + c < f.made;
      return [title("tl", LEFT, f.done ? "board" : "board: novo, pa staro"), ...grid("a", LEFT, Y, b, (r, c) => (f.done ? (next[r][c] ? "found" : "dim") : f.ready ? (next[r][c] ? "found" : "seen") : f.at && r === f.at[0] && c === f.at[1] ? "active" : has(near, r, c) && b[r][c] ? "compare" : made(r, c) ? "seen" : "idle"), (r, c) => (f.done ? next[r][c] : made(r, c) ? `${next[r][c]}${b[r][c]}` : b[r][c])),
        ...panel(f.at ? [living(count(b, f.at)), fate(b[f.at[0]][f.at[1]], count(b, f.at)), `obrađeno: ${f.made}`] : f.done ? ["gotovo", "ostalo je samo novo stanje"] : f.ready ? ["oba stanja su tu", "sledi pomeranje svih"] : ["bit 0: staro stanje", "bit 1: novo stanje"])];
    },
    article: [
      ["Ideja", `
        <p>Staro stanje mora negde da postoji dok ga susedi ne pročitaju. Ali ne mora da bude druga tabla: u svakom polju je broj od 32 bita, a 31 od njih je prazan. To je ${concept("pakovanje-u-bite", "pakovanje u bite")}, sa dve vrednosti od po jednog bita.</p>
        <table><thead><tr><th>zapis</th><th>broj</th><th>bilo je</th><th>biće</th></tr></thead><tbody>
        <tr><td>00</td><td>0</td><td>mrtvo</td><td>mrtvo</td></tr><tr><td>01</td><td>1</td><td>živo</td><td>mrtvo</td></tr>
        <tr><td>10</td><td>2</td><td>mrtvo</td><td>živo</td></tr><tr><td>11</td><td>3</td><td>živo</td><td>živo</td></tr></tbody></table>`],
      ["Zašto je tačno", `
        <p>Upis u bit 1 ne menja bit 0. Zato ${code("cell & 1")} u svakom trenutku prvog prolaza daje staro stanje, i za obrađeno i za neobrađeno polje. Prvi prolaz je zbog toga isto što i čitanje iz kopije. Drugi prolaz počinje tek kad niko više ne broji susede.</p>`],
      ["Zašto je potreban drugi prolaz", `
        <p>Da se staro stanje odbaci odmah posle obrade polja, donji sused bi pročitao novo. Mogla bi da se pomera tek obrađena vrsta iznad, sa jednim redom zakašnjenja, ali kod je onda složeniji, a posao isti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>: isto brojanje kao kod kopije, i još jedan kratak prolaz. <b>Memorija, O(1).</b></p>`],
      ["Kad nema slobodnog bita", `
        <p>Kad bi polje bilo ${code("bool")}, ili kad bi u njemu bio proizvoljan broj, ne bi imalo gde da se upiše drugo stanje. Srodan primer je zadatak ${problem("0073", "set_matrix_zeroes", "Set Matrix Zeroes")}: tamo su sve vrednosti dozvoljene, pa oznake idu u red koji će ionako biti obrisan.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("i32::from(lives) << 1")} pretvara ${code("bool")} u 0 ili 1, pa u 0 ili 2. Vidi ${concept("pomeranje-bitova", "Pomeranje bitova")}.</li>
        <li>Red se u unutrašnjoj petlji samo čita, a upis dolazi kad se čitanje završi. Zato prevodilac dozvoljava oba nad istom tablom.</li>
        <li>${code("board.iter_mut().flatten()")} daje sva polja redom, bez dve petlje i bez indeksa.</li></ul>`],
    ],
  };

  // ---------- 3. samo živa polja ----------
  const live = {
    id: "ziva_polja", tab: "3. Samo živa polja", name: "Samo živa polja", file: "live_cells", technique: ["Hash table", "Counting"], title: "Živi javljaju susedima, mrtvi se ne obilaze", height: 400,
    time: "O(m · n)", space: "O(k)",
    lead: "Pamte se samo koordinate živih polja. Svako živo polje doda po jedan svakom od osam suseda, a na kraju se pogledaju samo polja koja su nešto dobila.",
    pro: "Tabla ne mora da ima ivice, a sam korak zavisi samo od broja živih", con: "Heš tabela košta mnogo po polju, pa na običnoj tabli gubi",
    why: [["Prednost", "Jedino radi na beskonačnoj tabli, i na ogromnoj a skoro praznoj."], ["Mana", "Na tabli iz zadatka je najsporije čim ima dosta živih."]],
    frames({ b }) {
      const f = [], alive = cells(b), next = expected(b), sums = {}, rows = b.length, cols = b[0].length;
      const snap = (o) => f.push({ sums: { ...sums }, ...o });
      const inside = ([r, c]) => r >= 0 && c >= 0 && r < rows && c < cols;
      snap({ hl: ["alive.insert((r as i32, c as i32));"], say: alive.length ? `U skup ulaze samo živa polja: ${alive.length > 6 ? `ima ih ${alive.length}` : join(alive.map(spot))}. Isprekidan okvir je ono što je van table. Za ovo rešenje se ta polja ne razlikuju od ostalih.` : "Živih polja nema, pa je skup prazan. Isprekidan okvir je ono što je van table." });
      alive.forEach((p, i) => {
        for (const q of around(p)) sums[q] = (sums[q] ?? 0) + 1;
        const top = Math.max(...around(p).map((q) => sums[q]));
        snap({ at: p, near: around(p), hl: ["*around.entry((y, x)).or_insert(0) += 1;"], say: i === 0 ? `Živo polje ${spot(p)} javi svakom od osam suseda: „ja sam tu“. Svaki dobija plus jedan, i mrtvi i oni van table.` : i === 1 ? `Polje ${spot(p)} radi isto. Gde se dva javljanja poklope, zbir raste${top > 1 ? `, i sada je negde već ${top}` : ""}.` : `Polje ${spot(p)}: još osam puta plus jedan.` });
      });
      const keys = Object.keys(sums).map((k) => k.split(",").map(Number)), three = keys.filter((p) => sums[p] === 3), two = keys.filter((p) => sums[p] === 2 && has(alive, ...p)), born = [...three, ...two];
      if (alive.length) snap({ pick: born, hl: [".filter(|(cell, n)| *n == 3 || *n == 2 && alive.contains(cell))"], say: `Zbir je tačno broj živih suseda. Zadržavaju se polja sa tri (${three.length}) i živa polja sa dva (${two.length}). ${alive.some((p) => !sums[p]) ? "Živo polje bez ijednog suseda nije ništa dobilo, pa ga ni nema u mapi: ono umire." : "Polja koja nisu ništa dobila se i ne pominju, a ona ionako ne mogu da žive."}` });
      const out = born.filter((p) => !inside(p));
      if (out.length) snap({ pick: born, out, hl: ["if let Some(cell) = board.get_mut(r).and_then(|row| row.get_mut(c)) {"], say: `Van table ${out.length === 1 ? "bi oživelo polje" : "bi oživela polja"} ${join(out.map(spot))}. Na beskonačnoj tabli bi to bilo tačno, i skup bi ${out.length === 1 ? "ga" : "ih"} zadržao. Ova tabla tamo nema polja, pa se ${out.length === 1 ? "preskače" : "preskaču"}.` });
      snap({ done: true, next, answer: next, hl: ["*cell = 1;"], say: `U tablu, prethodno očišćenu, upišu se samo živa polja: ${total(next)}. ${alive.length ? `Posao u samom koraku je bio ${alive.length} · 8 = ${alive.length * 8} javljanja, ma koliko tabla bila velika.` : "Nije bilo nikog da se javi."}` });
      return f;
    },
    draw(f, { b }) {
      const rows = b.length, cols = b[0].length, x0 = 40, y0 = 60, m = [];
      for (let c = -1; c <= cols; c++) m.push(mark.text(`c${c}`, x0 + (c + 1) * P + S / 2, y0 - 9, String(c).replace("-", "−"), { anchor: "middle", cls: "label", size: 12 }));
      for (let r = -1; r <= rows; r++) {
        m.push(mark.text(`r${r}`, x0 - 9, y0 + (r + 1) * P + S / 2 + 4, String(r).replace("-", "−"), { anchor: "end", cls: "label", size: 12 }));
        for (let c = -1; c <= cols; c++) {
          const out = r < 0 || c < 0 || r === rows || c === cols, sum = f.sums[[r, c]], old = b[r]?.[c] === 1, here = f.at && f.at[0] === r && f.at[1] === c;
          const state = f.done ? (out ? "ghost" : f.next[r][c] ? "found" : "dim") : here ? "active" : has(f.out, r, c) ? "active" : has(f.pick, r, c) ? "found" : f.pick ? (old ? "seen" : out ? "ghost" : "dim") : has(f.near, r, c) ? "compare" : old ? "seen" : out ? "ghost" : "dim";
          m.push(mark.cell(`g${r}_${c}`, x0 + (c + 1) * P, y0 + (r + 1) * P, S, S, f.done ? (out ? "" : f.next[r][c]) : sum ?? "", { size: 16, state }));
        }
      }
      const lines = f.done ? ["gotovo", "u tabli su opet 0 i 1"] : f.pick ? ["ostaju: tri, ili dva i živo", f.out ? "van table se preskače" : "zeleno je živo u sledećem koraku"] : ["broj: koliko se živih javilo", `polja u mapi: ${Object.keys(f.sums).length}`];
      return [...m, ...lines.map((t, i) => mark.text("p" + i, 570, 120 + i * 30, t, { anchor: "middle", cls: i ? "label" : "strong", size: i ? 14 : 17 }))];
    },
    article: [
      ["Ideja", `
        <p>Prva dva rešenja za svako polje pitaju: koliko živih je oko mene? Ovo okreće pitanje: svako živo polje kaže susedima da postoji. Zbir je isti, a mrtva polja daleko od svega se nikad ne pomenu. To je ${concept("prebrojavanje", "prebrojavanje")} u ${concept("hashmap", "HashMap")}, sa koordinatama kao ključem.</p>`],
      ["Beskonačna tabla", `
        <p>Dodatno pitanje iz zadatka: šta ako tabla nema ivice, a živih je malo? Tada tabele ne može ni da bude, a skup živih i dalje staje u memoriju. Unutrašnja funkcija ${code("step")} je baš taj odgovor: prima skup i vraća skup, i ne zna ni za kakvu ivicu.</p>
        <p>Koordinate su ${code("i32")} a ne ${code("usize")}, jer se levo od nulte kolone i iznad nultog reda normalno živi.</p>`],
      ["Zašto je tačno", `
        <p>Posle svih javljanja broj uz polje je tačno broj njegovih živih suseda, jer je susedstvo obostrano. Polje kojeg nema u mapi ima nula živih suseda, a sa nula se ne živi.</p>
        <p>Na tabli sa ivicom je jedan korak isti kao u ostalim rešenjima: van table na početku nema živih, pa ni dodatnih javljanja. <b>Kroz više koraka</b> nije: ono što se rodi van table ovde se odbaci posle svakog koraka, a na beskonačnoj tabli bi ostalo i uticalo na sledeći.</p>`],
      ["Složenost", `
        <p>Sa k živih polja korak je u proseku <b>O(k)</b> vremena i memorije. Ceo zadatak je ipak <b>O(m · n)</b>, jer tabla mora da se pročita. U najgorem slučaju su sva polja živa, pa je i memorija srazmerna tabli.</p>
        <p>Konstanta je velika: svako živo polje traži osam upisa u heš tabelu, a svaki računa heš.</p>`],
      ["Kada je bolje", `
        <p>Kad je živih zaista malo. U merenju je sa jednom jedrilicom, pet živih polja, na tabli 25 × 25 brže od kopije i drugog bita. Na tabli 1.000 × 1.000, daleko van granica zadatka, razlika je mnogo veća, a skoro sve preostalo vreme ode na čitanje table.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("entry", "entry")} nađe mesto u mapi jednom, i za čitanje i za upis.</li>
        <li>${code("usize::try_from(r)")} od negativnog broja daje grešku, pa ${code("let … else")} polje iznad ili levo od table preskoči. Vidi ${concept("try-from", "try_from")}.</li>
        <li>${code("into_iter().filter().map().collect()")} pretvara mapu u nov skup, i usput je potroši.</li></ul>`],
    ],
  };

  // ---------- 4. red u jednom broju ----------
  const BX = 520, BP = 34, BS = 30;
  const bitRows = {
    id: "red_bitova", tab: "4. Red u jednom broju", name: "Red u jednom broju", file: "bit_rows", best: true, technique: ["Bit packing", "Counting bits by position"], title: "Susedi celog reda se broje odjednom", height: 390,
    time: "O(m · n)", space: "O(1)",
    lead: "Red table stane u jedan broj, po bit za svaku kolonu. Osam suseda je onda osam pomerenih redova, a sabiranje bit po bit ih broji <b>u svim kolonama istovremeno</b>.",
    pro: "Desetak operacija po redu umesto devet čitanja po polju, i samo tri zapamćena reda", con: "Red mora da stane u broj: ovako napisano, najviše 32 kolone",
    why: [["Zašto je izabrano", "Ista složenost kao drugi bit, takođe bez dodatne memorije, a u merenju daleko najbrže."], ["Ključ", "Kolone ne zavise jedna od druge, pa jedna operacija radi za sve."]],
    frames({ b }) {
      const f = [], rows = b.length, cols = b[0].length, next = expected(b), a = copy(b), zero = Array(cols).fill(0);
      let detailed = false;
      const row = (r) => b[r] ?? zero, shift = (v, d) => v.map((_, c) => v[c + d] ?? 0);
      const add = (s, v) => ({ sum: s.sum.map((x, c) => x + v[c]) });
      const snap = (o) => f.push({ a: copy(a), ...o });
      snap({ r: 0, above: zero, here: row(0), hl: ["let (mut above, mut here) = (0, pack(&board[0]));"], say: `Red 0 se spakuje u jedan broj, po bit za svaku kolonu, dakle ${cols}. Iznad njega nema ničega, a to je isto kao red samih nula.` });
      for (let r = 0; r < rows; r++) {
        const base = { r, above: row(r - 1), here: row(r), below: row(r + 1) }, sides = (v) => [shift(v, 1), v, shift(v, -1)];
        let s = { sum: zero };
        const parts = [[sides(base.above), "gornjeg reda: levo, pravo i desno"], [sides(base.below), "donjeg reda"], [[shift(base.here, 1), shift(base.here, -1)], "samog reda, ali bez polja u sredini, jer polje sebi nije sused"]];
        const busy = total([base.above]) && total([base.here]) + total([base.below]);
        const detail = !detailed && (busy || r === rows - 1);
        parts.forEach(([planes, name], i) => {
          planes.forEach((v) => { s = add(s, v); });
          if (detail) snap({ ...base, sum: s.sum, part: i, hl: i === 0 ? ["let below = board.get(r + 1).map_or(0, |row| pack(row));", "let sides = [above, below].map(|row| [row << 1, row, row >> 1]);"] : i === 1 ? ["let carry = ones & plane;", "ones ^= plane;"] : ["four |= twos & carry;", "twos ^= carry;"], say: i === 0 ? `Red ${r}. Pomeren za jedno mesto, gornji red u svaku kolonu donese suseda iz ugla. Sabiraju se tri oblika ${name}. Broj suseda svake kolone stoji <b>uspravno</b>, kao binarne cifre: jedinice u jednom redu, dvojke u drugom.` : i === 1 ? `Zatim tri oblika ${name}. Svako sabiranje je par operacija nad celim redom: ${code("^")} daje cifru, a ${code("&")} prenos u sledeću.` : `Na kraju levi i desni sused iz ${name}. Red „four“ pamti da je broj bar jednom stigao do četiri. Koliko je tačno preko toga nije važno, jer tada polje svakako umire.` });
        });
        if (detail) detailed = true;
        else snap({ ...base, sum: s.sum, hl: ["for plane in sides.into_iter().flatten().chain(middle) {"], say: r === 0 ? `Osam sabiranja, i za svaku kolonu se zna broj živih suseda. Uspravno se čitaju binarne cifre: ${join(s.sum.slice(0, 3).map((x, c) => `kolona ${c} ima ${x}`))}.` : `Red ${r}: opet osam sabiranja, i cifre broja suseda su gotove za sve kolone.` });
        const line = next[r];
        a[r] = [...line];
        const three = range(cols).filter((c) => s.sum[c] === 3), two = range(cols).filter((c) => s.sum[c] === 2 && b[r][c]);
        snap({ ...base, sum: s.sum, line, wrote: r, hl: ["let mut next = twos & !four & (ones | here);", "*cell = (next & 1) as i32;"], say: `${detail ? `Živo je gde ima dvojku, nema četvorku, i ima jedinicu (to je tri) ili je već bilo živo (to je dva). Ovde: ` : `Red ${r}: `}${three.length || two.length ? `${[three.length ? `sa tri suseda: ${plural(three.length, "kolona", "kolone", "kolone")} ${join(three)}` : "", two.length ? `sa dva, a živo: ${plural(two.length, "kolona", "kolone", "kolone")} ${join(two)}` : ""].filter(Boolean).join("; ")}.` : "nijedna kolona ne ispunjava uslov, pa je ceo red mrtav."} Red se upisuje u tablu${r + 1 < rows ? `, a njegov stari oblik ostaje u ${code("here")} za sledeći red` : ""}.` });
      }
      snap({ done: true, answer: copy(a), hl: ["pub fn game_of_life"], say: `${rows === 1 ? "Jedini red je obrađen" : rows < 5 ? `Sva ${rows} reda su obrađena` : `Svih ${rows} redova je obrađeno`}. U svakom trenutku su bila zapamćena samo tri broja sa starim stanjem.` });
      return f;
    },
    draw(f, { b }) {
      const cols = b[0].length, m = [title("tl", LEFT, "board"), ...grid("a", LEFT, Y, f.a, (r, c) => (f.done ? (f.a[r][c] ? "found" : "dim") : f.wrote === r ? (f.a[r][c] ? "found" : "dim") : r === f.r ? "active" : r < f.r ? (f.a[r][c] ? "found" : "dim") : undefined))];
      if (f.done) return [...m, ...panel(["gotovo", "tri broja umesto kopije"])];
      const bit = (k) => f.sum?.map((x) => (k === 4 ? +(x >= 4) : (x >> k) & 1));
      const list = [["above", f.above, 40], ["here", f.here, 74], ["below", f.below, 108], ["ones", bit(0), 164], ["twos", bit(1), 198], ["four", bit(4), 232], ["next", f.line, 288]];
      for (const [name, v, y] of list) {
        m.push(mark.text("n" + name, BX - 12, y + 20, name, { anchor: "end", cls: "label", size: 14 }));
        for (let c = 0; c < cols; c++) m.push(mark.cell(`${name}${c}`, BX + c * BP, y, BS, BS, v ? v[c] : "", { size: 14, state: !v ? "ghost" : name === "next" ? (v[c] ? "found" : "dim") : f.part === { above: 0, below: 1, here: 2 }[name] ? "active" : v[c] ? (y > 150 ? "compare" : "seen") : "dim" }));
      }
      m.push(mark.text("cap", BX - 12, 348, "suseda", { anchor: "end", cls: "label", size: 14 }));
      for (let c = 0; c < cols; c++) m.push(mark.text("s" + c, BX + c * BP + BS / 2, 348, f.sum ? f.sum[c] : "·", { anchor: "middle", cls: "strong", size: 15 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Polje ima jedan bit podatka, a operacija nad brojem radi sa 32 bita odjednom. Ako je red jedan broj, onda je ${code("above << 1")} isti red u kom je svako polje zamenjeno svojim desnim susedom. Osam takvih brojeva su osam suseda, <b>svih</b> kolona.</p>
        <p>Ostaje da se sabere osam bitova u svakoj koloni, a da se kolone ne mešaju. Običan ${code("+")} to ne može, jer bi prenos prešao u susednu kolonu.</p>`],
      ["Brojanje uspravno", `
        <p>Broj suseda jedne kolone se ne čuva u jednom broju, nego raspoređen u tri: cifra jedinica u ${code("ones")}, cifra dvojki u ${code("twos")}, a u ${code("four")} da li je stigao do četiri. Dodavanje jednog reda bitova je sabiranje na papiru:</p>
        <ul><li>nova jedinica je ${code("ones ^ plane")}, a prenos ${code("ones & plane")};</li>
        <li>prenos se na isti način doda dvojkama;</li>
        <li>prenos iz dvojki znači da je dostignuto četiri, i to se samo zapamti.</li></ul>
        <p>Isto raspoređivanje je na stranici ${concept("brojanje-bitova-po-mestu", "Brojanje bitova po mestu")}.</p>`],
      ["Zašto je uslov tačan", `
        <p>Bez četvorke je broj suseda od 0 do 3, i u cifre je zapisan tačno. Broj 3 je 11, a broj 2 je 10. Zato ${code("twos & !four")} ostavlja samo dva i tri. Od njih tri uvek prolazi, jer ima jedinicu, a dva prolazi samo ako je polje već živo: ${code("ones | here")}.</p>
        <p>Sa osam suseda se dvojke i jedinice vrate na nulu, a sa šest i sedam ne, ali ${code("four")} je u svim tim slučajevima već upisan.</p>`],
      ["Zašto sme u mestu", `
        <p>Red r se upisuje tek kad je njegov stari oblik u ${code("here")}, stari oblik gornjeg u ${code("above")}, a donji još nije dirnut. Posle toga se brojevi samo pomere za jedan red. To je ${concept("jedan-red-tabele", "jedan red tabele")}, sa redom od četiri bajta.</p>`],
      ["Složenost i granica od 32 kolone", `
        <p><b>Vreme, O(m · n)</b>: svako polje se i dalje pročita i upiše po jednom. Ali brojanje suseda, koje je kod drugih najskuplje, ovde je po redu, a ne po polju. <b>Memorija, O(1)</b>: tri broja za redove i tri za cifre.</p>
        <p>Zadatak dozvoljava 25 kolona, i to staje u ${code("u32")}. Do 64 je dovoljno zameniti tip sa ${code("u64")}, a do 128 sa ${code("u128")}. Za šire table red mora da bude niz brojeva, a pri pomeranju se ivični bit uzima iz susednog. Memorija je tada O(n / 64). Ko to ne želi, uzima drugi bit.</p>`],
      ["Zamke", `
        <ul><li><b>Bit preko ivice.</b> ${code("<< 1")} gurne prvu kolonu na mesto kojeg na tabli nema. Tu može da se „rodi“ polje, ali se pri upisu čita samo onoliko bitova koliko ima kolona, pa ono nestane.</li>
        <li><b>Redosled kolona.</b> Pakovanje sleva nadesno stavi poslednju kolonu na bit 0, pa se pri upisu ide od kraja reda.</li>
        <li><b>Polje koje broji sebe.</b> Od srednjeg reda se uzimaju samo oba pomerena oblika.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("fold", "fold")} pravi broj: pomeri ulevo, pa dopiši bit.</li>
        <li>${code("board.get(r + 1).map_or(0, …)")} za poslednji red daje nulu, bez posebnog slučaja.</li>
        <li>${code("[above, below].map(…)")} nad nizom stalne dužine ne zauzima memoriju, a petlja od osam koraka je poznata već pri prevođenju.</li>
        <li>${code("(above, here) = (here, below)")} menja obe promenljive odjednom. Vidi i ${concept("chain", "chain")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 289, title: "Game of Life", difficulty: "Srednje", url: "https://leetcode.com/problems/game-of-life/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: igra života se ne sreće u poslu, a ono što je opšte (sve se menja istovremeno, pa čitaj staro a upisuj novo) rešavaju dve table koje menjaju uloge",
      summary: "Sledeći korak igre života: svako polje živi ili umire prema broju živih suseda, a sva se menjaju istovremeno i u mestu.",
      topics: ["Cellular automaton", "Matrix", "Bit manipulation"],
      techniques: ["Simulation", "In-place modification", "Bit packing", "Counting bits by position", "Counting", "Hash table"],
      structures: ["Matrix", "HashMap", "HashSet", "Bitmask"],
      rust: ["Bit shifts", "chain", "clone", "entry", "enumerate", "fold", "let else", "rev", "try_from"],
    },
    input: {
      fields: [{ id: "b", label: "redovi table, razdvojeni razmakom", size: 40 }],
      presets: [
        { label: "Sva pravila i ivica", values: { b: "01110 11000 01100 00001" } },
        { label: "LeetCode 1: jedrilica", values: { b: "010 001 111 000" } },
        { label: "LeetCode 2", values: { b: "11 10" } },
        { label: "Treptaj", values: { b: "00000 00100 00100 00100 00000" } },
        { label: "Blok miruje", values: { b: "0000 0110 0110 0000" } },
        { label: "Sve živo", values: { b: "1111 1111 1111" } },
        { label: "Samo jedno polje", values: { b: "1" } },
      ],
      parse(q) {
        const rows = q.b.trim().split(/[\s,;/]+/).filter(Boolean);
        if (!rows.length) throw new Error("tabla: treba bar jedan red.");
        if (rows.some((r) => !/^[01]+$/.test(r))) throw new Error("tabla: svaki red je niz znakova 0 i 1.");
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("tabla: svi redovi moraju da budu jednako dugi.");
        if (rows.length > MAX_R || rows[0].length > MAX_C) throw new Error(`tabla: za prikaz treba najviše ${MAX_R} redova i ${MAX_C} kolona.`);
        return { b: rows.map((r) => [...r].map(Number)) };
      },
      random(rnd) {
        const r = (k) => 1 + Math.floor(rnd() * k), rows = r(MAX_R), cols = r(MAX_C), fill = rnd();
        return { b: range(rows).map(() => range(cols).map(() => (rnd() < fill ? 1 : 0))) };
      },
      valid: ({ b }, ans) => JSON.stringify(ans) === JSON.stringify(expected(b)),
    },
    scenes: [task, full, second, live, bitRows],
    compare: {
      nLabel: "strana table",
      layouts: [["random", "nasumično, 35 % živih"], ["glider", "jedna jedrilica, pet živih"]],
      race: [5, 10, 25],
      benchNote: "Tabla je n × n. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u grupi dobija drugačiju tablu, a pravljenje i brisanje table se ne mere. Zadatak dozvoljava do 25 × 25. Tabla 1.000 × 1.000 je dodata zbog pitanja o ogromnoj i retkoj tabli, i tamo red ne staje u jedan broj.",
      verdictTitle: "Izabrano: red u jednom broju",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { full_copy: "kopija", second_bit: "drugi bit", live_cells: "samo živa polja" }, kinds = { random: "nasumično", glider: "jedrilica" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].filter((r) => r.bit_rows != null).flatMap((r) => Object.keys(names).filter((k) => r[k] < r.bit_rows * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.bit_rows)}`)));
        const r = at("random", 25), g = at("glider", 25), big = at("glider", 1000);
        return `<p>Bez dodatne memorije, i na najvećoj dozvoljenoj tabli, 25 × 25, traje ${t(r.bit_rows)}.</p>
        <ul><li><b>Zašto ne drugi bit:</b> takođe ne troši memoriju i kod je kraći, ali je na istoj tabli ${x(r.second_bit, r.bit_rows)} puta sporiji (${t(r.second_bit)}), jer susede broji za svako polje posebno.</li>
        <li><b>Zašto ne kopija:</b> ${x(r.full_copy, r.bit_rows)} puta sporija, ${t(r.full_copy)}. Kopija i drugi bit isto broje susede, pa se među sobom razlikuju mnogo manje nego od izabranog.</li>
        <li><b>Zašto ne samo živa polja:</b> na nasumičnoj tabli ${t(r.live_cells)}, dakle ${x(r.live_cells, r.bit_rows)} puta sporije. Sa pet živih polja je ${t(g.live_cells)} prema ${t(g.bit_rows)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "u granicama zadatka nigde."} Preko 32 kolone ovako napisano ne radi. Na tabli 1.000 × 1.000 sa jednom jedrilicom samo živa polja traju ${t(big.live_cells)}, a drugi bit ${t(big.second_bit)}.</li></ul>`;
      },
      article: [
        ["Gde stoji staro stanje", `
          <table><thead><tr><th>rešenje</th><th>staro stanje</th><th>dodatna memorija</th><th>ko broji susede</th></tr></thead><tbody>
          <tr><td>kopija</td><td>u drugoj tabli</td><td>cela tabla</td><td>svako polje svoje</td></tr>
          <tr><td>drugi bit</td><td>u bitu 0 istog broja</td><td>ništa</td><td>svako polje svoje</td></tr>
          <tr><td>samo živa polja</td><td>u skupu koordinata</td><td>po živom polju</td><td>živi javljaju drugima</td></tr>
          <tr><td>red u jednom broju</td><td>u tri broja, za tri reda</td><td>nekoliko brojeva</td><td>ceo red odjednom</td></tr></tbody></table>`],
        ["Kada koje rešenje", `
          <ul><li><b>Tabla iz zadatka, i svaka gusta tabla:</b> red u jednom broju. Za širu tablu, redovi od više brojeva.</li>
          <li><b>Složenije pravilo</b>, sa više stanja ili udaljenijim susedima: kopija. Pravilo se tada menja na jednom mestu.</li>
          <li><b>Malo memorije, bilo koja širina:</b> drugi bit.</li>
          <li><b>Beskonačna ili ogromna i skoro prazna tabla:</b> samo živa polja.</li></ul>`],
        ["Tabla veća od memorije", `
          <p>Četvrto rešenje u svakom trenutku gleda samo tri reda. Zato tabla može da stiže iz fajla red po red, a novi redovi da se odmah upisuju u drugi fajl. Kod kopije i drugog bita bi cela morala da bude u memoriji.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Zapamćen samo gornji red</b>, kao niz brojeva. Između kopije i četvrtog rešenja: O(n) memorije, a susedi se i dalje broje polje po polje.</li>
          <li><b>Tabela svih kvadrata 3 × 3.</b> Ima ih 2<sup>9</sup> = 512, pa novo stanje može da se pročita iz tabele. Brojanje nestaje, ali se i dalje ide polje po polje.</li>
          <li><b>Sortiran niz živih polja</b> umesto heš tabele. Isti odgovor na pitanje o beskonačnoj tabli, bez heširanja, ali sa sortiranjem javljanja u svakom koraku.</li>
          <li><b>HashLife</b>, postupak Bila Gospera. Pamti budućnost kvadrata koji se ponavljaju, pa za pravilne oblike preskače ogroman broj koraka. Za jedan korak nema koristi.</li></ul>`],
      ],
    },
  });
})();
