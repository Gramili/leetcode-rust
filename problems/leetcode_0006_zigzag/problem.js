// Zigzag Conversion: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const CELL = 40, STEP = 44;
  const q = (c) => `<code>${esc(c)}</code>`;

  /** Oblik putanje: za svako slovo red, kolona u tabeli i smer dolaska. */
  function layout({ s, k }) {
    const cycle = 2 * k - 2, out = [];
    let row = 0, col = 0;
    for (let i = 0; i < s.length; i++) {
      out.push({ i, c: s[i], row, col, down: k === 1 || i % cycle < k });
      if (k === 1) col++;
      else if (i % cycle < k - 1) row++;
      else { row--; col++; }
    }
    return out;
  }
  /** Nezavisan račun rezultata: slova razvrstana po rastojanju od vrha. */
  function expected({ s, k }) {
    if (k === 1) return s;
    const cycle = 2 * k - 2, rows = Array(k).fill("");
    [...s].forEach((c, i) => { rows[Math.min(i % cycle, cycle - (i % cycle))] += c; });
    return rows.join("");
  }
  /** Redosled čitanja: indeksi slova u rezultatu. */
  const reading = (input) => layout(input).sort((a, b) => a.row - b.row || a.i - b.i);
  const trivial = ({ s, k }) => k === 1 || k >= s.length;
  const early = ({ s, k }) => (k === 1
    ? `Postoji samo jedan red, pa su sva slova već u njemu. Korak kruga bi bio <code>2·1 − 2 = 0</code>, a sa korakom nula nema ni kretanja. Zato se ovaj slučaj rešava odmah: rezultat je isti kao ulaz, <code>${esc(s)}</code>.`
    : `Redova ima ${k}, a slova samo ${s.length}. Putanja se spušta i ne stigne da se okrene, pa je u svakom redu najviše jedno slovo. Čitanje po redovima daje isti tekst, <code>${esc(s)}</code>, i posao je gotov pre nego što je počeo.`);

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, text) => mark.text(key, x, y, text, { cls: "label", size: 15 });
  const counter = (text) => label("count", 20, 26, text);
  const kLabel = (k) => mark.text("k", W - 20, 26, `k = ${k}`, { anchor: "end", cls: "strong", size: 17 });
  const left = (n) => (W - (n * STEP - 4)) / 2;
  const X = (i, n) => left(n) + i * STEP;

  /** Ulazni tekst sa indeksima. */
  const text = ({ s }, y, state, o = {}) => [...s].map((c, i) => mark.cell("t" + i, X(i, s.length), y, CELL, 36, c, { size: 18, sub: i, state: state(i), ...o }));
  /** Rezultat: popunjena mesta slovima, ostala isprekidana. */
  function output(input, y, done, fresh = done - 1) {
    const order = reading(input), n = order.length;
    return order.map((p, j) => mark.cell("o" + j, X(j, n), y, CELL, 36, j < done ? p.c : "", { size: 18, state: j >= done ? "ghost" : j >= fresh ? "found" : "idle" }));
  }
  /** Tabela k × kolone, centrirana; vraća i funkciju koja daje položaj polja. */
  const table = (input, y) => {
    const cols = Math.max(...layout(input).map((p) => p.col)) + 1;
    const x0 = (W - (cols * STEP - 4)) / 2;
    return { cols, at: (r, c) => [x0 + c * STEP, y + r * 40] };
  };
  const answer = (input) => expected(input);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 400,
    lead: "Slova teksta <code>s</code> se upisuju cik-cak u <code>numRows</code> redova, pa se tabela čita red po red. Vrati tekst koji se tako dobije.",
    frames(input) {
      const { s, k } = input, p = layout(input), n = s.length, f = [];
      f.push({ placed: 0, done: 0, say: `Ulaz je tekst od ${n} ${n === 1 ? "znaka" : "znakova"} i broj redova. Na stranici ga zovemo <b>k</b>, i ovde je k = ${k}. Ispod svakog slova je njegov indeks, jer će sva rešenja računati baš sa indeksima.` });
      if (trivial(input)) {
        f.push({ placed: n, done: 0, say: k === 1 ? "Sa jednim redom nema kuda ni dole ni gore. Sva slova stoje jedno pored drugog, istim redom kao u ulazu." : `Slova se upisuju nadole, jedno po red. Tekst se potroši pre nego što putanja dođe do dna i okrene se.` });
        f.push({ placed: n, done: n, answer: answer(input), say: `Čitanje po redovima daje isti tekst: <code>${esc(s)}</code>. ${k === 1 ? "Na ovom slučaju se često greši, jer opšti račun za jedan red dobija korak nula." : "Ovaj slučaj se lako zaboravi pri proveri, jer primeri obično imaju mnogo više slova nego redova."}` });
        return f;
      }
      const turn = Math.min(k, n), back = Math.min(2 * k - 2, n);
      f.push({ placed: turn, done: 0, say: `Prvih ${k} slova ide pravo nadole, po jedno u svaki red. Sa slovom ${q(s[turn - 1])} putanja stiže na dno.` });
      if (k > 2) f.push({ placed: back, done: 0, say: `Sa dna se penje koso udesno. Na tom putu se ${k === 3 ? "upisuje samo jedno slovo, u srednji red" : `upisuju slova u redove između dna i vrha, ukupno ${k - 2}`}. Prvi i poslednji red se pri penjanju <b>ne</b> popunjavaju: u njima se putanja samo okreće.` });
      f.push({ placed: n, done: 0, say: `Kretanje se ponavlja dok ima slova. Jedan ceo krug, od vrha do vrha, ima <code>2k − 2 = ${2 * k - 2}</code> slova. ${n % (2 * k - 2) ? "Poslednji krug je ovde nepotpun, i to je uobičajeno." : "Ovde se tekst završava tačno sa celim krugom."}` });
      let done = 0;
      for (let r = 0; r < k; r++) {
        const row = p.filter((e) => e.row === r), from = done;
        done += row.length;
        f.push({ placed: n, done, fresh: from, r, ...(r === k - 1 ? { answer: answer(input) } : {}),
          say: r === 0 ? `Sada se tabela čita po redovima, sleva nadesno, a prazna polja se preskaču. Prvi red daje <code>${esc(row.map((e) => e.c).join(""))}</code>.`
            : r === k - 1 ? `Poslednji red daje <code>${esc(row.map((e) => e.c).join(""))}</code>. Rezultat je <code>${esc(answer(input))}</code>. Nijedno slovo nije dodato ni izgubljeno, promenio se samo redosled.`
              : `Red ${r} daje <code>${esc(row.map((e) => e.c).join(""))}</code>, i to se nadovezuje na prethodne redove.` });
      }
      return f;
    },
    draw(f, input) {
      const { s, k } = input, p = layout(input), t = table(input, 120), m = [counter(f.r != null || f.done ? "čitanje po redovima" : "upisivanje"), kLabel(k)];
      m.push(label("ls", 20, 60, ""), ...text(input, 44, (i) => (i < f.placed ? "dim" : "idle")));
      for (let i = 0; i + 1 < f.placed; i++) {
        const [x1, y1] = t.at(p[i].row, p[i].col), [x2, y2] = t.at(p[i + 1].row, p[i + 1].col);
        m.push(mark.link("l" + i, x1 + 18, y1 + 17, x2 + 18, y2 + 17, { state: f.r != null ? "dim" : "idle" }));
      }
      for (const e of p.slice(0, f.placed)) {
        const [x, y] = t.at(e.row, e.col);
        m.push(mark.cell("g" + e.i, x, y, 36, 34, e.c, { size: 17, state: f.r == null ? (f.done ? "found" : e.down ? "active" : "compare") : e.row === f.r ? "found" : e.row < f.r ? "seen" : "idle" }));
      }
      if (f.done || f.r != null) m.push(label("lo", 20, 338, "rezultat"), ...output(input, 348, f.done, f.fresh));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli da se reč ispisuje po stepeništu: slovo po slovo silazi do dna, zatim se koso penje do vrha, pa opet silazi. Kad se sve ispiše, tabela se pročita obično, red po red. Traži se tako dobijen tekst.</p>
        <p>Primer sa LeetCode-a, <code>PAYPALISHIRING</code> u 4 reda:</p>
        <pre>P     I     N
A   L S   I G
Y A   H R
P     I</pre>
        <p>Čitanje po redovima daje <code>PINALSIGYAHRPI</code>.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Tekst ima od 1 do 1.000 znakova.</b> Nikad nije prazan.</li>
        <li><b>Znakovi su engleska slova, zarez i tačka.</b> Svaki zauzima tačno jedan bajt, pa sme da se radi sa bajtovima i njihovim indeksima.</li>
        <li><b>Broj redova je od 1 do 1.000.</b> Može dakle da bude i 1, i veći od dužine teksta.</li></ul>`],
      ["Krug od 2k − 2 slova", `
        <p>Putanja se ponavlja. Spuštanje upiše k slova, jedno po red. Penjanje upiše još k − 2, jer se prvi i poslednji red preskaču: dno je već upisano, a vrh pripada sledećem spuštanju. Ukupno je to <code>k + (k − 2) = 2k − 2</code>.</p>
        <p>Za k = 4 krug ima 6 slova. Slova sa indeksima 0, 6 i 12 su zato u prvom redu. Iz ovog jednog broja može da se izračuna red svakog slova, i na tome se zasniva izabrano rešenje.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Jedan red.</b> Za k = 1 krug bi imao 2 − 2 = 0 slova. Deljenje tim brojem, ili korak te dužine, prekida program.</li>
        <li><b>Više redova nego slova.</b> Putanja se tada ne okrene nijednom. Rezultat je isti kao ulaz.</li>
        <li><b>Duplirana ivica.</b> Ko na penjanju ponovo upiše dno ili vrh, dobije krug od 2k slova i pogrešan raspored.</li>
        <li><b>Dva reda.</b> Za k = 2 kosog dela nema: slova naizmenično idu gore i dole.</li></ul>`],
      ["Tri pristupa", `
        <ol><li>Tabela se zaista napravi i popuni, kao na crtežu.</li>
        <li>Za svaki red se čuva samo tekst. Kolone nisu potrebne, jer prazna polja ionako preskačemo.</li>
        <li>Ne čuva se ništa: za svaki red se izračuna koji indeksi mu pripadaju.</li></ol>
        <p>Svako sledeće rešenje izbaci nešto što prethodno pamti, a rezultat od toga ne zavisi.</p>`],
    ],
  };

  // ---------- 1. matrica ----------
  const grid = {
    id: "matrica", tab: "1. Matrica", name: "Matrica", file: "grid", title: "Nacrtaj tabelu i pročitaj je", height: 400,
    time: "O(k · n)", space: "O(k · n)",
    lead: "Radi se tačno ono što piše u zadatku: tabela se zauzme, slova se upišu na svoja mesta, a onda se pregleda svako polje.",
    pro: "Kod prati crtež, pa se greška lako uoči", con: "Većina tabele je prazna, a i ona se zauzima i pregleda",
    why: [["Prednost", "Položaj slova je par (red, kolona), pa tabela može da se ispiše i uporedi sa crtežom."], ["Mana", "Za veliki broj redova tabela raste mnogo brže od teksta."]],
    frames(input) {
      const { s, k } = input, n = s.length, p = layout(input), f = [];
      if (trivial(input)) return [{ placed: 0, flat: true, done: n, answer: answer(input), hl: ["if rows == 1 ||"], say: early(input) }];
      const t = table(input, 0), cols = Math.ceil(n / (2 * k - 2)) * (k - 1);
      f.push({ placed: 0, done: 0, hl: ["let mut grid = vec!"], say: `Krug ima <code>2·${k} − 2 = ${2 * k - 2}</code> slova i zauzima ${k - 1} ${k === 2 ? "kolonu" : "kolone"}. Za ${n} slova to je najviše ${cols} kolona, pa se pravi tabela ${k} × ${cols}.${cols > t.cols ? ` Crtež prikazuje samo ${t.cols}, jer ostale ostaju prazne.` : ""}` });
      for (const e of p) {
        const first = e.i, next = p[e.i + 1], goesDown = e.i % (2 * k - 2) < k - 1;
        f.push({ placed: e.i + 1, at: e.i, done: 0, hl: ["grid[row][col] = byte;", goesDown ? "row += 1;" : "col += 1;"],
          say: first === 0 ? `Slovo ${q(e.c)} ide u polje (0, 0). Njegov položaj u krugu je <code>0 % ${2 * k - 2} = 0</code>, što je manje od ${k - 1}, pa je sledeći korak nadole.`
            : !next ? `Poslednje slovo, ${q(e.c)}, ide u polje (${e.row}, ${e.col}). Tabela je popunjena.`
              : e.row === k - 1 ? `${q(e.c)} je na dnu. Položaj u krugu je <code>${e.i} % ${2 * k - 2} = ${e.i % (2 * k - 2)}</code>, što više nije manje od ${k - 1}, pa se od sada ide gore i udesno.`
                : e.row === 0 ? `${q(e.c)} je ponovo u prvom redu i počinje nov krug. Opet se ide nadole.`
                  : goesDown ? `${q(e.c)} ide u polje (${e.row}, ${e.col}), pa nadole.` : `${q(e.c)} ide u polje (${e.row}, ${e.col}), pa koso: red manje, kolona više.` });
      }
      let done = 0;
      const empty = k * cols - n;
      for (let r = 0; r < k; r++) {
        const row = p.filter((e) => e.row === r), from = done;
        done += row.length;
        f.push({ placed: n, r, done, fresh: from, hl: ["for line in &grid", "result.push(byte as char)"], ...(r === k - 1 ? { answer: answer(input) } : {}),
          say: r === 0 ? `Čitanje kreće od prvog reda. Pregleda se svih ${cols} polja, a slova ima samo ${row.length}.`
            : r === k - 1 ? `Posle poslednjeg reda rezultat je <code>${esc(answer(input))}</code>. Pregledano je ${k * cols} polja da bi se našlo ${n} slova: praznih je bilo ${empty}.` : `Red ${r}: još ${row.length} ${row.length === 1 ? "slovo" : "slova"}.` });
      }
      return f;
    },
    draw(f, input) {
      const { k } = input, p = layout(input), n = p.length, t = table(input, 120), m = [counter(f.flat ? "bez tabele" : f.r != null ? `čitanje, red ${f.r}` : `upisano slova: ${f.placed}`), kLabel(k)];
      m.push(...text(input, 44, (i) => (f.flat ? "idle" : i === f.at ? "active" : i < f.placed ? "dim" : "idle")));
      if (!f.flat) {
        for (let r = 0; r < k; r++) for (let c = 0; c < t.cols; c++) {
          const [x, y] = t.at(r, c);
          if (!p.some((e) => e.i < f.placed && e.row === r && e.col === c)) m.push(mark.cell(`e${r}_${c}`, x, y, 36, 34, "", { state: r === f.r ? "compare" : "ghost" }));
        }
        for (const e of p.slice(0, f.placed)) {
          const [x, y] = t.at(e.row, e.col);
          m.push(mark.cell("g" + e.i, x, y, 36, 34, e.c, { size: 17, state: f.r == null ? (e.i === f.at ? "active" : "seen") : e.row === f.r ? "found" : e.row < f.r ? "seen" : "idle" }));
        }
      }
      if (f.done) m.push(label("lo", 20, 338, "rezultat"), ...output(input, 348, f.done, f.fresh ?? n));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Najsigurniji početak je da se uradi doslovno ono što je opisano. Napravi se tabela sa k redova, po njoj se kreće isto kao olovkom po papiru, pa se na kraju pročita red po red. Takav postupak se zove <a href="../../concepts/simulacija.html">simulacija</a>.</p>
        <p>Dobra strana je što se svaki međukorak vidi. Ako rezultat nije dobar, tabela se ispiše i uporedi sa primerom.</p>`],
      ["Koliko kolona treba", `
        <p>Spuštanje ostaje u jednoj koloni. Svaki korak penjanja prelazi u sledeću, a takvih koraka do vrha ima k − 1. Jedan krug zato zauzima <b>k − 1 kolonu</b>.</p>
        <p>Krugova ima n / (2k − 2), zaokruženo naviše, jer i započet krug mora da stane. To radi <code>div_ceil</code>. Obično deljenje bi zaokružilo naniže, pa bi poslednja slova izašla iz tabele.</p>`],
      ["Kako se bira sledeće polje", `
        <p>Položaj u krugu je <code>i % cycle</code>. Za prvih k − 1 položaja ide se nadole. Za ostale se ide gore i udesno. Na dnu je položaj tačno k − 1, pa se baš tu smer menja.</p>
        <p>Pošto se i na kraju kruga stiže u red 0, sledeći krug počinje kao i prvi, samo nekoliko kolona dalje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n).</b> Upisivanje je linearno, ali se pri čitanju pregleda cela tabela. Kolona ima između n / 2 i n, zavisno od zaokruživanja poslednjeg kruga, pa polja ima najviše k · n. Za 1.000 slova i 4 reda to je oko 2.000 polja. Za 1.000 slova i 500 redova je oko 500.000 polja za istih 1.000 slova.</p>
        <p><b>Memorija, O(k · n)</b>, iz istog razloga: zauzima se svako polje, i prazno.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>0_u8</code> je nula tipa <code>u8</code>. Koristi se kao oznaka za prazno polje, jer se bajt 0 u tekstu iz zadatka ne pojavljuje. Razmak bi bio opasniji izbor kad bi tekst smeo da sadrži razmake.</li>
        <li><code>row</code> i <code>col</code> su tipa <code>usize</code>, koji nema negativne vrednosti. <code>row -= 1</code> se izvršava samo na penjanju, kad je red bar 1, pa je oduzimanje bezbedno.</li>
        <li><code>byte as char</code> je ispravno za znakove koji staju u jedan bajt, a zadatak dozvoljava samo takve.</li></ul>`],
    ],
  };

  // ---------- 2. redovi ----------
  const buffers = {
    id: "redovi", tab: "2. Tekst po redu", name: "Tekst po redu", file: "row_buffers", title: "Zaboravi kolone, dodaj slovo na kraj reda", height: 400,
    time: "O(n)", space: "O(n)",
    lead: "Prazna polja se ionako preskaču, pa kolone nisu potrebne. Dovoljno je pamtiti u kom smo redu i da li idemo gore ili dole.",
    pro: "Kratko i jasno, bez ikakvog računa sa indeksima", con: "Poseban tekst za svaki red, a na kraju se sve još jednom kopira",
    why: [["Prednost", "Ceo oblik putanje je opisan jednim pravilom: na ivici promeni smer."], ["Mana", "Kad redova ima mnogo, pravi se mnogo malih tekstova."]],
    frames(input) {
      const { s, k } = input, n = s.length, p = layout(input), f = [];
      if (trivial(input)) return [{ placed: 0, flat: true, done: n, answer: answer(input), hl: ["if rows == 1 ||"], say: early(input) }];
      f.push({ placed: 0, done: 0, row: 0, hl: ["let mut lines = vec!"], say: `Pravi se ${k} praznih tekstova, po jedan za svaki red. Promenljiva <code>row</code> kreće od nule, a <code>down</code> je na početku <code>false</code>. To deluje pogrešno, ali će se na prvom slovu odmah obrnuti.` });
      for (const e of p) {
        const edge = e.row === 0 || e.row === k - 1, down = e.row === 0 || (e.row !== k - 1 && e.down);
        f.push({ placed: e.i + 1, at: e.i, row: e.row, down, done: 0, hl: ["lines[row].push(letter)", edge ? "down = !down;" : "if down { row += 1 }"],
          say: e.i === 0 ? `${q(e.c)} se dodaje u red 0. To je gornja ivica, pa se smer menja: <code>down</code> postaje <code>true</code> i ide se na red 1.`
            : e.i === n - 1 ? `Poslednje slovo, ${q(e.c)}, ide na kraj reda ${e.row}. Tekst je potrošen.`
              : e.row === k - 1 ? `${q(e.c)} stiže u poslednji red. Smer se obrće i sledeći red je ${e.row - 1}.`
                : e.row === 0 ? `${q(e.c)} je opet u redu 0, pa se smer ponovo obrće nadole.`
                  : `${q(e.c)} se dodaje na kraj reda ${e.row}. Nije ivica, pa se nastavlja ${down ? "nadole" : "nagore"}.` });
      }
      f.push({ placed: n, done: n, fresh: 0, all: true, hl: ["lines.concat()"], answer: answer(input), say: `Redovi se nadovežu odozgo nadole: <code>${esc(answer(input))}</code>. Nijedno prazno polje nije ni postojalo, pa nema šta da se preskače. Cena je to što je svako slovo kopirano dvaput: prvo u svoj red, pa u rezultat.` });
      return f;
    },
    draw(f, input) {
      const { k } = input, p = layout(input), n = p.length, m = [counter(f.flat ? "bez redova" : f.all ? "spajanje" : `upisano slova: ${f.placed}`), kLabel(k)];
      m.push(...text(input, 44, (i) => (f.flat ? "idle" : i === f.at ? "active" : i < f.placed ? "dim" : "idle")));
      if (!f.flat) {
        const x0 = 190;
        const used = Array(k).fill(0);
        for (let r = 0; r < k; r++) m.push(mark.text("n" + r, x0 - 16, 143 + r * 40, `lines[${r}]`, { anchor: "end", cls: r === f.row && !f.all ? "strong" : "label", size: 15 }));
        for (const e of p.slice(0, f.placed)) {
          const j = used[e.row]++;
          m.push(mark.cell("g" + e.i, x0 + j * 40, 120 + e.row * 40, 36, 34, e.c, { size: 17, state: f.all ? "found" : e.i === f.at ? "active" : "seen" }));
        }
        for (let r = 0; r < k; r++) if (!f.all) m.push(mark.cell("e" + r, x0 + used[r] * 40, 120 + r * 40, 36, 34, "", { state: "ghost" }));
        if (f.at != null && f.at < n - 1) {
          const y = 137 + f.row * 40, dir = f.down ? 1 : -1;
          m.push(mark.link("dir", 70, y, 70, y + dir * 32, { arrow: true, state: f.down ? "active" : "compare" }));
        }
      }
      if (f.done) m.push(label("lo", 20, 338, "rezultat"), ...output(input, 348, f.done, f.flat ? n : f.fresh));
      return m;
    },
    article: [
      ["Ideja", `
        <p>U prethodnom rešenju kolona služi samo da slova u istom redu ostanu u pravom redosledu. Ali ona u red i stižu tim redosledom: kasnije slovo je uvek desno od ranijeg. Zato je dovoljno dodavati ih na kraj, a kolone izostaviti.</p>
        <p>Umesto tabele ostaje k tekstova, i oni zajedno imaju tačno n slova.</p>`],
      ["Smer umesto računanja", `
        <p>Nema ni ostatka pri deljenju ni dužine kruga. Pamte se samo trenutni red i smer. Na prvom i poslednjem redu se smer obrne, a inače ostaje isti. To je pravilo lopte koja se odbija između dva zida.</p>
        <p>Redosled koraka je bitan: prvo upiši slovo, pa eventualno obrni smer, pa pomeri red. Tako se pomeranje uvek radi sa ispravnim smerom.</p>`],
      ["Zašto down kreće od false", `
        <p>Prvo slovo je u redu 0, dakle na ivici, pa će se smer odmah obrnuti. Da bi posle toga bio „nadole“, pre toga mora da bude „nagore“. Druga mogućnost je krenuti od <code>true</code> i smer <b>postaviti</b> umesto obrtati: <code>down = row == 0</code> kad je red na ivici.</p>`],
      ["Šta bi bilo za jedan red", `
        <p>Red 0 je tada i prvi i poslednji. Smer bi postao „nadole“, <code>row</code> bi postao 1, a <code>lines[1]</code> ne postoji. Program bi stao na drugom slovu. Zato provera na početku nije samo ubrzanje, nego je neophodna.</p>
        <p>Deo <code>rows >= s.len()</code> jeste samo ubrzanje. Bez njega bi rezultat bio tačan, ali bi se pravili redovi u koje se ništa ne upiše.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svako slovo se jednom upiše i jednom prepiše pri spajanju. Pravljenje k praznih tekstova ne kvari ovu ocenu, jer je zbog provere na početku k manje od n.</p>
        <p><b>Memorija, O(n).</b> U redovima je ukupno n slova, uz nekoliko dodatnih podataka po redu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>String::new()</code> ne zauzima memoriju na heap-u dok se ne doda prvo slovo. Zatim tekst raste po potrebi, isto kao <code>Vec</code>.</li>
        <li><code>lines.concat()</code> spaja niz tekstova u jedan. Unapred sabere dužine, pa memoriju za rezultat zauzima jednom.</li>
        <li>Ovde se ide kroz <code>chars()</code>, pa bi rešenje radilo i za tekst sa našim slovima. Jedino bi poređenje <code>s.len()</code> brojalo bajtove umesto znakova, ali to ne utiče na tačnost.</li></ul>`],
    ],
  };

  // ---------- 3. indeksi ----------
  const visit = {
    id: "indeksi", tab: "3. Računanje indeksa", name: "Računanje indeksa", file: "visit_by_row", best: true, technique: ["Cycle and stride"], title: "Skači kroz tekst redom kojim se čita", height: 400,
    time: "O(n)", space: "O(1)",
    lead: "Putanja se ponavlja na svakih 2k − 2 slova, pa se za svaki red unapred zna koji mu indeksi pripadaju. Slova se odmah upisuju u rezultat.",
    pro: "Bez tabele i bez međurezultata, svako slovo se kopira jednom", con: "Formula za put nagore traži malo razmišljanja",
    why: [["Prednost", "Pamte se samo tri broja. Rezultat nastaje odmah u konačnom redosledu."], ["Cena", "Prvi i poslednji red moraju posebno da se izuzmu, jer imaju jedno slovo po krugu."]],
    frames(input) {
      const { s, k } = input, n = s.length, f = [], cycle = 2 * k - 2;
      if (trivial(input)) return [{ flat: true, done: n, answer: answer(input), hl: ["if rows == 1 ||"], say: early(input) }];
      f.push({ done: 0, hl: ["let cycle = 2 * rows - 2;"], text: `korak = 2 · ${k} − 2 = ${cycle}`, say: `Od vrha do vrha putanja pređe <code>2k − 2 = ${cycle}</code> slova. Slova čiji se indeksi razlikuju za ${cycle} su zato uvek u istom redu. Mala tabela ispod služi samo da se to vidi: program je ne pravi.` });
      let done = 0;
      const total = n;
      for (let r = 0; r < k; r++) for (let down = r; down < n; down += cycle) {
        done++;
        const start = down === r, inner = r > 0 && r < k - 1, up = down + cycle - 2 * r;
        f.push({ done, r, i: down, from: start ? null : inner ? down - 2 * r : down - cycle, jump: start ? null : inner ? 2 * r : cycle, hl: ["for down in (row..n).step_by(cycle)", "result.push(bytes[down] as char);"], ...(done === total ? { answer: answer(input) } : {}),
          text: start ? `red ${r}: prvi indeks je ${r}` : `indeks ${down} = ${down - cycle} + ${cycle}`,
          say: (start ? (r === 0 ? `Red 0 počinje od indeksa 0, slovom ${q(s[down])}.` : r === k - 1 ? `Poslednji red počinje od indeksa ${r}. I ovde, kao u prvom, postoji samo po jedno slovo u krugu.` : `Red ${r} počinje od indeksa ${r}, jer se pri prvom spuštanju u njega stiže posle ${r === 1 ? "jednog koraka" : `${r} koraka`}.`)
            : `Sledeći krug: indeks <code>${down - cycle} + ${cycle} = ${down}</code>, slovo ${q(s[down])}.${r === 0 && down === cycle ? " U prvom redu je samo ovaj skok, jer se na vrhu putanja odmah okreće." : ""}`)
            + (done === total ? ` To je i poslednje slovo. Rezultat je <code>${esc(answer(input))}</code>, a svako slovo je pročitano tačno jednom.` : "") });
        if (inner && up < n) {
          done++;
          f.push({ done, r, i: up, from: down, jump: up - down, hl: ["let up = down + cycle - 2 * row;", "result.push(bytes[up] as char);"], ...(done === total ? { answer: answer(input) } : {}),
            text: `gore = ${down} + ${cycle} − 2 · ${r} = ${up}`,
            say: `Isti red se sreće i na putu nagore. ${down === r ? `Do dna ima ${k - 1 - r}, a nazad do ovog reda isto toliko, pa je skok <code>${cycle} − 2·${r} = ${up - down}</code>. ` : ""}Indeks je ${up}, slovo ${q(s[up])}.` });
        } else if (inner) f.push({ done, r, miss: up, hl: ["if row > 0 && row < rows - 1 && up < n"], text: `gore = ${up}, a n = ${n}`,
          ...(done === total ? { answer: answer(input) } : {}), say: `Na putu nagore bi bio indeks ${up}, ali tekst ima samo ${n} slova. Poslednji krug je nepotpun, i uslov <code>up &lt; n</code> to hvata. Bez njega bi program čitao van teksta i stao.` });
      }
      return f;
    },
    draw(f, input) {
      const { s, k } = input, p = layout(input), n = p.length, m = [counter(f.flat ? "bez računanja" : f.r == null ? "priprema" : `red ${f.r}`), kLabel(k)];
      const order = reading(input), read = new Set(order.slice(0, f.done).map((e) => e.i));
      const Y = 84;
      m.push(...text(input, Y, (i) => (f.flat ? "idle" : i === f.i ? "active" : i === f.from ? "compare" : read.has(i) ? "dim" : "idle")));
      if (f.from != null) {
        const a = X(f.from, n) + CELL / 2, b = X(f.i, n) + CELL / 2;
        m.push(mark.arc("jump", a, b, Y - 3, { state: "active", lift: 26 }), mark.text("jl", (a + b) / 2, Y - 36, `+${f.jump}`, { anchor: "middle", cls: "strong", size: 15 }));
      }
      if (!f.flat) {
        const cols = table(input, 0).cols, x0 = W - 24 - cols * 34, h = 30, y0 = 152 + (5 - k) * 15;
        for (let i = 0; i + 1 < n; i++) m.push(mark.link("l" + i, x0 + p[i].col * 34 + 14, y0 + p[i].row * h + 13, x0 + p[i + 1].col * 34 + 14, y0 + p[i + 1].row * h + 13, { state: "dim" }));
        for (const e of p) m.push(mark.cell("g" + e.i, x0 + e.col * 34, y0 + e.row * h, 28, 26, e.i, { size: 13, state: e.i === f.i ? "active" : read.has(e.i) ? "seen" : e.row === f.r ? "compare" : "idle" }));
        if (f.text) m.push(mark.text("formula", 24, 226, f.text, { cls: "strong", size: 19 }));
        m.push(label("legend", 24, 254, "desno: indeksi slova u zamišljenoj tabeli"));
      }
      m.push(label("lo", 20, 334, "rezultat"), ...output(input, 346, f.done, f.flat ? n : f.miss != null ? f.done : f.done - 1));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prethodna dva rešenja idu kroz tekst redom i za svako slovo pitaju: u koji red ide? Ovo rešenje okreće pitanje: koja slova pripadaju redu 0, koja redu 1, i tako dalje? Pošto se putanja ponavlja, odgovor može da se izračuna, pa ništa ne mora da se čuva.</p>
        <p>Slova se tako čitaju tačno onim redosledom kojim treba da budu u rezultatu.</p>`],
      ["Indeksi na putu nadole", `
        <p>U red r se pri prvom spuštanju stiže posle r koraka, dakle na indeksu r. Posle celog kruga je sve isto, pa su sledeći indeksi</p>
        <pre>r,  r + (2k − 2),  r + 2 · (2k − 2),  ...</pre>
        <p>To je niz brojeva sa stalnim razmakom, i baš to daje <code>step_by</code>.</p>`],
      ["Indeksi na putu nagore", `
        <p>Od reda r do dna ima k − 1 − r koraka. Nazad do istog reda ima isto toliko. Slovo na putu nagore je zato udaljeno</p>
        <pre>2 · (k − 1 − r) = (2k − 2) − 2r</pre>
        <p>od onog na putu nadole. Za k = 4 i r = 1 to je 6 − 2 = 4: slovo sa indeksom 1 ima par na indeksu 5. Za r = 2 razmak je 6 − 4 = 2.</p>`],
      ["Zašto su ivice posebne", `
        <p>Uvrsti r = 0: razmak je ceo krug, pa bi par bio prvo slovo <b>sledećeg</b> kruga. Njega će spoljašnji korak ionako pročitati. Uvrsti r = k − 1: razmak je 0, dakle isto slovo.</p>
        <p>Bez uslova <code>row > 0 && row < rows - 1</code> bi se slova iz prvog i poslednjeg reda u rezultatu pojavila dvaput.</p>`],
      ["Zašto ništa nije propušteno", `
        <p>Svaki indeks i ima tačno jedan položaj u krugu, <code>i % (2k − 2)</code>. Položaji od 0 do k − 1 su na putu nadole i pripadaju različitim redovima. Ostali su na putu nagore, opet svaki u drugom unutrašnjem redu. Zato svako slovo pročita tačno jedan red, i to jednom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Iako postoje dve petlje, unutrašnja ukupno napravi najviše n krugova, jer svaki krug pročita bar jedno novo slovo. Spoljašnja ima k krugova, a k je ovde manje od n.</p>
        <p><b>Memorija, O(1)</b>, ako se ne računa rezultat. Pamte se samo dužina kruga i nekoliko indeksa.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(row..n).step_by(cycle)</code> je običan opseg koji preskače. Korak 0 bi prekinuo program, pa je slučaj k = 1 rešen pre petlje.</li>
        <li><code>as_bytes()</code> omogućava pristup <code>bytes[down]</code> u jednom koraku. Tekst u Rustu nema indeks, a čitanje do n-tog znaka preko <code>chars()</code> bi svaki put krenulo od početka.</li>
        <li><code>String::with_capacity(n)</code> zauzima memoriju jednom. Dužina rezultata je poznata, jer se slova samo preraspoređuju.</li></ul>`],
    ],
  };

  LC.start({
    number: 6, title: "Zigzag Conversion", difficulty: "Srednje", url: "https://leetcode.com/problems/zigzag-conversion/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: ovakav raspored slova nema primenu",
      summary: "Upiši tekst cik-cak u redove, pa ga pročitaj red po red.",
      topics: ["Strings"],
      techniques: ["Simulation", "Cycle and stride"],
      structures: ["Matrix", "String"],
      rust: ["step_by", "as_bytes", "with_capacity", "enumerate"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 18 }, { id: "k", label: "numRows", size: 3 }],
      presets: [
        { label: "LeetCode 2: četiri reda", values: { s: "PAYPALISHIRING", k: "4" } },
        { label: "LeetCode 1: tri reda", values: { s: "PAYPALISHIRING", k: "3" } },
        { label: "LeetCode 3: jedno slovo", values: { s: "A", k: "1" } },
        { label: "Zamka: jedan red", values: { s: "ABCDEFGH", k: "1" } },
        { label: "Zamka: redova više nego slova", values: { s: "ABC", k: "5" } },
        { label: "Dva reda, bez kosog dela", values: { s: "ABCDEFGHI", k: "2" } },
        { label: "Pet redova", values: { s: "ABCDEFGHIJKLMNOP", k: "5" } },
      ],
      parse(v) {
        const s = v.s.trim(), k = Number(v.k);
        if (!/^[A-Za-z,.]+$/.test(s)) throw new Error("s: dozvoljena su samo engleska slova, zarez i tačka, bar jedan znak.");
        if (s.length > 16) throw new Error("s: za prikaz treba najviše 16 znakova.");
        if (!/^\s*\d+\s*$/.test(v.k) || k < 1 || k > 5) throw new Error("numRows: za prikaz treba ceo broj od 1 do 5.");
        return { s, k };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 16), letters = "ABCDEFGHIJKLMNOPbcxyz,.";
        return { s: Array.from({ length: n }, () => letters[Math.floor(rnd() * letters.length)]).join(""), k: 1 + Math.floor(rnd() * 5) };
      },
      valid: ({ s, k }, ans) => {
        // Drugim putem: prolazak sa odbijanjem od ivica.
        const rows = Array(k).fill("");
        for (let i = 0, r = 0, d = 1; i < s.length; i++) { rows[r] += s[i]; if (r + d < 0 || r + d >= k) d = -d; if (k > 1) r += d; }
        return ans === rows.join("");
      },
    },
    scenes: [task, grid, buffers, visit],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["four_rows", "4 reda"], ["half_rows", "n/2 redova"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Pravljenje ulaza i oslobađanje rezultata se ne mere. Zadatak dozvoljava najviše 1.000 slova i 1.000 redova; duži tekstovi su tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: računanje indeksa",
      verdict(bench, num) {
        const x = (layout, n, f) => { const r = bench[layout].find((z) => z.n === n), v = r[f] / r.visit_by_row; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        return `<p>Ne pamti ništa osim nekoliko brojeva, a svako slovo kopira jednom, pravo na konačno mesto. Za 1.000 slova u 4 reda izmereno je ${x("four_rows", 1000, "row_buffers")} puta brže od teksta po redu i ${x("four_rows", 1000, "grid")} puta brže od matrice. Za 500 redova razlika je mnogo veća: ${x("half_rows", 1000, "row_buffers")}, odnosno ${x("half_rows", 1000, "grid")} puta.</p>
        <ul><li><b>Zašto ne matrica:</b> zauzima i pregleda polja koja su uglavnom prazna. Što je više redova, to je gore.</li>
        <li><b>Zašto ne tekst po redu:</b> vrlo dobro rešenje i najlakše za pisanje. Za svaki red ipak pravi zaseban tekst, a na kraju sve kopira još jednom.</li>
        <li><b>Kada izbor nije očigledan:</b> na razgovoru za posao je tekst po redu često bolji prvi odgovor, jer nema formule u kojoj može da se pogreši. Oba rešenja su O(n).</li></ul>`;
      },
      article: [
        ["Kako čitati ova tri rešenja", `
          <p>Sva tri daju isti rezultat i sva tri pročitaju svako slovo. Razlikuju se po tome šta usput čuvaju. Matrica čuva slova i praznine između njih. Tekst po redu čuva samo slova. Računanje indeksa ne čuva ništa.</p>
          <p>Takav niz koraka se često ponavlja: prvo se uradi doslovno, zatim se primeti šta u tome nije potrebno, i na kraju se pronađe pravilo iz kog se odgovor direktno računa.</p>`],
        ["Zašto broj redova menja sliku", `
          <p>Uporedi dva rasporeda na grafikonu. Sa 4 reda sve tri linije rastu istim nagibom, jer je k stalno, pa je i O(k · n) tada linearno. Razlika je samo u visini.</p>
          <p>Sa n/2 redova matrica dobija strmiju liniju. Broj polja je tada oko n² / 2, pa deset puta duži tekst traži oko sto puta više polja. Ostala dva rešenja i dalje rade sa n slova.</p>`],
        ["Zašto mnogo malih tekstova košta", `
          <p>Kod n/2 redova u svakom redu su najviše tri slova. Za svaki takav red program mora posebno da zatraži memoriju i kasnije da je oslobodi. Taj posao je veći od samog upisivanja slova, pa tekst po redu tu više zaostaje nego sa 4 reda, iako mu je složenost ista.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Treba brzo napisati ispravno rešenje:</b> tekst po redu.</li>
          <li><b>Tekst je dugačak ili se funkcija često poziva:</b> računanje indeksa.</li>
          <li><b>Treba prikazati sam crtež:</b> matrica, jer jedina čuva i kolone.</li>
          <li><b>Tekst može da sadrži i naša slova:</b> tekst po redu sa <code>chars()</code>. Računanje indeksa radi nad bajtovima, pa bi ga prvo trebalo prebaciti na <code>Vec&lt;char&gt;</code>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Sortiranje slova po broju reda.</b> Stabilno sortiranje daje tačan rezultat, ali u O(n log n). Koristi se samo u testovima, kao nezavisna provera.</li>
          <li><b>Brojač reda kao gotov iterator.</b> Niz 0, 1, 2, 1, 0… može da se napravi pomoću <code>chain</code> i <code>cycle</code>. To je tekst po redu zapisan kraće, bez nove ideje.</li></ul>`],
      ],
    },
  });
})();
