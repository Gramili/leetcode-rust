// Battleships in a Board: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const ships = (n) => `${n} ${plural(n, "brod", "broda", "brodova")}`;
  const touches = (n) => `${n} ${plural(n, "dodir", "dodira", "dodira")}`;
  const spot = ([r, c]) => `(${r}, ${c})`;
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const has = (list, r, c) => !!list?.some((p) => same(p, [r, c]));
  const MAX_R = 6, MAX_C = 8;

  // ---------- račun, nezavisan od scena ----------
  const isX = (b, r, c) => b[r]?.[c] === "X";
  const xs = (b) => b.flatMap((row, r) => row.flatMap((v, c) => (v === "X" ? [[r, c]] : [])));
  /** Oblasti: svaki X bez vlasnika povuče sve X do kojih se stiže preko stranica. */
  function groups(b) {
    const taken = [], out = [];
    for (const p of xs(b)) {
      if (has(taken, ...p)) continue;
      const g = [p]; taken.push(p);
      for (const [r, c] of g) for (const q of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) if (isX(b, ...q) && !has(taken, ...q)) { taken.push(q); g.push(q); }
      out.push(g.sort((a, z) => a[0] - z[0] || a[1] - z[1]));
    }
    return out;
  }
  const straight = (g) => g.every((p) => p[0] === g[0][0]) || g.every((p) => p[1] === g[0][1]);
  const starts = (b) => xs(b).filter(([r, c]) => !isX(b, r - 1, c) && !isX(b, r, c - 1));
  const shape = (g) => (g.length === 1 ? "od jednog polja" : `${g[0][0] === g[1][0] ? "vodoravan" : "uspravan"}, ${fields(g.length)}`);
  const make = (text) => text.split(" ").map((r) => [...r]);
  /** Dodiri dva susedna X; svaki je zapisan kod donjeg, odnosno desnog polja. */
  const bonds = (b) => xs(b).flatMap(([r, c]) => [[r, c - 1], [r - 1, c]].filter((p) => isX(b, ...p)).map((p) => [p, [r, c]]));

  // ---------- crtanje ----------
  const S = 38, P = 48, X = 66, Y = 62, PANEL = 606, H = 366;
  const at = (r, c) => [X + c * P, Y + r * P];
  function grid(b, look) {
    const out = [];
    b[0].forEach((_, c) => out.push(mark.text("c" + c, at(0, c)[0] + S / 2, Y - 10, c, { anchor: "middle", cls: "label", size: 12 })));
    b.forEach((row, r) => { out.push(mark.text("r" + r, X - 9, at(r, 0)[1] + S / 2 + 4, r, { anchor: "end", cls: "label", size: 12 })); row.forEach((v, c) => { const o = look(r, c) ?? {}; out.push(mark.cell(`g${r}_${c}`, ...at(r, c), S, S, o.text ?? (v === "X" ? "X" : ""), { size: 17, state: o.state ?? (v === "X" ? "idle" : "ghost") })); }); });
    return out;
  }
  const bond = ([a, b], state) => { const [ax, ay] = at(...a), [bx, by] = at(...b), dr = b[0] - a[0], dc = b[1] - a[1], m = S / 2; return mark.link(`b${a}_${b}`, ax + m + dc * m, ay + m + dr * m, bx + m - dc * m, by + m - dr * m, { state }); };
  /** Redovi teksta desno od table; prvi je istaknut. */
  const panel = (lines) => lines.map((t, i) => mark.text("p" + i, PANEL, 120 + i * 30, t, { anchor: "middle", cls: i ? "label" : "strong", size: i ? 14 : 20 }));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaki brod ima tačno jedan početak", height: H,
    lead: "Na tabli je X deo broda, a prazno polje je voda. Brod je prav, vodoravan ili uspravan, bilo koje dužine, i dva broda se nigde ne dodiruju stranicom. Koliko ima brodova?",
    frames({ b }) {
      const all = xs(b), g = groups(b), f = [], first = g.map((x) => x[0]);
      f.push({ b, lines: [`polja X: ${all.length}`], say: `Tabla ${b.length} × ${b[0].length}. ${all.length ? `Slova X ima ${all.length}, ali to nije broj brodova: jedan brod može da zauzme više polja.` : "Nema nijednog X, pa nema ni brodova."}` });
      if (all.length) {
        f.push({ b, named: g, lines: [ships(g.length), "isti broj, isti brod"], say: `Isti broj na poljima znači isti brod. Ima ih ${g.length}: ${join(g.slice(0, 4).map((x, i) => `brod ${i + 1} je ${shape(x)}`))}${g.length > 4 ? ", i tako dalje" : ""}.` });
        const corner = all.flatMap(([r, c]) => [[r + 1, c - 1], [r + 1, c + 1]].filter((q) => isX(b, ...q) && !g.find((x) => has(x, r, c)).some((p) => same(p, q))).map((q) => [[r, c], q]))[0];
        if (corner) f.push({ b, named: g, mark: corner, lines: ["dodir uglom", "nije dodir stranicom"], say: `${spot(corner[0])} i ${spot(corner[1])} se dodiruju samo uglom. To su dva različita broda: susedi su samo gore, dole, levo i desno.` });
        f.push({ b, named: g, first, lines: [`početaka: ${first.length}`, "nema X ni iznad ni levo"], say: `Istaknuto je prvo polje svakog broda: krajnje levo kod vodoravnog, najviše kod uspravnog. <b>Iznad njega i levo od njega nema X.</b> Na svakom drugom polju broda ima: kod vodoravnog je X levo, a kod uspravnog iznad. Zato svaki brod ima tačno jedno takvo polje.` });
      }
      const L = make(".X XX");
      f.push({ b: L, named: groups(L), first: starts(L), lines: ["oblik: 1, početaka: 2", "zadatak ga ne dozvoljava"], say: `<b>Da brod sme da skrene, to ne bi važilo.</b> Ovo je jedan povezan oblik, a dva njegova polja nemaju X ni iznad ni levo. Brojanje početaka bi reklo 2. Ispravno je samo zato što zadatak garantuje da su brodovi pravi.` });
      f.push({ b, named: g, answer: g.length, done: true, lines: [`odgovor: ${g.length}`], say: `Odgovor je <b>${g.length}</b>. Dodatno pitanje u zadatku: može li u jednom prolazu, bez dodatne memorije i bez menjanja table?` });
      return f;
    },
    draw(f) {
      const name = (r, c) => f.named?.findIndex((g) => has(g, r, c)) ?? -1;
      return [...grid(f.b, (r, c) => { const i = name(r, c); return i < 0 ? {} : { text: i + 1, state: f.done ? "found" : has(f.first, r, c) ? "active" : has(f.mark, r, c) ? "compare" : "seen" }; }), ...panel(f.lines)];
    },
    article: [
      ["Šta se traži", `
        <p>Primer sa LeetCode-a:</p>
        <pre>X . . X
. . . X   ->  2
. . . X</pre>
        <p>Jedan brod je samo polje (0, 0), a drugi je uspravan, u poslednjoj koloni.</p>`],
      ["Svaki brod ima tačno jedan početak", `
        <p>Početak je X koje nema X ni iznad ni levo od sebe.</p>
        <ul><li><b>Bar jedan.</b> Uzmi krajnje levo polje vodoravnog, odnosno najviše polje uspravnog broda. Kad bi neko X stajalo iznad ili levo od njega, to bi bio ili nastavak istog broda, a on tu počinje, ili drugi brod koji ga dodiruje, a to je zabranjeno.</li>
        <li><b>Najviše jedan.</b> Svako drugo polje vodoravnog broda ima levo od sebe prethodno polje istog broda. Svako drugo polje uspravnog ga ima iznad.</li></ul>
        <p>Zato je broj početaka jednak broju brodova.</p>`],
      ["Oba uslova su potrebna", `
        <p><b>Brodovi su pravi.</b> Slovo L od tri polja je jedan oblik, a ima dva početka. Tu pada „najviše jedan“.</p>
        <p><b>Brodovi se ne dodiruju.</b> Ako se uspravan brod osloni odozdo na sredinu vodoravnog, njegovo gornje polje ima X iznad sebe, pa se uopšte ne broji. Tu pada „bar jedan“.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Strane table su od 1 do 200, dakle najviše 40.000 polja.</li>
        <li>Svako polje je ${code("'X'")} ili ${code("'.'")}.</li>
        <li>Svaki brod je 1 × k ili k × 1, i između dva broda je bar jedno prazno polje vodoravno ili uspravno. Tabla koja to krši se ne pojavljuje, i ne treba je proveravati.</li></ul>
        <p>Dodir uglom ovde ne smeta nijednom rešenju, jer se nigde ne gleda dijagonala.</p>`],
      ["Veza sa ostrvima", `
        <p>Bez ovih garancija je ovo tačno zadatak ${problem("0200", "number_of_islands", "Number of Islands")}: broj povezanih oblasti. Tamo oblik ostrva može da bude bilo kakav, pa mora obilazak ili spajanje skupova. Garancija o obliku je ono što štedi memoriju.</p>`],
    ],
  };

  // ---------- 1. obilazak ----------
  const flood = {
    id: "obilazak", tab: "1. Obilazak", name: "Obilazak sa pamćenjem", file: "flood_seen", technique: ["Flood fill", "Depth-first search"], title: "Obiđi brod i zapamti gde se bilo", height: H,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Tabla se čita redom. Prvo neviđeno X je nov brod: broji se, pa se obiđu sva polja do kojih se stiže i označe kao viđena.",
    pro: "Radi za bilo koji oblik, i kad brodovi skreću; tablu ne menja", con: "Posebna tabela viđenih polja, i četiri pogleda za svako polje broda",
    why: [["Prednost", "Ne oslanja se na to da su brodovi pravi."], ["Mana", "Ta opštost ovde ničemu ne služi, a plaća se memorijom i vremenom."]],
    frames({ b }) {
      const f = [], seen = [], stack = [];
      let count = 0, passed = false;
      const snap = (o) => f.push({ seen: [...seen], stack: [...stack], count, lines: [`brodova: ${count}`, `viđeno: ${seen.length}`, `na steku: ${stack.length}`], ...o });
      snap({ hl: ["let mut seen = vec![vec![false; cols]; rows];"], say: "Pored table stoji još jedna tabela iste veličine, u kojoj piše koja su polja već obiđena. Na početku nijedno." });
      for (const p of xs(b)) {
        if (has(seen, ...p)) { if (!passed) { passed = true; snap({ at: p, hl: ["if board[r][c] != 'X' || seen[r][c] {"], say: `Čitanje je stiglo do ${spot(p)}. To je X, ali je već viđeno, pa se preskače. Bez tog pamćenja bi se isti brod brojao ponovo.` }); } continue; }
        count++; seen.push(p); stack.push(p);
        snap({ at: p, hl: ["ships += 1;", "stack.push((r, c));"], say: `${spot(p)} je X i još nije viđeno: brod broj ${count}. Označava se i ide na stek.` });
        const got = [p];
        while (stack.length) { const [r, c] = stack.pop(); for (const q of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) if (isX(b, ...q) && !has(seen, ...q)) { seen.push(q); stack.push(q); got.push(q); } }
        snap({ ship: got, hl: ["while let Some((r, c)) = stack.pop() {", ...(got.length > 1 ? ["stack.push((y, x));"] : [])], say: got.length > 1 ? `Preko suseda se stiže do ${got.length - 1 === 1 ? "još jednog polja" : `još ${got.length - 1} ${plural(got.length - 1, "polja", "polja", "polja")}`}: ${join(got.slice(1).map(spot))}. Stek je prazan, brod je ceo obiđen.` : "Nijedan od četiri suseda nije X, pa je brod samo to polje." });
      }
      snap({ answer: count, done: true, lines: [`odgovor: ${count}`, `viđeno: ${seen.length}`], hl: ["for r in 0..rows {"], say: `Tabla je pročitana. Brodova je <b>${count}</b>${seen.length ? `, a svih ${fields(seen.length)} sa X je na stek ušlo tačno jednom` : ", jer nema nijednog X"}.` });
      return f;
    },
    draw: (f, { b }) => [...grid(b, (r, c) => (b[r][c] !== "X" ? {} : { state: f.done ? "found" : f.at && same(f.at, [r, c]) ? "active" : has(f.ship, r, c) ? "found" : has(f.seen, r, c) ? "seen" : "idle" })), ...panel(f.lines)],
    article: [
      ["Ideja", `
        <p>${concept("popunjavanje-oblasti", "Popunjavanje oblasti")}, kao kod ostrva. Broji se samo prvo polje svakog broda na koje se naiđe, a ostala se odmah označe.</p>`],
      ["Zašto je tačno", `
        <p>Obilazak ide samo preko stranica, pa ne može da pređe na drugi brod. A ceo svoj brod obiđe, jer svako polje sa steka doda sve svoje neviđene susede. Zato svaki brod doda tačno jedan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Svako polje se pročita jednom, a X još jednom siđe sa steka i pogleda četiri suseda. <b>Memorija, O(m · n)</b>: jedan bajt po polju, i stek. Stek je ovde kratak, jer prav brod čeka najviše na dva kraja.</p>`],
      ["Zamka", `
        <p>Polje se označava <b>pre</b> stavljanja na stek. Kod pravih brodova bi i kasnija oznaka dala tačan broj, ali kod širih oblika isto polje tada uđe više puta.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some((r, c)) = stack.pop()")} uvodi nove ${code("r")} i ${code("c")}, koji u petlji zaklanjaju spoljašnje. Spoljašnji ostaju netaknuti. Vidi ${concept("while-let", "while let")}.</li>
        <li>${code("r.wrapping_sub(1)")} za red 0 daje ogroman broj, pa ga odbije uslov ${code("y < rows")}. Vidi ${concept("wrapping-add", "wrapping_add")}.</li></ul>`],
    ],
  };

  // ---------- 2. brisanje ----------
  const sink = {
    id: "brisanje", tab: "2. Potapanje", name: "Potapanje u samoj tabli", file: "sink", technique: ["In-place modification", "Flood fill"], title: "Izbrojan brod nestaje sa table", height: H,
    time: "O(m · n)", space: "O(1)",
    lead: "Umesto posebne tabele viđenih, brod se posle brojanja obriše: X postane voda. Pošto je prav, dovoljno je ići udesno i nadole od prvog polja.",
    pro: "Bez dodatne memorije i bez steka", con: "Ulazna tabla je uništena; ko je posle čita, vidi prazno more",
    why: [["Prednost", "Na najmanjim praznim tablama je za desetak nanosekundi brže od izabranog."], ["Mana", "Menja ulaz, a dodatno pitanje iz zadatka to izričito izbegava."]],
    frames({ b }) {
      const f = [], gone = [];
      let count = 0;
      const snap = (o) => f.push({ gone: [...gone], lines: [`brodova: ${count}`, `potopljeno polja: ${gone.length}`], ...o });
      snap({ hl: ["pub fn count_battleships(mut board: Vec<Vec<char>>) -> i32 {"], say: "Ovde nema druge tabele. Pamti sama tabla: brod koji je izbrojan više se na njoj ne vidi." });
      for (const p of xs(b)) {
        if (has(gone, ...p)) continue;
        count++;
        snap({ at: p, hl: ["ships += 1;"], say: `${count === 1 ? "Čita se red po red, sleva udesno. Prvo X je" : "Sledeće X koje je još na tabli je"} ${spot(p)}, i to je brod broj ${count}. ${count === 1 ? "Pošto se ide odozgo i sleva, ovo je sigurno <b>početak</b> broda." : "Opet je to početak broda."}` });
        const right = [p], down = [];
        while (isX(b, p[0], right.at(-1)[1] + 1)) right.push([p[0], right.at(-1)[1] + 1]);
        while (isX(b, p[0] + down.length + 1, p[1])) down.push([p[0] + down.length + 1, p[1]]);
        gone.push(...right, ...down);
        snap({ now: [...right, ...down], hl: ["for cell in right.iter_mut().take_while(|x| **x == 'X') {", ...(down.length ? ["row[c] = '.';"] : [])], say: right.length > 1 ? `Udesno se briše dok ima X: ${fields(right.length)}. Nadole nema ničega, jer je brod vodoravan.` : down.length ? `Udesno je samo prvo polje, a nadole se briše još ${fields(down.length)}: brod je uspravan.` : "Ni desno ni dole nema X, pa se briše samo to polje." });
      }
      snap({ answer: count, done: true, lines: [`odgovor: ${count}`, "tabla je prazna"], hl: ["for r in 0..board.len() {"], say: `Pročitano je sve. Brodova je <b>${count}</b>${gone.length ? ", a na tabli više nema nijednog X" : ""}. Odgovor je tačan, ali tabla više ne može da se upotrebi za nešto drugo.` });
      return f;
    },
    draw: (f, { b }) => [...grid(b, (r, c) => (b[r][c] !== "X" ? {} : has(f.now, r, c) ? { text: ".", state: "found" } : has(f.gone, r, c) ? { text: ".", state: "dim" } : { state: f.at && same(f.at, [r, c]) ? "active" : "idle" })), ...panel(f.lines)],
    article: [
      ["Ideja", `
        <p>Tabela viđenih polja i tabla govore skoro isto, pa se mogu spojiti: viđeno X se prepiše u tačku. To je ${concept("izmena-u-mestu", "izmena u mestu")}.</p>`],
      ["Zašto je dovoljno desno i dole", `
        <p>Tabla se čita odozgo nadole i sleva udesno. Prvo polje broda na koje se naiđe je zato krajnje levo ili najviše. Ostatak pravog broda je ili desno, ili dole. Levo i gore ne treba gledati, pa ne treba ni stek.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Svako X se jednom obriše, i uz svaki brod idu najviše dva dodatna pogleda, tamo gde se brod završava. <b>Dodatna memorija, O(1)</b>.</p>`],
      ["Zamke", `
        <ul><li><b>Ulaz se gubi.</b> U Rustu funkcija ovde dobija tablu u vlasništvo, pa pozivalac to ne oseti, ali ako mu tabla treba, mora unapred da napravi kopiju. Tada je ušteda memorije nestala.</li>
        <li><b>Samo za prave brodove.</b> Od slova L u kom prvo naiđe na vrh, a krak ide ulevo, ostane deo koji se broji ponovo. Za proizvoljan oblik bi trebalo pratiti sva četiri smera.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("mut board")} u potpisu ne menja tip funkcije: to je samo dozvola da se sopstvena vrednost menja.</li>
        <li>${concept("take-while", "take_while")} staje na prvom polju koje nije X. Pošto ${code("iter_mut")} daje ${code("&mut char")}, a uslov dobija referencu na to, poređenje piše ${code("**x")}.</li>
        <li>${code("board[r + 1..]")} je za poslednji red prazan isečak, a ne greška.</li></ul>`],
    ],
  };

  // ---------- 3. polja manje dodiri ----------
  const minus = {
    id: "dodiri", tab: "3. Polja manje dodiri", name: "Polja manje dodiri", file: "cells_minus_links", technique: ["Counting"], title: "Brod od k polja ima k − 1 dodira", height: H,
    time: "O(m · n)", space: "O(1)",
    lead: "Svako X doda jedan, a svaki dodir dva susedna X oduzme jedan. Brod od k polja ima k − 1 dodira, pa od njega ostane tačno jedan.",
    pro: "Tri obična brojanja, bez ijedne odluke o tome gde brod počinje; radi i za brod u obliku slova L", con: "Tri prolaza kroz red umesto jednog, i greši čim se četiri X slože u kvadrat",
    why: [["Prednost", "Dozvoljava skretanje, a i dalje bez dodatne memorije."], ["Mana", "Sporije od brojanja početaka na najvećoj tabli."]],
    frames({ b }) {
      const f = [], good = [], read = [];
      let cells = 0, links = 0, told = false;
      const sum = () => `${cells} − ${links} = ${cells - links}`;
      snap({ hl: ["let mut ships = 0;"], say: "Vodi se jedan broj. Za svako X se poveća, a za svaki par X koji se dodiruje stranicom smanji. Dodir se gleda samo ka levom i gornjem polju, da se nijedan ne broji dvaput." });
      function snap(o) { f.push({ good: [...good], read: [...read], now: [], lines: [sum(), "polja − dodiri"], ...o }); }
      b.forEach((row, r) => {
        const here = xs(b).filter((p) => p[0] === r), side = bonds(b).filter(([a, z]) => z[0] === r && a[0] === r), above = bonds(b).filter(([a, z]) => z[0] === r && a[0] === r - 1);
        if (!here.length) return;
        cells += here.length; links += side.length + above.length; good.push(...side, ...above); read.push(...here);
        const add = here.length - side.length - above.length, first = !told && add < here.length; if (first) told = true;
        snap({ now: here, fresh: [...side, ...above], hl: ["ships += row.iter().filter(|&&cell| cell == 'X').count();", ...(side.length ? ["ships -= row.windows(2).filter(|pair| pair == &['X', 'X']).count();"] : []), ...(above.length ? ["ships -= pairs.filter(|&pair| pair == (&'X', &'X')).count();"] : [])],
          say: `Red ${r} ima ${fields(here.length)} X${side.length ? `, ${touches(side.length)} levo-desno` : ""}${above.length ? `${side.length ? " i" : ","} ${touches(above.length)} sa redom iznad` : ""}: plus ${here.length}${side.length + above.length ? `, minus ${side.length + above.length}` : ""}. Zbir je sada ${cells - links}.${first ? " Polje koje nastavlja brod doda jedan i odmah ga oduzme, pa ne menja ništa." : add === 0 ? " Ovaj red samo nastavlja započete brodove." : ""}` });
      });
      const Q = make("XX XX");
      snap({ b: Q, good: bonds(Q), read: xs(Q), lines: ["4 − 4 = 0", "a oblik je jedan"], hl: ["let pairs = row.iter().zip(&board[r - 1]);"], say: "<b>Kada ne radi:</b> kvadrat 2 × 2 ima četiri polja, ali i četiri dodira, jer se dodiri zatvaraju u krug. Zbir je 0. Prav brod nikad ne zatvara krug, pa se to ovde ne dešava." });
      snap({ answer: cells - links, done: true, lines: [`odgovor: ${cells - links}`, sum()], hl: ["ships as i32"], say: `${fields(cells)[0].toUpperCase() + fields(cells).slice(1)} manje ${touches(links)} je <b>${cells - links}</b>. ${cells ? "Od svakog broda je ostao tačno jedan." : "Nema ni polja ni dodira."}` });
      return f;
    },
    draw: (f, { b }) => [...f.good.map((x) => bond(x, f.fresh?.some((y) => String(y) === String(x)) ? "active" : f.done ? "found" : "seen")), ...grid(f.b ?? b, (r, c) => ((f.b ?? b)[r][c] !== "X" ? {} : { state: f.done ? "found" : f.b ? "compare" : has(f.now, r, c) ? "active" : has(f.read, r, c) ? "seen" : "idle" })), ...panel(f.lines)],
    article: [
      ["Ideja", `
        <p>Brod je niz polja u kom je svako osim prvog spojeno sa prethodnim. Zato ima za jedan manje dodira nego polja. Kad se sabere preko svih brodova, razlika je broj brodova.</p>`],
      ["Zašto je tačno", `
        <p>Brodovi se ne dodiruju, pa svaki dodir dva X pripada jednom brodu. Neka su dužine k<sub>1</sub>, k<sub>2</sub>, …. Polja ima zbir svih k, a dodira zbir svih k − 1. Oduzimanjem ostaje po jedan za svaki brod.</p>`],
      ["Kad još važi, a kad ne", `
        <p>Važi za svaki oblik u kom dodiri ne zatvaraju krug: u rečniku ${concept("graf", "grafova")}, kad je svaki oblik stablo. Zato radi i na slovu L, gde brojanje početaka greši. Čim se pojavi kvadrat 2 × 2, dodira ima previše. Isto zapažanje, sa istom zamkom, je i u zadatku ${problem("0200", "number_of_islands", "Number of Islands")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>: svaki red se pročita jednom za polja, jednom za dodire u redu i jednom uz red iznad. <b>Dodatna memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("windows", "windows(2)")} daje sve parove uzastopnih polja jednog reda. Za red sa jednim poljem nema nijednog para.</li>
        <li>${concept("zip", "zip")} upari red sa redom iznad, kolonu po kolonu.</li>
        <li>Broj se vodi kao ${code("usize")}. Oduzimanje ne može da ode ispod nule, jer se polja jednog reda dodaju pre njegovih dodira, a na dozvoljenoj tabli zbir ni posle oduzimanja nije negativan. Na kvadratu 2 × 2 padne tačno na nulu, a na punom bloku 3 × 3 bi otišao ispod nje.</li></ul>`],
    ],
  };

  // ---------- 4. počeci ----------
  const heads = {
    id: "poceci", tab: "4. Samo počeci", name: "Brojanje početaka", file: "ship_starts", best: true, technique: ["Counting"], title: "X bez X iznad i levo je nov brod", height: H,
    time: "O(m · n)", space: "O(1)",
    lead: "Svaki brod ima tačno jedno polje koje nema X ni iznad ni levo. Dovoljno je prebrojati takva polja, u jednom prolazu.",
    pro: "Jedan prolaz, O(1) memorije, tabla ostaje netaknuta", con: "Tačno je samo zato što su brodovi pravi i ne dodiruju se",
    why: [["Zašto je izabrano", "Ispunjava i dodatno pitanje iz zadatka, i najbrže je na tablama od 10 × 10 naviše."], ["Ključ", "Odluka o polju zavisi samo od dva suseda, pa ništa ne treba pamtiti."]],
    frames({ b }) {
      const f = [], good = [], rest = [];
      let left = false, up = false, edge = false;
      const snap = (o) => f.push({ good: [...good], rest: [...rest], lines: [`brodova: ${good.length}`], ...o });
      snap({ hl: ["let mut ships = starts(&board[0], repeat(&'.'));"], say: "Iznad prvog reda i levo od prve kolone se zamisli voda. Tako svako polje ima oba suseda, i ivica nije poseban slučaj." });
      for (const p of xs(b)) {
        const [r, c] = p, above = isX(b, r - 1, c), before = isX(b, r, c - 1), look = [[r - 1, c], [r, c - 1]];
        let say;
        if (above || before) {
          rest.push(p);
          say = above ? `${spot(p)}: iznad je X, pa ovo polje nastavlja uspravan brod.${up ? " Ne broji se." : " Taj brod je već izbrojan na svom gornjem kraju, pa se ne broji ponovo."}` : `${spot(p)}: levo je X, pa ovo polje nastavlja vodoravan brod.${left ? " Ne broji se." : " Taj brod je izbrojan na svom levom kraju."}`;
          if (above) up = true; else left = true;
        } else {
          good.push(p);
          const e = (r === 0 || c === 0) && !edge; if (e) edge = true;
          const more = isX(b, r, c + 1) || isX(b, r + 1, c);
          say = `${spot(p)}: ni iznad ni levo nema X${e ? ` (${r === 0 && c === 0 ? "oba suseda su van table" : r === 0 ? "iznad je ivica" : "levo je ivica"})` : ""}. Ovde <b>počinje brod</b> broj ${good.length}.${good.length === 1 && more ? " Koliko je dugačak, nije važno." : ""}`;
        }
        snap({ at: p, look, hl: ["let start = (cell == 'X') & (left != 'X') & (up != 'X');", ...(above || before ? [] : ["count += i32::from(start);"])], lines: [`brodova: ${good.length}`, `iznad: ${above ? "X" : "nema"}`, `levo: ${before ? "X" : "nema"}`], say });
      }
      snap({ answer: good.length, done: true, lines: [`odgovor: ${good.length}`, `polja X: ${good.length + rest.length}`], hl: ["ships += starts(&pair[1], pair[0].iter());"], say: `Pročitano je sve, jednom. Početaka je <b>${good.length}</b>, i toliko je brodova. ${good.length ? "Prazna polja nisu prikazivana po koracima: na njima se samo utvrdi da nisu X." : "Nijedno polje nije X."}` });
      return f;
    },
    draw: (f, { b }) => [...grid(b, (r, c) => { const x = b[r][c] === "X"; if (f.at && same(f.at, [r, c])) return { state: "active" }; if (!f.done && has(f.look, r, c)) return { state: "compare" }; return !x ? {} : { state: has(f.good, r, c) ? "found" : has(f.rest, r, c) ? "dim" : "idle" }; }), ...panel(f.lines)],
    article: [
      ["Ideja", `
        <p>Obilazak odgovara na pitanje „koja sve polja čine ovaj brod“, a to niko nije pitao. Za broj je dovoljno da svaki brod ima jedno polje koje ga predstavlja, i da se to polje prepozna <b>bez znanja o ostatku broda</b>.</p>`],
      ["Zašto je tačno", `
        <p>Predstavnik je polje bez X iznad i levo. Kod vodoravnog broda je to krajnje levo: iznad njega ne može da bude X, jer bi se tu dodirivala dva broda. Kod uspravnog je to najviše, iz istog razloga. Sva ostala polja imaju X levo, odnosno iznad. Dakle po jedno za svaki brod, ni više ni manje.</p>`],
      ["Oblik na kom greši", `
        <pre>. X
X X   ->  jedan oblik, a dva početka: (0, 1) i (1, 0)</pre>
        <p>Polje (0, 1) nema ništa iznad ni levo. Polje (1, 0) takođe. Da su povezana, vidi se tek na (1, 1), a tada su oba već izbrojana. Isto se dešava kod slova U, i uopšte kad se dva kraka sretnu tek niže ili desnije. Zato se ovo ne može preneti na proizvoljna ostrva.</p>
        <p>Pun pravougaonik, naprotiv, ima samo jedan početak, pa bi brojanje radilo i za deblje brodove.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>: svako polje se pročita, sa po dva suseda. Bolje ne može: svako nepročitano polje bi moglo da krije još jedan brod. <b>Dodatna memorija, O(1)</b>: brojač i prethodno polje.</p>`],
      ["Zamke", `
        <ul><li><b>„Ili“ umesto „i“.</b> Oba uslova moraju da važe. Ko broji polja kojima fali bar jedan od dva suseda, broji skoro sva.</li>
        <li><b>Red može da stigne sam.</b> Potreban je samo prethodni red, pa bi isto radilo i kad se tabla čita iz fajla.</li></ul>`],
      ["Bez grananja", `
        <p>Uobičajen zapis je ${code("if cell == 'X' && !above && !left { ships += 1; }")}. Procesor tu pogađa ishod svakog polja, a na nasumičnoj tabli često pogreši. Ovde se sva tri uslova izračunaju, spoje sa ${code("&")}, i rezultat se sabere kao 0 ili 1. Nema skoka koji bi mogao da se promaši, i prevodilac sme da obradi više polja odjednom. Obe brojke su u poređenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("repeat(&'.')")} iz ${code("std::iter")} daje beskonačno mnogo tačaka bez zauzimanja memorije. ${concept("zip", "zip")} staje kad se potroši kraći, dakle na kraju reda.</li>
        <li>${concept("windows", "board.windows(2)")} daje svaki red zajedno sa onim iznad. Za tablu sa jednim redom petlja se ne izvrši nijednom.</li>
        <li>${code("impl Iterator<Item = &'a char>")} prima i beskonačne tačke i pravi red, bez posebnih funkcija. Vidi ${concept("impl-iterator", "impl Iterator")}.</li>
        <li>${code("&")} između logičkih vrednosti uvek izračuna obe strane, a ${code("&&")} stane čim je leva netačna.</li></ul>`],
    ],
  };

  LC.start({
    number: 419, title: "Battleships in a Board", difficulty: "Srednje", url: "https://leetcode.com/problems/battleships-in-a-board/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "povezane-oblasti",
      summary: "Broj pravih brodova na tabli; dva broda se ne dodiruju. Po mogućstvu u jednom prolazu i bez dodatne memorije.",
      topics: ["Array", "Grid traversal", "Matrix"],
      techniques: ["Counting", "Depth-first search", "Flood fill", "In-place modification"],
      structures: ["Matrix", "Stack", "Vec"],
      rust: ["Slice", "enumerate", "impl Iterator", "take_while", "while let", "windows", "wrapping_add", "zip"],
    },
    input: {
      fields: [{ id: "g", label: "redovi table, X i tačka, razdvojeni razmakom", size: 40 }],
      presets: [
        { label: "Obe vrste i dodir uglom", values: { g: "X.XXX.. X.....X X..X..X ..X.... XX..XX." } },
        { label: "LeetCode 1", values: { g: "X..X ...X ...X" } },
        { label: "Jedno polje, voda", values: { g: "." } },
        { label: "Jedan red", values: { g: "XX.X.XXX" } },
        { label: "Jedna kolona", values: { g: "X X . X" } },
        { label: "Šahovska tabla: najviše brodova", values: { g: "X.X.X .X.X. X.X.X" } },
        { label: "Dugi uspravni brodovi", values: { g: "X.X.X X.X.X X.X.X X.X.X" } },
      ],
      parse(q) {
        const rows = q.g.trim().toUpperCase().split(/[\s,;/]+/).filter(Boolean);
        if (!rows.length) throw new Error("tabla: treba bar jedan red.");
        if (rows.some((r) => !/^[X.]+$/.test(r))) throw new Error("tabla: svaki red je niz znakova X i tačka.");
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("tabla: svi redovi moraju da budu jednako dugi.");
        if (rows.length > MAX_R || rows[0].length > MAX_C) throw new Error(`tabla: za prikaz najviše ${MAX_R} redova i ${MAX_C} kolona.`);
        const b = rows.map((r) => [...r]), bad = groups(b).find((g) => !straight(g));
        if (bad) throw new Error(`tabla: polja oko ${spot(bad[0])} ne čine prav brod. Zadatak garantuje da su brodovi pravi i da se ne dodiruju.`);
        return { b };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), R = 1 + pick(MAX_R), C = 1 + pick(MAX_C), b = Array.from({ length: R }, () => Array(C).fill("."));
        for (let k = pick(25); k > 0; k--) {
          const r = pick(R), c = pick(C), n = 1 + pick(4), across = pick(2), cells = Array.from({ length: n }, (_, i) => (across ? [r, c + i] : [r + i, c]));
          if (cells.every(([y, x]) => b[y]?.[x] === "." && ![[y - 1, x], [y + 1, x], [y, x - 1], [y, x + 1]].some((q) => isX(b, ...q)))) for (const [y, x] of cells) b[y][x] = "X";
        }
        return { b };
      },
      valid: ({ b }, ans) => ans === groups(b).length,
    },
    scenes: [task, flood, sink, minus, heads],
    compare: {
      nLabel: "strana table",
      layouts: [["random", "nasumični brodovi"], ["empty", "prazna tabla"], ["rows", "vodoravni preko cele"], ["columns", "uspravni preko cele"], ["checker", "šahovska tabla"]],
      race: [10, 30, 100, 200],
      benchNote: "Tabla je kvadratna, n × n, dakle do 40.000 polja. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Nasumične table u grupi su različite, sa brodovima od jednog do pet polja; ostali rasporedi za datu veličinu imaju samo jednu. U vreme ulazi i oslobađanje ulaza.",
      verdictTitle: "Izabrano: brojanje početaka",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const kinds = { random: "nasumično", empty: "prazno", rows: "vodoravni", columns: "uspravni", checker: "šahovska tabla" }, names = { flood_seen: "obilazak", sink: "potapanje", cells_minus_links: "polja manje dodiri" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.ship_starts * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.ship_starts)}`)));
        const r = at("random", 200), c = at("checker", 200);
        return `<p>Sva četiri rešenja su linearna. Brojanje početaka uz to ne troši memoriju, ne menja tablu i prolazi je jednom, što je tačno dodatno pitanje iz zadatka. Na nasumičnoj tabli 200 × 200 traje ${t(r.ship_starts)}.</p>
        <ul><li><b>Zašto ne obilazak:</b> na istoj tabli je ${x(r.flood_seen, r.ship_starts)} puta sporiji i traži još 40.000 bajtova za viđena polja. Vredi samo kad oblici nisu pravi.</li>
        <li><b>Zašto ne potapanje:</b> ${x(r.sink, r.ship_starts)} puta sporije na nasumičnoj tabli i ${x(c.sink, c.ship_starts)} puta na šahovskoj, a ulaz je posle toga prazan.</li>
        <li><b>Zašto ne polja manje dodiri:</b> ${x(r.cells_minus_links, r.ship_starts)} puta sporije na nasumičnoj tabli, jer se svaki red prolazi tri puta.</li>
        <li><b>Koliko donosi kod bez grananja:</b> isto brojanje sa uobičajenim ${code("if")} na nasumičnoj tabli traje ${t(r.branchy)}, dakle ${x(r.branchy, r.ship_starts)} puta duže.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 % od rešenja sa stranice: ${loses.length ? `${loses.join("; ")}. Reč je o nanosekundama na tablama od nekoliko polja.` : "ni na jednoj merenoj tabli."}</li></ul>`;
      },
      article: [
        ["Šta svako rešenje zaista broji", `
          <p>Na dozvoljenim tablama se sva četiri slažu. Na zabranjenim oblicima se vidi razlika; ove brojke proverava test ${code("forbidden_shapes")}:</p>
          <table><thead><tr><th>oblik</th><th>obilazak</th><th>potapanje</th><th>polja − dodiri</th><th>počeci</th></tr></thead><tbody>
          <tr><td>${code(".X / XX")}</td><td>1</td><td>2</td><td>1</td><td>2</td></tr>
          <tr><td>${code("XX / X.")}</td><td>1</td><td>1</td><td>1</td><td>1</td></tr>
          <tr><td>${code("XX / XX")}</td><td>1</td><td>2</td><td>0</td><td>1</td></tr>
          <tr><td>${code("XXX / X.X / XXX")}</td><td>1</td><td>3</td><td>0</td><td>1</td></tr></tbody></table>
          <p>Samo obilazak uvek broji povezane oblike. Ostala tri koriste ono što zadatak garantuje, svako na svoj način.</p>`],
        ["Od opšteg ka posebnom", `
          <p>Dobar redosled razmišljanja: prvo rešenje koje sigurno radi (obilazak), pa pitanje šta od garancija iz teksta još nije iskorišćeno. Ovde su dve: brodovi su pravi, i ne dodiruju se. Prva ukida stek, a obe zajedno ukidaju i pamćenje.</p>`],
        ["Kada koje", `
          <ul><li><b>Pravi brodovi, treba samo broj:</b> počeci.</li>
          <li><b>Oblici smeju da skreću, ali nigde nema punog kvadrata ni prstena:</b> polja manje dodiri.</li>
          <li><b>Proizvoljni oblici, ili treba veličina svakog:</b> obilazak, odnosno rešenja zadatka ${problem("0200", "number_of_islands", "Number of Islands")}.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Brojanje krajeva umesto početaka.</b> Polje bez X ispod i desno. Ista ideja, u ogledalu.</li>
          <li><b>Spajanje skupova.</b> Radi za svaki oblik, ali za prave brodove samo dodaje memoriju. Obrađeno je u zadatku 200.</li>
          <li><b>Rekurzivno potapanje.</b> Isto kao potapanje, uz dubinu poziva jednaku dužini broda, najviše 200.</li></ul>`],
      ],
    },
  });
})();
