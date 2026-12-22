// Consecutive Numbers: kadrovi i crtanje. SQL zadatak; motor u shared/lc.js, provera u scripts/dev/sql_check.mjs.
(() => {
  const { mark, sql } = LC;
  const schema = { Logs: [["id", "int"], ["num", "int"]] };
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0]));
  /** Oblik imenice uz broj: 1 red, 2 reda, 5 redova. */
  const noun = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const rowsWord = (n) => `${n} ${noun(n, "red", "reda", "redova")}`;
  const uniq = (a) => [...new Set(a)];
  const asRows = (nums) => nums.map((v) => ({ ConsecutiveNums: v }));

  /** Redovi po id-u, kao { id, num }. */
  const rowsOf = (input) => input.tables.Logs.map(([id, num]) => ({ id, num })).sort((a, b) => a.id - b.id);
  /** Neprekidni nizovi istih brojeva: { num, from, len }, gde je `from` mesto prvog reda. */
  function runsOf(rows) {
    const runs = [];
    rows.forEach((r, i) => { if (runs.length && runs.at(-1).num === r.num) runs.at(-1).len++; else runs.push({ num: r.num, from: i, len: 1 }); });
    return runs;
  }
  /** Nezavisno od scena: brojevi sa nizom od bar tri reda zaredom. */
  const reference = (input) => asRows(uniq(runsOf(rowsOf(input)).filter((r) => r.len >= 3).map((r) => r.num)));
  /** Isto, ali kad se „zaredom“ čita kao uzastopne vrednosti id-a. Razlikuje se samo kad u id-u ima praznina. */
  function byId(input) {
    const at = new Map(rowsOf(input).map((r) => [r.id, r.num]));
    return asRows(uniq([...at].filter(([id, num]) => at.get(id + 1) === num && at.get(id + 2) === num).map(([, num]) => num)));
  }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /** LEAD i ostrva moraju da se slože sa uzorom i kad ima praznina; `valid` to ne razlikuje po sceni. */
  const agree = (input, nums) => { const a = asRows(nums); if (!same(a, reference(input))) throw new Error(`rešenje daje ${JSON.stringify(a)}`); return a; };

  /**
   * Tabela sa kolonama različite širine: cols je [[ime, širina], ...], rows je [{ id, v: [...] }].
   * undefined je još neizračunato polje, a null se ispisuje kao NULL.
   */
  const RH = 30, T = 34;
  const grid = (key, x, title, cols, rows, look = () => "idle") => {
    const left = cols.map((_, k) => x + cols.slice(0, k).reduce((s, c) => s + c[1], 0));
    return [
      mark.text(`${key}t`, x, T, title, { cls: "label", size: 14 }),
      ...cols.map(([name, w], k) => mark.text(`${key}h${k}`, left[k] + (w - 4) / 2, T + 22, name, { anchor: "middle", cls: "label", size: 12 })),
      ...rows.flatMap((r, i) => r.v.map((v, k) => mark.cell(`${key}${r.id}_${k}`, left[k], T + 30 + i * RH, cols[k][1] - 4, RH - 4, v === undefined ? "" : v === null ? "NULL" : String(v), { size: 13, state: v === undefined ? "ghost" : look(r, k, i) }))),
    ];
  };
  const label = (key, x, y, t) => mark.text(key, x, y, t, { cls: "label", size: 13 });
  const IN = [["id", 50], ["num", 50]];
  const logs = (key, x, title, rows, look) => grid(key, x, title, IN, rows.map((r) => ({ id: r.id, v: [r.id, r.num] })), look);
  const output = (nums, x = 590) => grid("out", x, "izlaz", [["ConsecutiveNums", 134]], nums.map((v) => ({ id: v, v: [v] })), () => "found");
  const EMPTY = [
    { blank: true, say: "Tabela je prazna, pa nema ni jednog niza." },
    { blank: true, out: true, answer: [], say: "Rezultat je tabela bez redova. Ne vraća se NULL, jer se ne traži jedna vrednost, nego spisak brojeva." },
  ];
  const drawEmpty = (f) => [...logs("l", 16, "Logs", []), ...(f.out ? output([]) : [])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta tačno znači „tri puta zaredom“", height: 320,
    lead: "Nađi sve brojeve koji se u dnevniku pojave bar <b>tri puta zaredom</b>. Redosled određuje <code>id</code>, a svaki takav broj se navodi jednom.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Tabela ${code("Logs")} ima ${code("id")}, koji je ključ i raste sam od sebe, i ${code("num")}. Kad se redovi poređaju po ${code("id")}, treba naći brojeve koji stoje u bar tri uzastopna reda. Kolona u rezultatu se zove ${code("ConsecutiveNums")}, a redosled rezultata nije zadat.</p>`],
      ["Ključno zapažanje", `
        <p>Nije važno <i>koliko puta</i> se broj pojavljuje, nego koliko je dug njegov najduži <b>neprekidan niz</b>. Zato sam ${code("GROUP BY num")} ne pomaže: on spoji sva pojavljivanja i izgubi redosled, a redosled je ovde celo pitanje.</p>
        <p>Niz dug bar tri postoji tačno onda kad postoji red čija su <i>dva sledeća</i> ista kao on. Tako se od pitanja o celoj tabeli stiže do pitanja o tri susedna reda. Prva dva rešenja koriste to, a treće ide drugim putem i pronalazi cele nizove.</p>`],
      ["Praznine u id-u: dva čitanja", `
        <p>„Zaredom“ može da znači dve stvari. Ako ${code("id")} nema praznina, obe daju isto:</p>
        <ul><li><b>Susedni redovi:</b> između njih u tabeli nema drugog reda.</li>
        <li><b>Susedne vrednosti:</b> ${code("id")} raste tačno za jedan.</li></ul>
        <p>Tekst zadatka kaže da je ${code("id")} autoinkrement, ali ne kaže da praznina nema. U pravim bazama one nastaju stalno: obrisan red ili poništena transakcija potroše broj. Ova stranica uzima prvo čitanje, jer obrisan red ne menja činjenicu da su preostala tri zapisa jedan do drugog. Početni primer ima prazninu baš da bi se razlika videla. Da li je ima u testovima na LeetCode-u, nije provereno.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Brojanje svih pojavljivanja.</b> ${code("HAVING COUNT(*) &gt;= 3")} nad grupom ${code("num")} propušta i brojeve koji nikad nisu bili zaredom.</li>
        <li><b>Bez ${code("DISTINCT")}.</b> Niz od četiri reda sadrži dve trojke, pa se broj pojavi dvaput.</li>
        <li><b>Oslanjanje na redosled tabele.</b> Redosled postoji samo tamo gde piše ${code("ORDER BY")}, makar redovi izgledali poređani.</li></ul>`],
      ["Kako se ovde proverava", `
        <p>Svaki upit je pušten u SQLite-u nad svim primerima i nad slučajnim tabelama, sa prazninama i bez njih, i rezultat je upoređen sa animacijom. Na LeetCode nije poslat nijedan. Brzina nije merena.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length, answer = reference(input), nums = answer.map((a) => a.ConsecutiveNums);
      if (!n) return EMPTY;
      const runs = runsOf(rows), totals = uniq(rows.map((r) => r.num)).map((v) => ({ num: v, n: rows.filter((r) => r.num === v).length }));
      const triples = rows.filter((r, i) => i + 2 < n && rows[i + 1].num === r.num && rows[i + 2].num === r.num);
      const fake = totals.filter((t) => t.n >= 3 && !nums.includes(t.num)), gap = rows.findIndex((r, i) => i && r.id !== rows[i - 1].id + 1);
      const longest = runs.reduce((a, b) => (b.len > a.len ? b : a)), twice = triples.filter((t) => t.num === triples[0]?.num).length;
      const base = { rows, totals, runs, triples };
      return [
        { ...base, step: 0, say: "Redovi su poređani po " + code("id") + ", i samo taj redosled određuje šta je zaredom. Broj " + code("num") + " sme da se ponavlja." },
        { ...base, step: 1, fake: fake.map((t) => t.num), say: `Prva zamisao je da se prebroji koliko se puta broj javlja. ${fake.length ? `Broj ${fake[0].num} se javlja ${fake[0].n} puta, pa bi prošao. Ali nijednom nije tri puta zaredom, jer ga drugi brojevi prekidaju. Brojanje je izgubilo redosled.` : "To ne govori ništa o redosledu: isti zbir daju i redovi koji su zaredom i oni koji su razbacani."}` },
        { ...base, step: 2, long: true, say: `Zato se gledaju <b>neprekidni nizovi</b>. Čim se broj promeni, niz je gotov i počinje novi, pa isti broj može da ima više nizova. Najduži je niz broja ${longest.num}, dug ${longest.len}.` },
        { ...base, step: 2, gap, say: gap > 0 ? `Pazi na ${code("id")}: posle ${rows[gap - 1].id} dolazi ${rows[gap].id}. U tabeli ta dva reda stoje jedan do drugog, ali se ${code("id")} ne razlikuje za jedan. Ovde se računa da su zaredom, jer između njih nema drugog reda.` : `Ovde ${code("id")} nema praznina, pa je „sledeći red“ isto što i „${code("id")} veći za jedan“. Čim se neki red obriše, to dvoje više nije isto.` },
        { ...base, step: 3, say: triples.length ? `Niz od tri ili više redova sadrži red čija su dva sledeća ista kao on. Takvih početaka je ${triples.length}${twice > 1 ? `, a broj ${triples[0].num} je među njima ${twice} puta, jer duži niz ima više trojki` : ""}.` : "Trojka počinje redom čija su dva sledeća ista kao on. Takvog reda ovde nema." },
        { ...base, step: 4, nums, answer, say: nums.length ? `Odgovor: ${list(nums)}. ${twice > 1 ? "Svaki broj ide jednom, koliko god trojki imao." : "Svaki broj se navodi jednom."}` : "Nijedan broj nema tri reda zaredom, pa je rezultat prazan." },
      ];
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const runAt = (i) => f.runs.find((r) => i >= r.from && i < r.from + r.len);
      const m = logs("l", 16, "Logs", f.rows, (r, k, i) => {
        if (f.step === 1) return k && f.fake.includes(r.num) ? "compare" : "idle";
        if (f.gap != null) return k ? "dim" : f.gap > 0 ? (i === f.gap || i === f.gap - 1 ? "compare" : "dim") : "active";
        return f.step && runAt(i).len >= 3 ? (f.step >= 4 ? "found" : "active") : f.step >= 3 ? "dim" : "idle";
      });
      if (f.step === 1) m.push(...grid("c", 170, "koliko puta", [["num", 50], ["COUNT(*)", 76]], f.totals.map((t) => ({ id: t.num, v: [t.num, t.n] })), (r) => (f.fake.includes(r.id) ? "compare" : "idle")));
      if (f.step >= 2) m.push(...grid("r", 170, "nizovi po redu", [["num", 50], ["dužina", 76]], f.runs.map((r) => ({ id: r.from, len: r.len, v: [r.num, r.len] })), (r) => (r.len >= 3 ? "active" : "idle")));
      if (f.step >= 3) m.push(...grid("t", 390, "počeci trojki", [["id", 60], ["num", 60]], f.triples.map((r) => ({ id: r.id, v: [r.id, r.num] })), () => "active"));
      if (f.step >= 4) m.push(...output(f.nums));
      return m;
    },
  };

  // ---------- 1. spoj ----------
  const join = {
    id: "spoj", tab: "1. Trostruki spoj", name: "Trostruki spoj po id-u", file: "self_join", technique: ["Self join"],
    title: "Traži redove sa id + 1 i id + 2", height: 320, time: "O(n log n)", space: "O(n)",
    lead: "Ista tabela se uzme triput. Uz svaki red se traži onaj sa sledećim <code>id</code>-om i onaj posle njega, i oba moraju da imaju isti broj.",
    pro: "Radi i bez prozorskih funkcija; uz ključ nad <code>id</code> susede nalazi bez uređivanja tabele", con: "Gleda vrednost <code>id</code>-a, a ne susedni red, pa jedna praznina prekine niz",
    why: [["Prednost", "Samo obični spojevi, pa radi i u MySQL-u 5.7."], ["Mana", "Na početnom primeru daje prazan rezultat, iako su četiri petice zaredom."]],
    article: [
      ["Ideja", `
        <p>${concept("samospajanje", "Samospajanje")} postavlja tri kopije tabele jednu do druge. ${code("a")} je početak trojke, ${code("b")} njen drugi, a ${code("c")} treći red. Uslovi u ${code("ON")} kažu gde se ti redovi nalaze i da nose isti broj. Ako oba postoje, spoj daje jedan red, a inače nijedan.</p>`],
      ["Kada je tačno", `
        <p>Ako ${code("id")} ide bez praznina, red sa ${code("id + 1")} je upravo sledeći red, pa spoj nalazi tačno sve početke trojki. Ako praznina postoji, spoj odgovara na drugo pitanje: ima li tri <i>uzastopne vrednosti</i> ${code("id")}-a sa istim brojem. Njemu ne promiče greška: upit radi šta piše, samo to nije ono što je pitano.</p>`],
      ["Gde se vidi razlika", `
        <p>U početnom primeru ne postoji red sa ${code("id = 7")}. Četiri petice imaju ${code("id")} 5, 6, 8 i 9. Nijedan red među njima nema i ${code("id + 1")} i ${code("id + 2")}, pa je rezultat prazan. Bez praznine, na primeru iz zadatka, rezultat je isti kao kod druga dva rešenja.</p>
        <p>Može da se popravi tako što se prvo svakom redu dodeli redni broj sa ${code("ROW_NUMBER")}, pa se spaja po njemu. Ali kad su prozorske funkcije već tu, ${code("LEAD")} radi isto kraće.</p>`],
      ["Složenost", `
        <p><b>Sa ključem nad ${code("id")}</b> svako traženje je silazak kroz indeks, O(log n), i ima ih najviše dva po redu: ukupno O(n log n). <b>Bez indeksa</b> naivna petlja bi za svaki red prošla celu tabelu, O(n²), ali baze to često izbegnu.</p>
        <p>Provereno u SQLite-u: sa ključem plan je ${code("SEARCH b USING INTEGER PRIMARY KEY")}, a bez njega SQLite sam pravi privremen indeks (${code("AUTOMATIC COVERING INDEX")}). Memorija O(n) je za ${code("DISTINCT")}, u najgorem slučaju.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljen uslov za ${code("c.num")}.</b> Tada prolazi i 5, 5, 7.</li>
        <li><b>Nije proširivo.</b> Za deset zaredom treba deset kopija tabele. Dužina niza je zapisana brojem spojeva.</li>
        <li><b>${code("DISTINCT")}</b> je i ovde potreban, jer duži niz daje više trojki.</li></ul>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length, at = new Map(rows.map((r) => [r.id, r]));
      if (!n) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "SELECT DISTINCT a.num" : "FROM Logs AS a"] }));
      const f = [{ rows, hits: [], hl: ["FROM Logs AS a", "JOIN Logs AS b", "JOIN Logs AS c"], say: `Tri kopije iste tabele: ${code("a")} je početak trojke, ${code("b")} i ${code("c")} su njeni nastavci. Veza među njima je isključivo vrednost ${code("id")}-a.` }];
      const hits = [], told = {};
      const once = (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; };
      const missing = (id) => (id > rows.at(-1).id ? once("end", `Red sa ${code(`id = ${id}`)} ne postoji, jer se tabela tu završava.`, `Reda sa ${code(`id = ${id}`)} nema: kraj tabele.`)
        : once("gap", `Reda sa ${code(`id = ${id}`)} <b>nema</b>: tu je praznina. Sledeći red postoji, ali ga ovaj uslov ne vidi.`, `I ovde smeta praznina: reda sa ${code(`id = ${id}`)} nema.`));
      rows.forEach((r, i) => {
        const b = at.get(r.id + 1), bOk = b?.num === r.num, c = bOk ? at.get(r.id + 2) : undefined, ok = bOk && c?.num === r.num;
        if (ok) hits.push({ id: r.id, num: r.num });
        const start = `Red ${r.id}, broj ${r.num}. `;
        const say = !b ? start + missing(r.id + 1)
          : !bOk ? start + once("num", `Red ${b.id} postoji, ali u njemu je ${b.num}. Drugi uslov ne prolazi, i treći red se ni ne traži.`, `U redu ${b.id} je ${b.num}, pa trojke nema.`)
            : !c ? start + `Red ${b.id} je isti. ` + missing(r.id + 2)
              : ok ? start + once("ok", `I red ${b.id} i red ${c.id} imaju isti broj. Trojka je nađena, pa spoj daje jedan red.`, `Opet trojka, pa se ${r.num} pojavljuje još jednom.`) : start + `Red ${b.id} je isti, ali u redu ${c.id} je ${c.num}. Dva zaredom nisu dovoljna.`;
        f.push({ rows, i, b, bOk, c, ok, hits: [...hits], say, hl: [!b ? "ON b.id = a.id + 1" : !bOk ? "AND b.num = a.num" : !c ? "ON c.id = a.id + 2" : "AND c.num = a.num"] });
      });
      const nums = uniq(hits.map((h) => h.num)), right = reference(input).map((a) => a.ConsecutiveNums), lost = right.filter((v) => !nums.includes(v));
      f.push({ rows, hits: [...hits], nums, lost, answer: asRows(nums), hl: ["SELECT DISTINCT a.num"], say: lost.length ? `Rezultat je ${nums.length ? list(nums) : "prazan"}, a nedostaje ${list(lost)}. Ti redovi jesu zaredom, samo im ${code("id")} nije. Ako se traže susedni redovi, ovaj upit greši, i to bez ikakve poruke.` : nums.length ? `${code("DISTINCT")} ostavlja svaki broj jednom: ${list(nums)}. Ovde je rezultat ispravan.` : "Nijedna trojka nije nađena, i stvarno je nema. Rezultat je prazan." });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const m = [], X = [16, 150, 284], cur = f.i == null ? null : f.rows[f.i], y = (r) => T + 43 + f.rows.indexOf(r) * RH;
      const target = [cur, f.b, f.c], good = [true, f.bOk, f.ok];
      ["a", "b", "c"].forEach((name, t) => m.push(...logs(name, X[t], `Logs AS ${name}`, f.rows, (r) => (f.lost?.includes(r.num) && !t ? "compare" : !cur ? "idle" : r === target[t] ? (f.ok ? "found" : !t ? "active" : good[t] ? "found" : "compare") : "dim"))));
      if (f.b) m.push(mark.link("ab", 114, y(cur), 147, y(f.b), { arrow: true, state: f.bOk ? "found" : "compare" }));
      if (f.c) m.push(mark.link("bc", 248, y(f.b), 281, y(f.c), { arrow: true, state: f.ok ? "found" : "compare" }));
      if (cur) {
        const cell = (key, yy, r, ok, skip) => mark.cell(key, 420, yy, 150, 36, skip ? "ne traži se" : !r ? "nema ga" : `num ${r.num}: ${ok ? "isti" : "drugi"}`, { size: 14, state: skip ? "ghost" : ok ? "found" : "compare" });
        m.push(label("lb", 420, 56, `b: traži se id ${cur.id + 1}`), cell("vb", 64, f.b, f.bOk, false), label("lc", 420, 134, `c: traži se id ${cur.id + 2}`), cell("vc", 142, f.c, f.ok, !f.bOk));
      }
      m.push(...(f.nums ? output(f.nums) : grid("h", 600, "nađene trojke", [["a.num", 90]], f.hits.map((h) => ({ id: h.id, v: [h.num] })), (r) => (r.id === cur?.id ? "found" : "seen"))));
      return m;
    },
  };

  // ---------- 2. LEAD ----------
  const lead = {
    id: "prozor", tab: "2. LEAD", name: "LEAD", file: "lead_window", best: true, technique: ["Window function", "Adjacent rows"],
    title: "Dovedi dva sledeća broja u isti red", height: 320, time: "O(n log n)", space: "O(n)",
    lead: "<code>LEAD</code> svakom redu dopiše broj iz reda koji sledi po <code>id</code>-u. Kad su tri broja u istom redu, ostaje običan uslov u <code>WHERE</code>.",
    pro: "Gleda susedne redove, pa praznine u <code>id</code>-u ne smetaju; jedno uređivanje", con: "Dužina niza je upisana u upit: za pet zaredom trebaju četiri kolone",
    why: [["Prednost", "Tačno je i sa prazninama, a tabela se uređuje samo jednom."], ["Mana", "Kaže samo da niz postoji, a ne i koliko je dug."]],
    article: [
      ["Ideja", `
        <p>${code("WHERE")} vidi samo jedan red, a pitanje je o tri. ${concept("susedni-redovi", "LEAD")} rešava baš to: ${code("LEAD(num, 1)")} donosi vrednost iz sledećeg reda, a ${code("LEAD(num, 2)")} iz onog posle njega. Koji je red sledeći, određuje ${code("OVER (ORDER BY id)")}. Vrednost ${code("id")}-a se koristi samo za poredak, a ne za računanje, i zato praznine ništa ne menjaju.</p>`],
      ["Zašto je tačno", `
        <p>Red prolazi uslov tačno kad je početak trojke. Svaki niz dug k, gde je k bar 3, ima k − 2 takva početka, dakle bar jedan, pa nijedan broj ne promakne. Niz kraći od tri nema nijedan, pa ništa suvišno ne prođe. ${code("DISTINCT")} zatim više početaka istog broja svede na jedan red.</p>
        <p>Poslednja dva reda nemaju oba suseda, i tu je ${code("LEAD")} jednak ${code("NULL")}. Poređenje sa ${concept("null-u-sql", "NULL-om")} nije tačno, pa ih ${code("WHERE")} izbaci i bez posebnog uslova.</p>`],
      ["Zašto WITH", `
        <p>Prozorske funkcije se računaju <i>posle</i> ${code("WHERE")}. Zato ${code("WHERE num = LEAD(num, 1) OVER (...)")} nije dozvoljeno. Kolone se prvo izračunaju u imenovanom međurezultatu ${code("neighbours")}, pa se uslov piše nad njim. ${code("WITH")} postoji od MySQL-a 8, kao i prozorske funkcije. Običan podupit u ${code("FROM")} radi isto.</p>`],
      ["Složenost", `
        <p><b>Sa ključem nad ${code("id")}</b>, kakav zadatak i daje, redovi mogu da se čitaju već poređani, pa je prozor jedan prolaz. <b>Bez njega</b> treba uređivanje, O(n log n). Obe kolone koriste isti ${code("OVER")}, pa se uređuje jednom.</p>
        <p>Provereno u SQLite-u sa ${code("EXPLAIN QUERY PLAN")}: sa ključem u planu nema uređivanja za prozor, nego samo ${code("SCAN Logs")}. Pomoćno stablo ostaje za ${code("DISTINCT")}. Bez ključa postoji jedno uređivanje. MySQL može da izabere drugačije.</p>`],
      ["Zamke", `
        <ul><li><b>Ako su važne baš uzastopne vrednosti id-a</b>, na primer dani bez propusta, dodaj kolonu ${code("LEAD(id, 2) OVER (ORDER BY id) AS id2")} i uslov ${code("id2 = id + 2")}. Pitanje je tada drugo, pa je i odgovor drugi.</li>
        <li><b>${code("LAG")} umesto ${code("LEAD")}</b> gleda unazad i daje isti rezultat: red je tada kraj trojke, a ne početak. Ne mešaj ih u istom upitu bez razloga.</li>
        <li><b>${code("NULL")} u samoj koloni num</b> nikad ne prolazi, pa tri ${code("NULL")}-a zaredom ne bi bila nađena. Zadatak takve redove ne pominje.</li></ul>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length;
      if (!n) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "SELECT DISTINCT num" : "FROM Logs"] }));
      const f = [{ rows, upTo: 0, hl: ["FROM Logs"], say: `Redovi se uzimaju po ${code("id")}-u. Svaki će dobiti dve nove kolone, sa brojevima iz naredna dva reda.` }];
      const next = rows.map((_, i) => [rows[i + 1]?.num ?? null, rows[i + 2]?.num ?? null]), ok = rows.map((r, i) => next[i][0] === r.num && next[i][1] === r.num), told = {};
      const once = (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; };
      rows.forEach((r, i) => {
        const [p, q] = next[i], jump = [1, 2].find((d) => rows[i + d] && rows[i + d].id !== r.id + d);
        const gap = jump ? ` ${once("gap", `${code("LEAD")} gleda redove, a ne vrednosti ${code("id")}-a, pa praznina pre reda ${rows[i + jump].id} ne smeta.`, "")}` : "";
        const say = ok[i] ? once("ok", `Red ${r.id}: sledeća dva su ${p} i ${q}, isti kao ${r.num}. Ovo je početak trojke.`, `Red ${r.id}: opet tri ista broja. Broj ${r.num} će se pojaviti još jednom.`)
          : q === null ? once("null", `Red ${r.id} nema dva naredna reda, pa je ${p === null ? "u obe kolone" : "u drugoj koloni"} ${code("NULL")}. Poređenje sa ${code("NULL")} nije tačno, i red ne prolazi.`, `Red ${r.id}: iza njega ${p === null ? "nema nijednog reda" : "je samo jedan red"}, pa ne može da počne trojku.`)
            : i === 0 ? `Red ${r.id}: u ${code("next1")} ide ${p}, iz sledećeg reda, a u ${code("next2")} ide ${q}, iz reda posle njega. Sada su sva tri broja u istom redu i mogu da se porede. Nisu jednaki.` : `Red ${r.id}, broj ${r.num}: sledeća dva su ${p} i ${q}. ${p === r.num ? "Samo prvi je isti." : q === r.num ? "Drugi jeste isti, ali je između njih drugačiji broj." : "Nijedan nije isti."}`;
        f.push({ rows, next, i, upTo: i + 1, ok, hl: ["AS next1", "AS next2"], say: say + gap.trimEnd() });
      });
      const hits = rows.filter((_, i) => ok[i]), nums = uniq(hits.map((h) => h.num));
      f.push({ rows, next, upTo: n, ok, hits, hl: ["WHERE num = next1", "AND num = next2"], say: hits.length ? `${code("WHERE")} ostavlja redove u kojima su sva tri broja ista. ${hits.length === 1 ? "Takav je jedan." : `Takvih redova je ${hits.length}${hits.length > nums.length ? ", a neki broj se ponavlja, jer duži niz ima više početaka" : ""}.`}` : `${code("WHERE")} ne propušta nijedan red: nigde nisu tri ista broja zaredom.` });
      f.push({ rows, next, upTo: n, ok, hits, nums, answer: agree(input, nums), hl: ["SELECT DISTINCT num"], say: nums.length ? `${code("DISTINCT")} svaki broj ostavlja jednom: ${list(nums)}.` : "Nema šta da se navede, pa je rezultat prazan." });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const m = logs("l", 16, "Logs", f.rows, (_, k, i) => (f.hits ? (f.ok[i] ? "found" : "dim") : i === f.i ? "active" : k && (i === f.i + 1 || i === f.i + 2) ? "compare" : "idle"));
      m.push(...grid("n", 160, "neighbours", [["next1", 64], ["next2", 64], ["isti?", 64]], f.rows.map((r, i) => ({ id: r.id, v: i < f.upTo ? [...f.next[i], f.ok[i] ? "da" : "ne"] : [undefined, undefined, undefined] })),
        (_, k, i) => (f.hits ? (f.ok[i] ? "found" : "dim") : i === f.i ? (k === 2 ? (f.ok[i] ? "found" : "active") : "compare") : "seen")));
      if (f.hits) m.push(...grid("w", 420, "posle WHERE", [["num", 90]], f.hits.map((h) => ({ id: h.id, v: [h.num] })), () => (f.nums ? "seen" : "found")));
      if (f.nums) m.push(...output(f.nums));
      return m;
    },
  };

  // ---------- 3. ostrva ----------
  const islands = {
    id: "ostrva", tab: "3. Ostrva", name: "Ostrva: razlika dva redna broja", file: "islands", technique: ["Window function", "Grouping consecutive runs", "GROUP BY and aggregates"],
    title: "Svakom nizu daj oznaku, pa ih prebroj", height: 320, time: "O(n log n)", space: "O(n)",
    lead: "Redni broj u celoj tabeli minus redni broj među istim brojevima. Ta razlika stoji dok niz traje, pa zajedno sa brojem služi kao ime niza.",
    pro: "Ista za svaku dužinu: menja se samo broj 3; daje i dužinu niza", con: "Dva različita prozora i grupisanje; ideja se teže prepoznaje kad se upit čita",
    why: [["Prednost", "Za sto zaredom se promeni jedan broj, a uz niz se lako dobiju i dužina, početak i kraj."], ["Mana", "Dva različita redosleda, pa i više uređivanja nego kod LEAD."]],
    article: [
      ["Ideja", `
        <p>${code("GROUP BY")} ume da skupi redove koji imaju zajedničku oznaku, ali oznake „isti neprekidan niz“ u tabeli nema. Ovo rešenje je napravi. ${code("place")} je redni broj reda u celoj tabeli, a ${code("nth")} kaže koji put se pojavljuje baš ovaj ${code("num")}. Njihova razlika je oznaka. Postupak je poznat kao <i>gaps and islands</i>: ostrva su nizovi, a praznine ono između njih. To je ${concept("grupisanje-uzastopnih", "grupisanje uzastopnih")}, izvedeno u bazi.</p>`],
      ["Zašto je razlika stalna, i kad se menja", `
        <p>Pogledaj šta razlika broji. Do reda na mestu ${code("place")} ima ukupno toliko redova, a od njih ${code("nth")} nosi isti broj. Razlika je, dakle, <b>broj redova iznad koji nose neki drugi broj</b>.</p>
        <ul><li><b>Unutar niza</b> se između dva reda ne pojavljuje drugi broj, pa je razlika ista.</li>
        <li><b>Posle prekida</b> je bar jedan drugi broj ušao između, pa je razlika veća. Pošto nikad ne opada, stara vrednost se za isti broj više ne vraća.</li></ul>
        <p>Zato za jedan ${code("num")} ista razlika znači isti niz, i obrnuto.</p>`],
      ["Zašto mora i num", `
        <p>Dva <i>različita</i> broja mogu da imaju istu razliku. U početnom primeru je razlika 1 i kod petice u redu 2 i kod sedmica u redovima 3 i 4. Grupisano samo po razlici, to su tri reda u jednoj grupi, i uslov bi ih pustio, iako nijedan od ta dva broja tu nema tri zaredom. Par ${code("(num, razlika)")} to razdvaja.</p>`],
      ["Složenost", `
        <p>Jedan prozor traži redosled po ${code("id")}, a drugi po ${code("num")}, pa po ${code("id")}. To su dva različita redosleda i jedno grupisanje, svako najviše O(n log n). ${code("LEAD")} ima samo prvi.</p>
        <p>Provereno u SQLite-u: sa ključem nad ${code("id")} plan i dalje ima uređivanje za oba prozora i za ${code("GROUP BY")}. Sa indeksom nad ${code("(num, id)")} jedno uređivanje za prozor nestaje. Druge baze mogu da urade bolje ili lošije.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled oduzimanja.</b> ${code("place - nth")} nikad nije negativno. U MySQL-u 8 je ${code("ROW_NUMBER")} broj bez znaka, pa bi ${code("nth - place")} javilo grešku, umesto da da negativan broj. (Ovo je navedeno po sećanju; u MySQL-u ovde nije puštano.)</li>
        <li><b>${code("id - nth")} umesto ${code("place - nth")}</b> je kraće i često se viđa, ali opet zavisi od praznina u ${code("id")}-u: svaka praznina bi prekinula niz.</li>
        <li><b>${code("DISTINCT")}</b> treba i ovde. Duži niz je sada jedna grupa, ali isti broj može da ima dva dugačka niza.</li></ul>`],
      ["Kada je ovo bolji izbor", `
        <p>Kad dužina nije mala i unapred poznata, ili kad se traži više od „da ili ne“: koliko je niz trajao, kad je počeo i kad se završio. Tada se u ${code("SELECT")} dodaju ${code("COUNT(*)")}, ${code("MIN(id)")} i ${code("MAX(id)")}, a ostatak upita ostaje isti.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length;
      if (!n) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "SELECT DISTINCT num" : "FROM Logs"] }));
      const nth = rows.map((r, i) => rows.slice(0, i + 1).filter((x) => x.num === r.num).length), diff = nth.map((k, i) => i + 1 - k);
      const base = { rows, nth, diff }, told = {};
      const once = (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; };
      const f = [
        { ...base, upTo: 0, hl: ["FROM Logs"], say: `Cilj je da svaki neprekidan niz dobije svoju oznaku, pa da ${code("GROUP BY")} uradi ostalo. Oznaka se pravi od dva redna broja.` },
        { ...base, upTo: 0, place: true, hl: ["AS place,"], say: `${code("place")} broji redove po ${code("id")}-u, bez preskakanja. Praznine u ${code("id")}-u ovde nestaju, jer se dalje koristi samo ${code("place")}.` },
      ];
      rows.forEach((r, i) => {
        const d = diff[i], prev = rows.slice(0, i).findLastIndex((x) => x.num === r.num);
        const say = prev < 0 ? (i ? `Broj ${r.num} se javlja prvi put, pa je ${code("nth")} 1. Razlika ${i + 1} − 1 = ${d} je broj redova iznad koji nose drugi broj.` : `Prvi red: ${code("place")} je 1, a ${code("nth")} je takođe 1, jer se broj ${r.num} javlja prvi put. Razlika je 0.`)
          : prev === i - 1 ? once("run", `Opet ${r.num}, odmah ispod prethodnog. Oba redna broja su porasla za 1, pa je razlika ostala ${d}. Tako se vidi da niz traje.`, `Opet ${r.num}: razlika je i dalje ${d}.`)
            : once("back", `Broj ${r.num} se vraća, ali posle prekida. Dok su prolazili drugi brojevi, ${code("place")} je rastao, a ${code("nth")} za ${r.num} je stajao. Razlika je zato skočila sa ${diff[prev]} na ${d}, i ovo je nov niz.`, `I ${r.num} se vraća posle prekida: razlika raste sa ${diff[prev]} na ${d}.`);
        f.push({ ...base, i, prev, upTo: i + 1, place: true, hl: ["AS nth"], say });
      });
      const groups = [];
      rows.forEach((r, i) => { const g = groups.find((x) => x.num === r.num && x.diff === diff[i]); if (g) g.len++; else groups.push({ id: `${r.num}_${diff[i]}`, num: r.num, diff: diff[i], len: 1 }); });
      const done = { ...base, upTo: n, place: true, groups };
      f.push({ ...done, hl: ["GROUP BY num, place - nth"], say: `Par (${code("num")}, razlika) je ime niza. Grupa ima ${groups.length}, po jedna za svaki neprekidan niz, i ${code("COUNT(*)")} je njegova dužina.` });
      const mixed = uniq(diff).map((d) => groups.filter((g) => g.diff === d)).filter((g) => g.length > 1).sort((a, b) => b.reduce((s, x) => s + x.len, 0) - a.reduce((s, x) => s + x.len, 0))[0];
      if (mixed) {
        const total = mixed.reduce((s, x) => s + x.len, 0);
        f.push({ ...done, mixed: mixed[0].diff, hl: ["GROUP BY num, place - nth"], say: `Zašto ne samo razlika? Vrednost ${mixed[0].diff} imaju i brojevi ${list(mixed.map((g) => g.num))}. Bez ${code("num")} bi se spojili u jednu grupu od ${rowsWord(total)}${total >= 3 && mixed.every((g) => g.len < 3) ? ", i uslov bi pustio trojku koja ne postoji" : ""}.` });
      }
      const long = groups.filter((g) => g.len >= 3), nums = uniq(long.map((g) => g.num));
      f.push({ ...done, final: true, nums, answer: agree(input, nums), hl: ["HAVING COUNT(*) >= 3;", "SELECT DISTINCT num"], say: long.length ? `${code("HAVING")} ostavlja grupe od bar tri reda, pa je odgovor ${list(nums)}. Za pet zaredom bi se promenio samo taj broj, a ${code("LEAD")} bi tražio još dve kolone.` : `Nijedna grupa nema tri reda, pa ${code("HAVING")} ne pušta nijednu i rezultat je prazan.` });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const bad = (d) => f.mixed != null && d === f.mixed;
      const long = (i) => f.groups.find((g) => g.num === f.rows[i].num && g.diff === f.diff[i]).len >= 3;
      const cols = [...IN, ...(f.place ? [["place", 60], ["nth", 60], ["razlika", 70]] : [])];
      const m = grid("l", 16, f.place ? "numbered" : "Logs", cols, f.rows.map((r, i) => ({ id: r.id, v: [r.id, r.num, ...(f.place ? [i + 1, ...(i < f.upTo ? [f.nth[i], f.diff[i]] : [undefined, undefined])] : [])] })), (_, k, i) => {
        if (f.mixed != null) return bad(f.diff[i]) ? "compare" : "dim";
        if (f.final) return long(i) ? "found" : "dim";
        if (i === f.i) return k === 4 ? "found" : "active";
        return i === f.prev && k ? "compare" : k === 2 && f.upTo === 0 ? "active" : "idle";
      });
      if (f.groups) m.push(...grid("g", 360, "grupe", [["num", 50], ["razlika", 70], ["COUNT(*)", 76]], f.groups.map((g) => ({ id: g.id, g, v: [g.num, g.diff, g.len] })), (r) => (f.mixed != null ? (bad(r.g.diff) ? "compare" : "dim") : f.final ? (r.g.len >= 3 ? "found" : "dim") : "active")));
      if (f.final) m.push(...output(f.nums));
      return m;
    },
  };

  LC.start({
    number: 180, title: "Consecutive Numbers", difficulty: "Srednje", url: "https://leetcode.com/problems/consecutive-numbers/", strict: true,
    meta: {
      date: "2026-12-19",
      card: "najduzi-deo",
      summary: "Nađi brojeve koji u dnevniku stoje bar tri reda zaredom, gledano po id-u.",
      topics: ["Databases"],
      techniques: ["Adjacent rows", "Window function", "Self join", "Grouping consecutive runs", "GROUP BY and aggregates"],
      structures: ["Relational table"],
      rust: [],
    },
    input: {
      fields: [{ id: "tabele", label: "tabele", size: 70 }],
      presets: [
        { label: "Četiri petice, praznina u id", values: { tabele: "Logs: 1 7 | 2 5 | 3 7 | 4 7 | 5 5 | 6 5 | 8 5 | 9 5" } },
        { label: "Primer iz zadatka", values: { tabele: "Logs: 1 1 | 2 1 | 3 1 | 4 2 | 5 1 | 6 2 | 7 2" } },
        { label: "Isti broj, dva duga niza", values: { tabele: "Logs: 1 4 | 2 4 | 3 4 | 4 9 | 5 4 | 6 4 | 7 4" } },
        { label: "Tri puta, ali ne zaredom", values: { tabele: "Logs: 1 3 | 2 3 | 3 8 | 4 3 | 5 8" } },
        { label: "Dva reda", values: { tabele: "Logs: 1 6 | 2 6" } },
        { label: "Prazna tabela", values: { tabele: "Logs:" } },
      ],
      parse({ tabele }) {
        const tables = sql.parse(tabele, schema), rows = tables.Logs;
        if (rows.length > 8) throw new Error("Za prikaz najviše 8 redova.");
        for (const [id, num] of rows) if (id == null || num == null || id < 1 || id > 999 || num < 0 || num > 999) throw new Error("id je od 1 do 999, a num ceo broj od 0 do 999.");
        if (new Set(rows.map((r) => r[0])).size < rows.length) throw new Error("id je ključ tabele, pa ne sme da se ponovi.");
        return { tables };
      },
      random(rnd) {
        const n = Math.floor(rnd() * 9), kinds = 1 + Math.floor(rnd() * 3), gaps = rnd() < 0.5;
        let id = 0;
        return { tables: { Logs: Array.from({ length: n }, () => [(id += gaps && rnd() < 0.25 ? 2 : 1), 1 + Math.floor(rnd() * kinds)]) } };
      },
      // Spoj namerno odgovara na pitanje o vrednostima id-a, pa sa prazninama sme da se razlikuje.
      // Za ostala dva rešenja slaganje sa uzorom proverava `agree`.
      valid: (input, answer) => same(answer, reference(input)) || same(answer, byId(input)),
    },
    sql: { tables: schema, ordered: false },
    scenes: [task, join, lead, islands],
    compare: {
      verdictTitle: "Izabrano: LEAD",
      verdict: () => `<p>${code("LEAD")} gleda susedne <i>redove</i>, pa je tačan i kad u ${code("id")}-u ima praznina. Trostruki spoj tada gubi nizove. Ostrva su jednako tačna i iste složenosti, ali traže dva različita redosleda i grupisanje, a za niz od tri reda time se ništa ne dobija.</p>
        <ul><li><b>Gde izabrano gubi:</b> kad je dužina velika ili se zadaje spolja. Za deset zaredom treba devet kolona, a kod ostrva se menja jedan broj.</li>
        <li><b>I gde još:</b> kad treba i dužina niza, njegov početak ili kraj. ${code("LEAD")} to ne daje.</li>
        <li><b>I u starom MySQL-u:</b> verzija 5.7 nema ni prozorske funkcije ni ${code("WITH")}. Tu ostaje spoj, uz proveru da praznina nema.</li>
        <li><b>Brzina nije merena.</b> Planovi su pogledani samo u SQLite-u.</li></ul>`,
      article: [
        ["Razlike na jednom mestu", `
          <table><thead><tr><th></th><th>trostruki spoj</th><th>LEAD</th><th>ostrva</th></tr></thead><tbody>
          <tr><td>šta je „sledeći“</td><td>${code("id")} veći za jedan</td><td>sledeći red</td><td>sledeći red</td></tr>
          <tr><td>5, 5, 5, 5 sa prazninom u sredini</td><td>ništa</td><td>5</td><td>5</td></tr>
          <tr><td>k zaredom</td><td>k kopija tabele</td><td>k − 1 kolona</td><td>promeni se jedan broj</td></tr>
          <tr><td>dužina niza</td><td>ne</td><td>ne</td><td>da</td></tr>
          <tr><td>redosledi koje baza pravi</td><td>nijedan, uz ključ</td><td>po ${code("id")}</td><td>po ${code("id")}, i po ${code("num, id")}</td></tr></tbody></table>`],
        ["Iz stvarnog sveta", `
          <p>Isto pitanje postavljaju nadzor i izveštaji: tri neuspele prijave zaredom, pet merenja zaredom iznad praga, koliko dana je server bio nedostupan. Za prvo je dovoljan ${code("LEAD")}. Za poslednje trebaju ostrva, jer se traži trajanje. A kod dana uvek pitaj i za praznine: dva susedna <i>zapisa</i> ne moraju da budu dva susedna <i>dana</i>.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Podupiti po redu.</b> ${code("WHERE num = (SELECT ... id + 1) AND num = (SELECT ... id + 2)")} je trostruki spoj drugačije zapisan, sa istom slabošću prema prazninama.</li>
          <li><b>${code("LAG")} i zbir prekida.</b> Red koji se razlikuje od prethodnog dobije 1, ostali 0, pa je tekući zbir tih jedinica oznaka niza. To je drugi put do istih ostrva. Zgodniji je kad uslov prekida nije samo „drugi broj“, nego i „prošlo je više od sat vremena“.</li>
          <li><b>Promenljive u upitu</b> (${code("@prev := num")}) su stari način u MySQL-u. Oslanjaju se na redosled izvršavanja koji nije obećan, i ta upotreba je zastarela.</li></ul>`],
      ],
    },
  });
})();
