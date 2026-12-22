// Nth Highest Salary: kadrovi i crtanje. Motor i oznake su u shared/lc.js, upite proverava scripts/dev/sql_check.mjs.
(() => {
  const { mark, sql, diagram, esc } = LC;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const schema = { Employee: [["id", "int"], ["salary", "int"]] };

  // ---------- raspored ----------
  const RH = 28, TOP = 24;
  const rowY = (i) => TOP + 26 + i * RH;
  const caption = (t, y) => [mark.text("cap", 380, y, t, { anchor: "middle", cls: "strong", size: 16 })];
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const cell = (key, x, y, w, t, state) => mark.cell(key, x, y, w, 25, t === null ? "NULL" : String(t), { size: 13, state: state ?? "idle" });
  const staff = (rows, state, x = 16) => [label("et", x, TOP, "Employee"), label("eh0", x + 23, TOP + 19, "id", { size: 12, anchor: "middle" }), label("eh1", x + 91, TOP + 19, "salary", { size: 12, anchor: "middle" }),
    ...rows.flatMap(([id, s], i) => [cell(`e${i}a`, x, rowY(i), 46, id, state(i)), cell(`e${i}b`, x + 50, rowY(i), 82, s, state(i))])];

  // ---------- račun ----------
  const distinct = (rows) => [...new Set(rows.map((r) => r[1]))].sort((a, b) => b - a);
  const sorted = (rows) => rows.map((r, i) => [r[1], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  const answerOf = ({ tables, n }) => distinct(tables.Employee)[n - 1] ?? null;
  const wrap = (v) => [{ getNthHighestSalary: v }];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti upit, a mesto stiže kao parametar", height: 330,
    lead: "Treba napisati funkciju koja za zadato N vraća N-tu najveću <b>različitu</b> platu, a <code>NULL</code> kad toliko različitih plata nema.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Tabela je ista kao u <a href="../leetcode_0176_second_highest_salary/index.html">zadatku 176</a>: <code>id</code> i <code>salary</code>. Novo je to što mesto nije uvek drugo, nego stiže kao broj N. Ne piše se gotov upit, nego telo funkcije <code>getNthHighestSalary(N)</code>, koja vraća jedan broj ili <code>NULL</code>.</p>
        <p>Za plate 300, 200, 300, 100, 200: N = 1 daje 300, N = 2 daje 200, N = 3 daje 100, a N = 4 daje <code>NULL</code>.</p>`],
      ["Šta se menja u odnosu na N = 2", `
        <p>Najbolje rešenje zadatka 176, <code>MAX</code> ispod <code>MAX</code>, ovde otpada. Dubina ugnežđivanja bi morala da zavisi od N, a upit ima onoliko zagrada koliko je napisano. Ostaju načini kod kojih je N samo <b>broj</b>: koliko preskočiti, koje mesto uzeti, ili koliko većih mora da postoji.</p>`],
      ["Kako izgleda na LeetCode-u", `
        <p>Sajt daje omotač, a rešenje ide u njega:</p>
        <pre>CREATE FUNCTION getNthHighestSalary(N INT) RETURNS INT
BEGIN
  SET N = N - 1;
  RETURN (
    SELECT DISTINCT salary
    FROM Employee
    ORDER BY salary DESC
    LIMIT 1 OFFSET N
  );
END</pre>
        <p>Ovo je prvo rešenje sa ove stranice, u obliku za sajt. SQLite nema funkcije pisane u SQL-u, pa se ovde proverava samo upit, a <code>:n</code> i <code>:skip</code> su mesta u koja naš alat pre izvršavanja upiše brojeve. Dugme za kopiranje zato daje upit sa tim oznakama, i na sajtu ga treba staviti u <code>RETURN ( ... );</code> i oznake zameniti sa <code>N</code>.</p>`],
      ["Zamke", `
        <ul><li><b>N-ti red nije N-ta plata</b>, čim se neka plata ponovi.</li>
        <li><b>Odbrojavanje.</b> Za N-to mesto se preskače N − 1, ne N.</li>
        <li><b>N je veće od broja različitih plata.</b> Odgovor je <code>NULL</code>, a ne najmanja plata i ne greška. U primeru ima pet zaposlenih, a samo tri različite plate.</li>
        <li><b>N manje od 1</b> se u zadatku, koliko se sećamo, ne pominje. Ovde se ne prima.</li></ul>`],
      ["Tri načina", `
        <ol><li><b>Poređaj i preskoči N − 1:</b> <code>LIMIT 1 OFFSET</code>.</li>
        <li><b>DENSE_RANK:</b> svaka plata je stepenica, a traži se N-ta odozgo.</li>
        <li><b>Prebroj veće:</b> za svaku platu se pita koliko različitih plata je iznad nje. Ništa se ne uređuje.</li></ol>
        <p>Tekst zadatka je pisan po sećanju, i rešenja nisu slata na sajt.</p>`],
    ],
    frames(input) {
      const rows = input.tables.Employee, s = sorted(rows), d = distinct(rows), N = input.n, ans = answerOf(input), f = [];
      f.push({ known: 0, say: `Zaposlenih: ${rows.length}, a traži se mesto N = ${code(N)}. Za drugo N odgovor bi bio drugi, pa upit mora da radi za svako.`, cap: `N = ${N}` });
      f.push({ known: 0, rows: true, say: s.length < N ? `Prvi pokušaj: poređaj i uzmi red broj ${N}. Toliko redova nema.` : s[N - 1][0] === ans ? `Prvi pokušaj: poređaj i uzmi red broj ${N}. Daje ${code(ans)}, i ovde je to slučajno tačno.` : `Prvi pokušaj: poređaj i uzmi red broj ${N}. Daje ${code(s[N - 1][0])}, a to je pogrešno: iznad njega su jednake plate zauzele više mesta.`, cap: s.length < N ? `red broj ${N} ne postoji` : `red broj ${N}: ${s[N - 1][0]}` });
      d.forEach((v, k) => f.push({ known: k + 1, say: k === 0 ? `Mesta se broje po <b>različitim</b> platama. Mesto 1 je najveća, ${code(v)}, i pripada svima koji je primaju: ${rows.filter((r) => r[1] === v).length}.` : `Mesto ${k + 1} je prva manja plata, ${code(v)}.`, cap: `mesto ${k + 1}: ${v}` }));
      f.push({ known: d.length, end: true, say: `${d.length ? `Posle mesta ${d.length} plata više nema.` : "U praznoj tabeli nema nijedne plate."} Za N = ${d.length + 1} i za sve veće odgovor je <code>NULL</code>, iako zaposlenih ima ${rows.length}.`, cap: `od mesta ${d.length + 1} nadalje: NULL` });
      f.push({ known: d.length, end: true, done: true, answer: wrap(ans), say: ans === null ? `Traži se N = ${N}, a različitih plata je ${d.length}. Odgovor je <code>NULL</code>.` : `Traži se N = ${N}, pa je odgovor ${code(ans)}. Upit treba da pronađe samo taj red, bez pravljenja cele tabele.`, cap: `odgovor za N = ${N}: ${ans ?? "NULL"}` });
      return f;
    },
    draw(f, input) {
      const rows = input.tables.Employee, d = distinct(rows), m = staff(rows, (i) => (f.known && rows[i][1] === d[f.known - 1] && !f.end ? "active" : "idle"));
      if (f.rows) {
        m.push(label("lt", 260, TOP, "poređani redovi"));
        sorted(rows).forEach(([v, i], k) => m.push(mark.text(`no${k}`, 250, rowY(k) + 18, `${k + 1}.`, { anchor: "end", size: 14 }), cell(`s${i}`, 260, rowY(k), 100, v, k === input.n - 1 ? (v === answerOf(input) ? "active" : "compare") : "idle")));
      }
      if (f.known || f.end) {
        m.push(label("nt", 470, TOP, "N"), label("at", 530, TOP, "odgovor"));
        for (let k = 0; k < f.known; k++) { const st = f.done ? (k === input.n - 1 ? "found" : "dim") : k === f.known - 1 && !f.end ? "active" : "seen"; m.push(cell(`n${k}`, 470, rowY(k) - 12, 50, k + 1, st), cell(`a${k}`, 530, rowY(k) - 12, 110, d[k], st)); }
        if (f.end) { const st = f.done ? (input.n > d.length ? "found" : "dim") : "active"; m.push(cell("nx", 470, rowY(f.known) - 12, 50, `${d.length + 1}+`, st), cell("ax", 530, rowY(f.known) - 12, 110, null, st)); }
      }
      return [...m, ...caption(f.cap, 316)];
    },
  };

  // ---------- 1. preskoči N − 1 ----------
  const SX = (i) => 16 + i * 80;
  const skip = {
    id: "preskoci", tab: "1. Preskoči N − 1", name: "DISTINCT i OFFSET", file: "distinct_offset", best: true, technique: ["NULL in SQL", "Subquery", "Sorting"],
    title: "Različite plate od najveće, pa N − 1 preskakanja", height: 370,
    time: "O(n log n)", space: "O(n)",
    lead: "Parametar ulazi u upit samo kao broj preskakanja. Sve ostalo je isto za svako N.",
    pro: "Najkraće, radi i u starom MySQL-u, a sa indeksom čita samo početak spiska", con: "<code>OFFSET</code> u MySQL-u ne prima račun, pa N − 1 mora da se izračuna pre upita",
    why: [["Prednost", "Sa indeksom na <code>salary</code> stane posle N različitih plata, ma koliko zaposlenih bilo."], ["Mana", "Bez indeksa uredi sve različite plate da bi uzeo jednu."]],
    article: [
      ["Ideja", `
        <p>Na N-tom mestu je ona plata pred kojom je N − 1 različitih. U spisku bez ponavljanja, uređenom od najveće, to znači: preskoči N − 1 stavki i uzmi sledeću.</p>`],
      ["Zašto N − 1 ne stoji u upitu", `
        <p>Prirodno bi bilo napisati <code>LIMIT 1 OFFSET N - 1</code>. U MySQL-u to ne prolazi: iza <code>LIMIT</code> i <code>OFFSET</code> sme da stoji ceo broj, a u funkciji i parametar ili promenljiva, ali <b>ne i izraz</b>. Zato se prvo uradi <code>SET N = N - 1;</code>, pa <code>OFFSET N</code>. U upitu na ovoj stranici tu vrednost nosi <code>:skip</code>.</p>
        <p>SQLite izraz prima, pa se ta greška lokalno ne bi videla.</p>`],
      ["Zašto je tačno, i kad plata ponestane", `
        <p><code>DISTINCT</code> obezbeđuje da svaka preskočena stavka bude nova plata. Ako je različitih plata manje od N, preskakanje stigne do kraja spiska i nema šta da se uzme. Upit u zagradi koji ne nađe red vredi <code>NULL</code>, vidi ${concept("null-u-sql", "NULL u SQL-u")}.</p>
        <p>U funkciji na LeetCode-u spoljni <code>SELECT</code> nije potreban: <code>RETURN ( ... )</code> i sam traži jednu vrednost, pa je zagrada već na mestu vrednosti. Ovde, gde se upit pušta bez funkcije, tu ulogu ima spoljni <code>SELECT</code>.</p>`],
      ["Složenost", `
        <p>Bez indeksa: izdvajanje i uređivanje, najviše O(n log n) vremena i O(n) memorije. Baza sme da pamti samo N najvećih, jer joj <code>LIMIT</code> kaže koliko treba.</p>
        <p>Sa indeksom na <code>salary</code> spisak je već uređen. U SQLite-u 3.40 ovaj upit za N = 10 nad 100.000 različitih plata napravi 73 koraka virtuelne mašine, a bez indeksa 1,1 milion. Posao tada zavisi od N i od toga koliko se plate ponavljaju, a ne od veličine tabele.</p>`],
      ["Zamke", `
        <ul><li><b><code>OFFSET N</code> bez umanjenja</b> vraća sledeću platu, N + 1. Za N = 1 to je druga, i lako se primeti samo ako se taj slučaj isproba.</li>
        <li><b>Bez <code>DISTINCT</code></b> se preskaču zaposleni, a ne plate.</li>
        <li><b>Veliko preskakanje je skupo.</b> Preskočeni redovi se ipak čitaju. Isto važi za stranice u veb programu: strana 5.000 preko <code>OFFSET</code> čita i svih 4.999 pre nje.</li></ul>`],
    ],
    frames(input) {
      const rows = input.tables.Employee, d = distinct(rows), N = input.n, k = N - 1, ans = answerOf(input), f = [];
      f.push({ stage: 0, hl: ["-- Ovo je upit iz tela funkcije"], say: `Funkcija je pozvana sa N = ${code(N)}. Zadatak je isti kao za drugu platu, samo broj preskakanja više nije uvek jedan.`, cap: `poziv: getNthHighestSalary(${N})` });
      f.push({ stage: 1, hl: ["-- Ovo je upit iz tela funkcije"], say: `Pre upita se izračuna koliko treba preskočiti: ${code(`${N} - 1 = ${k}`)}. MySQL iza <code>OFFSET</code> ne prima račun, pa ovo mora da bude poseban korak.`, cap: `SET N = N - 1, dakle ${k}` });
      f.push({ stage: 2, hl: ["SELECT DISTINCT salary"], say: rows.length > d.length ? `<code>DISTINCT</code> ostavlja po jednu od svake plate. Ponovljenih je ${rows.length - d.length}, i da su ostale, trošile bi preskakanja.` : `<code>DISTINCT</code> ostavlja po jednu od svake plate. Ovde ponovljenih nema.`, cap: `različitih plata: ${d.length}` });
      f.push({ stage: 3, hl: ["ORDER BY salary DESC"], say: d.length > 1 ? "Spisak se uredi od najveće. Ispod svake plate je koliko ih je pred njom, a to je tačno broj preskakanja koji vodi do nje." : "Nema šta da se uređuje. Ispod plate bi pisalo koliko ih je pred njom.", cap: "ORDER BY salary DESC" });
      for (let i = 0; i < Math.min(k, d.length); i++) f.push({ stage: 3, at: i, skipped: i + 1, hl: ["LIMIT 1 OFFSET :skip"], say: `Preskače se ${code(d[i])}. ${k - i - 1 ? `Preostalo preskakanja: ${k - i - 1}.` : "To je bilo poslednje preskakanje."}`, cap: `preskočeno ${i + 1} od ${k}` });
      const gone = Math.min(k, d.length);
      if (ans === null) {
        f.push({ stage: 3, at: d.length, skipped: gone, over: true, hl: ["LIMIT 1 OFFSET :skip"], say: `Spisak je potrošen, a traži se još jedna stavka. Različitih plata je ${d.length}, a N je ${N}. Unutrašnji upit ne vraća nijedan red.`, cap: "nema šta da se uzme" });
        f.push({ stage: 3, at: d.length, skipped: gone, over: true, done: true, answer: wrap(null), hl: [") AS getNthHighestSalary"], say: "Zagrada koja ne nađe red vredi <code>NULL</code>, a spoljni <code>SELECT</code> od toga pravi jedan red. Najmanja plata <b>nije</b> odgovor, iako je poslednja u spisku.", cap: "odgovor: NULL" });
      } else {
        f.push({ stage: 3, at: k, skipped: gone, take: true, hl: ["LIMIT 1 OFFSET :skip"], say: `${k ? "Sledeća stavka je" : "Ništa se ne preskače. Prva stavka je"} ${code(ans)}, i <code>LIMIT 1</code> uzima samo nju.${d.length > N ? " Ostatak spiska se i ne gleda." : ""}`, cap: `uzeto: ${ans}` });
        f.push({ stage: 3, at: k, skipped: gone, take: true, done: true, answer: wrap(ans), hl: [") AS getNthHighestSalary"], say: `Vrednost zagrade je ${code(ans)}. Da je spisak bio kraći od N, vredela bi <code>NULL</code>.`, cap: `odgovor: ${ans}` });
      }
      return f;
    },
    draw(f, input) {
      const rows = input.tables.Employee, N = input.n, m = [label("t1", 16, TOP, "salary, redom iz tabele")];
      const first = rows.map((r, i) => rows.findIndex((x) => x[1] === r[1]) === i);
      rows.forEach(([, v], i) => m.push(mark.cell(`e${i}`, SX(i), 36, 76, 32, String(v), { size: 14, state: f.stage === 2 && !first[i] ? "compare" : f.stage >= 2 ? (first[i] ? "seen" : "ghost") : "idle" })));
      if (f.stage >= 2) {
        const ids = rows.map((_, i) => i).filter((i) => first[i]);
        if (f.stage > 2) ids.sort((a, b) => rows[b][1] - rows[a][1]);
        m.push(label("t2", 16, 118, f.stage > 2 ? "različite, od najveće" : "različite"));
        ids.forEach((i, p) => m.push(mark.cell(`d${i}`, SX(p), 130, 76, 36, String(rows[i][1]), { size: 14, sub: f.stage > 2 ? `pred: ${p}` : undefined, state: f.take && p === f.at ? "found" : p === f.at ? "active" : p < f.skipped ? "dim" : "idle" })));
        if (f.over) m.push(mark.cell("out", SX(f.at), 130, 76, 36, "kraj", { size: 14, state: "compare" }));
        if (f.at != null) m.push(mark.pointer("p", SX(f.at) + 38, 192, f.take ? "uzmi" : f.over ? "nema je" : "preskoči", { state: f.take ? "found" : f.over ? "compare" : "active" }));
      }
      m.push(...diagram.box("n", { x: 16, y: 252, w: 150, h: 66 }, String(N), { lines: ["N iz poziva"], size: 22, state: f.stage === 0 ? "active" : "seen" }));
      if (f.stage) m.push(...diagram.box("k", { x: 230, y: 252, w: 170, h: 66 }, String(N - 1), { lines: ["koliko preskočiti"], size: 22, state: f.stage === 1 ? "active" : "idle" }), mark.link("nk", 169, 285, 226, 285, { arrow: true, state: f.stage === 1 ? "active" : "idle" }));
      if (f.done) m.push(...diagram.box("r", { x: 540, y: 252, w: 204, h: 66 }, String(answerOf(input) ?? "NULL"), { lines: ["getNthHighestSalary"], size: 22, state: "found" }));
      return [...m, ...caption(f.cap, 354)];
    },
  };

  // ---------- 2. stepenice ----------
  const PX = (i) => 100 + i * 80, PY = (r) => 16 + r * 31;
  const stairs = {
    id: "stepenice", tab: "2. DENSE_RANK", name: "DENSE_RANK", file: "dense_rank", title: "Svaka plata je stepenica, a traži se N-ta odozgo", height: 390,
    technique: ["GROUP BY and aggregates", "NULL in SQL", "Subquery", "Window function", "Ranking"],
    time: "O(n log n)", space: "O(n)",
    lead: "Prolazi se kroz redove od najveće plate. Jednaka plata ostaje na istoj stepenici, a manja silazi za jednu. <code>DENSE_RANK</code> upisuje broj stepenice.",
    pro: "Zadržava ceo red, pa lako odgovara i na „ko“ i „po odeljenju“", con: "Mora da numeriše sve redove, čak i kad je N = 1 i kad indeks postoji",
    why: [["Prednost", "N se pojavljuje u običnom uslovu, pa nema pravila o tome šta sme iza <code>OFFSET</code>."], ["Mana", "Ne može ranije da stane. Traži MySQL 8 ili noviji."]],
    article: [
      ["Ideja", `
        <p>Redovi se urede od najveće plate. Brojač mesta kreće od 1 i povećava se za jedan samo kad se plata <b>promeni</b>. To je ceo <code>DENSE_RANK</code>, i zato je broj na redu uvek redni broj njegove plate među različitima. Vidi ${concept("rangiranje", "rangiranje")}.</p>`],
      ["Zašto je tačno", `
        <p>Na stepenici k su redovi pred čijom platom ima tačno k − 1 različitih većih plata. To je i definicija k-te najveće plate, pa <code>place = N</code> ostavlja samo redove sa traženom platom.</p>
        <p>Stepenica nema rupa: za svako k od 1 do broja različitih plata postoji bar jedan red. Kod <code>RANK</code> to ne važi. Za 300, 300, 200 on daje 1, 1, 3, pa bi za N = 2 odgovor bio <code>NULL</code> umesto 200.</p>`],
      ["Od redova do jedne vrednosti", `
        <p>Na stepenici može da stoji više zaposlenih, a funkcija sme da vrati jedan broj. <code>MAX</code> od jednakih vrednosti pravi jednu. Kad stepenice nema, <code>MAX</code> nema nijedan red i vraća <code>NULL</code>.</p>
        <p>Umesto toga bi mogao da stoji i <code>SELECT DISTINCT salary</code>, ali tada upit za preveliko N vraća nijedan red, pa opet treba omotač iz prvog rešenja.</p>`],
      ["Složenost", `
        <p>Uređivanje je O(n log n), a numerisani redovi O(n) memorije. Indeks na <code>salary</code> uklanja uređivanje, ali ne i prolaz: u SQLite-u 3.40, nad 100.000 zaposlenih i za N = 10, ovaj upit sa indeksom napravi 3,7 miliona koraka virtuelne mašine, a prvo rešenje 73. Unutrašnji upit ne zna da će spolja biti potrebna samo jedna stepenica.</p>`],
      ["Kada je ovo bolji izbor", `
        <ul><li><b>N-ta plata u svakom odeljenju.</b> Dovoljno je dodati <code>PARTITION BY departmentId</code>. <code>OFFSET</code> to ne ume, jer preskače u celom rezultatu. Takav je <a href="../leetcode_0185_department_top_three_salaries/index.html">zadatak 185</a>.</li>
        <li><b>Ko prima N-tu platu.</b> Uz <code>salary</code> se u unutrašnjem upitu navedu i druge kolone, i red ostaje ceo.</li>
        <li><b>Sva mesta odjednom,</b> kao u <a href="../leetcode_0178_rank_scores/index.html">zadatku 178</a>.</li></ul>`],
    ],
    frames(input) {
      const rows = input.tables.Employee, s = sorted(rows), d = distinct(rows), N = input.n, ans = answerOf(input), f = [];
      f.push({ placed: 0, order: rows.map((_, i) => i), hl: ["SELECT salary,"], say: "Zaposleni čekaju dole, redom iz tabele. Svaki treba da dobije broj stepenice, a stepenica je jedna plata.", cap: "redom iz tabele" });
      f.push({ placed: 0, order: s.map(([, i]) => i), sorted: true, hl: ["DENSE_RANK() OVER"], say: `<code>ORDER BY salary DESC</code> iz zagrade <code>OVER</code> ih postroji od najveće plate. Uz to, jednake plate sada stoje jedna do druge.`, cap: "redom od najveće plate" });
      s.forEach(([v], i) => {
        const r = d.indexOf(v) + 1, tie = i > 0 && s[i - 1][0] === v;
        f.push({ placed: i + 1, order: s.map(([, j]) => j), sorted: true, hl: ["DENSE_RANK() OVER"], say: i === 0 ? `Prvi u redu prima ${code(v)} i staje na stepenicu 1.` : tie ? `Opet ${code(v)}. Plata se nije promenila, pa se ne silazi: stepenica ${r}.` : `${code(v)} je manje od ${code(s[i - 1][0])}, pa se silazi za <b>jednu</b>, na ${r}.${r === 2 ? " Koliko ih je stajalo iznad, nije važno." : ""}`, cap: `${v}: stepenica ${r}` });
      });
      f.push({ placed: s.length, order: s.map(([, j]) => j), sorted: true, pick: true, hl: ["WHERE place = :n"], say: ans === null ? `Traži se stepenica ${N}, a ${d.length ? `poslednja je ${d.length}` : "nema nijedne"}. Uslov ne propušta nijedan red.` : `Spoljni upit zadržava samo stepenicu ${N}. Redova na njoj: ${rows.filter((r) => r[1] === ans).length}, i svi imaju istu platu.`, cap: `uslov: place = ${N}` });
      f.push({ placed: s.length, order: s.map(([, j]) => j), sorted: true, pick: true, done: true, answer: wrap(ans), hl: ["SELECT MAX(salary) AS getNthHighestSalary"], say: ans === null ? "<code>MAX</code> bez ijednog reda vraća jedan red sa <code>NULL</code>, pa poseban omotač nije potreban." : `<code>MAX</code> od jednakih plata pravi jednu vrednost: ${code(ans)}.`, cap: `odgovor: ${ans ?? "NULL"}` });
      return f;
    },
    draw(f, input) {
      const rows = input.tables.Employee, d = distinct(rows), N = input.n, m = [];
      const steps = new Set(f.order.slice(0, f.placed).map((i) => d.indexOf(rows[i][1]) + 1));
      if (f.pick) steps.add(N);
      for (const r of steps) m.push(mark.text(`r${r}`, 84, PY(r - 1) + 18, `${r}.`, { anchor: "end", size: 15, cls: f.pick && r === N ? "strong" : "label" }));
      f.order.forEach((i, p) => {
        const r = d.indexOf(rows[i][1]), up = p < f.placed, on = p === f.placed - 1 && !f.pick;
        m.push(mark.cell(`c${i}`, PX(p), up ? PY(r) : 306, 76, 27, String(rows[i][1]), { size: 14, state: f.pick ? (r === N - 1 ? "found" : "dim") : on ? "active" : up ? "seen" : "idle" }));
      });
      if (f.placed < f.order.length) m.push(label("w", 88, 324, "čekaju", { anchor: "end" }));
      if (f.pick && N > d.length) m.push(mark.cell("no", PX(0), PY(N - 1), 156, 27, "prazna stepenica", { size: 14, state: "compare" }));
      if (f.done) m.push(...diagram.box("res", { x: 540, y: 298, w: 204, h: 54 }, String(answerOf(input) ?? "NULL"), { lines: ["getNthHighestSalary"], size: 20, state: "found" }));
      return [...m, ...caption(f.cap, 374)];
    },
  };

  // ---------- 3. prebrojavanje većih ----------
  const count = {
    id: "veca_od_nje", tab: "3. Prebroj veće", name: "Prebrojavanje većih", file: "count_greater", title: "Koliko različitih plata je iznad ove?", height: 330,
    technique: ["GROUP BY and aggregates", "NULL in SQL", "Subquery", "Counting"],
    time: "O(n²)", space: "O(n)",
    lead: "Ništa se ne uređuje. Za svakog zaposlenog se prebroji koliko različitih plata je veće od njegove. Na N-tom mestu je onaj iznad koga ih je N − 1.",
    pro: "Samo osnovni SQL: bez <code>LIMIT</code> i bez prozorskih funkcija", con: "Bez indeksa za svaki red čita celu tabelu",
    why: [["Prednost", "Uslov je sama definicija N-te najveće plate, pa se lako proveri čitanjem."], ["Mana", "Za 10.000 zaposlenih to je 100 miliona pročitanih redova."]],
    article: [
      ["Ideja", `
        <p>Mesto plate može da se izračuna i bez spiska: to je broj različitih većih plata, plus jedan. Zato je <code>broj većih = N − 1</code> isto što i „plata je na mestu N“. ${concept("podupit", "Podupit")} je ovde <b>korelisan</b>: u njemu se pominje <code>e.salary</code> iz spoljnog reda, pa se za svaki red računa iznova.</p>`],
      ["Zašto je tačno", `
        <p>Ako su različite plate od najveće v₁, v₂, v₃, …, iznad v<sub>k</sub> su tačno v₁ do v<sub>k−1</sub>, dakle njih k − 1. Broj većih je zato za svaku platu drugačiji, i samo jedna plata ispunjava uslov. Svi redovi koji prođu imaju tu istu platu, pa <code>MAX</code> od njih pravi jednu vrednost.</p>
        <p>Ako je N veće od broja različitih plata, nijedan red nema toliko većih iznad sebe. <code>MAX</code> tada vraća <code>NULL</code>.</p>`],
      ["Čemu DISTINCT u COUNT", `
        <p>Bez njega bi se brojali <i>zaposleni</i> sa većom platom. Za plate 300, 300, 200 iznad 200 su dva zaposlena, ali samo jedna plata, pa bi 200 pogrešno završilo na mestu 3. To je ista razlika kao između <code>RANK</code> i <code>DENSE_RANK</code>.</p>`],
      ["Složenost", `
        <p>Bez indeksa je to n čitanja cele tabele, O(n²). U SQLite-u 3.40, za 2.000 zaposlenih i N = 10, to je 26 miliona koraka virtuelne mašine, prema 22 hiljade kod prvog rešenja.</p>
        <p>Indeks na <code>salary</code> to menja: podupit tada čita samo plate veće od zadate (<code>SEARCH d USING COVERING INDEX ... (salary&gt;?)</code>). Za malo N je ih malo, pa isti upit padne na 401 korak. Za veliko N je i dalje skup.</p>`],
      ["Zamke", `
        <ul><li><b><code>&gt;=</code> umesto <code>&gt;</code></b> broji i samu platu, pa tada uslov mora da bude <code>= N</code>, a ne <code>= N − 1</code>.</li>
        <li><b>Nepoznata plata.</b> Kad bi <code>salary</code> smela da bude <code>NULL</code>, poređenje <code>d.salary &gt; NULL</code> ne bi bilo tačno ni za koga, pa bi takav red imao nula većih i prošao za N = 1. <code>MAX</code> ga ovde preskoči i spasi rezultat, a <code>SELECT DISTINCT</code> ne bi.</li>
        <li><b>Prefiks.</b> Ista tabela se pojavljuje dvaput, pa su imena <code>e</code> i <code>d</code> obavezna. <code>WHERE salary &gt; salary</code> poredi red sa samim sobom i nikad nije tačno.</li></ul>`],
    ],
    frames(input) {
      const rows = input.tables.Employee, N = input.n, ans = answerOf(input), f = [], pass = [];
      f.push({ pass: [], hl: ["FROM Employee AS e"], say: `Ista tabela se čita u dve uloge: <code>e</code> je red o kom se odlučuje, a <code>d</code> su svi sa kojima se poredi. Traži se red iznad kog broj različitih plata iznosi tačno ${code(`${N} - 1 = ${N - 1}`)}.`, cap: `treba većih: ${N - 1}` });
      let repeated = false;
      rows.forEach(([id, v], i) => {
        const big = rows.filter((r) => r[1] > v), uniq = distinct(big), ok = uniq.length === N - 1;
        if (ok) pass.push(i);
        const dup = big.length > uniq.length && !repeated;
        if (dup) repeated = true;
        f.push({ at: i, uniq, ok, pass: [...pass], hl: [ok ? ") = :n - 1" : "WHERE d.salary > e.salary"], say: `${code(v)}: ${uniq.length ? `veće su ${code(uniq.join(", "))}` : "većih nema"}, dakle ${uniq.length}.${dup ? ` Zaposlenih iznad ima ${big.length}, ali <code>COUNT(DISTINCT ...)</code> jednake plate broji jednom.` : ""} ${ok ? `To je tačno ${N - 1}, pa red prolazi.` : `Treba ${N - 1}, pa red otpada.`}`, cap: `id ${id}: većih ${uniq.length}, treba ${N - 1}` });
      });
      f.push({ pass, done: true, answer: wrap(ans), hl: ["SELECT MAX(e.salary) AS getNthHighestSalary"], say: ans === null ? `${rows.length ? `Ni za jedan red broj većih plata nije ${N - 1}, jer različitih plata ima manje od ${N}.` : "Tabela je prazna, pa nema ko da ispuni uslov."} <code>MAX</code> od ničega je <code>NULL</code>.` : `${pass.length === 1 ? "Prošao je jedan red, pa je" : `Prošlo je redova: ${pass.length}, svi sa istom platom. <code>MAX</code> od njih pravi jednu vrednost, i to je`} odgovor ${code(ans)}. Ništa nije uređivano, ali je tabela pročitana po jednom za svaki red.`, cap: `odgovor: ${ans ?? "NULL"}` });
      return f;
    },
    draw(f, input) {
      const rows = input.tables.Employee, m = staff(rows, (i) => (i === f.at ? (f.ok ? "found" : "active") : f.pass.includes(i) ? "found" : f.done || (f.at != null && i < f.at) ? "seen" : "idle"));
      m[0] = label("et", 16, TOP, "e: o kome se odlučuje");
      m.push(label("dt", 300, TOP, "d: svi ostali redovi"));
      const v = f.at != null ? rows[f.at][1] : null, first = (j) => rows.findIndex((r) => r[1] === rows[j][1]) === j;
      rows.forEach(([, s], j) => {
        const more = v !== null && s > v;
        m.push(cell(`d${j}`, 300, rowY(j), 82, s, more ? (first(j) ? "compare" : "seen") : v !== null ? "dim" : "idle"));
        if (more) m.push(mark.link(`l${j}`, 152, rowY(f.at) + 12.5, 296, rowY(j) + 12.5, { state: first(j) ? "compare" : "idle" }));
        if (more && !first(j)) m.push(mark.text(`x${j}`, 390, rowY(j) + 18, "već brojano", { size: 13 }));
      });
      if (f.at != null) m.push(...diagram.box("u", { x: 520, y: 40, w: 220, h: 66 }, String(f.uniq.length), { lines: ["različitih većih plata"], size: 22, state: f.ok ? "found" : "compare" }));
      m.push(...diagram.box("w", { x: 520, y: 126, w: 220, h: 66 }, String(input.n - 1), { lines: ["treba, N - 1"], size: 22, state: f.ok ? "found" : "idle" }));
      if (f.done) m.push(...diagram.box("r", { x: 520, y: 212, w: 220, h: 66 }, String(answerOf(input) ?? "NULL"), { lines: ["getNthHighestSalary"], size: 22, state: "found" }));
      return [...m, ...caption(f.cap, 316)];
    },
  };

  LC.start({
    number: 177, title: "Nth Highest Salary", difficulty: "Srednje", url: "https://leetcode.com/problems/nth-highest-salary/", strict: true,
    meta: {
      date: "2026-12-19",
      card: "najveci-k",
      summary: "N-ta najveća različita plata, gde N stiže kao parametar funkcije, ili NULL kad toliko plata nema.",
      topics: ["Databases"],
      techniques: ["GROUP BY and aggregates", "NULL in SQL", "Subquery", "Counting", "Window function", "Ranking", "Sorting"],
      structures: ["Relational table"],
      rust: [],
    },
    input: {
      fields: [{ id: "tabele", label: "tabele", size: 60 }, { id: "n", label: "N", size: 3 }],
      presets: [
        { label: "Treća plata, uz jednake", values: { tabele: "Employee: 1 300 | 2 200 | 3 300 | 4 100 | 5 200", n: "3" } },
        { label: "N veće od broja različitih", values: { tabele: "Employee: 1 300 | 2 200 | 3 300 | 4 100 | 5 200", n: "4" } },
        { label: "N = 1, dvoje na vrhu", values: { tabele: "Employee: 1 300 | 2 300 | 3 200", n: "1" } },
        { label: "Sve različite, N = 2", values: { tabele: "Employee: 1 100 | 2 200 | 3 300", n: "2" } },
        { label: "Osam zaposlenih, N = 5", values: { tabele: "Employee: 1 90 | 2 70 | 3 50 | 4 90 | 5 30 | 6 60 | 7 70 | 8 40", n: "5" } },
        { label: "Prazna tabela", values: { tabele: "Employee:", n: "1" } },
      ],
      parse({ tabele, n }) {
        if (!/^\d+$/.test(n.trim()) || +n < 1 || +n > 9) throw new Error("N je ceo broj od 1 do 9.");
        const tables = sql.parse(tabele, schema), rows = tables.Employee;
        if (rows.length > 8) throw new Error("Za prikaz najviše 8 zaposlenih.");
        if (rows.flat().some((v) => v === null)) throw new Error("Plata i id ovde ne mogu da budu NULL.");
        if (rows.some(([id, s]) => id < 0 || id > 9999 || s < 0 || s > 999999)) throw new Error("id je od 0 do 9999, a plata od 0 do 999999.");
        return { tables, n: +n };
      },
      random(rnd) {
        const size = Math.floor(rnd() * 9), k = 1 + Math.floor(rnd() * 6);
        return { tables: { Employee: Array.from({ length: size }, (_, i) => [i + 1, 100 * (1 + Math.floor(rnd() * k))]) }, n: 1 + Math.floor(rnd() * 5) };
      },
      // Nezavisno od scena: N puta ukloni najveću platu iz skupa.
      valid({ tables, n }, answer) {
        const left = new Set(tables.Employee.map((r) => r[1]));
        for (let i = 1; i < n; i++) left.delete(Math.max(...left));
        return answer.length === 1 && answer[0].getNthHighestSalary === (left.size ? Math.max(...left) : null);
      },
    },
    sql: { tables: schema, ordered: false, params: (input) => ({ n: input.n, skip: input.n - 1 }) },
    scenes: [task, skip, stairs, count],
    compare: {
      verdictTitle: "Izabrano: DISTINCT i OFFSET",
      verdict: () => `<p>Sva tri upita su tačna za svako N, pa i za ono kog nema. Izabran je prvi jer je najkraći, radi u svakoj verziji MySQL-a, i jedini uz indeks staje čim nađe traženo.</p>
        <ul><li><b>Prema <code>DENSE_RANK</code>:</b> ista gruba ocena, O(n log n), ali bez numerisanja svih redova.</li>
        <li><b>Prema prebrojavanju:</b> bez indeksa jedno čitanje tabele umesto n čitanja.</li>
        <li><b>Gde izabrano gubi:</b> kad se traži N-ta plata <i>po odeljenju</i>, ili imena onih koji je primaju. Tada je <code>DENSE_RANK</code> pravi izbor.</li>
        <li><b>I gde još:</b> broj preskakanja mora da se izračuna pre upita. Ko zaboravi <code>SET N = N - 1</code>, dobija sledeću platu i nikakvu grešku.</li>
        <li><b>Vreme nije mereno.</b> Brojke u tabeli ispod su koraci SQLite-ove virtuelne mašine, dakle količina posla, a ne sekunde.</li></ul>`,
      article: [
        ["Koliko posla, sa indeksom i bez njega", `
          <p>SQLite 3.40, sve plate različite, N = 10. Broj koraka daje naredba <code>.stats vmstep</code>.</p>
          <table><thead><tr><th>zaposlenih</th><th>indeks na salary</th><th>DISTINCT i OFFSET</th><th>DENSE_RANK</th><th>prebrojavanje</th></tr></thead><tbody>
          <tr><td>2.000</td><td>ne</td><td>22.212</td><td>86.033</td><td>26.021.016</td></tr>
          <tr><td>2.000</td><td>da</td><td>73</td><td>74.031</td><td>401</td></tr>
          <tr><td>100.000</td><td>ne</td><td>1.100.305</td><td>4.300.033</td><td>nije pušteno</td></tr>
          <tr><td>100.000</td><td>da</td><td>73</td><td>3.700.031</td><td>nije pušteno</td></tr></tbody></table>
          <p>Indeks prvom rešenju pomaže najviše, a <code>DENSE_RANK</code>-u skoro nimalo. Prebrojavanje je bez indeksa neupotrebljivo za veće tabele, a sa njim za malo N iznenađujuće jeftino. U MySQL-u plan može da bude drugačiji.</p>`],
        ["Šta kad N nema smisla", `
          <table><thead><tr><th>N</th><th>DISTINCT i OFFSET</th><th>DENSE_RANK</th><th>prebrojavanje</th></tr></thead><tbody>
          <tr><td>veće od broja različitih plata</td><td><code>NULL</code> iz zagrade</td><td><code>NULL</code> iz <code>MAX</code></td><td><code>NULL</code> iz <code>MAX</code></td></tr>
          <tr><td>0</td><td>preskakanje je −1; SQLite to računa kao 0 i vraća najveću platu</td><td><code>NULL</code></td><td><code>NULL</code></td></tr></tbody></table>
          <p>Za N = 0 prva kolona je jedina neprijatna. Ako N stiže spolja, proveri ga pre upita.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b><code>MAX</code> ispod <code>MAX</code>, N puta.</b> Rešenje iz zadatka 176. Broj nivoa mora da se zna pri pisanju, pa za parametar ne dolazi u obzir bez rekurzivnog upita.</li>
          <li><b><code>LIMIT N</code>, pa <code>MIN</code>.</b> Uzme N najvećih različitih i vrati najmanju među njima. Kad ih je manje od N, vraća poslednju umesto <code>NULL</code>, pa treba i dodatna provera broja.</li>
          <li><b><code>ROW_NUMBER</code> nad <code>DISTINCT</code> spiskom.</b> Posle izbacivanja jednakih sve tri funkcije daju isto, pa je to drugo rešenje napisano u dva koraka.</li></ul>`],
      ],
    },
  });
})();
