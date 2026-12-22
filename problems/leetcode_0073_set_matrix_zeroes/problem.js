// Set Matrix Zeroes: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, S = 40, P = 44, TOP = 48, Y = 122, H = 372;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const copy = (m) => m.map((r) => [...r]);
  const spot = (r, c) => `(${r}, ${c})`;
  const join = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} i ${a.at(-1)}`);
  /** Tačan odgovor pravo iz definicije, nezavisno od scena. */
  const expected = (m) => m.map((row, r) => row.map((v, c) => (row.includes(0) || m.some((x) => x[c] === 0) ? 0 : v)));
  const zeroes = (m) => m.flatMap((row, r) => row.flatMap((v, c) => (v === 0 ? [[r, c]] : [])));

  // ---------- zajedničko crtanje ----------
  const leftOf = (cols, center = C) => center - (cols * P - (P - S)) / 2;
  const size = (v) => (String(v).length > 2 ? 14 : 17);
  /** Tabela sa brojevima redova i kolona. `st(r, c)` daje stanje polja. */
  function grid(key, x0, y0, a, st, { hide = -1 } = {}) {
    const out = [];
    for (let c = 0; c < a[0].length; c++) out.push(mark.text(`${key}c${c}`, x0 + c * P + S / 2, y0 - 8, c, { anchor: "middle", cls: "label", size: 13 }));
    a.forEach((row, r) => {
      out.push(mark.text(`${key}r${r}`, x0 - 11, y0 + r * P + S / 2 + 5, r, { anchor: "end", cls: "label", size: 13 }));
      row.forEach((v, c) => out.push(r === hide ? mark.cell(`${key}${r},${c}`, x0 + c * P, y0 + r * P, S, S, "", { state: "ghost" }) : mark.cell(`${key}${r},${c}`, x0 + c * P, y0 + r * P, S, S, v, { state: st(r, c), size: size(v) })));
    });
    return out;
  }
  /** Nula koju je upisalo rešenje, ili stoji u već obrisanom redu. */
  const fresh = (a, m, r, c) => a[r][c] === 0 && (m[r][c] !== 0 || (a[r].every((v) => v === 0) && m[r].some((v) => v !== 0)));
  const bottom = (text) => (text ? [mark.text("note", C, H - 14, text, { anchor: "middle", cls: "strong", size: 16 })] : []);
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const has = (list, r, c) => list?.some(([a, b]) => a === r && b === c);
  const END = (m) => `${m.length === 1 && m[0].length === 1 ? "Jedino polje je" : "Tabela je"} gotova.`;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Nula briše svoj red i svoju kolonu", height: H,
    lead: "Data je tabela celih brojeva. Za svaku nulu koja je u njoj <b>na početku</b>, ceo red i cela kolona postaju nule. Menja se ta ista tabela, a ne vraća se ništa.",
    frames({ m }) {
      const z = zeroes(m), out = expected(m), f = [], rows = [...new Set(z.map(([r]) => r))], cols = [...new Set(z.map(([, c]) => c))].sort((a, b) => a - b);
      f.push({ a: m, say: `Tabela ima ${m.length} ${plural(m.length, "red", "reda", "redova")} i ${m[0].length} ${plural(m[0].length, "kolonu", "kolone", "kolona")}. Ne mora da bude kvadratna, a brojevi mogu da budu i negativni.` });
      if (z.length) {
        f.push({ a: m, z, say: `${z.length === 1 ? "Nula je" : "Nule su"} na ${z.length === 1 ? "mestu" : "mestima"} ${join(z.map(([r, c]) => spot(r, c)))}. Računaju se samo ove, iz ulaza.` });
        f.push({ a: m, z, rows, cols, say: `Brišu se ${rows.length === 1 ? "red" : "redovi"} ${join(rows)} i ${cols.length === 1 ? "kolona" : "kolone"} ${join(cols)}. Sva ostala polja zadržavaju svoj broj.` });
        const bad = out.flat().every((v) => v === 0);
        f.push({ a: out, z, rows, cols, say: `Posle brisanja nula ima više, ali <b>nove nule ne brišu ništa</b>. ${bad ? "Ovde je na kraju cela tabela nula, pa se to ne vidi." : "Ko briše dok još traži, naići će na njih i obrisaće na kraju celu tabelu."}` });
      }
      f.push({ a: out, done: true, answer: out, say: z.length ? "Ovo je traženi rezultat. Rešenja se razlikuju po tome <b>gde pamte</b> koji redovi i kolone treba da nestanu, da se prave nule ne bi pomešale sa novim." : "Nula nema, pa tabela ostaje kakva je bila. I to je ispravan ulaz." });
      return f;
    },
    draw: (f) => grid("v", leftOf(f.a[0].length), 78, f.a, (r, c) => (has(f.z, r, c) ? "compare" : f.done && f.a[r][c] === 0 ? "found" : f.rows?.includes(r) || f.cols?.includes(c) ? "active" : "idle")),
    article: [
      ["Šta se traži", `
        <p>Nula je kao mrlja koja se proširi celim svojim redom i celom svojom kolonom. Traži se tabela posle tog širenja, i to u istoj memoriji: funkcija ne vraća ništa, nego menja ono što je dobila.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 1 1      1 0 1        0 1 2 0      0 0 0 0
1 0 1  ->  0 0 0        3 4 5 2  ->  0 4 5 0
1 1 1      1 0 1        1 3 1 5      0 3 1 0</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabela ima od 1 do 200 redova i od 1 do 200 kolona, dakle najviše 40.000 brojeva.</li>
        <li>Svako polje je bilo koji <code>i32</code>, od −2<sup>31</sup> do 2<sup>31</sup> − 1. <b>Zato nema slobodnog broja</b> kojim bi se polje moglo označiti kao „treba obrisati“: svaki koji se izabere može da se pojavi i u ulazu.</li>
        <li>Svi redovi su iste dužine.</li></ul>`],
      ["Zamka: nule koje rađaju nule", `
        <p>Najkraći pokušaj je da se ide kroz tabelu, i čim se naiđe na nulu, obrišu njen red i kolona. To je pogrešno. Upravo upisane nule će petlja kasnije pročitati i misliti da su prave:</p>
        <pre>1 2 3      brisanje za (0, 1)      petlja stiže do (1, 1),
