// Sentence Screen Fitting: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const never = (told, key, t) => (told[key] ? "" : ((told[key] = true), t));
  const MAX_ROWS = 8, MAX_COLS = 18, MAX_WORDS = 6, MAX_TEXT = 24;
  const times = (n) => `${n} ${plural(n, "put", "puta", "puta")}`;
  const places = (n) => `${n} ${plural(n, "mesto", "mesta", "mesta")}`;
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const q = (w) => `„${LC.esc(w)}“`;

  // ---------- račun ----------
  /** Jedan red koji počinje rečju `start`: reči sa kolonom i brojem ponavljanja rečenice. */
  function fill(words, start, cols, copy = 0) {
    const items = []; let word = start, col = 0, finished = 0;
    while (words[word].length <= cols - col) {
      items.push({ word, col, copy: copy + finished });
      col += words[word].length + 1;
      if (++word === words.length) { word = 0; finished++; }
      if (col >= cols) break;
    }
    return { start, items, next: word, finished };
  }
  function screen({ words, rows, cols }) {
    const out = []; let start = 0, copy = 0;
    for (let r = 0; r < rows; r++) { const line = fill(words, start, cols, copy); out.push(line); start = line.next; copy += line.finished; }
    return { lines: out, total: copy };
  }
  const tooLong = ({ words, cols }) => words.find((w) => w.length > cols);
  /** Tekst reda, onako kako stoji na ekranu. */
  const lineText = (words, line) => line.items.map((i) => words[i.word]).join(" ");

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  const CW = 26, RH = 27, X0 = 44;
  /** Ekran: svako slovo je jedno polje. `look(reč, red, i)` daje stanje slova. */
  function grid(words, rows, cols, lines, look, y = 14) {
    const m = [];
    for (let r = 0; r < rows; r++) {
      const text = Array(cols).fill(null);
      (lines[r]?.items ?? []).forEach((it, i) => [...words[it.word]].forEach((c, k) => { text[it.col + k] = [c, look(it, r, i)]; }));
      m.push(label("r" + r, 34, y + r * RH + 17, r + 1, { anchor: "end", size: 13 }));
      text.forEach((t, c) => m.push(mark.cell(`g${r}.${c}`, X0 + c * CW, y + r * RH, CW - 2, RH - 3, t?.[0] ?? "", { size: 15, state: t?.[1] ?? "ghost" })));
    }
    return m;
  }
  const side = X0 + MAX_COLS * CW + 14;
  /** Dve boje naizmenično, da se vidi gde se rečenica završava i počinje iznova. */
  const shade = (it) => (it.copy % 2 ? "seen" : "idle");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ista rečenica, iznova i iznova, dok ima mesta", height: 290,
    lead: "Ekran ima <b>rows</b> redova i <b>cols</b> mesta u redu. Rečenica se na njemu ispisuje ponovo i ponovo. Koliko puta stane <b>cela</b>?",
    frames(input) {
      const { words, rows, cols } = input, { lines, total } = screen(input), f = [], long = tooLong(input);
      f.push({ shown: 0, say: `Rečenica je ${q(words.join(" "))}, a ekran ima ${rows} ${plural(rows, "red", "reda", "redova")} po ${places(cols)}. Između dve reči u istom redu ide tačno jedan razmak.` });
      f.push({ shown: 1, say: `U prvi red staje ${lines[0].items.length ? q(lineText(words, lines[0])) : "tačno ništa"}. Sledeća reč, ${q(words[lines[0].next])}, ne staje${words[lines[0].next].length > cols ? ` ni u prazan red: ima ${letters(words[lines[0].next].length)}` : ", a reč se <b>ne sme podeliti</b>, pa prelazi u sledeći red"}.` });
      if (long) {
        f.push({ shown: rows, done: true, answer: 0, say: `Reč ${q(long)} ne staje ni u jedan red, a ne sme ni da se preskoči. Rečenica se zato nikad ne završi, i odgovor je <b>0</b>, ma koliko redova bilo.` });
        return f;
      }
      if (rows > 1) f.push({ shown: 2, say: `U drugi red staje ${q(lineText(words, lines[1]))}. ${[lines[0], lines[1]].some((l) => l.items[0].copy !== l.items.at(-1).copy) ? "Kad se rečenica završi, u istom redu se odmah nastavlja od njene prve reči. Boja se tu menja." : lines[1].finished ? "Tu se rečenica završila, pa sledeći red opet počinje njenom prvom rečju." : "Rečenica se nastavlja u sledećem redu."}` });
      if (rows > 2) f.push({ shown: rows, say: `Tako se popuni ceo ekran. ${lines[0].next === 0 ? "Svaki red počinje istom rečju, pa su svi redovi jednaki." : "Redovi ne počinju svi istom rečju, pa se u njima ne završi uvek isti broj rečenica."}` });
      f.push({ shown: rows, done: true, answer: total, say: `Cela rečenica je stala <b>${times(total)}</b>.${lines.at(-1).next ? " Poslednja započeta nije završena, pa se ne računa; na slici je bleda." : ""}` });
      return f;
    },
    draw(f, { words, rows, cols }) {
      const { lines, total } = screen({ words, rows, cols }), m = grid(words, rows, cols, lines.slice(0, f.shown), (it) => (f.done && it.copy === total ? "dim" : f.done ? "found" : shade(it)));
      const done = lines.slice(0, f.shown).reduce((s, l) => s + l.finished, 0);
      m.push(label("s1", side, 34, "celih rečenica:"), mark.text("s2", side, 64, done, { cls: "strong", size: 24 }));
      if (f.shown === 1 && !f.done) m.push(label("s5", side, 104, "ne staje:"), mark.cell("nx", side, 114, 128, 28, words[lines[0].next], { size: 15, state: "compare" }));
      m.push(center("d", 270, f.done ? `odgovor: ${f.answer}` : words.join(" "), { size: f.done ? 22 : 17 }));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Rečenica je data kao spisak reči. Ispisuje se od gornjeg levog ugla, red po red, i kad se završi, odmah počinje iznova. Tri pravila:</p>
        <ul><li>redosled reči se ne menja;</li><li>reč mora cela da stane u jedan red;</li><li>između dve reči u istom redu je jedan razmak, a na kraju reda razmak ne treba.</li></ul>
        <pre>rečenica: a bcd e,  3 reda po 6 mesta

a bcd
e a
bcd e        ->  2</pre>
        <p>Reči ima najviše 100, svaka do 10 slova. Redova i mesta u redu ima najviše 20.000.</p>`],
      ["Ključno zapažanje", `
        <p>Šta će pisati u redu zavisi samo od <b>reči kojom red počinje</b>. Nije važno koji je to red po redu, ni koliko je rečenica dosad ispisano. A različitih početaka ima samo onoliko koliko ima reči, dakle najviše 100, dok redova može da bude 20.000. Isti red se zato ispisuje mnogo puta.</p>`],
      ["Zamka: razmak na kraju reda", `
        <p>Reč ${q("abc")} u redu od tri mesta staje tačno, i razmak iza nje nije potreban. Ko uvek računa ${code("dužina + 1")} pa traži da to stane u ${code("cols")}, dobije nulu. Izlaz je da se i redu doda jedno mesto: ${code("dužina + 1")} mora da stane u ${code("cols + 1")}.</p>`],
      ["Zamka: reč duža od reda", `
        <p>Tada nijedna rečenica ne može da se završi, i odgovor je 0. Rešenja koja traže sledeće mesto za prelom moraju to da provere pre početka, inače se vrate ispred početka teksta.</p>`],
      ["Veličina odgovora", `
        <p>Najviše rečenica stane kad je rečenica jedna reč od jednog slova: 10.000 u redu, i to u 20.000 redova. To je 200 miliona, što staje u ${code("i32")}.</p>`],
      ["Srodan zadatak", `<p>U <a href="../leetcode_0068_text_justification/index.html">Text Justification</a> se reči takođe slažu u redove, ali jednom, i traži se izgled redova. Ovde izgled nije važan, nego samo broj. Oba su ${concept("prelamanje-teksta", "prelamanje teksta")}.</p>`],
    ],
  };

  // ---------- 1. reč po reč ----------
  const write = {
    id: "rec_po_rec", tab: "1. Reč po reč", name: "Reč po reč", file: "word_by_word", technique: ["Simulation"], title: "Ispiši sve, i broj završetke", height: 290,
    time: "O(n + m · K)", space: "O(n)",
    lead: "Ekran se popunjava kao u opisu. Pamti se samo koliko je mesta u redu ostalo i koja je reč na redu. Svaki put kad prođe poslednja reč, završena je jedna rečenica.",
    pro: "Direktno prati opis; na sasvim malom ekranu je i najbrže", con: "Za svaku ispisanu reč jedan korak, a na najvećem ekranu ih može biti 200 miliona",
    why: [["Prednost", "Nema pripreme: kad je ekran mali, gotovo je pre nego što drugi počnu."], ["Mana", "Isti red računa iznova svaki put kad se pojavi."]],
    frames(input) {
      const { words, rows, cols } = input, { lines, total } = screen(input), f = [], told = {}; let done = 0;
      f.push({ r: 0, k: 0, free: cols, done, hl: ["let mut word = 0;", "let mut finished = 0;"], say: `Kreće se od prve reči i praznog ekrana. U redu ima ${places(cols)}.` });
      lines.forEach((l, r) => {
        let free = cols;
        const slow = r < 2;
        if (slow) l.items.forEach((it, k) => {
          const w = words[it.word], before = free, end = it.word === words.length - 1;
          free = Math.max(0, free - w.length - 1); if (end) done++;
          f.push({ r, k: k + 1, free, done, hl: end ? ["if word == lengths.len() {", "finished += 1;"] : ["free = (free - lengths[word] - 1).max(0);", "word += 1;"], say: `${k === 0 && r ? `${r + 1}. red. ` : ""}${q(w)} ima ${letters(w.length)}, a slobodno je ${before}, pa staje. ${before === w.length ? "Red je tačno pun: razmak više ne treba, i ostaje 0." : `Sa razmakom iza nje ostaje ${free}.`}${end ? ` To je kraj rečenice, ukupno ${done}.${never(told, "again", " Sledeća je opet prva reč.")}` : ""}` });
        });
        else { done += l.finished; free = l.items.length ? Math.max(0, cols - l.items.at(-1).col - words[l.items.at(-1).word].length - 1) : cols; }
        const next = words[l.next], how = l.items.length ? `${q(next)} ima ${letters(next.length)}, a slobodno je ${free}. Ne staje, pa prelazi u sledeći red.` : `${q(next)} ima ${letters(next.length)}, a ceo red ima ${places(cols)}. Red ostaje prazan, i tako će biti i sa svim ostalim.`;
        f.push({ r, k: l.items.length, free, done, stop: true, next: l.next, hl: ["while lengths[word] <= free {"], say: slow ? how : `${r + 1}. red počinje rečju ${q(words[l.start])}.${l.items.length ? ` Staje ${q(lineText(words, l))}${l.finished ? `, i završi se ${l.finished} ${plural(l.finished, "rečenica", "rečenice", "rečenica")}` : ", i nijedna rečenica se ne završi"}.${never(told, "fast", " Program i dalje ide reč po reč; na slici je od sada ceo red odjednom.")}` : " I on ostaje prazan."}` });
      });
      f.push({ r: rows, k: 0, done, answer: total, over: true, hl: ["for _ in 0..rows {"], say: `Redova više nema. Odgovor je <b>${total}</b>, a ispisanih reči je ${lines.reduce((s, l) => s + l.items.length, 0)}.` });
      return f;
    },
    draw(f, { words, rows, cols }) {
      const { lines } = screen({ words, rows, cols }), shown = lines.slice(0, Math.min(rows, f.r + 1)).map((l, r) => (r === f.r ? { ...l, items: l.items.slice(0, f.k) } : l));
      const m = grid(words, rows, cols, shown, (it, r, i) => (r === f.r && i === f.k - 1 && !f.stop ? "active" : shade(it)));
      m.push(label("s1", side, 34, "celih rečenica:"), mark.text("s2", side, 64, f.done, { cls: "strong", size: 24 }));
      if (!f.over) m.push(label("s3", side, 104, "slobodno u redu:"), mark.text("s4", side, 134, f.free, { cls: "strong", size: 24 }));
      if (f.stop) m.push(label("s5", side, 170, "ne staje:"), mark.cell("nx", side, 180, 128, 28, words[f.next], { size: 15, state: "compare" }));
      m.push(center("d", 270, f.over ? `odgovor: ${f.answer}` : `red ${f.r + 1} od ${rows}`, { size: f.over ? 22 : 17 }));
      return m;
    },
    article: [
      ["Ideja", `<p>Ovo je ${concept("simulacija", "simulacija")} opisa. Tekst se ne čuva, nego samo dužine reči i broj slobodnih mesta.</p>`],
      ["Zašto je tačno", `<p>U red ide svaka reč koja staje, i to redom. Drugačije se ne sme: reč ne može da se preskoči, a u sledeći red se prelazi samo kad mora. Rečenica se broji tačno kad prođe njena poslednja reč, pa se započeta nikad ne uračuna.</p>`],
      ["Kad je red tačno pun", `<p>Posle reči ide razmak, ali ne i na kraju reda. Kad reč popuni red do kraja, ${code("free − dužina − 1")} je −1, i zato se uzima ${code("max(0)")}. Svaka reč ima bar jedno slovo, pa sa nula mesta više ništa ne staje.</p>`],
      ["Reč duža od reda", `<p>Uslov petlje nikad nije ispunjen, pa svi redovi ostanu prazni i odgovor je 0. Posebna provera ne treba.</p>`],
      ["Složenost", `<p>Neka je n broj reči, m broj redova, a K broj mesta u redu. <b>Vreme, O(n + m · K)</b>: u red staje najviše (K + 1) / 2 reči. Za ekran 20.000 puta 20.000 i reči od jednog slova to je 200 miliona koraka. <b>Memorija, O(n)</b> za dužine reči.</p>`],
      ["Detalji u Rustu", `<ul><li>Dužine se izračunaju jednom, u ${code("Vec<i32>")}. Tako su iste vrste kao ${code("cols")}, pa oduzimanje ne traži pretvaranje.</li><li>${code("len()")} je broj bajtova. Reči su ovde od malih engleskih slova, pa je to i broj slova. Za naša slova bi trebalo ${code("chars().count()")}.</li></ul>`],
    ],
  };

  // ---------- 2. tabela po početku reda ----------
  const table = {
    id: "tabela", tab: "2. Tabela po početku", name: "Tabela po početnoj reči", file: "row_table", technique: ["Memoization", "Simulation"], title: "Za svaku početnu reč: koliko se završi i ko nastavlja", height: 350,
    time: "O(n² + m)", space: "O(n)",
    lead: "Red zavisi samo od reči kojom počinje. Zato se za svaku reč <b>jednom</b> izračuna: koliko se rečenica u takvom redu završi, i kojom rečju počinje sledeći. Posle toga je svaki red jedno čitanje tabele.",
    pro: "Posle pripreme red košta jedno čitanje i jedno sabiranje, bez obzira na širinu", con: "Pripremi se i za početke koji se nikad ne pojave, a redovi se i dalje prolaze jedan po jedan",
    why: [["Prednost", "Za mnogo redova mnogo brže od ispisivanja, a radi samo sa brojevima."], ["Mana", "Za jedan ili dva reda priprema svih 100 početaka je uzaludna."]],
    frames(input) {
      const { words, rows, cols } = input, n = words.length, { lines, total } = screen(input), f = [], told = {}, whole = words.reduce((s, w) => s + w.length + 1, 0), repeats = Math.floor((cols + 1) / whole);
      f.push({ known: 0, r: 0, hl: ["let whole: i32 = lengths.iter().map(|l| l + 1).sum();", "let (repeats, rest) = ((cols + 1) / whole, (cols + 1) % whole);"], say: `Rečenica sa razmakom iza svake reči zauzima ${places(whole)}. Redu se zato doda jedno mesto, za razmak koji na kraju ne mora da postoji: ${cols + 1}. U njega cela rečenica staje <b>${times(repeats)}</b>, a ostaje ${(cols + 1) % whole}. To važi za svaki početak.` });
      words.forEach((w, s) => {
        const l = fill(words, s, cols), extra = l.finished > repeats;
        f.push({ known: s + 1, at: s, r: 0, row: l, hl: extra ? ["while lengths[word] < free {", "finished += 1;"] : ["while lengths[word] < free {"], say: `Kad red počne rečju ${q(w)}${l.items.length ? `, u njemu piše ${q(lineText(words, l))}. ${l.finished ? `Završi se ${l.finished} ${plural(l.finished, "rečenica", "rečenice", "rečenica")}` : "Nijedna rečenica se ne završi"}, a sledeći red počinje sa ${q(words[l.next])}.` : `, ne staje ništa, jer ta reč ima ${letters(w.length)}. Sledeći red počinje istom rečju.`}${never(told, "t", " To se upiše i više se ne računa.")}` });
      });
      let sum = 0;
      lines.forEach((l, r) => { sum += l.finished; f.push({ known: n, at: l.start, r: r + 1, sum, hl: ["let (finished, next) = table[start];", "total += finished;"], say: `${r + 1}. red počinje rečju ${q(words[l.start])}. Tabela kaže: završi se ${l.finished}, ukupno ${sum}, a dalje je ${q(words[l.next])}.${never(told, "r", " Reči se više ne gledaju.")}` }); });
      f.push({ known: n, r: rows, sum, over: true, answer: total, hl: ["for _ in 0..rows {"], say: `Svi redovi su pročitani iz tabele. Odgovor je <b>${total}</b>.` });
      return f;
    },
    draw(f, input) {
      const { words, rows, cols } = input, { lines } = screen(input), m = [];
      m.push(label("h0", X0, 18, f.row ? "red koji počinje tom rečju" : "širina reda"));
      const text = Array(cols).fill(null);
      (f.row?.items ?? []).forEach((it) => [...words[it.word]].forEach((c, k) => { text[it.col + k] = [c, shade(it)]; }));
      text.forEach((t, c) => m.push(mark.cell("g" + c, X0 + c * CW, 26, CW - 2, 26, t?.[0] ?? "", { size: 15, state: t?.[1] ?? "ghost" })));
      m.push(label("h1", X0, 82, "početak", { size: 13 }), label("h2", 178, 82, "završi se", { size: 13 }), label("h3", 262, 82, "sledeći", { size: 13 }));
      words.forEach((w, s) => {
        const l = fill(words, s, cols), y = 92 + s * 33, on = s < f.known, state = f.at === s ? "active" : on ? "seen" : "ghost";
        m.push(mark.cell("a" + s, X0, y, 120, 28, w, { size: 15, state: f.at === s ? "active" : "idle" }), mark.cell("b" + s, 178, y, 70, 28, on ? l.finished : "", { size: 15, state }), mark.cell("c" + s, 262, y, 120, 28, on ? words[l.next] : "", { size: 15, state }));
      });
      m.push(label("h4", 450, 82, "red", { size: 13 }), label("h5", 496, 82, "počinje sa", { size: 13 }), label("h6", 640, 82, "ukupno", { size: 13 }));
      let sum = 0;
      range(rows).forEach((r) => {
        const l = lines[r], y = 92 + r * 26, on = r < f.r; sum += l.finished;
        m.push(label("q" + r, 470, y + 16, r + 1, { anchor: "end", size: 13 }), mark.cell("u" + r, 496, y, 130, 22, on ? words[l.start] : "", { size: 14, state: on ? (r === f.r - 1 && !f.over ? "active" : "seen") : "ghost" }), mark.cell("v" + r, 640, y, 70, 22, on ? sum : "", { size: 14, state: on ? (r === rows - 1 && f.over ? "found" : r === f.r - 1 && !f.over ? "active" : "seen") : "ghost" }));
      });
      m.push(center("d", 334, f.over ? `odgovor: ${f.answer}` : f.r ? "svaki red je jedno čitanje" : f.known ? "priprema: jedan red za svaki početak" : "tabela je prazna", { size: f.over ? 22 : 17 }));
      return m;
    },
    article: [
      ["Ideja", `<p>Dva reda koja počinju istom rečju su potpuno ista. Zato je red funkcija od jednog malog broja, a takve funkcije se isplati ${concept("memoizacija", "zapamtiti")}: ulaza ima najviše 100, a poziva do 20.000.</p>`],
      ["Šta stoji u tabeli", `<p>Dva broja: koliko se rečenica u redu <b>završi</b>, i kojom rečju počinje <b>sledeći</b> red. Rečenica koja je počela u ranijem redu, a završila se u ovom, pripada ovom. Zato se ništa ne izgubi i ništa ne broji dvaput.</p>`],
      ["Cele rečenice jednim deljenjem", `<p>U širok red staje mnogo celih rečenica. Posle svake se vraća na istu reč, pa one ne utiču na to ko je sledeći. Njihov broj daje jedno deljenje, a petlja obradi samo ostatak, kraći od jedne rečenice. Bez toga bi priprema zavisila od širine: do 100 puta po 10.000 reči.</p>`],
      ["Zašto cols + 1", `<p>Svaka reč se računa sa razmakom iza sebe. Poslednjoj u redu on ne treba, pa se redu doda jedno mesto. Reč dužine d tada staje kad je ${code("d + 1 ≤ free")}, a to je isto što i ${code("d < free")}.</p>`],
      ["Složenost", `<p>Neka je n broj reči, a m broj redova. <b>Vreme, O(n² + m)</b>: za svaki od n početaka se prođe najviše n reči, a zatim po jedno čitanje za svaki red. <b>Memorija, O(n)</b>.</p>`],
      ["Detalji u Rustu", `<ul><li>Red tabele je par ${code("(i32, usize)")}. Broj rečenica se sabira sa brojevima, a sledeća reč je indeks, pa su i tipovi različiti.</li><li>Tabela može da se popunjava i tek kad zatreba. Izmereno je kao „lenja tabela“: pomaže kad redova ima malo, a kad ih je mnogo, svaki red plaća i proveru da li je polje popunjeno.</li></ul>`],
    ],
  };

  // ---------- spojen tekst: zajedničko ----------
  /** Koraci: `at` početak reda, `hit` prvi znak van reda, `end` razmak na prelomu. */
  function jumps({ words, rows, cols }) {
    const text = words.join(" ") + " ", L = text.length, out = []; let at = 0;
    for (let r = 0; r < rows; r++) { const hit = at + cols; let end = hit; while (text[end % L] !== " ") end--; out.push({ r, at, hit, end }); at = end + 1; }
    return { text, L, out, at };
  }
  const show = (c) => (c === " " ? "␣" : c);
  const longFrames = (long, cols) => [
    { long: 1, hl: ["if sentence.iter().any(|w| w.len() > cols) {"], say: `Pre svega se proverava da li neka reč ne staje ni u prazan red. Reč ${q(long)} ima ${letters(long.length)}, a red ${places(cols)}.` },
    { long: 2, answer: 0, hl: ["return 0;"], say: "Rečenica se nikad ne može završiti, i odgovor je <b>0</b>. Bez ove provere bi vraćanje do razmaka otišlo ispred početka teksta." },
  ];
  const drawLong = (f, { words, cols }) => [center("t", 40, `red ima ${places(cols)}`), ...words.map((w, i) => mark.cell("w" + i, 20 + (i % 5) * 146, 70 + Math.floor(i / 5) * 40, 136, 32, w, { size: 16, state: w.length > cols ? "compare" : "idle" })), center("d", 190, f.long === 2 ? "odgovor: 0" : "istaknute reči ne staju", { size: f.long === 2 ? 22 : 17 })];
  /** Rečenica sa razmakom na kraju, polje po polje. */
  function sentence(text, y, look, under = () => "") { const w = Math.min(30, 720 / text.length); return [...text].map((c, i) => mark.cell("t" + i, (W - text.length * w) / 2 + i * w, y, w - 3, 28, show(c), { size: 15, state: look(i), sub: under(i) })); }

  // ---------- 3. skok i nazad ----------
  const joined = {
    id: "spojen_tekst", tab: "3. Skok i nazad", name: "Spojen tekst, skok i nazad", file: "joined_text", technique: ["Simulation"], title: "Skoči za širinu reda, pa se vrati do razmaka", height: 320,
    time: "O((m + n) · w)", space: "O(n · w)",
    lead: "Rečenice napisane jedna za drugom čine beskonačan tekst. Red je komad tog teksta. Zato se sa početka reda skoči za <b>cols</b> znakova, a ako se padne usred reči, vrati se do razmaka ispred nje.",
    pro: "Najkraći kod; širina reda ne utiče na broj koraka, a nema ni razlike između celih i započetih rečenica", con: "Svaki red traži bar jedno deljenje sa ostatkom, i svaki se računa iznova",
    why: [["Prednost", "Jedan broj pamti sve: i mesto u rečenici i broj završenih."], ["Mana", "Za više hiljada redova je sporije od tabele, jer red košta više od jednog čitanja."]],
    frames(input) {
      const long = tooLong(input);
      if (long) return longFrames(long, input.cols);
      const { text, L, out, at } = jumps(input), { cols } = input, f = [], told = {};
      f.push({ at: 0, r: -1, hl: ['let text = sentence.join(" ") + " ";', "let mut at = 0;"], say: `Reči se spoje, sa razmakom i na kraju: ukupno ${L} ${plural(L, "znak", "znaka", "znakova")}. Posle poslednjeg opet dolazi prvi, pa je znak broj x u beskonačnom tekstu isti kao znak x mod ${L}. Prvi red počinje od znaka 0.` });
      out.forEach((e) => {
        const c = text[e.hit % L], back = e.hit - e.end;
        f.push({ ...e, part: 1, hl: ["at += cols;"], say: `${e.r + 1}. red: ${e.at} + ${cols} = ${e.hit}. ${never(told, "a", "To je prvi znak koji <b>više ne staje</b> u red. ")}Tu je ${c === " " ? "razmak" : `slovo ${code(c)}`}.` });
        f.push({ ...e, part: 2, hl: back ? ["at -= 1;", "at += 1;"] : ["at += 1;"], say: back ? `${never(told, "b", "Slovo znači da bi reč bila presečena, pa cela mora u sledeći red. ")}Nazad ${back} ${plural(back, "znak", "znaka", "znakova")} do razmaka na mestu ${e.end}. Sledeći red počinje odmah iza njega, od ${e.end + 1}.` : `${never(told, "s", "Razmak na prelomu znači da se poslednja reč završila tačno na kraju reda. Red je pun, a razmak ne ide ni u jedan red. ")}Sledeći red počinje od ${e.end + 1}.` });
      });
      f.push({ at, r: out.length, done: true, answer: Math.floor(at / L), hl: ["(at / text.len()) as i32"], say: `Posle svih redova se stiglo do znaka ${at}. Jedna rečenica ima ${L}, pa je celih ${at} / ${L} = <b>${Math.floor(at / L)}</b>.` });
      return f;
    },
    draw(f, input) {
      if (f.long) return drawLong(f, input);
      const { text, L, out, at } = jumps(input), { cols } = input, m = [], cw = Math.min(36, 720 / (cols + 1)), x0 = (W - (cols + 1) * cw) / 2;
      const from = f.at;
      m.push(label("h0", 20, 20, f.done ? "odavde bi počeo sledeći red" : f.r < 0 ? "tekst od znaka 0" : `tekst od znaka ${from}; poslednje polje je već van reda`));
      range(cols + 1).forEach((k) => {
        const p = from + k, c = text[p % L];
        const state = f.part && p === f.hit && f.part === 1 ? "compare" : f.part === 2 && p === f.end ? "found" : f.part === 2 && p > f.end ? "dim" : f.part && p < f.hit ? "active" : k === cols && f.part ? "compare" : "idle";
        m.push(mark.cell("s" + k, x0 + k * cw, 30, cw - 3, 32, show(c), { size: 16, state }));
      });
      if (f.part) m.push(center("e", 92, f.part === 1 ? `${f.at} + ${cols} = ${f.hit}` : f.hit === f.end ? `razmak na ${f.end}, sledeći red od ${f.end + 1}` : `nazad do ${f.end}, sledeći red od ${f.end + 1}`));
      const next = f.done ? at : f.part === 2 ? f.end + 1 : f.at;
      m.push(label("h1", 20, 124, "rečenica; istaknuto je mesto do kog se stiglo"), ...sentence(text, 134, (i) => (i === next % L ? "active" : "idle")));
      m.push(label("k0", 20, 196, "počeci redova"));
      const bw = 80;
      out.slice(0, Math.max(0, f.done ? out.length : f.part === 2 ? f.r + 1 : f.r)).map((e) => e.end + 1).forEach((v, i) => m.push(mark.cell("k" + (i + 1), 20 + (i + 1) * bw, 206, bw - 8, 30, v, { size: 15, state: i === (f.done ? out.length : f.r + 1) - 1 ? "found" : "seen" })));
      m.push(mark.cell("k0", 20, 206, bw - 8, 30, 0, { size: 15, state: "seen" }));
      m.push(center("d", 290, f.done ? `odgovor: ${f.answer}` : `celih rečenica dosad: ${next} / ${L} = ${Math.floor(next / L)}`, { size: f.done ? 22 : 17 }));
      return m;
    },
    article: [
      ["Ideja", `<p>Razmak između dva reda igra istu ulogu kao razmak između dve reči: odvaja ih, i ne pripada nijednoj. Zato ceo ekran može da se čita kao jedan dugačak tekst, isečen na mestima nekih razmaka. Treba samo naći gde su ti rezovi.</p>`],
      ["Zašto je tačno", `<p>Neka red počinje od znaka ${code("at")}. U njemu su mesta od ${code("at")} do ${code("at + cols − 1")}, a prvo van reda je ${code("at + cols")}. Ako je tamo razmak, poslednja reč se završila baš na ivici. Ako je slovo, reč kojoj pripada ne staje cela, pa se rez pomera na razmak ispred nje. U oba slučaja je u redu najviše što može.</p>`],
      ["Jedan broj umesto dva", `<p>${code("at mod L")} je mesto u rečenici, a ${code("at / L")} broj celih rečenica koje su iza nas, gde je L dužina teksta. Zato se završeci ne broje usput, nego se na kraju jednom podeli.</p>`],
      ["Zašto razmak i na kraju", `<p>Bez njega bi se u ponovljenom tekstu poslednja reč slepila sa prvom. Sa njim je svaka reč praćena razmakom, i kraj rečenice nije poseban slučaj.</p>`],
      ["Složenost", `<p>Neka je n broj reči, w dužina najduže, a m broj redova. <b>Vreme, O((m + n) · w)</b>: tekst ima najviše n · (w + 1) znakova, a po redu se vraća najviše w mesta. Širina reda ne utiče. <b>Memorija, O(n · w)</b> za spojen tekst.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("join-i-concat", "join")} spaja reči sa razmakom između, a ${code('+ " "')} dodaje još jedan na kraj.</li><li>${concept("as-bytes", "as_bytes")} daje pristup znaku po rednom broju. Na tekstu tipa ${code("String")} indeks nije dozvoljen.</li><li>${code("at")} je ${code("usize")}, i najviše je oko 400 miliona, pa staje i na 32-bitnom računaru.</li></ul>`],
    ],
  };

  // ---------- 4. ponavljanje ----------
  const cycle = {
    id: "ponavljanje", tab: "4. Ponavljanje", name: "Skok i nazad, uz ponavljanje", file: "cycle", best: true, technique: ["Cycle and stride", "Simulation"], title: "Kad red počne na već viđenom mestu, ostalo se izračuna", height: 350,
    time: "O(n · w)", space: "O(n · w)",
    lead: "Početaka reda ima najviše koliko i reči, pa se posle najviše n redova neki <b>mora ponoviti</b>. Od tada se redovi vrte u krug. Celi krugovi se preskoče jednim množenjem, a ostatak se pročita iz već izračunatog.",
    pro: "Vreme ne zavisi ni od broja redova ni od njihove širine: obradi se najviše 100 redova", con: "Mora da pamti gde je koji red počeo; na malom ekranu se to ne stigne isplatiti",
    why: [["Zašto je izabrano", "Jedino rešenje kod kog ni redovi ni širina ne utiču na broj koraka."], ["Kada gubi", "Kad je redova samo nekoliko, ponavljanja uglavnom nema, a priprema se ipak plati."]],
    frames(input) {
      const long = tooLong(input);
      if (long) return longFrames(long, input.cols);
      const { text, L, out } = jumps(input), { rows, cols } = input, f = [], told = {}, seen = {}, starts = [0];
      f.push({ starts: [0], seen: {}, hl: ["let mut starts = vec![0];", "let mut seen = vec![None; text.len()];"], say: `Tekst je isti kao u prethodnom rešenju, ${L} ${plural(L, "znak", "znaka", "znakova")} sa razmakom na kraju. Novo je što se za svako mesto u rečenici pamti <b>koji red je prvi tu počeo</b>.` });
      for (let row = 0; row < rows; row++) {
        const at = starts[row], first = seen[at % L];
        if (first != null) {
          const period = row - first, left = rows - row, gain = at - starts[first], turns = Math.floor(left / period), whole = turns * gain, more = left % period, part = starts[first + more] - starts[first], total = at + whole + part, base = { starts: [...starts], seen: { ...seen }, first, row };
          f.push({ ...base, note: `isto mesto: ${starts[first]} mod ${L} = ${at} mod ${L} = ${at % L}`, hl: ["if let Some(first) = seen[at % text.len()] {"], say: `${row + 1}. red počinje od znaka ${at}, a to je mesto ${at % L} u rečenici. Tu je već počeo ${first + 1}. red. Isti početak daje isti red, pa isti sledeći početak, i tako dalje: sve se <b>ponavlja</b>.` });
          f.push({ ...base, note: `krug: ${period} ${plural(period, "red", "reda", "redova")}, ${gain} ${plural(gain, "znak", "znaka", "znakova")}`, hl: ["let (period, left) = (row - first, rows - row);"], say: `Krug ima ${period} ${plural(period, "red", "reda", "redova")}, i u njemu se u tekstu napreduje za ${at} − ${starts[first]} = ${gain}. Ostalo je još ${left} ${plural(left, "red", "reda", "redova")}.` });
          f.push({ ...base, note: `${at} + ${whole} = ${at + whole}`, hl: ["let whole = left / period * (at - starts[first]);"], say: `${turns ? `U ${left} ${plural(left, "red", "reda", "redova")} ${plural(turns, "staje", "staju", "staje")} ${turns} ${plural(turns, "ceo krug", "cela kruga", "celih krugova")}, i to je ${turns} · ${gain} = ${whole} znakova.` : `U preostalim redovima nema nijednog celog kruga, pa je taj deo 0.`} Da ih je bilo i 20.000, račun bi bio isti: jedno deljenje i jedno množenje.` });
          f.push({ ...base, more, note: `${at + whole} + ${part} = ${total}`, hl: ["let part = starts[first + left % period] - starts[first];"], say: more ? `Preostaje ${more} ${plural(more, "red", "reda", "redova")}, manje od kruga. Koliko se u ${plural(more, "njemu", "njima", "njima")} napreduje već znamo sa početka kruga: ${starts[first + more]} − ${starts[first]} = ${part}.` : "Posle celih krugova ne ostaje nijedan red, pa se ne dodaje ništa." });
          f.push({ ...base, note: `${total} / ${L}`, done: true, answer: Math.floor(total / L), hl: ["return ((at + whole + part) / text.len()) as i32;"], say: `Kraj je na znaku ${total}, a rečenica ima ${L}, pa je celih <b>${Math.floor(total / L)}</b>. Izračunato je ${row} ${plural(row, "red", "reda", "redova")} od ${rows}.` });
          return f;
        }
        seen[at % L] = row;
        const e = out[row], back = e.hit - e.end;
        starts.push(e.end + 1);
        f.push({ starts: [...starts], seen: { ...seen }, now: at % L, note: `${at} + ${cols} = ${e.hit}${back ? `, nazad ${back}` : ""}, početak ${e.end + 1}`, hl: ["seen[at % text.len()] = Some(row);", "starts.push(end + 1);"], say: `${row + 1}. red počinje na mestu ${at % L}, a tu dosad nije počeo nijedan. Skok do ${e.hit}${back ? `, pa nazad do razmaka na ${e.end}` : ", i tu je baš razmak"}. Sledeći red počinje od ${e.end + 1}.${never(told, "n", " Početak je uvek početak neke reči, pa različitih mesta ima samo koliko i reči.")}` });
      }
      const at = starts[rows];
      f.push({ starts: [...starts], seen: { ...seen }, note: `${at} / ${L}`, done: true, answer: Math.floor(at / L), hl: ["(starts[rows] / text.len()) as i32"], say: `Redova je bilo premalo da se neki početak ponovi, pa je sve izračunato redom. Celih rečenica je ${at} / ${L} = <b>${Math.floor(at / L)}</b>.` });
      return f;
    },
    draw(f, input) {
      if (f.long) return drawLong(f, input);
      const { text, L } = jumps(input), m = [], on = f.row != null ? f.starts[f.row] % L : f.now, bw = 80;
      m.push(label("h0", 20, 20, "rečenica; ispod početka reči je red koji je prvi tu počeo"), ...sentence(text, 30, (i) => (i === on ? (f.row != null ? "compare" : "active") : f.seen[i] != null ? "seen" : "idle"), (i) => (f.seen[i] != null ? String(f.seen[i] + 1) : "")));
      m.push(label("h1", 20, 112, "počeci redova u beskonačnom tekstu"));
      f.starts.forEach((v, r) => {
        const inside = f.row != null && r >= f.first && r <= f.row, state = f.done ? "seen" : f.row != null ? (r === f.first || r === f.row ? "compare" : inside ? "active" : "seen") : r === f.starts.length - 1 ? "active" : "seen";
        m.push(mark.cell("k" + r, 20 + r * bw, 176, bw - 8, 34, v, { size: 16, state, sub: r < input.rows ? `${r + 1}. red` : "kraj" }));
      });
      if (f.row != null) m.push(mark.arc("back", 20 + f.first * bw + 36, 20 + f.row * bw + 36, 172, { state: "compare", lift: 30 }));
      if (f.note) m.push(center("n", 270, f.note));
      m.push(center("d", 324, f.done ? `odgovor: ${f.answer}` : f.row != null ? `krug: od ${f.first + 1}. do ${f.row}. reda` : "još se ništa nije ponovilo", { size: f.done ? 22 : 17 }));
      return m;
    },
    article: [
      ["Ideja", `<p>Prethodna dva rešenja prolaze sve redove, a različitih redova ima najviše 100. Čim se neki početak ponovi, zna se sve što sledi. To je ${concept("ciklus-i-korak", "ciklus")}: nađe se koliko redova traje krug i koliko se u njemu napreduje, pa se celi krugovi preskoče.</p>`],
      ["Zašto se mora ponoviti", `<p>Red uvek počinje početkom neke reči, a njih ima n. Među prvih n + 1 redova dva zato moraju da počnu istom rečju. To je ${concept("golubiji-princip", "Dirihleov princip")}. Zato se izračuna najviše n redova, i kad ih na ekranu ima 20.000.</p>`],
      ["Početak koji nije u krugu", `<p>Prvi red ne mora da se ponovi. U početnom primeru reč ${q("a")} otvara samo prvi red, a krug čine drugi, treći i četvrti. Zato se ne pamti samo da je mesto viđeno, nego i <b>u kom redu</b>, i krug se računa od njega.</p>`],
      ["Račun posle ponavljanja", `<p>Neka je red ${code("row")} počeo na istom mestu kao ${code("first")}. Krug ima ${code("row − first")} redova i napreduje za ${code("starts[row] − starts[first]")} znakova. Preostali redovi se podele na cele krugove i ostatak. Ostatak je kraći od kruga, pa je njegovo napredovanje već u nizu ${code("starts")}.</p>`],
      ["Zamka: reč duža od reda", `<p>I ovde bi vraćanje do razmaka otišlo ispred početka teksta, a ${code("end")} bi pao ispod nule. Za ${code("usize")} to prekida program u razvojnoj verziji. Zato je provera na samom početku.</p>`],
      ["Složenost", `<p>Neka je n broj reči, a w dužina najduže. <b>Vreme, O(n · w)</b>: spajanje teksta, i najviše n redova sa vraćanjem do w znakova. Ni broj redova ni širina ne ulaze u račun. <b>Memorija, O(n · w)</b>: tekst, i po jedno polje za svaki njegov znak.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("vec![None; text.len()]")} ima mesto i za znakove kojima red nikad ne počinje. Tako se mesto u tekstu koristi direktno kao indeks, bez pretvaranja u redni broj reči.</li><li>${concept("if-let", "if let")} u istom koraku proverava da li je mesto viđeno i vadi broj reda.</li><li>${code("left / period * (…)")} se računa sleva nadesno: prvo celi krugovi, pa množenje. Obrnut redosled bi dao drugačiji, pogrešan broj.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 418, title: "Sentence Screen Fitting", difficulty: "Srednje", url: "https://leetcode.com/problems/sentence-screen-fitting/",
    meta: {
      date: "2026-12-30",
      card: "krug-u-lancu",
      summary: "Koliko puta cela rečenica stane na ekran zadate širine i visine, bez deljenja reči.",
      topics: ["Strings", "Text wrapping"],
      techniques: ["Cycle and stride", "Memoization", "Pigeonhole principle", "Simulation"],
      structures: ["String", "Vec"],
      rust: ["any and all", "as_bytes", "if let", "join and concat"],
    },
    input: {
      fields: [{ id: "sentence", label: "sentence", size: 26 }, { id: "rows", label: "rows", size: 4 }, { id: "cols", label: "cols", size: 4 }],
      presets: [
        { label: "Krug od tri reda", values: { sentence: "a red ide dalje", rows: "8", cols: "11" } },
        { label: "LeetCode 1", values: { sentence: "hello world", rows: "2", cols: "8" } },
        { label: "LeetCode 2", values: { sentence: "a bcd e", rows: "3", cols: "6" } },
        { label: "LeetCode 3", values: { sentence: "i had apple pie", rows: "4", cols: "5" } },
        { label: "Reč tačno popuni red", values: { sentence: "abc", rows: "4", cols: "3" } },
        { label: "Jedna reč, širok red", values: { sentence: "ab", rows: "3", cols: "17" } },
        { label: "Reč duža od reda", values: { sentence: "a bcdef", rows: "5", cols: "4" } },
      ],
      parse(v) {
        const words = v.sentence.trim().split(/[\s,]+/).filter(Boolean), rows = v.rows.trim(), cols = v.cols.trim();
        if (!words.length || words.length > MAX_WORDS || words.some((w) => !/^[a-z]{1,10}$/.test(w)) || words.join(" ").length + 1 > MAX_TEXT) throw new Error(`sentence: za prikaz treba od 1 do ${MAX_WORDS} reči od malih slova a–z, svaka do 10 slova, zajedno do ${MAX_TEXT - 1} znakova.`);
        if (!/^\d+$/.test(rows) || +rows < 1 || +rows > MAX_ROWS) throw new Error(`rows: za prikaz treba ceo broj od 1 do ${MAX_ROWS}.`);
        if (!/^\d+$/.test(cols) || +cols < 1 || +cols > MAX_COLS) throw new Error(`cols: za prikaz treba ceo broj od 1 do ${MAX_COLS}.`);
        return { words, rows: Number(rows), cols: Number(cols) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_WORDS), most = Math.min(10, Math.floor(MAX_TEXT / n) - 1), at = () => String.fromCharCode(97 + Math.floor(rnd() * 26));
        return { words: range(n).map(() => range(1 + Math.floor(rnd() * most)).map(at).join("")), rows: 1 + Math.floor(rnd() * MAX_ROWS), cols: 1 + Math.floor(rnd() * MAX_COLS) };
      },
      /** Nezavisno od scena: pravi tekst red po red, pa prebroji reči na ekranu. */
      valid({ words, rows, cols }, got) {
        let k = 0;
        for (let r = 0; r < rows; r++) for (let line = ""; ; k++) { const next = line ? `${line} ${words[k % words.length]}` : words[k % words.length]; if (next.length > cols) break; line = next; }
        return got === Math.floor(k / words.length);
      },
    },
    scenes: [task, write, table, joined, cycle],
    compare: {
      nLabel: "n",
      race: [10, 100, 1000],
      layouts: [["square", "n × n, deset reči"], ["letters", "n × n, sto kratkih reči"], ["tall", "n uskih redova"], ["flat", "jedan ili dva reda"]],
      benchNote: "Medijana 11 merenja, a za n od 3.000 naviše pet, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge reči i ekran do deset odsto manji od navedenog, a sat se čita oko cele serije. Prvi raspored: deset reči od 1 do 10 slova. Drugi: sto reči od jednog ili dva slova. Treći: sto reči od 1 do 10 slova, i n redova od 10 do 60 mesta. Četvrti: iste takve reči, a jedan ili dva reda od n mesta. U vreme ulazi i oslobađanje reči koje funkcija dobije.",
      verdictTitle: "Izabrano: skok i nazad, uz ponavljanje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 20000, where = { square: "n × n, deset reči", letters: "n × n, sto kratkih reči", tall: "n uskih redova", flat: "jedan ili dva reda" }, names = { word_by_word: "reč po reč", row_table: "tabela", joined_text: "bez ponavljanja" };
        const big = ["square", "letters", "tall"].map((l) => at(l, N)), pair = (k) => big.map((r) => t(r[k])).join(", ");
        const loses = Object.keys(where).map((l) => { const items = bench[l].flatMap((r) => { const best = Object.keys(names).filter((k) => r[k] < r.cycle * 0.9).sort((a, b) => r[a] - r[b])[0]; return best ? [`n = ${num(r.n)}: ${names[best]} ${t(r[best])} prema ${t(r.cycle)}`] : []; }); return items.length ? `<li>${where[l]}: ${items.join("; ")}</li>` : ""; }).join("");
        return `<p>Najbolja složenost, O(n · w): ni broj redova ni širina ne utiču. Za ${num(N)} na prva tri rasporeda traje redom ${pair("cycle")}.</p>
        <ul><li><b>Zašto ne reč po reč:</b> na ista tri rasporeda ${pair("word_by_word")}.</li>
        <li><b>Zašto ne tabela:</b> ${pair("row_table")}. Red je samo jedno čitanje, ali redova je ${num(N)}.</li>
        <li><b>Zašto ne bez ponavljanja:</b> ista petlja, a svi redovi: ${pair("joined_text")}.</li>
        <li><b>Ponavljanje nad tabelom</b> umesto nad tekstom traje ${pair("table_cycle")}. Bez spajanja teksta ume da bude brže, ali kod mnogo kratkih reči svaki red traži prolaz kroz njih, pa je najgori slučaj O(n²).</li></ul>
        <p><b>Gde izabrano gubi za više od 10 %</b>, uz najbrže od ostalih rešenja sa stranice:</p><ul>${loses || "<li>ni na jednoj merenoj veličini</li>"}</ul>`;
      },
      article: [
        ["Šta svako rešenje ponavlja", `
          <table><thead><tr><th>rešenje</th><th>korak</th><th>najviše koraka za najveći ekran</th></tr></thead><tbody>
          <tr><td>reč po reč</td><td>jedna reč na ekranu</td><td>200 miliona</td></tr>
          <tr><td>tabela</td><td>jedan red, čitanjem</td><td>20.000, uz pripremu do 10.000</td></tr>
          <tr><td>skok i nazad</td><td>jedan red, sa vraćanjem do 10 znakova</td><td>20.000 puta do 11</td></tr>
          <tr><td>uz ponavljanje</td><td>isto, ali samo različiti redovi</td><td>100 puta do 11</td></tr></tbody></table>`],
        ["Kad je redova malo", `<p>Za jedan ili dva reda ponavljanja skoro nikad nema. Tada se priprema plati, a ne iskoristi, i jednostavnija rešenja su brža. Koje tačno, zavisi od širine: u uskom redu ima malo reči, pa je najbolje ispisati ih, a u vrlo širokom je bolji skok. Razlike su tu reda nekoliko mikrosekundi.</p>`],
        ["Gde se isto sreće", `<p>Isti postupak radi za svaku simulaciju kod koje sledeće stanje zavisi samo od sadašnjeg, a stanja je malo: raspored koji se ponavlja, igra sa malom tablom, generator slučajnih brojeva. Pamti se kad je stanje prvi put viđeno i koliko je dotad skupljeno, a milijardu koraka zameni jedno deljenje.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Unapred izračunato vraćanje.</b> Za svako mesto u tekstu se može zapamtiti koliko je nazad do razmaka. Tada red ne traži petlju, ali reči imaju najviše 10 slova, pa je i petlja kratka.</li>
          <li><b>Udvostručavanje.</b> Iz tabele za jedan red se napravi tabela za 2, 4, 8… redova (${concept("udvostrucavanje", "Doubling")}). Radi i bez traženja kruga, ali za 20.000 redova pravi 15 tabela, a krug se nađe za najviše 100 koraka.</li>
          <li><b>Pravi ispis na ekran.</b> Isto što i reč po reč, a uz to zauzima do 400 miliona znakova.</li></ul>`],
      ],
    },
  });
})();
