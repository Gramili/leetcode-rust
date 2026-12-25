// Best Meeting Point: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const homesText = (n) => `${n} ${plural(n, "kuća", "kuće", "kuća")}`;
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const plus = (a) => a.join(" + ");
  const MAX_R = 5, MAX_C = 8, MAX_HOMES = 9;

  // ---------- račun ----------
  const homesOf = (g) => g.flatMap((row, r) => row.flatMap((v, c) => (v ? [{ id: `${r}_${c}`, r, c }] : [])));
  const away = (h, r, c) => Math.abs(h.r - r) + Math.abs(h.c - c);
  const totalAt = (hs, r, c) => sum(hs.map((h) => away(h, r, c)));
  /** Zbir udaljenosti po jednoj osi, za svako mesto na njoj. */
  const axis = (places, n) => range(n).map((x) => sum(places.map((p) => Math.abs(p - x))));
  const mid = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];

  // ---------- crtanje ----------
  const HEIGHT = 340, S = 40, P = 48, X = 44, Y = 40, PX = 620;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const at = (r, c) => [X + c * P, Y + r * P];
  /** Tabela sa brojevima redova i kolona. `look(r, c)` daje { text, state }. */
  function table(g, look) {
    const cols = g[0].length;
    return [...range(cols).map((c) => label("c" + c, at(0, c)[0] + S / 2, Y - 10, c, { anchor: "middle", size: 12 })), ...g.map((_, r) => label("r" + r, X - 10, at(r, 0)[1] + S / 2 + 4, r, { anchor: "end", size: 12 })),
      ...g.flatMap((row, r) => row.map((v, c) => { const o = look(r, c) ?? {}; return mark.cell(`g${r}_${c}`, ...at(r, c), S, S, o.text ?? (v ? "1" : ""), { size: 17, state: o.state ?? (v ? "compare" : "idle") }); }))];
  }
  /** Brojevi uz ivice: po jedan za svaki red (desno) i svaku kolonu (dole). */
  const side = (g, values, look) => values.map((v, r) => mark.cell("sr" + r, X + g[0].length * P + 10, at(r, 0)[1], S, S, v, { size: 16, state: look(r) }));
  const foot = (g, values, look) => values.map((v, c) => mark.cell("sc" + c, at(0, c)[0], Y + g.length * P + 10, S, S, v, { size: 16, state: look(c) }));
  const panel = (lines, y = 90, x = PX) => lines.map((t, i) => mark.text("p" + i, x, y + i * 28, t, { anchor: "middle", cls: i ? "label" : "strong", size: i ? 14 : 18 }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Gde se naći da svi zajedno najmanje hodaju", height: HEIGHT,
    lead: "Jedinice su kuće prijatelja. Ide se gore, dole, levo i desno. Treba naći <b>najmanji mogući zbir</b> svih puteva do jednog zajedničkog polja. Sastati se može i na polju gde je nečija kuća.",
    frames({ g }) {
      const hs = homesOf(g), m = g.length, n = g[0].length, rows = hs.map((h) => h.r), cols = hs.map((h) => h.c), R = axis(rows, m), C = axis(cols, n), best = Math.min(...R) + Math.min(...C);
      const mr = Math.round(sum(rows) / hs.length), mc = Math.round(sum(cols) / hs.length), br = mid(rows), bc = mid(cols), f = [];
      f.push({ lines: [homesText(hs.length), `tabela ${m} × ${n}`], say: `Ima ${homesText(hs.length)}. Kroz tuđu kuću sme da se prođe, prepreka nema. Zato je put od kuće do mesta susreta tačno <b>razlika redova plus razlika kolona</b>.` });
      const d = hs.map((h) => away(h, mr, mc)), miss = sum(d) > best;
      f.push({ meet: [mr, mc], far: true, lines: ["prosečan red i kolona", `polje (${mr}, ${mc}), zbir ${sum(d)}`], say: `Prva pomisao je prosek: prosečan red je ${mr}, prosečna kolona ${mc} (zaokruženo). U kućama sada piše koliko koja hoda: ${plus(d)} = ${sum(d)}. ${miss ? "<b>To nije najmanje moguće.</b> Prosek vuče ka sebi onaj ko je najdalje." : "Ovde je to slučajno i najmanje moguće, ali ne mora tako da bude."}` });
      f.push({ meet: [br, bc], far: true, lines: ["srednji red i kolona", `polje (${br}, ${bc}), zbir ${best}`], say: `Drugo mesto: srednji po redu od svih redova, ${br}, i srednja od svih kolona, ${bc}. Zbir je ${plus(hs.map((h) => away(h, br, bc)))} = ${best}${miss ? `, za ${sum(d) - best} manje` : ""}.` });
      f.push({ axes: true, lines: ["dva odvojena pitanja", "desno: zbir po redovima", "dole: zbir po kolonama"], say: `Koliko se hoda gore-dole zavisi samo od izabranog reda, a levo-desno samo od kolone. Desno i dole su ti zbirovi za svaki izbor. Red i kolona se zato <b>biraju nezavisno</b>, i umesto ${m * n} polja gleda se ${m} + ${n} brojeva.` });
      f.push({ axes: true, done: true, answer: best, meet: [br, bc], lines: [`${Math.min(...R)} + ${Math.min(...C)} = ${best}`], say: `Najmanje po redovima je ${Math.min(...R)}, po kolonama ${Math.min(...C)}. Odgovor je <b>${best}</b>. Samo mesto se ne traži, i može da ih bude više jednako dobrih.` });
      return f;
    },
    draw(f, { g }) {
      const hs = homesOf(g), R = axis(hs.map((h) => h.r), g.length), C = axis(hs.map((h) => h.c), g[0].length), low = (a, v) => (f.done && v === Math.min(...a) ? "found" : "seen");
      return [...table(g, (r, c) => { const here = f.meet && f.meet[0] === r && f.meet[1] === c; return { text: g[r][c] && f.far ? String(away({ r, c }, ...f.meet)) : undefined, state: here ? (f.done ? "found" : "active") : undefined }; }),
        ...(f.axes ? [...side(g, R, (r) => low(R, R[r])), ...foot(g, C, (c) => low(C, C[c]))] : []), ...panel(f.lines)];
    },
    article: [
      ["Šta se traži", `
        <p>Primer sa LeetCode-a:</p>
        <pre>1 0 0 0 1
0 0 0 0 0
0 0 1 0 0</pre>
        <p>Odgovor je 6: svi dođu na polje (0, 2), i hodaju 2 + 2 + 2.</p>`],
      ["Ključno zapažanje", `
        <p>Zbir puteva se raspada na dva dela koji nemaju nikakve veze jedan sa drugim. Zadatak u ravni postaje dva zadatka na pravoj: dati su brojevi, nađi mesto sa najmanjim zbirom udaljenosti.</p>`],
      ["Rešenje na pravoj: medijana", `
        <p>Neka je mesto susreta negde na pravoj, sa 3 kuće levo i 2 desno. Pomeri ga za korak ulevo: troje hoda manje, dvoje više, i zbir padne za 1. Isplati se ići ka strani na kojoj je više kuća, sve dok se strane ne izjednače. To je ${concept("medijana", "medijana")}. Koliko je ko daleko, uopšte nije važno, samo sa koje je strane.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabela ima od 1 do 200 redova i isto toliko kolona.</li>
        <li>Svako polje je 0 ili 1, a jedinica ima <b>bar dve</b>.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Prosek umesto medijane.</b> Prosek daje najmanji zbir <b>kvadrata</b> udaljenosti, a ne samih udaljenosti. Greška se ne vidi na simetričnim primerima.</li>
        <li><b>Zaključak da ovo važi i sa preprekama.</b> Kad postoje zidovi, put više nije razlika redova i kolona, i ose više nisu nezavisne. Tada treba prava pretraga od svake kuće.</li></ul>`],
    ],
  };

  // ---------- 1. svako polje ----------
  const every = {
    id: "svako_polje", tab: "1. Svako polje", name: "Svako polje", file: "every_cell", technique: ["Brute force"], title: "Isprobaj sva mesta susreta", height: HEIGHT,
    time: "O(m² · n²)", space: "O(m · n)",
    lead: "Prvo se napravi spisak kuća. Zatim se za svako polje tabele saberu putevi svih kuća do njega, i zapamti se najmanji zbir.",
    pro: "Ne traži nikakvo zapažanje; usput daje i samo mesto, i važi i kad je cena puta neka druga formula", con: "Za punu tabelu 200 × 200 je to preko milijardu sabiranja",
    why: [["Prednost", "Tačno po definiciji, pa je dobro merilo za ostala rešenja."], ["Mana", "Susedna polja imaju skoro iste zbirove, a svaki se računa ispočetka."]],
    frames({ g }) {
      const hs = homesOf(g), m = g.length, n = g[0].length, f = [], T = g.map((row, r) => row.map((_, c) => totalAt(hs, r, c)));
      let best = Infinity, count = 0;
      f.push({ upto: 0, lines: [`spisak: ${homesText(hs.length)}`], hl: ["homes.push((r as i32, c as i32));"], say: `Jedan prolaz kroz tabelu daje spisak kuća: ${hs.map((h) => `(${h.r}, ${h.c})`).join(", ")}. Dalje se gleda samo on, a prazna polja ne hodaju nikud.` });
      for (let c = 0; c < n; c++) {
        const t = T[0][c], better = t < best; count += hs.length; best = Math.min(best, t);
        f.push({ upto: c + 1, now: c, lines: [`polje (0, ${c}): ${t}`, `najmanje do sada: ${best}`, `sabrano puteva: ${count}`], hl: c === 0 ? ["let steps = |&(y, x): &(i32, i32)| (y - r).abs() + (x - c).abs();", "let total = homes.iter().map(steps).sum::<i32>();"] : ["best = best.min(total);"], say: c === 0 ? `Kad bi se svi našli na polju (0, 0), hodali bi ${plus(hs.map((h) => away(h, 0, 0)))} = ${t}.` : `Polje (0, ${c}): ${plus(hs.map((h) => away(h, 0, c)))} = ${t}. ${better ? "To je najbolje do sada." : `Nije bolje od ${best}.`}${c === 1 ? ` Od susednog se razlikuje za ${Math.abs(t - T[0][0])}, a sabrano je sve ispočetka.` : ""}` });
      }
      for (let r = 1; r < m; r++) {
        const low = Math.min(...T[r]), better = low < best; count += hs.length * n; best = Math.min(best, low);
        f.push({ upto: (r + 1) * n, row: r, lines: [`red ${r}: najmanje ${low}`, `najmanje do sada: ${best}`, `sabrano puteva: ${count}`], hl: ["for r in 0..grid.len() as i32 {", "best = best.min(total);"], say: `Ceo red ${r}, polje po polje. Najmanji zbir u njemu je ${low}${better ? ", i to je novo najbolje" : `, a najbolje ostaje ${best}`}.` });
      }
      f.push({ upto: m * n, done: true, answer: best, lines: [`odgovor: ${best}`, `sabrano puteva: ${count}`], hl: ["pub fn min_total_distance"], say: `Najmanji od ${m * n} zbirova je <b>${best}</b>. Sabrano je ${count} puteva: ${m * n} polja puta ${homesText(hs.length)}.` });
      return f;
    },
    draw(f, { g }) {
      const hs = homesOf(g), n = g[0].length, T = g.map((row, r) => row.map((_, c) => totalAt(hs, r, c))), best = Math.min(...T.flat());
      return [...table(g, (r, c) => { const i = r * n + c; if (i >= f.upto) return undefined; return { text: String(T[r][c]), state: f.done ? (T[r][c] === best ? "found" : "seen") : i === f.now || r === f.row ? "active" : g[r][c] ? "compare" : "seen" }; }),
        ...panel(f.lines), label("lg", X, 318, f.upto ? "u pregledanim poljima piše zbir svih puteva do njih" : "1 je kuća")];
    },
    article: [
      ["Ideja", `<p>Mesta susreta ima najviše 40.000. Za svako se zbir može izračunati direktno, bez pretrage, jer je put razlika redova plus razlika kolona.</p>`],
      ["Zašto je tačno", `<p>Pregledano je svako dozvoljeno mesto, i za svako je zbir izračunat po definiciji. Najmanji od svih je odgovor. Upravo zato ovo rešenje služi u testovima kao jedno od merila.</p>`],
      ["Zašto spisak kuća", `<p>Bez njega bi se za svako polje čitala cela tabela, pa bi i skoro prazna tabela koštala isto kao puna. Sa spiskom vreme prati broj kuća: sa dve kuće je brzo i na najvećoj tabeli.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n · k)</b>, gde je k broj kuća. Kuća može da bude na svakom polju, pa je najgori slučaj O(m² · n²): za 200 × 200 je to 1,6 milijardi. <b>Memorija, O(m · n)</b> za spisak kuća.</p>`],
      ["Šta se iz tabele zbirova vidi", `<p>Kad se svi zbirovi ispišu, u svakom redu je najmanji u istoj koloni. A razlika između dva reda je ista u svakoj koloni. To je slika nezavisnosti: zbir na polju (r, c) je jedan broj za red r plus jedan za kolonu c. Sledeća dva rešenja to koriste.</p>`],
      ["Detalji u Rustu", `<ul><li>Mesta su ${code("i32")}, a ne ${code("usize")}: razlika dva ${code("usize")} broja ispod nule prekida program.</li>
        <li>${code("sum::<i32>()")} mora da kaže tip, jer ga prevodilac ovde ne može sam zaključiti. Vidi ${concept("sum-i-product", "sum and product")}.</li></ul>`],
    ],
  };

  // ---------- 2. medijane ----------
  const med = {
    id: "medijane", tab: "2. Dve medijane", name: "Dve medijane", file: "medians", technique: ["Quickselect"], title: "Srednji red i srednja kolona", height: HEIGHT,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Svaka kuća upiše svoj red u jedan spisak, a kolonu u drugi. Najbolji red je srednji iz prvog spiska, najbolja kolona srednja iz drugog. Zatim se saberu udaljenosti do njih.",
    pro: "Daje i samo mesto susreta; kad su kuće već zadate kao spisak, tabela nije ni potrebna", con: "Dva spiska, u najgorem slučaju svaki sa 40.000 brojeva",
    why: [["Prednost", "Najkraći put od zapažanja do koda."], ["Mana", "Pamti svaku kuću, iako je dovoljno znati koliko ih je u kom redu i koloni."]],
    frames({ g }) {
      const hs = homesOf(g), f = [], k = hs.length, h = k >> 1;
      /** Podela oko srednjeg: manji levo, srednji, veći desno; unutar delova redosled ostaje. */
      const divide = (key) => { const s = [...hs].sort((a, b) => a[key] - b[key] || hs.indexOf(a) - hs.indexOf(b)), small = new Set(s.slice(0, h)), m = s[h]; return [...hs.filter((x) => small.has(x)), m, ...hs.filter((x) => x !== m && !small.has(x))]; };
      const R = divide("r"), C = divide("c"), mr = R[h].r, mc = C[h].c, dr = R.map((x) => Math.abs(x.r - mr)), dc = C.map((x) => Math.abs(x.c - mc)), rs = sum(dr), cs = sum(dc);
      f.push({ rows: [], cols: [], hl: ["let (mut rows, mut cols) = (Vec::new(), Vec::new());"], say: "Dva prazna spiska: jedan za redove kuća, drugi za kolone." });
      hs.forEach((x, i) => f.push({ rows: hs.slice(0, i + 1), cols: hs.slice(0, i + 1), at: x.id, hl: ["rows.push(r as i32);", "cols.push(c as i32);"], say: i === 0 ? `Kuća (${x.r}, ${x.c}): ${x.r} ide u prvi spisak, ${x.c} u drugi. Od sada ta dva broja više nemaju veze jedan sa drugim.` : `Kuća (${x.r}, ${x.c}).${i === k - 1 ? " Tabela je čitana red po red, pa je prvi spisak <b>već uređen</b>. Drugi u opštem slučaju nije." : ""}` }));
      f.push({ rows: R, cols: hs, mr, hl: ["let (_, &mut median, _) = places.select_nth_unstable(half);"], say: `Srednji od ${k} je na mestu ${k} / 2 = ${h}: red ${mr}. ${k % 2 ? `Ispred njega i iza njega je po ${h}.` : "Kuća je paran broj, pa su srednje dve. Uzima se desna, a leva bi dala isti zbir."}` });
      f.push({ rows: R, cols: hs, mr, dr, rs, hl: ["places.iter().map(|p| (p - median).abs()).sum()"], say: `Hodanje gore-dole: ${plus(dr)} = ${rs}.` });
      f.push({ rows: R, cols: C, mr, dr, rs, mc, hl: ["let (_, &mut median, _) = places.select_nth_unstable(half);"], say: `Isto za kolone. Na mesto ${h} dolazi ${mc}, levo su kolone koje nisu veće, desno koje nisu manje. <b>Ceo spisak ne mora da se uredi</b>, traži se samo srednji.` });
      f.push({ rows: R, cols: C, mr, dr, rs, mc, dc, cs, hl: ["places.iter().map(|p| (p - median).abs()).sum()"], say: `Hodanje levo-desno: ${plus(dc)} = ${cs}.` });
      f.push({ rows: R, cols: C, mr, dr, rs, mc, dc, cs, done: true, answer: rs + cs, hl: ["to_median(&mut rows) + to_median(&mut cols)"], say: `Ukupno ${rs} + ${cs} = <b>${rs + cs}</b>, na polju (${mr}, ${mc}).${g[mr][mc] ? "" : " Tu ničije kuće nema, i to nije važno: red je od jedne, a kolona može da bude od druge."}` });
      return f;
    },
    draw(f, { g }) {
      const LX = 460, cw = 32, half = homesOf(g).length >> 1;
      const line = (key, y, name, list, axisKey, m, d, s) => [label(key + "t", LX, y - 10, name), ...list.map((x, i) => mark.cell(key + x.id, LX + i * cw, y, 28, 34, x[axisKey], { size: 15, state: f.done ? (i === half ? "found" : "seen") : m != null && i === half ? "found" : m != null ? (i < half ? "active" : "compare") : x.id === f.at ? "active" : "idle" })),
        ...(m != null ? [label(key + "m", LX, y + 56, `srednji je ${m}`)] : []), ...(d ? [label(key + "d", LX, y + 78, `udaljenosti: ${d.join("+")} = ${s}`, { size: 13 })] : [])];
      return [...table(g, (r, c) => { const here = f.done && r === f.mr && c === f.mc; return { state: here ? "found" : `${r}_${c}` === f.at ? "active" : !g[r][c] && (f.mc != null ? c === f.mc || r === f.mr : r === f.mr) ? "seen" : undefined }; }),
        ...line("R", 60, "rows: red svake kuće", f.rows, "r", f.mr, f.dr, f.rs), ...line("C", 190, "cols: kolona svake kuće", f.cols, "c", f.mc, f.dc, f.cs), ...(f.done ? [mark.text("an", LX, 312, `${f.rs} + ${f.cs} = ${f.rs + f.cs}`, { cls: "strong", size: 18 })] : [])];
    },
    article: [
      ["Ideja", `<p>Pošto su ose nezavisne, kuća nije tačka nego dva broja. Za svaku osu posebno treba mesto sa najmanjim zbirom udaljenosti, a to je ${concept("medijana", "medijana")}.</p>`],
      ["Zašto je tačno", `<p>Uređene kuće na jednoj osi se upare: prva sa poslednjom, druga sa pretposlednjom, i tako redom. Za svaki par zbir dva puta je <b>najmanje</b> razmak između njih, a tačno toliki je kad je mesto susreta negde između. Srednji je između kod svakog para odjednom, pa manje ne može.</p>`],
      ["Dve srednje kuće", `<p>Kad je kuća paran broj, isti zbir daje svako mesto između dve srednje. Rešenje uzima desnu od njih, na mestu k / 2, i ne mora da pravi razliku između parnog i neparnog broja.</p>`],
      ["Šta je uređeno, a šta nije", `<p>Tabela se čita red po red, pa brojevi redova stižu u rastućem poretku. Kolone ne stižu tako. Uobičajeno je da se spisak kolona uredi, za O(k log k), ili da se tabela pročita i po kolonama. ${concept("izbor-k-tog-elementa", "Izbor k-tog elementa")} je jednostavniji od oba: linearan je i u najgorem slučaju, i isti poziv radi za obe ose.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n)</b>: jedno čitanje tabele, pa linearan izbor. <b>Memorija, O(m · n)</b>: kad su sva polja kuće, dva spiska imaju po 40.000 brojeva, zajedno 320 KB.</p>`],
      ["Detalji u Rustu", `<ul><li>Obrazac ${code("(_, &mut median, _)")} od tri dela podele uzima samo srednji, i odmah ga prepiše kao broj. Zato spisak posle toga može ponovo da se čita.</li>
        <li>Prazan spisak bi ovde prekinuo program. Zadatak garantuje bar dve kuće.</li></ul>`],
    ],
  };

  // ---------- 3. prelasci ----------
  const cross = {
    id: "prelasci", tab: "3. Prelasci preko linija", name: "Prelasci preko linija", file: "crossings", best: true, technique: ["Counting", "Prefix sums"], title: "Koliko ljudi mora da pređe svaku liniju", height: HEIGHT,
    time: "O(m · n)", space: "O(m + n)",
    lead: "Umesto da se meri koliko ko hoda, broji se koliko njih prelazi svaku liniju između dva susedna reda ili dve kolone. Preko linije uvek prelazi <b>manja strana</b>, pa mesto susreta ne mora ni da se odredi.",
    pro: "Pamti samo broj kuća po redu i po koloni; vreme ne zavisi od toga koliko kuća ima", con: "Daje samo zbir, a ne i mesto susreta",
    why: [["Zašto je izabrano", "Ista složenost kao dve medijane, manje memorije, i najbrže u merenju."], ["Ključ", "Svaki korak pređe tačno jednu liniju, pa je zbir koraka jednak zbiru prelazaka."]],
    frames({ g }) {
      const hs = homesOf(g), m = g.length, n = g[0].length, k = hs.length, f = [], zero = Array(n).fill(0), full = g.map(sum), cols = range(n).map((c) => sum(g.map((row) => row[c])));
      let told = false, same = false, total = 0;
      f.push({ R: Array(m).fill(0), C: zero, lines: ["brojači su prazni"], hl: ["let mut in_row = vec![0; grid.len()];", "let mut in_col = vec![0; grid[0].len()];"], say: "Po jedan brojač za svaki red (desno) i svaku kolonu (dole). Samih kuća se posle ovoga više niko neće sećati." });
      range(m).forEach((r) => f.push({ R: full.map((v, i) => (i <= r ? v : 0)), C: range(n).map((c) => sum(g.slice(0, r + 1).map((row) => row[c]))), read: r, lines: [`red ${r}: ${homesText(full[r])}`], hl: ["*row_count = row.iter().sum();", "*col_count += cell;"], say: r === 0 ? `Red 0 ima ${homesText(full[0])}. Pošto su polja nule i jedinice, zbir reda je broj kuća. Isti red se zatim doda i na brojače kolona.` : `Red ${r}: ${homesText(full[r])}.${r === m - 1 ? ` Tabela je pročitana jednom, i kuća je ukupno ${k}.` : ""}` }));
      const walk = (counts, dir) => {
        let before = 0; const [a, b, what, lines] = dir === "row" ? ["iznad", "ispod", "reda", "redova"] : ["levo", "desno", "kolone", "kolona"];
        if (counts.length === 1) return;
        counts.slice(0, -1).forEach((v, i) => {
          before += v; const after = k - before, add = Math.min(before, after); total += add;
          f.push({ R: full, C: cols, cut: [dir, i], lines: [`${a} ${before}, ${b} ${after}`, `prelazi: ${add}`, `zbir do sada: ${total}`], hl: ["before += count;", "total += before.min(homes - before);"],
            say: !told ? (told = true, `Linija između ${what} ${i} i ${i + 1}: ${a} ${plural(before, "je", "su", "je")} ${homesText(before)}, ${b} ${after}. Gde god da se nađu, sa jedne strane linije, <b>svi sa druge moraju da je pređu</b>. Najmanje je kad prelazi manja strana: ${add}.`) : i === 0 ? `Sada isto za kolone. Između kolone 0 i 1: ${a} ${before}, ${b} ${after}, prelazi ${add}.` : `Između ${what} ${i} i ${i + 1}: ${a} ${before}, ${b} ${after}, dakle prelazi ${add}.${v || same ? "" : (same = true, " Između dve linije nema nijedne kuće, pa je broj isti kao za prethodnu.")}` });
        });
      };
      walk(full, "row"); walk(cols, "col");
      f.push({ R: full, C: cols, done: true, answer: total, lines: [`odgovor: ${total}`, `linija: ${m - 1} + ${n - 1}`], hl: ["crossings(&in_row, homes) + crossings(&in_col, homes)"], say: `Zbir prelazaka preko svih linija je <b>${total}</b>. Svaka linija je uzela najmanje što može, a srednji red i srednja kolona to postižu za sve odjednom. Zato je zbir dostižan, iako mesto nismo ni tražili.` });
      return f;
    },
    draw(f, { g }) {
      const m = g.length, n = g[0].length, k = homesOf(g).length, [dir, i] = f.cut ?? [], on = (d, x) => (x <= i ? "active" : "compare");
      const marks = [...table(g, (r, c) => ({ state: f.done ? (g[r][c] ? "seen" : "idle") : f.cut ? (g[r][c] ? on(dir, dir === "row" ? r : c) : "idle") : r === f.read ? "active" : g[r][c] ? "compare" : "idle" })),
        ...side(g, f.R, (r) => (f.done ? "found" : dir === "row" ? on(dir, r) : r === f.read ? "active" : dir ? "dim" : "seen")), ...foot(g, f.C, (c) => (f.done ? "found" : dir === "col" ? on(dir, c) : f.read != null && g[f.read][c] ? "active" : dir ? "dim" : "seen"))];
      if (dir === "row") { const y = at(i + 1, 0)[1] - (P - S) / 2; marks.push(mark.link("cut", X - 6, y, X + n * P + 54, y, { state: "found" })); }
      if (dir === "col") { const x = at(0, i + 1)[0] - (P - S) / 2; marks.push(mark.link("cut", x, Y - 6, x, Y + m * P + 54, { state: "found" })); }
      return [...marks, ...panel(f.lines), label("ho", PX, 210, f.read == null && !f.cut && !f.done ? "desno: po redu, dole: po koloni" : `kuća ukupno: ${f.read != null ? sum(f.R) : k}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `<p>Zbir koraka može da se broji na dva načina. Prvi: za svakog čoveka koliko linija pređe. Drugi: za svaku liniju koliko ljudi je pređe. Zbir je isti, a drugi način ne traži da se zna mesto susreta.</p>`],
      ["Zašto manje ne može", `<p>Neka je iznad linije A kuća, a ispod B. Ako je mesto susreta iznad, svih B mora da je pređe naviše, a ako je ispod, svih A mora da je pređe naniže. U oba slučaja je prelazaka bar min(A, B). To važi za svaku liniju posebno, pa je zbir tih minimuma donja granica za svako mesto.</p>`],
      ["Zašto baš toliko može", `<p>Donja granica bi mogla da bude nedostižna, ako bi jedna linija tražila da se ide gore, a druga dole. To se ne dešava. Kad se linije gledaju odozgo nadole, broj kuća iznad samo raste. Zato sve linije sa manjom stranom iznad dolaze prve, a posle njih one sa manjom stranom ispod. Mesto gde se to promeni je ${concept("medijana", "medijana")}, i ono odgovara svima.</p>`],
      ["Prefiksni zbir u jednom broju", `<p>${code("before")} je ${concept("prefiksni-zbirovi", "prefiksni zbir")} brojača: koliko je kuća do te linije. Iza nje su sve ostale, ${code("homes - before")}. Ceo niz zbirova nije potreban, jer se svaki koristi samo jednom.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n)</b>: svako polje se pročita, a posle toga ima samo m + n koraka. <b>Memorija, O(m + n)</b>: za 200 × 200 je to 400 brojeva, dakle 1,6 KB, ma koliko kuća bilo.</p>`],
      ["Zašto je brzo i u praksi", `<p>U petlji nema nijednog „ako“: i prazno polje se sabira. Zato ne zavisi od rasporeda kuća, a prevodilac sabira po četiri polja odjednom. Zbog toga su zbir reda i dodavanje na kolone dve odvojene petlje. Kad se oba rade u istoj, prevodilac to ne uspe, i u probi je na velikoj tabeli bilo oko šest puta sporije.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("zip", "zip")} vodi red tabele uporedo sa njegovim brojačem, a polja reda sa brojačima kolona, bez indeksa.</li>
        <li>Tip brojača nigde nije napisan. Prevodilac ga izvede iz toga što se u njih sabiraju polja tipa ${code("i32")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 296, title: "Best Meeting Point", difficulty: "Teško", url: "https://leetcode.com/problems/best-meeting-point/",
    meta: {
      date: "2026-12-25",
      card: "najveci-k",
      summary: "U tabeli su kuće prijatelja; nađi najmanji mogući zbir puteva do zajedničkog mesta susreta.",
      topics: ["Matrix", "Median"],
      techniques: ["Brute force", "Counting", "Prefix sums", "Quickselect"],
      structures: ["Matrix", "Vec"],
      rust: ["enumerate", "i32::MIN and i32::MAX", "sum and product", "zip"],
    },
    input: {
      fields: [{ id: "g", label: "redovi tabele, razdvojeni sa /", size: 46 }],
      presets: [
        { label: "Jedna kuća daleko", values: { g: "1000000/0100001/1000000/0100000" } },
        { label: "LeetCode 1", values: { g: "10001/00000/00100" } },
        { label: "LeetCode 2: dva suseda", values: { g: "11" } },
        { label: "Paran broj kuća", values: { g: "1001/0000/0000/1001" } },
        { label: "Sve u jednoj koloni", values: { g: "1/1/0/0/1" } },
      ],
      parse(q) {
        const rows = q.g.split(/[/\s]+/).map((r) => r.replace(/[,[\]]/g, "")).filter(Boolean);
        if (!rows.length || rows.length > MAX_R || rows[0].length > MAX_C) throw new Error(`za prikaz najviše ${MAX_R} redova i ${MAX_C} kolona.`);
        if (rows.some((r) => /[^01]/.test(r) || r.length !== rows[0].length)) throw new Error("svaki red ima samo znake 0 i 1, i svi su iste dužine.");
        const g = rows.map((r) => [...r].map(Number)), k = sum(g.flat());
        if (k < 2 || k > MAX_HOMES) throw new Error(`kuća (jedinica) mora da bude bar 2, a za prikaz najviše ${MAX_HOMES}.`);
        return { g };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t);
        for (;;) {
          const m = 1 + r(MAX_R), n = 1 + r(MAX_C), g = range(m).map(() => Array(n).fill(0)), k = 2 + r(MAX_HOMES - 1);
          for (let i = 0; i < k; i++) g[r(m)][r(n)] = 1;
          if (sum(g.flat()) > 1) return { g };
        }
      },
      /** Nezavisno od scena: iz svake kuće talas po celoj tabeli, i zbir pređenih koraka na svakom polju. */
      valid({ g }, got) {
        const m = g.length, n = g[0].length, all = Array(m * n).fill(0);
        g.flat().forEach((v, start) => {
          if (!v) return;
          const d = Array(m * n).fill(-1), queue = [start]; d[start] = 0;
          for (const p of queue) {
            all[p] += d[p];
            const c = p % n;
            for (const [q, ok] of [[p - n, p >= n], [p + n, p + n < m * n], [p - 1, c > 0], [p + 1, c + 1 < n]]) if (ok && d[q] < 0) { d[q] = d[p] + 1; queue.push(q); }
          }
        });
        return got === Math.min(...all);
      },
    },
    scenes: [task, every, med, cross],
    compare: {
      race: [10, 50, 100, 200],
      nLabel: "strana tabele",
      layouts: [["few", "dve kuće"], ["tenth", "kuća na svakom desetom polju"], ["half", "kuća na svakom drugom polju"]],
      benchNote: "Medijana 15 merenja (kod svakog polja za stranu 100 i 200 samo 5), <code>cargo run --release</code>, Intel i7-3930K. Tabele su kvadratne, i svaki poziv dobija drugu. U vreme ulazi i oslobađanje ulazne tabele, jednako za sva rešenja. Strana 200 je najveća koju zadatak dozvoljava.",
      verdictTitle: "Izabrano: prelasci preko linija",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b, w = v < 10 ? Math.round(v * 10) / 10 : Math.round(v); return `${num(w)} ${w % 10 === 1 && w % 100 !== 11 ? "put" : "puta"}`; };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { every_cell: "svako polje", medians: "dve medijane" }, kinds = { few: "dve kuće", tenth: "svako deseto", half: "svako drugo" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] < r.crossings * 0.95).map((s) => `${names[s]}, ${kinds[l]}, strana ${r.n}: ${t(r[s])} prema ${t(r.crossings)}`)));
        const f = at("few", 200), d = at("tenth", 200), h = at("half", 200), s = at("few", 10);
        return `<p>O(m · n) vremena, jer svako polje mora da se pročita, i samo m + n brojača. Za tabelu 200 × 200 mu treba ${t(h.crossings)} kad je pola polja kuća, a ${t(f.crossings)} kad su kuće samo dve.</p>
        <ul><li><b>Zašto ne svako polje:</b> za istu tabelu sa pola kuća traje ${t(h.every_cell)}, dakle ${x(h.every_cell, h.crossings)} duže. Sa samo dve kuće je ${t(f.every_cell)}.</li>
        <li><b>Zašto ne dve medijane:</b> složenost po vremenu je ista, ali svaka kuća se upisuje u dva spiska i čita još nekoliko puta. Zato je ${x(h.medians, h.crossings)} sporije kad je kuća svako drugo polje, ${x(d.medians, d.crossings)} kad je kuća svako deseto polje, a ${x(f.medians, f.crossings)} kad ih je samo dve.</li>
        <li><b>Koliko vredi izbor umesto uređivanja:</b> dve medijane sa uređenim spiskom kolona traju ${t(h.sorting)} prema ${t(h.medians)} za stranu 200 i kuću na svakom drugom polju.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj tabeli."} Na maloj tabeli je razlika mala: za stranu 10 i dve kuće ${t(s.crossings)} prema ${t(s.medians)} kod medijana.</li></ul>`;
      },
      article: [
        ["Tri pogleda na isti zbir", `
          <table><thead><tr><th>rešenje</th><th>šta sabira</th><th>šta pamti</th><th>daje i mesto</th></tr></thead><tbody>
          <tr><td>svako polje</td><td>puteve do svakog polja</td><td>spisak kuća</td><td>da</td></tr>
          <tr><td>dve medijane</td><td>puteve do jednog polja</td><td>red i kolonu svake kuće</td><td>da</td></tr>
          <tr><td>prelasci</td><td>ljude preko svake linije</td><td>broj kuća po redu i koloni</td><td>ne</td></tr></tbody></table>`],
        ["Kad treba i mesto", `
          <p>Iz brojača se i ono lako dobije: najbolji red je prvi kod kog je do njega, računajući i njega, <b>bar pola</b> kuća. Isto za kolone. To je jedno poređenje više u petlji koja već postoji.</p>`],
        ["Kad su kuće spisak, a ne tabela", `
          <p>U stvarnom programu se obično dobiju adrese, a ne tabela sa nulama. Tada čitanje tabele otpada i dve medijane su pravi izbor: O(k) za k adresa, ma koliko bile razbacane. Ako neke vrede više (veći broj porudžbina), traži se <b>težinska medijana</b>: mesto do kog je pola ukupne težine.</p>`],
        ["Kada medijana nije odgovor", `
          <ul><li><b>Vazdušna linija.</b> Kad se ide pravo, a ne po ulicama, ose nisu nezavisne. Tačka sa najmanjim zbirom (geometrijska medijana) nema jednostavnu formulu, i traži se postepenim približavanjem.</li>
          <li><b>Najveći put umesto zbira.</b> Ako je važno da niko ne hoda predugo, na jednoj osi je najbolja sredina između dva krajnja, a ostali ne utiču.</li>
          <li><b>Prepreke.</b> Tada iz svake kuće treba ${concept("pretraga-u-sirinu", "pretraga u širinu")}, a zbirovi se skupljaju po poljima.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pretraga u širinu iz svake kuće.</b> Isto O(m² · n²) kao svako polje, uz više posla po polju, jer se put računa korak po korak. Ovde služi kao merilo u testovima.</li>
          <li><b>Uređivanje spiska kolona, ili čitanje tabele i po kolonama.</b> Ista ideja kao dve medijane. Uređivanje je izmereno.</li>
          <li><b>Uparivanje krajnjih kuća</b>, prva sa poslednjom, i zbir razmaka. Kraće za pisanje kad su spiskovi uređeni, a zbir je isti kao kod medijane.</li>
          <li><b>Klizanje mesta susreta</b> sa kolone na kolonu, uz ispravku zbira za broj kuća levo i desno. Daje zbir za svako mesto, dakle više nego što se traži.</li></ul>`],
        ["Srodni zadaci", `<p>Medijana kao struktura koja se održava dok brojevi stižu je u zadatku ${problem("0295", "find_median_from_data_stream", "Find Median from Data Stream")}. Najbliže od više zadatih mesta, umesto jednog za sve, je ${problem("0286", "walls_and_gates", "Walls and Gates")}.</p>`],
      ],
    },
  });
})();