4 5 6  ->  i nula u sredini    ->  a tamo je sada nula,
...        prvog reda              pa obriše i red 1</pre>
        <p>Dovoljna je jedna nula u prvom redu, pa da na kraju cela tabela postane nula. Zato se čitanje i pisanje moraju razdvojiti: prvo se sazna šta treba obrisati, pa se tek onda briše.</p>`],
      ["Koliko se mora zapamtiti", `
        <p>Uz zadatak stoji i dodatno pitanje. Rešenje sa kopijom troši O(m · n) memorije, bolje troši O(m + n), a da li može sa stalnom?</p>
        <p>Sva rešenja na ovoj stranici odgovaraju na isto: o svakom redu i svakoj koloni treba znati samo jedno, da ili ne. Razlika je u tome gde taj odgovor stoji: u celoj kopiji, u dva posebna spiska, ili u samoj tabeli.</p>`],
    ],
  };

  // ---------- 1. kopija ----------
  const full = {
    id: "kopija", tab: "1. Kopija", name: "Kopija tabele", file: "full_copy", title: "Čitaj iz kopije, briši u pravoj", height: H,
    time: "O(m · n · (m + n))", space: "O(m · n)",
    lead: "Nule se traže u netaknutoj kopiji. Za svaku se u pravoj tabeli obrišu njen red i njena kolona. Nove nule se u kopiji ne vide.",
    pro: "Direktno prati opis zadatka, i očigledno je tačno", con: "Cela tabela dvaput u memoriji, a isti red se briše onoliko puta koliko ima nula",
    why: [["Prednost", "Čita se jedno, a piše drugo, pa zabune ne može biti."], ["Mana", "Tabela puna nula je najgori slučaj: svaka od njih ponovo briše isto."]],
    frames({ m }) {
      const a = copy(m), z = zeroes(m), f = [], rowsDone = new Set(), colsDone = new Set();
      let writes = 0, again = false;
      const snap = (o) => f.push({ a: copy(a), writes, ...o });
      snap({ hl: ["let original = matrix.clone();"], say: "Pravi se kopija cele tabele. Ona ostaje kakva je bila u ulazu, i od sada se čita samo iz nje." });
      z.forEach(([r, c], k) => {
        snap({ at: [r, c], hl: ["if value == 0 {"], say: `${k ? "Sledeća nula" : "Prva nula"} u kopiji je na mestu ${spot(r, c)}. ${k ? "" : "Kopija se čita red po red, i polja koja nisu nula se samo preskaču."}` });
        a[r].fill(0); writes += a[r].length;
        snap({ at: [r, c], row: r, hl: ["matrix[r].fill(0);"], say: `U pravoj tabeli se briše ceo red ${r}. ${rowsDone.has(r) ? "Već je bio obrisan, pa je ovaj posao uzalud." : ""}` });
        for (const row of a) row[c] = 0;
        writes += a.length;
        const wasted = colsDone.has(c);
        snap({ at: [r, c], col: c, hl: ["line[c] = 0;"], say: `Briše se i kolona ${c}, po jedno polje iz svakog reda. ${wasted ? "I ona je već bila prazna." : again ? "" : "Nove nule postoje samo u desnoj tabeli, a petlja čita levu, pa ih neće pomešati sa pravima."}` });
        again = true; rowsDone.add(r); colsDone.add(c);
      });
      snap({ done: true, answer: copy(a), hl: ["pub fn set_zeroes"], say: z.length ? `Kopija je pročitana do kraja. Upisano je ${writes} ${plural(writes, "nula", "nule", "nula")}, a u tabeli ${a.flat().length === 1 ? "je jedno polje" : `ima ${a.flat().length} polja`}.` : "U kopiji nije bilo nijedne nule, pa se tabela nije ni menjala. Kopija je ipak napravljena." });
      return f;
    },
    draw(f, { m }) {
      const w = m[0].length * P, x1 = C - 26 - w + (P - S), x2 = C + 46;
      return [label("lo", x1, 36, "original"), label("lm", x2, 36, "matrix"),
        ...grid("o", x1, 78, m, (r, c) => (f.at && f.at[0] === r && f.at[1] === c ? "compare" : "seen")),
        ...grid("v", x2, 78, f.a, (r, c) => (f.done ? (f.a[r][c] === 0 ? "found" : "idle") : r === f.row || c === f.col ? "active" : fresh(f.a, m, r, c) ? "dim" : "idle")),
        ...bottom(`upisa: ${f.writes}`)];
    },
    article: [
      ["Ideja", `
        <p>Zamka iz zadatka postoji samo ako se čita i piše u istu tabelu. Dve tabele je uklanjaju. Original kaže gde su prave nule, a menja se samo druga.</p>`],
      ["Zašto je tačno", `
        <p>Kopija se posle pravljenja nikad ne menja. Svaka nula u njoj je zato iz ulaza, i za svaku se obriše tačno ono što zadatak traži. Polje koje nema nulu ni u redu ni u koloni niko ne dira.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n · (m + n)) u najgorem slučaju.</b> Svaka nula košta m + n upisa. Ako su sva polja nule, to je za 200 × 200 ukupno 40.000 · 400 = 16 miliona upisa, a polja ima samo 40.000.</p>
        <p>Kad je nula malo, vreme je O(m · n), i najveći deo odlazi na pravljenje kopije. Zato ovo rešenje na tabeli sa dve nule ne izgleda loše.</p>
        <p><b>Memorija, O(m · n).</b> Za najveću tabelu 160 KB, u dve stotine zasebnih redova.</p>`],
      ["Gde je višak posla", `
        <p>Dve nule u istom redu obrišu taj red dvaput. A pitanje je samo <b>da li</b> red ima nulu, ne koliko ih ima. Čim se to primeti, kopija postaje nepotrebna: dovoljan je jedan odgovor po redu i jedan po koloni. To je sledeće rešenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("clone", "clone")} na <code>Vec&lt;Vec&lt;i32&gt;&gt;</code> pravi duboku kopiju: svaki red je nov blok memorije. Ništa se ne deli sa originalom.</li>
        <li>${concept("fill", "fill")} upiše istu vrednost u ceo red. Za kolonu takva metoda ne postoji, jer njena polja nisu jedno do drugog, nego u različitim redovima.</li>
        <li>Petlja čita <code>original</code>, a piše u <code>matrix</code>. Da se čitao <code>matrix</code>, Rust ne bi ni dozvolio <code>matrix[r].fill(0)</code> unutar <code>for</code> petlje kroz njega. Zamka iz zadatka je ovde greška pri prevođenju.</li></ul>`],
    ],
  };

  // ---------- 2. spiskovi ----------
  const flags = {
    id: "spiskovi", tab: "2. Dva spiska", name: "Dva spiska oznaka", file: "row_col_flags", title: "Po jedna oznaka za red i za kolonu", height: H,
    time: "O(m · n)", space: "O(m + n)",
    lead: "Prvi prolaz samo beleži: ovaj red ima nulu, ova kolona ima nulu. Drugi prolaz briše po tim beleškama.",
    pro: "Dva jasna prolaza, svako polje se piše najviše jednom", con: "Dva pomoćna spiska, iako u tabeli već ima mesta za njih",
    why: [["Prednost", "Najlakše se proveri čitanjem: prvo se samo čita, pa se samo piše."], ["Ključ", "O redu ne treba znati gde je nula, samo da li je ima."]],
    frames({ m }) {
      const a = copy(m), rows = m.map(() => false), cols = m[0].map(() => false), f = [];
      let said = false, wrote = false, skipped = false;
      const snap = (o) => f.push({ a: copy(a), rf: [...rows], cf: [...cols], ...o });
      snap({ hl: ["let mut zero_rows", "let mut zero_cols"], say: "Dva spiska, na početku bez ijedne oznake. Levi ima po jedno mesto za svaki red, a gornji po jedno za svaku kolonu." });
      m.forEach((row, r) => {
        const z = row.flatMap((v, c) => (v === 0 ? [c] : []));
        for (const c of z) cols[c] = true;
        if (z.length) rows[r] = true;
        snap({ scan: r, hits: z, hl: z.length ? ["has_zero |= *value == 0;", "*zero_col |= *value == 0;", "*zero_row = has_zero;"] : ["has_zero |= *value == 0;"], say: z.length ? `Red ${r} ima nulu u ${z.length === 1 ? "koloni" : "kolonama"} ${join(z)}. Označavaju se red ${r} i ${z.length === 1 ? "ta kolona" : "te kolone"}. ${said ? "" : "Tabela se <b>ne menja</b>, pa sledeći redovi vide samo prave nule."}` : `U redu ${r} nema nijedne nule, pa nema ni novih oznaka.` });
        if (z.length) said = true;
      });
      a.forEach((row, r) => {
        if (rows[r]) {
          row.fill(0);
          snap({ erase: r, all: true, hl: ["if zero_row {", "row.fill(0);"], say: `Red ${r} je označen, pa se briše ceo. ${wrote ? "" : "Njegovi brojevi više nisu važni, i ne moraju da se čitaju."}` });
          wrote = true;
        } else {
          const hit = cols.flatMap((x, c) => (x ? [c] : []));
          for (const c of hit) row[c] = 0;
          snap({ erase: r, hits: hit, hl: ["*value = if zero_col"], say: hit.length ? `Red ${r} nije označen, ali ${hit.length === 1 ? "kolona" : "kolone"} ${join(hit)} ${hit.length === 1 ? "jeste" : "jesu"}. ${hit.length === 1 ? "To polje postaje nula" : "Ta polja postaju nule"}${skipped ? "." : ", a ostala zadržavaju broj."}` : `Ni red ${r} ni bilo koja kolona nisu označeni, pa red ostaje isti.` });
          skipped = true;
        }
      });
      snap({ done: true, answer: copy(a), hl: ["pub fn set_zeroes"], say: `${END(m)} Svako polje je jednom pročitano i najviše jednom upisano, bez obzira na to koliko nula ima.` });
      return f;
    },
    draw(f, { m }) {
      const x0 = leftOf(m[0].length), out = [];
      out.push(label("zc", x0 - 66, TOP + 18, "zero_cols", { anchor: "end" }), label("zr", x0 - 66, Y + 24, "zero_rows", { anchor: "end" }));
      f.cf.forEach((v, c) => out.push(mark.cell("cf" + c, x0 + c * P + 5, TOP, 30, 28, v ? "✓" : "", { state: v ? "compare" : "ghost", size: 15 })));
      f.rf.forEach((v, r) => out.push(mark.cell("rf" + r, x0 - 60, Y + r * P + 6, 30, 28, v ? "✓" : "", { state: v ? "compare" : "ghost", size: 15 })));
      const st = (r, c) => (f.done ? (f.a[r][c] === 0 ? "found" : "idle") : r === f.scan ? (f.hits.includes(c) ? "compare" : "active") : r === f.erase ? (f.all || f.hits.includes(c) ? "found" : "active") : f.erase != null && r < f.erase ? "seen" : "idle");
      return [...out, ...grid("v", x0, Y, f.a, st)];
    },
    article: [
      ["Ideja", `
        <p>Polje postaje nula ako njegov red ima nulu <b>ili</b> njegova kolona ima nulu. To su dva odvojena pitanja, i na svako od njih odgovor je isti za ceo red, odnosno celu kolonu.</p>
        <p>Dovoljno je dakle m + n odgovora tipa da ili ne. Za najveću tabelu to je 400 oznaka umesto 40.000 polja u kopiji.</p>`],
      ["Zašto je tačno", `
        <p>Prvi prolaz ne menja tabelu, pa svaka nula koju vidi potiče iz ulaza. Kad se završi, oznake su potpune. Drugi prolaz odlučuje samo po njima: i kad piše nove nule, niko ih više ne čita.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Dva prolaza, najviše 80.000 koraka za 200 × 200. Broj nula više nije bitan.</p>
        <p><b>Memorija, O(m + n).</b> <code>bool</code> zauzima jedan bajt, pa je za najveću tabelu to 400 bajtova.</p>`],
      ["Može li sa jednim spiskom", `
        <p>Može. Red se čita ceo odjednom, pa se na kraju reda već zna da li ga treba obrisati, i to može odmah da se uradi. Njegove nule su tada već zapisane u spisak kolona, pa se ništa ne gubi.</p>
        <p>Spisak kolona se ne može izbeći na isti način: da li kolona ima nulu zna se tek kad se pročita poslednji red. Na tome počiva četvrto rešenje, koje i taj spisak smešta u samu tabelu.</p>`],
      ["Zamke", `
        <ul><li><b>Spojeni prolazi.</b> Brisanje po oznakama pre nego što su svi redovi pročitani ostavi gornji deo kolone neobrisan.</li>
        <li><b>Pogrešna dužina spiska.</b> <code>zero_rows</code> ima m mesta, a <code>zero_cols</code> n. Kod kvadratne tabele se zamena ne primeti, pa uvek treba probati i tabelu sa jednim redom.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("zip", "zip")} spaja svako polje sa oznakom njegove kolone. Indeksa nema, pa nema ni provere granica, a kompajler tada može da obradi više polja odjednom.</li>
        <li><code>|=</code> nad <code>bool</code> znači „ostani tačno, ili postani tačno“. Za razliku od <code>if</code>, ne grana se, pa vreme ne zavisi od toga gde su nule.</li>
        <li>U petlji stoji lokalna promenljiva <code>has_zero</code>, a ne upis pravo u spisak. Tako kompajler zna da se usput ne menja ništa drugo.</li></ul>`],
    ],
  };

  // ---------- 3. prvi red i prva kolona ----------
  const border = {
    id: "prvi_red_kolona", tab: "3. Prvi red i kolona", name: "Prvi red i prva kolona", file: "first_row_col", title: "Spiskovi se smeštaju u samu tabelu", height: H,
    time: "O(m · n)", space: "O(1)",
    lead: "Prvi red ima tačno onoliko polja koliko treba oznaka za kolone, a prva kolona koliko treba za redove. Oznaka je nula, jer bi to polje ionako postalo nula.",
    pro: "Nikakvi pomoćni spiskovi", con: "Prvi red i prva kolona traže posebnu brigu, i redosled brisanja je bitan",
    why: [["Prednost", "Stalna memorija, kako traži dodatno pitanje uz zadatak."], ["Zamka", "Da li su sami prvi red i prva kolona imali nulu mora da se zapamti pre svega ostalog."]],
    frames({ m }) {
      const a = copy(m), f = [], n = m[0].length, firstRow = m[0].includes(0), firstCol = m.some((r) => r[0] === 0);
      let said = false, whole = false;
      const snap = (o) => f.push({ a: copy(a), ...o });
      const yes = (b) => (b ? "ima nulu" : "nema nulu");
      snap({ look: "row", fr: firstRow, hl: ["let first_row = matrix[0]"], say: `Prvi red ${yes(firstRow)}. To se pamti odmah, jer će u njega uskoro biti upisane oznake, i tada se prave nule više neće razlikovati od njih.` });
      snap({ look: "col", fr: firstRow, fc: firstCol, hl: ["let first_col ="], say: `Isto za prvu kolonu: ${yes(firstCol)}. Ova dva odgovora su sva dodatna memorija.` });
      const base = { fr: firstRow, fc: firstCol };
      for (let r = 1; r < m.length; r++) {
        const z = a[r].flatMap((v, c) => (c && v === 0 ? [c] : []));
        if (z.length) { a[r][0] = 0; for (const c of z) a[0][c] = 0; }
        snap({ ...base, scan: r, hits: z, hl: z.length ? ["*in_row = if", "*in_col = if"] : ["for (value, in_col) in cells"], say: z.length ? `Red ${r} ima nulu u ${z.length === 1 ? "koloni" : "kolonama"} ${join(z)}. Nula se upisuje na početak tog reda i na vrh ${z.length === 1 ? "te kolone" : "tih kolona"}. ${said ? "" : "Oba polja bi na kraju svakako bila nula, pa se ništa ne gubi."}` : `Red ${r}: od kolone 1 nadalje nema nule${a[r][0] === 0 ? ". Prvo polje jeste nula, i samo po sebi je ispravna oznaka za taj red" : ", pa se ništa ne upisuje"}.` });
        if (z.length) said = true;
      }
      for (let r = 1; r < m.length; r++) {
        if (a[r][0] === 0) {
          a[r].fill(0);
          snap({ ...base, erase: r, all: true, hl: ["if row[0] == 0 {", "row.fill(0);"], say: `Red ${r} na početku ima oznaku, pa se briše ceo.` });
        } else {
          const hit = a[0].flatMap((v, c) => (c && v === 0 ? [c] : []));
          for (const c of hit) a[r][c] = 0;
          snap({ ...base, erase: r, hits: hit, hl: ["*value = if *in_col == 0"], say: `${hit.length ? `U redu ${r} se ${hit.length === 1 ? "briše polje" : "brišu polja"} ispod ${hit.length === 1 ? "oznake u koloni" : "oznaka u kolonama"} ${join(hit)}.` : `Iznad reda ${r} nema nijedne oznake, pa on ostaje isti.`} ${whole ? "" : "Kolona 0 se preskače: o njoj odlučuje <code>first_col</code>."}` });
          whole = true;
        }
      }
      if (firstRow) { a[0].fill(0); }
      snap({ ...base, erase: firstRow ? 0 : undefined, all: true, hl: firstRow ? ["if first_row {", "top.fill(0);"] : ["if first_row {"], say: firstRow ? `Prvi red je u ulazu imao nulu, pa se na kraju briše i on. Da je obrisan ranije, svaka kolona bi dobila oznaku i nestala bi cela tabela.` : "Prvi red u ulazu nije imao nulu, pa u njemu ostaju samo oznake. One su već tačan rezultat za ta polja." });
      if (firstCol) for (const row of a) row[0] = 0;
      snap({ ...base, eraseCol: firstCol, hl: firstCol ? ["if first_col {", "row[0] = 0;"] : ["if first_col {"], say: firstCol ? "Prva kolona je imala nulu, pa se briše cela." : `Prva kolona nije imala nulu. ${n > 1 ? "Nule koje su sada u njoj pripadaju obrisanim redovima." : ""}` });
      snap({ ...base, done: true, answer: copy(a), hl: ["pub fn set_zeroes"], say: `${END(m)} Osim dva odgovora na početku, ništa nije pamćeno van nje.` });
      return f;
    },
    draw(f, { m }) {
      const x0 = leftOf(m[0].length), n = m[0].length;
      const word = (v) => (v == null ? "?" : v ? "da" : "ne");
      const st = (r, c) => {
        if (f.done) return f.a[r][c] === 0 ? "found" : "idle";
        if (f.look) return (f.look === "row" ? r === 0 : c === 0) ? (f.a[r][c] === 0 ? "compare" : "active") : "idle";
        if (f.eraseCol && c === 0) return "found";
        if (r === f.scan) return f.hits.includes(c) ? "compare" : c === 0 ? (f.a[r][0] === 0 ? "found" : "seen") : "active";
        if (f.scan != null && r === 0 && f.hits.includes(c)) return "found";
        if (r === f.erase) return f.all || f.hits.includes(c) ? "found" : "active";
        return (r === 0 || c === 0) && f.a[r][c] === 0 ? "compare" : r === 0 || c === 0 ? "seen" : "idle";
      };
      return [mark.text("fr", C - 90, 52, `first_row: ${word(f.fr)}`, { anchor: "middle", cls: "strong", size: 15 }), mark.text("fc", C + 90, 52, `first_col: ${word(f.fc)}`, { anchor: "middle", cls: "strong", size: 15 }), ...grid("v", x0, 104, f.a, st)];
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje pravi dva spiska, dužine m i n. Tabela već ima jednu kolonu dužine m i jedan red dužine n. Ako bi oni poslužili kao spiskovi, dodatna memorija ne bi bila potrebna.</p>
        <p>Pitanje je šta upisati kao oznaku, kad svaki broj može da se pojavi i u ulazu. Odgovor je sama nula. Kad red ima nulu, njegovo prvo polje će na kraju biti nula, pa se tim upisom ništa važno ne gubi. Postupak opisuje stranica ${concept("oznake-u-prvom-redu-i-koloni", "Oznake u prvom redu i koloni")}.</p>`],
      ["Zašto je prvo polje sporno", `
        <p>Polje (0, 0) pripada i prvom redu i prvoj koloni. Kao oznaka bi moralo da kaže dve različite stvari: da li se briše prvi red, i da li se briše prva kolona. Jedan broj to ne može.</p>
        <p>Zato ta dva odgovora stoje sa strane, u <code>first_row</code> i <code>first_col</code>, a polje (0, 0) se kao oznaka ne koristi.</p>`],
      ["Redosled je pola rešenja", `
        <ol><li>Prvo se sazna da li prvi red i prva kolona imaju prave nule. Kasnije se to više ne vidi.</li>
        <li>Upišu se oznake.</li>
        <li>Obrišu se unutrašnja polja, po oznakama.</li>
        <li>Tek na kraju dolaze prvi red i prva kolona.</li></ol>
        <p>Kad bi se četvrti korak uradio pre trećeg, prvi red bi bio pun nula, a svaka od njih bi izgledala kao oznaka za svoju kolonu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Isti broj koraka kao kod dva spiska, uz još po jedan prolaz kroz prvi red i prvu kolonu.</p>
        <p><b>Memorija, O(1).</b> Dve vrednosti tipa <code>bool</code>.</p>`],
      ["Česta varijanta sa jednom promenljivom", `
        <p>Polje (0, 0) može da bude oznaka za prvi red, pa je dovoljno posebno zapamtiti samo prvu kolonu. Tada se briše odozdo nagore, da bi prvi red došao na red poslednji. Štedi se jedan <code>bool</code>, a pravila o redosledu postaju još osetljivija. Ovde su ostale dve promenljive, jer se iz njih odmah vidi šta znače.</p>`],
      ["Detalji u Rustu", `
        <ul><li>U prvi red se piše dok se ostali čitaju. Dve promenljive reference u istu tabelu Rust ne dozvoljava, osim kad se dokaže da se ne preklapaju. ${concept("split-first", "split_first_mut")} tabelu rastavi na prvi red i ostatak, i time to dokaže.</li>
        <li>Ista metoda nad redom izdvaja njegovo prvo polje, oznaku, od ostalih.</li>
        <li>${concept("let-else", "let else")} pokriva praznu tabelu i prazan red. Zadatak ih ne dozvoljava, ali <code>split_first_mut</code> mora nešto da vrati i za njih.</li></ul>`],
    ],
  };

  // ---------- 4. red koji ionako nestaje ----------
  const doomed = {
    id: "red_koji_nestaje", tab: "4. Red koji nestaje", name: "Red koji ionako nestaje", file: "doomed_row", title: "Beležnica je prvi red sa nulom", height: H, best: true, technique: ["First row and column as markers"],
    time: "O(m · n)", space: "O(1)",
    lead: "Prvi red u kom postoji nula biće na kraju ceo obrisan. Njegovi brojevi zato odmah nisu važni, pa može da posluži kao spisak oznaka za kolone.",
    pro: "Nema posebnih slučajeva, a bez nula je dovoljno jedno čitanje tabele", con: "Red mora privremeno da se iznese iz tabele",
    why: [["Zašto je izabrano", "Najbolja složenost, stalna memorija i najbrže u merenju."], ["Ključ", "Red se može obrisati čim je pročitan, pa oznake trebaju samo kolonama."]],
    frames({ m }) {
      const a = copy(m), f = [], first = m.findIndex((r) => r.includes(0));
      let said = false, gone = false, kept = false, marks = null;
      const snap = (o) => f.push({ a: copy(a), marks: marks && [...marks], first, ...o });
      for (let r = 0; r < (first < 0 ? m.length : first); r++) snap({ scan: r, hits: [], hl: ["let Some(first) = matrix.iter().position("], say: `Red ${r} nema nulu. ${r ? "" : "Traži se prvi red u kom je ima, a ovi pre njega se posle toga više ne čitaju da bi se u njima tražilo."}` });
      if (first < 0) {
        snap({ done: true, answer: copy(a), hl: ["return;"], say: "Nijedan red nema nulu, pa je posao gotov. Ništa nije upisano." });
        return f;
      }
      snap({ scan: first, hits: m[first].flatMap((v, c) => (v === 0 ? [c] : [])), hl: ["let Some(first) = matrix.iter().position("], say: `Red ${first} ima nulu. On će na kraju biti obrisan ceo, pa njegovi brojevi više nikome ne trebaju.` });
      marks = [...a[first]];
      snap({ out: true, hl: ["let mut marks = mem::take("], say: `Red se iznosi iz tabele i postaje beležnica. Nule koje već ima su tačne oznake: ${marks.filter((v) => v === 0).length === 1 ? "ta kolona se briše" : "te kolone se brišu"}. Ostali brojevi znače „za sada ne“.` });
      for (let r = first + 1; r < m.length; r++) {
        const z = a[r].flatMap((v, c) => (v === 0 ? [c] : []));
        for (const c of z) marks[c] = 0;
        snap({ scan: r, hits: z, hl: ["*mark = if *value == 0", "has_zero |= *value == 0;"], say: z.length ? `Red ${r} ima nulu u ${z.length === 1 ? "koloni" : "kolonama"} ${join(z)}, pa tamo i beležnica dobija nulu.` : `Red ${r} nema nulu, pa se beležnica ne menja.` });
        if (z.length) {
          a[r].fill(0);
          snap({ erase: r, all: true, hl: ["if has_zero {", "row.fill(0);"], say: `Red ${r} se odmah briše. ${said ? "" : "Njegove nule su već u beležnici, a drugi redovi ga neće čitati, pa nove nule nikog ne mogu da prevare."}` });
          said = true;
        }
      }
      a.forEach((row, r) => {
        if (r === first) return;
        if (row[0] === 0) {
          snap({ skip: r, hl: ["if row.first() == Some(&0) {"], say: `Red ${r} počinje nulom, dakle već je ceo obrisan. ${gone ? "" : "Red bez nule tu sigurno ima drugi broj, pa je jedno polje dovoljno da se to zna."}` });
          gone = true; return;
        }
        const hit = marks.flatMap((v, c) => (v === 0 ? [c] : []));
        for (const c of hit) row[c] = 0;
        snap({ erase: r, hits: hit, use: true, hl: ["*value = if *mark == 0"], say: `U redu ${r} se ${hit.length === 1 ? "briše polje" : "brišu polja"} ispod ${hit.length === 1 ? "nule" : "nula"} iz beležnice: ${hit.length === 1 ? "kolona" : "kolone"} ${join(hit)}. ${kept ? "" : "Oznake su sada potpune, jer su pročitani svi redovi."}` });
        kept = true;
      });
      marks.fill(0);
      snap({ out: true, hl: ["marks.fill(0);"], say: "Beležnica je odslužila svoje, pa se i ona briše." });
      a[first] = [...marks]; marks = null;
      snap({ done: true, answer: copy(a), hl: ["matrix[first] = marks;"], say: `Red ${first} se vraća na svoje mesto. ${END(m)} Nijedan red nije kopiran, ni pri iznošenju ni pri vraćanju.` });
      return f;
    },
    draw(f, { m }) {
      const x0 = leftOf(m[0].length), away = f.marks != null;
      const st = (r, c) => (f.done ? (f.a[r][c] === 0 ? "found" : "idle") : r === f.skip ? "dim" : r === f.scan ? (f.hits.includes(c) ? "compare" : "active") : r === f.erase ? (f.all || f.hits.includes(c) ? "found" : "active") : fresh(f.a, m, r, c) ? "seen" : "idle");
      const out = grid("v", x0, Y, f.a, st, { hide: away ? f.first : -1 });
      if (away) {
        out.push(label("ml", x0 - 11, 42, "marks", { anchor: "end" }));
        f.marks.forEach((v, c) => out.push(mark.cell("m" + c, x0 + c * P, 18, S, S, v, { state: v === 0 ? (f.hits?.includes(c) && f.scan != null ? "found" : "compare") : f.out ? "active" : "seen", size: size(v) })));
        if (f.use) for (const c of f.hits) out.push(mark.link("d" + c, x0 + c * P + S / 2, 62, x0 + c * P + S / 2, 98, { arrow: true, state: "found" }));
      }
      return out;
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje za beležnicu uzima prvi red. U njemu možda nema nijedne nule, pa su mu brojevi još potrebni, i otuda sva posebna pravila.</p>
        <p>Ako se umesto njega uzme <b>prvi red koji ima nulu</b>, tih pravila nema. Taj red će na kraju biti ceo nula, šta god da je u njemu pisalo. Može slobodno da se piše po njemu, a pri kraju se samo obriše.</p>`],
      ["Zašto redovima ne trebaju oznake", `
        <p>Tabela se čita red po red. Na kraju reda se zna da li je imao nulu, i sme odmah da se obriše, iz dva razloga:</p>
        <ul><li>njegove nule su već prepisane u beležnicu, pa kolone neće biti zaboravljene;</li>
        <li>taj red se u prvom prolazu više ne čita, pa njegove nove nule niko ne može da pomeša sa pravima.</li></ul>
        <p>Ostaju samo kolone, a za njih je dovoljan jedan red.</p>`],
      ["Kako se prepozna obrisan red", `
        <p>Pre drugog prolaza svaki red je u jednom od dva stanja. Ili je imao nulu, pa je sada ceo nula, ili je nije imao, pa u njemu nema nijedne. Trećeg nema. Zato je dovoljno pogledati <b>prvo polje</b>: ako je nula, red je gotov i preskače se.</p>
        <p>Da se ovo iskoristi, vredi baš kad nula ima mnogo. Tada je skoro svaki red već obrisan u prvom prolazu.</p>`],
      ["Zašto se red iznosi", `
        <p>Dok se čitaju ostali redovi, u beležnicu se piše. Oba su delovi iste tabele, a Rust ne dozvoljava da se jedna stvar istovremeno čita i menja. ${concept("mem-take", "mem::take")} to rešava bez kopiranja: uzme red u vlasništvo, a na njegovom mestu ostavi prazan <code>Vec</code>.</p>
        <p>Premeštaju se samo tri broja: adresa, dužina i kapacitet. Prazan <code>Vec</code> ne zauzima memoriju na heap-u, pa je cela razmena stalne cene i za red od 200 brojeva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Najviše dva prolaza. Ako nula nema, samo jedan, i to onaj najbrži, koji samo čita.</p>
        <p><b>Memorija, O(1).</b> Izneti red nije nova memorija, nego ona ista koja je već bila u tabeli.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljeno vraćanje.</b> Ako se izostavi poslednji red koda, u tabeli ostaje red dužine nula. Program se prevede, a rezultat je pogrešan.</li>
        <li><b>Prekid usred posla.</b> Kad bi petlja mogla da završi ranije, sa <code>return</code>, red bi se izgubio. Zato se iznosi tek pošto je sigurno da nula postoji.</li>
        <li><b>Brisanje beležnice prerano.</b> Nule u njoj su oznake. Obrisana pre drugog prolaza, označila bi sve kolone.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("position", "position")} vraća indeks prvog reda koji ispunjava uslov, kao <code>Option</code>. ${concept("let-else", "let else")} slučaj bez nula završi odmah.</li>
        <li><code>*mark = if *value == 0 { 0 } else { *mark }</code> deluje čudno, jer ponekad upiše ono što već piše. Zauzvrat nema grananja, pa kompajler može da obradi nekoliko polja odjednom.</li>
        <li>Na mestu iznetog reda drugi prolaz zatekne prazan <code>Vec</code>. <code>first()</code> tada vrati <code>None</code>, a petlja se izvrši nula puta. Poseban slučaj ne treba.</li>
        <li><code>&mut matrix[first + 1..]</code> je ispravno i kad je red poslednji: ${concept("isecak", "isečak")} je tada prazan.</li></ul>`],
    ],
  };

  LC.start({
    number: 73, title: "Set Matrix Zeroes", difficulty: "Srednje", url: "https://leetcode.com/problems/set-matrix-zeroes/",
    meta: {
      date: "2026-12-13", card: "samo vežba: ušteda dve oznake po tabeli retko vredi zamršenijeg koda", summary: "Za svaku nulu u tabeli obriši ceo njen red i celu kolonu, u istoj tabeli.",
      topics: ["Array"],
      techniques: ["Brute force", "In-place modification", "First row and column as markers"],
      structures: ["Matrix", "Vec"],
      rust: ["any and all", "clone", "enumerate", "fill", "let else", "mem::take", "position", "split_first and split_last", "zip"],
    },
    input: {
      fields: [{ id: "matrix", label: "matrix", size: 40 }],
      presets: [
        { label: "Dve nule", values: { matrix: "1 2 3 4; 5 6 0 7; 8 9 1 2; 3 0 4 5" } },
        { label: "LeetCode 1", values: { matrix: "1 1 1; 1 0 1; 1 1 1" } },
        { label: "LeetCode 2: nule u prvom redu", values: { matrix: "0 1 2 0; 3 4 5 2; 1 3 1 5" } },
        { label: "Nula u prvoj koloni", values: { matrix: "1 2 3; 0 4 5; 6 7 8" } },
        { label: "Mnogo nula", values: { matrix: "0 1 0 2 3; 4 0 5 0 6; 7 8 9 1 2; 0 3 0 4 5" } },
        { label: "Bez nula", values: { matrix: "1 2 3; 4 5 6" } },
        { label: "Jedan red", values: { matrix: "4 -1 0 7 9" } },
        { label: "Jedno polje", values: { matrix: "0" } },
      ],
      parse(v) {
        const m = v.matrix.replace(/\]\s*,\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((r) => r.split(/[\s,]+/).filter(Boolean).map((t) => {
          if (!/^-?\d+$/.test(t)) throw new Error(`matrix: „${t}“ nije ceo broj.`);
          if (Math.abs(+t) > 99) throw new Error("matrix: za prikaz treba broj između −99 i 99.");
          return +t + 0;
        })).filter((r) => r.length);
        if (!m.length) throw new Error("matrix: potreban je bar jedan broj.");
        if (m.length > 5 || m[0].length > 6) throw new Error("matrix: za prikaz treba najviše 5 redova i 6 kolona.");
        if (m.some((r) => r.length !== m[0].length)) throw new Error("matrix: svi redovi moraju da budu iste dužine. Razdvajaju se sa ;");
        return { m };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), rows = 1 + r(5), cols = 1 + r(6), rare = [2, 4, 8, 20, 99][r(5)];
        return { m: Array.from({ length: rows }, () => Array.from({ length: cols }, () => (r(rare) === 0 ? 0 : r(2) ? 1 + r(20) : -1 - r(20)))) };
      },
      valid: ({ m }, v) => JSON.stringify(v) === JSON.stringify(expected(m)),
    },
    scenes: [task, full, flags, border, doomed],
    compare: {
      nLabel: "redova i kolona",
      race: [10, 50, 100, 200],
      layouts: [["few", "dve nule"], ["many", "svako deseto polje"], ["none", "bez nula"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Tabela je n × n, svaki poziv dobija drugačiju, i svako merenje je u posebnom procesu. Pravljenje tabele se ne meri. Zadatak dozvoljava do 200 × 200, a 300 je tu da se vidi nastavak linije.",
      verdictTitle: "Izabrano: red koji ionako nestaje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const time = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const few = at("few", 200), many = at("many", 200), none = at("none", 200), LAY = { few: "sa dve nule", many: "sa mnogo nula", none: "bez nula" }, OTHER = { full_copy: "kopija", row_col_flags: "dva spiska", first_row_col: "prvi red i kolona" };
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.filter((r) => r.n <= 200).flatMap((r) => { const b = Object.keys(OTHER).reduce((p, k) => (r[k] < r[p] ? k : p)); return r[b] < r.doomed_row * 0.95 ? [`za n = ${r.n} ${LAY[l]}: ${OTHER[b]} ${time(r[b])}, izabrano ${time(r.doomed_row)}`] : []; }));
        return `<p>Linearno je po broju polja i ne traži dodatnu memoriju, a za razliku od drugog takvog rešenja nema posebna pravila za prvi red i prvu kolonu. Za tabelu 200 × 200, najveću dozvoljenu, sa dve nule traje ${time(few.doomed_row)}, a bez nula ${time(none.doomed_row)}.</p>
        <ul><li><b>Zašto ne prvi red i prva kolona:</b> ista ideja i ista složenost, ali uz više pravila o redosledu. Za 200 × 200 je ${x(few.first_row_col, few.doomed_row)} puta sporije sa dve nule, a ${x(many.first_row_col, many.doomed_row)} puta kad ih je mnogo.</li>
        <li><b>Zašto ne dva spiska:</b> najlakše se objasni i za malu razliku u memoriji je sasvim u redu. Sa dve nule je ${x(few.row_col_flags, few.doomed_row)} puta sporije, sa mnogo nula ${x(many.row_col_flags, many.doomed_row)}, a bez nula ${x(none.row_col_flags, none.doomed_row)} puta, jer oba prolaza radi uvek.</li>
        <li><b>Zašto ne kopija:</b> vreme zavisi od broja nula. Kad je nula svako deseto polje, za 200 × 200 je ${x(many.full_copy, many.doomed_row)} puta sporija.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde osetno."}</li></ul>`;
      },
      article: [
        ["Ista beleška, četiri mesta", `
          <p>Sva rešenja moraju da zapamte iste dve stvari, koji redovi i koje kolone imaju nulu, pre nego što počnu da brišu:</p>
          <table><thead><tr><th>rešenje</th><th>gde je beleška</th><th>šta je posebno</th></tr></thead><tbody>
          <tr><td>kopija</td><td>u celoj drugoj tabeli</td><td>ništa, ali isto briše više puta</td></tr>
          <tr><td>dva spiska</td><td>u m + n oznaka</td><td>ništa</td></tr>
          <tr><td>prvi red i kolona</td><td>na ivici same tabele</td><td>ivica se pamti i briše posebno</td></tr>
          <tr><td>red koji nestaje</td><td>u prvom redu sa nulom</td><td>red se iznosi i vraća</td></tr></tbody></table>`],
        ["Zašto je tabela bez nula poseban slučaj", `
          <p>Prebaci raspored na „bez nula“. Izabrano rešenje tada samo čita, i čim pročita poslednji red, gotovo je. Dva spiska i ivica tabele rade isto kao i uvek: prvo skupe oznake, pa po njima prođu još jednom, iako nijedne nema.</p>
          <p>I ostala rešenja bi mogla da dobiju takvu proveru na početku. Ovde je ona deo same ideje, jer bez nule nema ni reda za beležnicu.</p>`],
        ["Koliko vredi oblik petlje", `
          <p>Unutrašnje petlje su u svim linearnim rešenjima pisane na isti način: ${concept("zip", "zip")} umesto indeksa i izbor vrednosti umesto uslovnog upisa. Tako kompajler može da obradi po nekoliko polja odjednom. U probi su ista dva spiska, napisana sa indeksima i sa <code>if</code> oko upisa, bila oko tri puta sporija.</p>
          <p>To je razlika veća od one između dva spiska i izabranog rešenja. Kad se porede ideje, petlje zato treba da budu jednako dobro napisane, inače se meri nešto drugo.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Na razgovoru za posao:</b> kreni od dva spiska, pa ponudi beležnicu u samoj tabeli kad padne pitanje o memoriji.</li>
          <li><b>U programu koji drugi održavaju:</b> dva spiska. Četiri stotine bajtova nije cena o kojoj vredi razmišljati, a kod se razume iz prvog čitanja.</li>
          <li><b>Kad ulaz ne sme da se menja:</b> dva spiska i nova tabela za rezultat.</li></ul>`],
        ["Srodni zadaci", `
          <p>Ista misao, da se beleška sakrije u podatak koji ionako čuvaš, nalazi se u zadatku <a href="../leetcode_0041_first_missing_positive/index.html">First Missing Positive</a>. Tamo se koristi ${concept("oznaka-u-znaku", "znak broja")}. Ovde to ne može, jer su negativni brojevi dozvoljeni. Rad nad tabelom u mestu je i u zadatku <a href="../leetcode_0048_rotate_image/index.html">Rotate Image</a>.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Poseban broj kao oznaka.</b> Polja koja treba obrisati dobiju neku „nemoguću“ vrednost, pa se na kraju pretvore u nule. Ovde nemoguće vrednosti nema, jer je dozvoljen ceo <code>i32</code>. Rešenje koje ipak izabere neku radi dok se baš ona ne pojavi.</li>
          <li><b>Bitovi umesto spiskova.</b> Dve stotine oznaka staje u četiri broja od 64 bita. To je isto rešenje sa manjim spiskom.</li>
          <li><b>Polje (0, 0) kao oznaka.</b> Varijanta trećeg rešenja sa jednom promenljivom manje. Opisana je uz <a href="#prvi_red_kolona">njega</a>.</li></ul>`],
      ],
    },
  });
})();
