// Second Highest Salary: kadrovi i crtanje. Motor i oznake su u shared/lc.js, upite proverava scripts/dev/sql_check.mjs.
(() => {
  const { mark, sql, diagram, esc } = LC;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const schema = { Employee: [["id", "int"], ["salary", "int"]] };

  // ---------- raspored ----------
  const RH = 28, TOP = 24;
  const rowY = (i, y = TOP) => y + 26 + i * RH;
  const caption = (t, y) => [mark.text("cap", 380, y, t, { anchor: "middle", cls: "strong", size: 16 })];
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const cell = (key, x, y, w, t, state) => mark.cell(key, x, y, w, 25, t === null ? "NULL" : String(t), { size: 13, state: state ?? "idle" });
  /** Tabela zaposlenih levo: id i plata. */
  const staff = (rows, state, x = 16) => [label("et", x, TOP, "Employee"), label("eh0", x + 23, TOP + 19, "id", { size: 12, anchor: "middle" }), label("eh1", x + 91, TOP + 19, "salary", { size: 12, anchor: "middle" }),
    ...rows.flatMap(([id, s], i) => [cell(`e${i}a`, x, rowY(i), 46, id, state(i)), cell(`e${i}b`, x + 50, rowY(i), 82, s, state(i))])];
  /** Rezultat upita: samo zaglavlje kad nema nijednog reda, inače jedan red. `v` je undefined kad upit još nije stigao dotle. */
  const output = (key, x, y, title, rows, state) => [label(`${key}t`, x, y, title), label(`${key}h`, x + 80, y + 19, "SecondHighestSalary", { size: 12, anchor: "middle" }),
    ...(rows.length ? [cell(`${key}v`, x, y + 26, 160, rows[0], state)] : [mark.cell(`${key}e`, x, y + 26, 160, 25, "0 redova", { size: 13, state: state === "found" ? "found" : "ghost" })])];

  // ---------- račun ----------
  const distinct = (rows) => [...new Set(rows.map((r) => r[1]))].sort((a, b) => b - a);
  const sorted = (rows) => rows.map((r, i) => [r[1], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  const answerOf = (rows) => distinct(rows)[1] ?? null;
  const wrap = (v) => [{ SecondHighestSalary: v }];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Druga plata po visini nije drugi red", height: 320,
    lead: "Iz tabele zaposlenih treba izvući drugu najveću <b>različitu</b> platu. Ako takve nema, rezultat je ipak jedan red, i u njemu <code>NULL</code>.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Tabela <code>Employee</code> ima kolone <code>id</code> i <code>salary</code>. Traži se jedan broj, pod imenom <code>SecondHighestSalary</code>: najveća plata koja je manja od najveće. Koliko ljudi prima najveću platu nije važno. Za 300, 300, 200, 100 odgovor je 200.</p>
        <p>Ako su sve plate iste, ili u tabeli postoji samo jedan zaposleni, druge plate nema. Tada se traži <code>NULL</code>.</p>`],
      ["Prva zamka: jednake plate", `
        <p>„Poređaj po plati i uzmi drugi red“ zvuči kao prevod zadatka, a nije. Drugi <i>red</i> je drugi zaposleni, a ne druga plata. Čim dvoje dele prvo mesto, u drugom redu opet stoji najveća plata. U primeru iz teksta zadatka plate su 100, 200 i 300, sve različite, pa se ta greška na njemu ne vidi.</p>`],
      ["Druga zamka: nema reda nije isto što i NULL", `
        <p>Rezultat upita je uvek tabela. Tabela <b>bez ijednog reda</b> i tabela sa <b>jednim redom u kom je NULL</b> na ekranu liče, a nisu isto. Prva kaže „nisam našao ništa“. Druga kaže „odgovor postoji, i on je nepoznat“. Zadatak traži drugu, i prvu ne prihvata.</p>
        <p>Zato svako od tri rešenja mora da ima deo koji od ničega napravi <code>NULL</code>. Kod dva je to <code>MAX</code>, a kod jednog spoljni <code>SELECT</code>. O samoj vrednosti: ${concept("null-u-sql", "NULL u SQL-u")}.</p>`],
      ["Tri načina", `
        <ol><li><b>MAX ispod MAX:</b> nađi najveću, pa najveću među manjima od nje.</li>
        <li><b>Poređaj i preskoči:</b> različite plate od najveće, preskoči jednu, uzmi jednu.</li>
        <li><b>DENSE_RANK:</b> svakom redu daj mesto, pa uzmi redove na drugom.</li></ol>`],
      ["Šta se ovde proverava, a šta ne", `
        <p>Upiti sa ove stranice se pri izradi izvršavaju u SQLite-u, nad svim primerima i nad slučajnim tabelama, uključujući prazne, i porede se sa animacijom. LeetCode koristi MySQL; ništa ovde ne zavisi od te razlike, osim što prozorske funkcije traže MySQL 8. Tekst zadatka je pisan po sećanju, i rešenja nisu slata na sajt.</p>`],
    ],
    frames(input) {
      const rows = input.tables.Employee, s = sorted(rows), d = distinct(rows), n = rows.length, ans = answerOf(rows);
      const ties = n - d.length, f = [];
      f.push({ say: `Broj zaposlenih: ${n}. Traži se samo jedan broj, druga najveća plata, i nije važno ko je prima.`, cap: "koja je druga najveća plata?" });
      f.push({ mode: "rows", say: n < 2 ? "Prvi pokušaj: poređaj po plati i uzmi drugi red. Ovde drugog reda i nema." : s[1][0] === s[0][0] ? `Prvi pokušaj: poređaj po plati i uzmi drugi red. U njemu je opet ${code(s[1][0])}, jer najveću platu prima više ljudi. Drugi <b>red</b> nije druga <b>plata</b>.` : `Prvi pokušaj: poređaj po plati i uzmi drugi red. Ovde slučajno daje ${code(s[1][0])}, jer najveću platu prima samo jedan zaposleni.`, cap: n < 2 ? "drugog reda nema" : `drugi red: ${s[1][0]}` });
      f.push({ mode: "distinct", say: ties ? `Zato svaka plata sme da se računa samo jednom. Ponovljenih redova je ${ties}, i oni ispadaju.` : "Zato svaka plata sme da se računa samo jednom. Ovde ponovljenih nema, pa se spisak ne menja.", cap: `različitih plata: ${d.length}` });
      if (d.length > 1) {
        f.push({ mode: "distinct", pick: true, say: `Druga u spisku <b>različitih</b> plata je ${code(ans)}. To je odgovor.`, cap: `druga različita plata: ${ans}` });
        f.push({ mode: "single", say: `A da svi primaju ${code(d[0])}? Spisak bi imao jednu stavku, i druge ne bi bilo. Upit koji samo traži drugi red tada vraća tabelu <b>bez ijednog reda</b>.`, cap: "šta ako druge plate nema?" });
      }
      f.push({ mode: "single", both: true, say: `${d.length > 1 ? "Zadatak u tom slučaju" : "Druge plate ovde nema. Zadatak tada"} traži jedan red, i u njemu <code>NULL</code>. Prazna tabela nije isto, iako na ekranu liči. Zato svako rešenje mora da ima deo koji od ničega pravi <code>NULL</code>.`, cap: "0 redova nije isto što i jedan red sa NULL" });
      f.push({ mode: "distinct", pick: true, done: true, answer: wrap(ans), say: ans === null ? "Za ovaj ulaz druge plate nema, pa je odgovor jedan red sa <code>NULL</code>." : `Za ovaj ulaz druga plata postoji: ${code(ans)}. Duplikati i prazan slučaj su cela težina zadatka.`, cap: `odgovor: ${ans ?? "NULL"}` });
      return f;
    },
    draw(f, input) {
      const rows = input.tables.Employee, s = sorted(rows), d = distinct(rows), m = staff(rows, () => "idle");
      if (f.mode) {
        const list = f.mode === "rows" ? s : s.filter(([v], i) => i === 0 || s[i - 1][0] !== v).slice(0, f.mode === "single" ? 1 : undefined);
        m.push(label("lt", 250, TOP, f.mode === "rows" ? "poređani redovi" : f.mode === "single" ? "kad svi primaju isto" : "različite plate"));
        list.forEach(([v, i], k) => m.push(mark.text(`no${k}`, 240, rowY(k) + 18, `${k + 1}.`, { anchor: "end", size: 14 }),
          cell(`s${i}`, 250, rowY(k), 100, v, f.mode === "rows" ? (k === 1 ? (v === s[0][0] ? "compare" : "active") : "idle") : f.pick && k === 1 ? "found" : "idle")));
        if (!list.length) m.push(mark.cell("sx", 250, rowY(0), 100, 25, "prazno", { size: 13, state: "ghost" }));
      }
      if (f.mode === "single") m.push(...output("a", 470, TOP, "samo „uzmi drugi red“", [], "ghost"));
      if (f.both) m.push(...output("b", 470, 130, "ono što se traži", [null], "found"));
      if (f.done) m.push(...output("b", 470, 130, "rezultat", [d[1] ?? null], "found"));
      return [...m, ...caption(f.cap, 306)];
    },
  };

  // ---------- 1. MAX ispod MAX ----------
  const X0 = 96, FULL = 380, EDGE = X0 + FULL;
  const below = {
    id: "max_ispod_max", tab: "1. MAX ispod MAX", name: "MAX ispod MAX", file: "max_below_max", best: true, technique: ["GROUP BY and aggregates", "NULL in SQL", "Subquery"],
    title: "Najviša plata postaje granica, pa se traži najviša ispod nje", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "Podupit nađe najveću platu. Spoljni upit zatim traži najveću među svima koji su <b>strogo ispod</b> nje.",
    pro: "Dva prolaza bez uređivanja; <code>NULL</code> nastaje sam", con: "Važi samo za drugo mesto: za treće treba još jedan <code>MAX</code> unutra",
    why: [["Prednost", "Ništa se ne uređuje i ništa se ne pamti osim dva broja."], ["Mana", "Ne može da primi N. Za peto mesto bi trebalo pet ugnežđenih upita."]],
    article: [
      ["Ideja", `
        <p>„Druga najveća“ može da se kaže i bez brojanja: to je najveća među onima koje nisu najveće. Ta rečenica ima dva <code>MAX</code>, i upit je njen doslovan prevod. Unutrašnji nađe granicu, a spoljni traži najveću vrednost ispod granice.</p>
        <p>${concept("podupit", "Podupit")} ovde ne zavisi od spoljnog reda. Njegova vrednost je ista za sve redove, pa je baza izračuna jednom i posle se ponaša kao običan broj.</p>`],
      ["Zašto je tačno", `
        <p>Uslov <code>salary &lt; najveća</code> izbacuje <b>sve</b> redove sa najvećom platom, ma koliko ih bilo. Time je zamka sa jednakim platama rešena, a da se <code>DISTINCT</code> nigde ne pominje.</p>
        <p>Ako je posle toga ostao bar jedan red, najveća među preostalim platama je manja od najveće, a između njih nema nijedne. To je tačno druga različita plata.</p>`],
      ["Odakle NULL", `
        <p>Kad svi primaju isto, uslov ne propusti nijedan red. <code>MAX</code> tada nema šta da gleda, ali agregat <b>bez <code>GROUP BY</code></b> uvek vraća tačno jedan red. Pošto vrednosti nema, u njemu je <code>NULL</code>. Baš to zadatak traži, i nikakav poseban slučaj nije potreban.</p>
        <p>Isto važi za praznu tabelu: i granica je <code>NULL</code>, i <code>salary &lt; NULL</code> nije tačno ni za jedan red. Obrnuto, da na kraju stoji <code>GROUP BY salary</code>, za prazan skup ne bi bilo nijedne grupe, pa ni reda. Više o agregatima: ${concept("group-by-i-agregati", "GROUP BY i agregati")}.</p>`],
      ["Složenost", `
        <p>Bez indeksa dva prolaza kroz n redova, O(n), i dva zapamćena broja. Za milion zaposlenih to je dva miliona pročitanih redova, i nijedno uređivanje.</p>
        <p>Sa indeksom na <code>salary</code> oba <code>MAX</code> su pogled na kraj uređenog indeksa. <code>EXPLAIN QUERY PLAN</code> u SQLite-u 3.40 tada piše <code>SEARCH Employee USING COVERING INDEX ... (salary&lt;?)</code>, dakle pretraga, a ne čitanje cele tabele.</p>`],
      ["Zamke", `
        <ul><li><b><code>&lt;=</code> umesto <code>&lt;</code></b> vraća najveću platu, i to za svaki ulaz.</li>
        <li><b><code>&lt;&gt;</code> umesto <code>&lt;</code></b> ovde radi isto, jer iznad najveće nema nikog. <code>&lt;</code> ipak jasnije kaže šta se misli.</li>
        <li><b><code>WHERE salary &lt; MAX(salary)</code></b>, bez podupita, ne prolazi. <code>WHERE</code> gleda jedan po jedan red, pre nego što agregat postoji.</li>
        <li><b>„Samo dodaj još jedan nivo“</b> za treću platu radi, ali svaki nivo je novi prolaz i nova zagrada. Za zadato N to nije rešenje; vidi <a href="../leetcode_0177_nth_highest_salary/index.html">zadatak 177</a>.</li></ul>`],
    ],
    frames(input) {
      const rows = input.tables.Employee, n = rows.length, f = [], ans = answerOf(rows);
      f.push({ pass: 0, hl: ["SELECT MAX(salary) AS SecondHighestSalary"], say: "Plate su nacrtane kao trake. Najduža će postati granica, a traži se najduža među onima koje do granice ne stižu.", cap: "dva prolaza, bez uređivanja" });
      let top = null;
      rows.forEach(([, v], i) => {
        const up = top === null || v > top, same = v === top;
        if (up) top = v;
        f.push({ pass: 1, at: i, top, second: undefined, hl: ["(SELECT MAX(salary) FROM Employee)"], say: i === 0 ? `Prvi prolaz, u podupitu. Prva plata je ${code(v)}, i zasad je najveća.` : up ? `${code(v)} je veće, pa postaje nova najveća.` : same ? `Opet ${code(v)}. Jednaka plata ništa ne menja: pamti se vrednost, a ne ko je prima.` : `${code(v)} je manje od ${code(top)}. Ništa se ne menja.`, cap: `1. prolaz: najveća je ${top}` });
      });
      f.push({ pass: 2, top, line: true, second: null, hl: ["WHERE salary <"], say: top === null ? "Tabela je prazna, pa je i granica <code>NULL</code>. Sa njom se nijedna plata ne može uporediti." : `Podupit je gotov i za ceo drugi prolaz vredi ${code(top)}. Spoljni <code>MAX</code> počinje ni od čega, pa je zasad <code>NULL</code>.`, cap: `granica: ${top ?? "NULL"}` });
      let second = null;
      rows.forEach(([, v], i) => {
        const out = v === top, up = !out && (second === null || v > second);
        if (up) second = v;
        f.push({ pass: 2, at: i, top, line: true, second, hl: [out ? "WHERE salary <" : "SELECT MAX(salary) AS SecondHighestSalary"], say: out ? `${code(`${v} < ${top}`)} nije tačno, pa red otpada.${i === rows.findIndex((x) => x[1] === top) ? " Uslov izbacuje <b>svakoga</b> sa najvećom platom, ma koliko ih bilo." : ""}` : up ? `${code(`${v} < ${top}`)} jeste tačno, i to je najveća dosad ispod granice.` : `${code(v)} prolazi uslov, ali nije veće od ${code(second)}.`, cap: `2. prolaz: najveća ispod granice je ${second ?? "NULL"}` });
      });
      f.push({ pass: 3, top, line: true, second: ans, done: true, answer: wrap(ans), hl: ["SELECT MAX(salary) AS SecondHighestSalary"], say: ans === null ? `Ispod granice nema nikoga. <code>MAX</code> bez ijednog reda i dalje vraća <b>jedan</b> red, i u njemu <code>NULL</code>, baš kako zadatak traži.` : `Druga najveća plata je ${code(ans)}. Pročitano je dvaput po ${n}, ništa nije uređivano.`, cap: `odgovor: ${ans ?? "NULL"}` });
      return f;
    },
    draw(f, input) {
      const rows = input.tables.Employee, big = Math.max(1, ...rows.map((r) => r[1])), m = [label("bt", X0, TOP, "salary"), label("bi", 16, TOP, "id")];
      rows.forEach(([id, v], i) => {
        const w = Math.round(70 + (FULL - 70) * (v / big)), seen = f.at == null || i <= f.at;
        const state = f.pass === 1 ? (i === f.at ? "active" : seen && v === f.top ? "found" : seen ? "seen" : "idle")
          : f.pass === 2 && f.at != null ? (i === f.at ? (v === f.top ? "compare" : "active") : seen && v === f.top ? "dim" : seen && v === f.second ? "found" : seen ? "seen" : "idle")
            : f.pass === 3 ? (v === f.top ? "dim" : v === f.second ? "found" : "seen") : f.pass === 2 && v === f.top ? "compare" : "idle";
        m.push(mark.text(`i${i}`, 20, rowY(i) + 4, String(id), { size: 14 }), mark.cell(`b${i}`, X0, rowY(i) - 14, w, 25, String(v), { size: 13, state }));
      });
      if (f.line && rows.length) m.push(mark.link("edge", EDGE + 4, TOP + 4, EDGE + 4, rowY(rows.length) - 10, { state: "compare" }));
      const boxes = [["top", "najveća plata", f.top, f.pass === 1], ["sec", "najveća ispod nje", f.second, f.pass >= 2]];
      boxes.forEach(([k, t, v, on], i) => { if (f.pass && (i === 0 || f.pass >= 2)) m.push(...diagram.box(k, { x: 540, y: 34 + i * 100, w: 200, h: 72 }, v === null ? "NULL" : String(v), { lines: [t], size: 22, state: f.done && i === 1 ? "found" : on ? "active" : "seen" })); });
      return [...m, ...caption(f.cap, 306)];
    },
  };

  // ---------- 2. DISTINCT, ORDER BY, OFFSET ----------
  const skip = {
    id: "preskoci_jednu", tab: "2. Preskoči jednu", name: "DISTINCT i OFFSET", file: "distinct_offset", title: "Različite plate od najveće, pa preskoči prvu", height: 350,
    technique: ["NULL in SQL", "Subquery", "Sorting"],
    time: "O(n log n)", space: "O(n)",
    lead: "Spisak različitih plata se uredi od najveće, prva se preskoči i uzme se sledeća. Spoljni <code>SELECT</code> postoji samo zbog slučaja kad sledeće nema.",
    pro: "Za N-tu platu se menja jedan broj", con: "Uređuje ceo spisak da bi iz njega uzeo jedan red; bez omotača vraća prazan rezultat",
    why: [["Prednost", "Čita se kao uputstvo, i najlakše se uopšti na N."], ["Mana", "Omotač se lako zaboravi, a bez njega upit radi na svakom primeru u kom druga plata postoji."]],
    article: [
      ["Ideja", `
        <p>Četiri koraka, i svaki je jedna reč u upitu: <code>DISTINCT</code> izbaci ponovljene plate, <code>ORDER BY salary DESC</code> ih uredi od najveće, <code>OFFSET 1</code> preskoči prvu, a <code>LIMIT 1</code> uzme jednu sledeću.</p>`],
      ["Zašto je tačno", `
        <p>Posle <code>DISTINCT</code> u spisku nema jednakih, pa je posle uređivanja na prvom mestu najveća, a na drugom prva manja od nje. Preskakanje jedne stavke zato preskače jednu <i>platu</i>, a ne jednog zaposlenog.</p>
        <p>Bez <code>DISTINCT</code>, za plate 300, 300, 200, 100, isti upit vraća 300.</p>`],
      ["Čemu služi spoljni SELECT", `
        <p>Unutrašnji upit, pušten sam, vraća tabelu bez redova kad druge plate nema. Kad se stavi u zagradu, postaje <b>vrednost</b>: ${concept("podupit", "podupit")} na mestu jedne vrednosti, koji ne nađe red, vredi <code>NULL</code>. Spoljni <code>SELECT</code> nema <code>FROM</code>, pa uvek pravi tačno jedan red, i u njega upiše tu vrednost.</p>
        <p><code>IFNULL(..., NULL)</code>, koje se često viđa na ovom mestu, ne dodaje ništa. <code>NULL</code> je već nastao od zagrade.</p>`],
      ["Složenost", `
        <p>Bez indeksa treba izdvojiti različite plate i urediti ih, pa je gruba ocena O(n log n) vremena i O(n) memorije. SQLite 3.40 to i kaže: <code>USE TEMP B-TREE FOR DISTINCT</code> i <code>USE TEMP B-TREE FOR ORDER BY</code>. Baza sme i da bude pametnija: za <code>LIMIT</code> dovoljno je da tokom prolaza pamti nekoliko najvećih.</p>
        <p>Sa indeksom na <code>salary</code> u planu ostaje samo prolaz kroz indeks, bez ijednog privremenog stabla. Prolaz ide od kraja i staje čim nađe drugu različitu vrednost. Jedino ga mnogo jednakih najvećih plata može produžiti.</p>`],
      ["Zamke", `
        <ul><li><b><code>LIMIT 1, 1</code></b> je kraći MySQL oblik u kom je <i>prvi</i> broj preskakanje, a drugi koliko se uzima. Za <code>LIMIT 1 OFFSET 2</code> redosled je obrnut, i lako se pomeša.</li>
        <li><b><code>LIMIT 2</code></b> bez <code>OFFSET</code> vraća dva reda, pa kao vrednost u zagradi u MySQL-u prijavi grešku.</li>
        <li><b><code>ASC</code> umesto <code>DESC</code>.</b> Bez ijedne od te dve reči podrazumeva se rastući redosled, pa bi se dobila druga <i>najmanja</i>.</li></ul>`],
    ],
    frames(input) {
      const rows = input.tables.Employee, f = [], d = distinct(rows), ans = answerOf(rows), first = [];
      f.push({ list: [], hl: ["FROM Employee"], say: "Unutrašnji upit pravi spisak plata iz kog će se uzeti samo jedna. Spisak je zasad prazan.", cap: "unutrašnji upit, korak po korak" });
      rows.forEach(([, v], i) => {
        const old = first.some((k) => rows[k][1] === v);
        if (!old) first.push(i);
        f.push({ list: [...first], at: i, old, hl: ["SELECT DISTINCT salary"], say: old ? `${code(v)} je već u spisku, pa <code>DISTINCT</code> ovaj red odbacuje. Da nije toga, ista plata bi zauzela dva mesta.` : `${code(v)} se javlja prvi put i ide u spisak.`, cap: `DISTINCT: različitih plata dosad ${first.length}` });
      });
      const order = [...first].sort((a, b) => rows[b][1] - rows[a][1]);
      f.push({ list: order, hl: ["ORDER BY salary DESC"], say: order.length > 1 ? `<code>ORDER BY salary DESC</code> uredi spisak od najveće: ${code(d.join(", "))}.` : "U spisku nema šta da se uređuje, jer ima manje od dve plate.", cap: "ORDER BY: od najveće" });
      f.push({ list: order, skip: true, hl: ["LIMIT 1 OFFSET 1"], say: d.length ? `<code>OFFSET 1</code> preskače prvu, ${code(d[0])}. Pošto su plate različite, preskočena je cela najveća plata, a ne samo jedan zaposleni.` : "<code>OFFSET 1</code> nema šta da preskoči.", cap: "OFFSET 1: prva se preskače" });
      if (ans !== null) {
        f.push({ list: order, skip: true, take: true, inner: [ans], hl: ["LIMIT 1 OFFSET 1"], say: `<code>LIMIT 1</code> uzima sledeću: ${code(ans)}. Ovde bi i unutrašnji upit sam bio dovoljan, i zato se greška koja sledi lako previdi.`, cap: `LIMIT 1: ${ans}` });
        f.push({ list: order.slice(0, 1), skip: true, inner: [], probe: true, hl: ["LIMIT 1 OFFSET 1"], say: `Proba: da svi primaju ${code(d[0])}, posle preskakanja ne bi ostalo ništa. Unutrašnji upit sam tada vraća <b>nijedan red</b>, a traži se jedan red sa <code>NULL</code>.`, cap: "proba: kad druge plate nema" });
        f.push({ list: order.slice(0, 1), skip: true, inner: [], probe: true, outer: [null], hl: [") AS SecondHighestSalary"], say: "Spoljni <code>SELECT</code> to popravlja. Nema <code>FROM</code>, pa uvek pravi jedan red, a zagrada koja nije našla ništa vredi <code>NULL</code>.", cap: "omotač: od ničega nastaje NULL" });
      } else f.push({ list: order, skip: true, inner: [], hl: ["LIMIT 1 OFFSET 1"], say: "<code>LIMIT 1</code> nema šta da uzme. Unutrašnji upit sam bi ovde vratio <b>nijedan red</b>, a zadatak traži jedan red sa <code>NULL</code>.", cap: "unutrašnji upit: 0 redova" });
      f.push({ list: order, skip: true, take: ans !== null, inner: ans === null ? [] : [ans], outer: [ans], done: true, answer: wrap(ans), hl: [") AS SecondHighestSalary"], say: ans === null ? "Spoljni <code>SELECT</code> nema <code>FROM</code>, pa uvek pravi jedan red. Zagrada koja nije našla ništa vredi <code>NULL</code>, i to je odgovor." : `Nazad na pravi ulaz: zagrada vredi ${code(ans)}, i to je jedini red rezultata.`, cap: `odgovor: ${ans ?? "NULL"}` });
      return f;
    },
    draw(f, input) {
      const rows = input.tables.Employee, m = staff(rows, (i) => (i === f.at ? (f.old ? "compare" : "active") : f.at != null && i < f.at ? "seen" : "idle"));
      m.push(label("lt", 250, TOP, f.probe ? "kad svi primaju isto" : "spisak različitih"));
      f.list.forEach((i, k) => m.push(cell(`s${i}`, 250, rowY(k), 100, rows[i][1], f.skip && k === 0 ? "ghost" : f.take && k === 1 ? "found" : f.at === i ? "active" : "idle")));
      if (f.skip && f.list.length) m.push(mark.text("sk", 360, rowY(0) + 18, "preskočena", { size: 14 }));
      if (f.take) m.push(mark.text("tk", 360, rowY(1) + 18, "uzeta", { size: 14 }));
      if (f.inner) m.push(...output("in", 560, TOP + 20, "unutrašnji upit sam", f.inner, f.inner.length ? "active" : "ghost"));
      if (f.outer) m.push(...output("ou", 560, TOP + 130, "sa spoljnim SELECT", f.outer, "found"), mark.link("w", 640, TOP + 76, 640, TOP + 112, { arrow: true, state: "active" }));
      return [...m, ...caption(f.cap, 336)];
    },
  };

  // ---------- 3. DENSE_RANK ----------
  const CX = [190, 314, 438, 562], KIND = ["salary", "ROW_NUMBER", "RANK", "DENSE_RANK"];
  const ranks = (s) => s.map(([v], i) => [i + 1, s.filter(([u]) => u > v).length + 1, new Set(s.filter(([u]) => u > v).map(([u]) => u)).size + 1]);
  const window_ = {
    id: "mesto", tab: "3. DENSE_RANK", name: "DENSE_RANK", file: "dense_rank", title: "Tri načina da se broji mesto, a samo jedan je pravi", height: 370,
    technique: ["GROUP BY and aggregates", "NULL in SQL", "Subquery", "Window function", "Ranking"],
    time: "O(n log n)", space: "O(n)",
    lead: "Prozorska funkcija svakom redu upiše mesto po plati, pa se zadrže redovi na drugom. Pitanje je samo kako se broji kad su plate jednake.",
    pro: "Uz platu ostaje i ceo red, pa se lako dobije i <i>ko</i> je prima", con: "Uređuje sve redove, i traži MySQL 8 ili noviji",
    why: [["Prednost", "Lako se proširi: po odeljenju, prve tri, N-ta."], ["Mana", "Za samo jednu vrednost radi više nego što treba."]],
    article: [
      ["Ideja", `
        <p>${concept("prozorska-funkcija", "Prozorska funkcija")} uredi redove po <code>ORDER BY</code> iz zagrade <code>OVER</code> i svakom dopiše broj, a redove ne spaja. <code>DENSE_RANK</code> daje jednakim platama isto mesto, a sledećoj manjoj plati <b>sledeći</b> broj, bez preskakanja. Mesto 2 zato dobijaju tačno redovi sa drugom različitom platom.</p>`],
      ["Zašto baš DENSE_RANK", `
        <p>Za plate 300, 300, 200, 100 tri srodne funkcije daju:</p>
        <table><thead><tr><th>funkcija</th><th>mesta</th><th>ko je na mestu 2</th></tr></thead><tbody>
        <tr><td><code>ROW_NUMBER</code></td><td>1, 2, 3, 4</td><td>300, pogrešno</td></tr>
        <tr><td><code>RANK</code></td><td>1, 1, 3, 4</td><td>niko, pogrešno</td></tr>
        <tr><td><code>DENSE_RANK</code></td><td>1, 1, 2, 3</td><td>200</td></tr></tbody></table>
        <p><code>RANK</code> broji koliko je <i>zaposlenih</i> ispred, kao na sportskom takmičenju, gde posle dva zlata nema srebra. <code>DENSE_RANK</code> broji koliko je <i>različitih plata</i> ispred, a to je ono što zadatak pita. Više: ${concept("rangiranje", "rangiranje")}.</p>`],
      ["Zašto podupit, i čemu spoljni MAX", `
        <p>Prozorske funkcije se računaju posle <code>WHERE</code>, pa <code>WHERE DENSE_RANK() ... = 2</code> ne može da se napiše. Mesto prvo mora da postane obična kolona, u unutrašnjem upitu, i tek onda spoljni sme da filtrira po njemu.</p>
        <p>Na mestu 2 može da bude više ljudi, ili niko. <code>MAX</code> rešava oba slučaja: od jednakih plata napravi jednu, a od nijedne <code>NULL</code>.</p>`],
      ["Složenost", `
        <p>Svi redovi moraju da se urede, O(n log n), i zapamte, O(n). Sa indeksom na <code>salary</code> SQLite 3.40 redove čita već uređene, pa <code>TEMP B-TREE FOR ORDER BY</code> nestaje iz plana. Ipak prolazi kroz sve: numerisanje ne zna da će spolja biti potrebno samo mesto 2.</p>`],
      ["Zamke", `
        <ul><li><b>Ime <code>rank</code> za kolonu.</b> U MySQL-u 8 je <code>RANK</code> rezervisana reč, pa <code>AS rank</code> bez navodnika ne prolazi. Zato se kolona ovde zove <code>place</code>.</li>
        <li><b>Ime izvedene tabele.</b> MySQL traži da podupit u <code>FROM</code> ima ime, ovde <code>AS ranked</code>. SQLite to ne traži, pa se greška lokalno ne vidi.</li>
        <li><b>Stariji MySQL.</b> Verzija 5.7 nema prozorske funkcije.</li></ul>`],
    ],
    frames(input) {
      const rows = input.tables.Employee, s = sorted(rows), r = ranks(s), f = [], ans = answerOf(rows);
      f.push({ upto: 0, order: rows.map((x, i) => [x[1], i]), hl: ["FROM Employee"], say: "Svaki red ostaje u tabeli, samo mu se dopisuje mesto. Pored <code>DENSE_RANK</code> su i dve srodne funkcije, da se vidi u čemu je razlika.", cap: "tri načina da se broji mesto" });
      f.push({ upto: 0, sorted: true, order: s, hl: ["DENSE_RANK() OVER"], say: "Zagrada <code>OVER (ORDER BY salary DESC)</code> uredi redove od najveće plate. Jednake plate ostaju jedna pored druge, i tu počinje razlika.", cap: "redovi uređeni po plati" });
      s.forEach(([v], i) => {
        const tie = i > 0 && s[i - 1][0] === v;
        f.push({ upto: i + 1, sorted: true, order: s, at: i, hl: ["DENSE_RANK() OVER"], say: i === 0 ? `Najveća plata, ${code(v)}, kod sve tri funkcije dobija mesto 1.` : tie ? `Opet ${code(v)}. <code>ROW_NUMBER</code> ipak broji dalje i daje ${r[i][0]}. <code>RANK</code> i <code>DENSE_RANK</code> jednakima daju isto mesto, ${r[i][1] === r[i][2] ? r[i][2] : `${r[i][1]} i ${r[i][2]}`}.` : r[i][1] !== r[i][2] ? `Nova plata, ${code(v)}. <code>RANK</code> je preskočio brojeve zbog jednakih iznad i daje ${r[i][1]}. <code>DENSE_RANK</code> nastavlja redom: ${r[i][2]}.` : `Nova plata, ${code(v)}, i novo mesto: ${r[i][2]}. Dok jednakih nema, sve tri se slažu.`, cap: `mesta su upisana za ${i + 1} od ${s.length}` });
      });
      const at2 = [0, 1, 2].map((k) => s.filter((_, i) => r[i][k] === 2).map(([v]) => v)), text = (a) => (a.length ? String(a[0]) : "niko");
      f.push({ upto: s.length, sorted: true, order: s, pick: true, hl: ["WHERE place = 2"], say: at2[0].length || at2[2].length ? `Ko je na mestu 2? Po <code>ROW_NUMBER</code>: ${text(at2[0])}. Po <code>RANK</code>: ${text(at2[1])}. Po <code>DENSE_RANK</code>: ${text(at2[2])}.${text(at2[0]) !== text(at2[2]) || text(at2[1]) !== text(at2[2]) ? " Samo poslednji broji različite plate." : " Ovde se slažu, jer najveću platu prima samo jedan zaposleni."}` : "Mesto 2 ne postoji ni po jednoj funkciji, pa uslov ne propušta nijedan red.", cap: "uslov: place = 2" });
      f.push({ upto: s.length, sorted: true, order: s, pick: true, done: true, answer: wrap(ans), hl: ["SELECT MAX(salary) AS SecondHighestSalary"], say: ans === null ? "Spoljni <code>MAX</code> nema nijedan red, ali ipak vraća jedan, i u njemu <code>NULL</code>." : `Spoljni <code>MAX</code> od jednakih plata na tom mestu pravi jednu: ${code(ans)}. Da na mestu 2 nema nikoga, vratio bi <code>NULL</code>.`, cap: `odgovor: ${ans ?? "NULL"}` });
      return f;
    },
    draw(f, input) {
      const rows = input.tables.Employee, m = [], r = ranks(f.order);
      m.push(label("et", 16, TOP, "id"));
      KIND.forEach((t, k) => m.push(label(`h${k}`, CX[k] + 58, TOP, t, { anchor: "middle", size: 14 })));
      f.order.forEach(([v, i], k) => {
        const y = rowY(k) - 12, on = f.at === k;
        m.push(cell(`i${i}`, 16, y, 60, rows[i][0], on ? "active" : "idle"), cell(`s${i}`, CX[0], y, 116, v, f.pick && r[k][2] === 2 ? "found" : on ? "active" : "idle"));
        if (k < f.upto) for (const q of [0, 1, 2]) m.push(cell(`r${q}_${i}`, CX[q + 1], y, 116, r[k][q], f.pick ? (r[k][q] === 2 ? (q === 2 ? "found" : "compare") : "dim") : on ? (q === 2 ? "active" : "seen") : "idle"));
      });
      if (f.done) m.push(label("ot", CX[0], 306, "na mestu 2"), ...[0, 1, 2].map((q) => { const hit = f.order.find((_, k) => r[k][q] === 2); return cell(`o${q}`, CX[q + 1], 288, 116, hit ? hit[0] : null, q === 2 ? "found" : "seen"); }));
      return [...m, ...caption(f.cap, 354)];
    },
  };

  LC.start({
    number: 176, title: "Second Highest Salary", difficulty: "Srednje", url: "https://leetcode.com/problems/second-highest-salary/", strict: true,
    meta: {
      date: "2026-12-19",
      card: "samo vežba: poseban slučaj N = 2 iz zadatka 177, a u programu je to jedan MAX ispod drugog",
      summary: "Druga najveća različita plata, ili NULL kad je nema. Drugi red nije isto što i druga plata.",
      topics: ["Databases"],
      techniques: ["GROUP BY and aggregates", "NULL in SQL", "Subquery", "Window function", "Ranking", "Sorting"],
      structures: ["Relational table"],
      rust: [],
    },
    input: {
      fields: [{ id: "tabele", label: "tabele", size: 60 }],
      presets: [
        { label: "Dvoje sa najvećom platom", values: { tabele: "Employee: 1 300 | 2 200 | 3 300 | 4 100" } },
        { label: "Sve plate različite", values: { tabele: "Employee: 1 100 | 2 200 | 3 300" } },
        { label: "Svi primaju isto", values: { tabele: "Employee: 1 300 | 2 300 | 3 300" } },
        { label: "Jedan zaposleni", values: { tabele: "Employee: 1 100" } },
        { label: "Dvoje i na drugom mestu", values: { tabele: "Employee: 1 80 | 2 120 | 3 80 | 4 120 | 5 60 | 6 120" } },
        { label: "Prazna tabela", values: { tabele: "Employee:" } },
      ],
      parse({ tabele }) {
        const tables = sql.parse(tabele, schema), rows = tables.Employee;
        if (rows.length > 8) throw new Error("Za prikaz najviše 8 zaposlenih.");
        if (rows.flat().some((v) => v === null)) throw new Error("Plata i id ovde ne mogu da budu NULL.");
        if (rows.some(([id, s]) => id < 0 || id > 9999 || s < 0 || s > 999999)) throw new Error("id je od 0 do 9999, a plata od 0 do 999999.");
        return { tables };
      },
      random(rnd) {
        const n = Math.floor(rnd() * 9), k = 1 + Math.floor(rnd() * 5);
        return { tables: { Employee: Array.from({ length: n }, (_, i) => [i + 1, 100 * (1 + Math.floor(rnd() * k))]) } };
      },
      // Nezavisno od scena: jedan prolaz koji pamti dve najveće različite plate.
      valid({ tables }, answer) {
        let a = null, b = null;
        for (const [, v] of tables.Employee) { if (a === null || v > a) { b = a; a = v; } else if (v < a && (b === null || v > b)) b = v; }
        return answer.length === 1 && answer[0].SecondHighestSalary === b;
      },
    },
    sql: { tables: schema, ordered: false },
    scenes: [task, below, skip, window_],
    compare: {
      verdictTitle: "Izabrano: MAX ispod MAX",
      verdict: () => `<p>Jedino od tri koje ništa ne uređuje: dva prolaza i dva zapamćena broja. Uz to ne traži ni <code>DISTINCT</code>, ni omotač za <code>NULL</code>, jer oba slučaja rešavaju znak <code>&lt;</code> i sam <code>MAX</code>.</p>
        <ul><li><b>Gde izabrano gubi:</b> čim se umesto druge traži treća ili N-ta plata. Tada su druga dva rešenja izmena jednog broja, a ovo traži nov nivo ugnežđivanja po mestu.</li>
        <li><b>I gde još:</b> kad uz platu treba i ime. <code>MAX</code> vraća samo broj, a <code>DENSE_RANK</code> čuva ceo red.</li>
        <li><b>Sa indeksom na <code>salary</code></b> prva dva rešenja čitaju samo kraj indeksa, pa razlika u vremenu gotovo nestaje.</li>
        <li><b>Vreme nije mereno.</b> Zavisi od baze i plana, pa bi brojke iz jednog alata važile samo za njega.</li></ul>`,
      article: [
        ["Kako koje rešenje prolazi kroz zamke", `
          <table><thead><tr><th>slučaj</th><th>MAX ispod MAX</th><th>DISTINCT i OFFSET</th><th>DENSE_RANK</th></tr></thead><tbody>
          <tr><td>dvoje sa najvećom platom</td><td>rešava <code>&lt;</code></td><td>rešava <code>DISTINCT</code></td><td>rešava izbor funkcije</td></tr>
          <tr><td>dvoje sa drugom platom</td><td>rešava spoljni <code>MAX</code></td><td>rešava <code>DISTINCT</code></td><td>rešava spoljni <code>MAX</code></td></tr>
          <tr><td>druge plate nema</td><td><code>MAX</code> daje <code>NULL</code></td><td>zagrada daje <code>NULL</code></td><td><code>MAX</code> daje <code>NULL</code></td></tr>
          <tr><td>šta se lako zaboravi</td><td>ništa</td><td>omotač i <code>DISTINCT</code></td><td><code>RANK</code> umesto <code>DENSE_RANK</code></td></tr></tbody></table>`],
        ["Koliko posla, sa indeksom i bez njega", `
          <p>SQLite 3.40, 100.000 zaposlenih, sve plate različite. Broji se količina posla, u koracima virtuelne mašine (<code>.stats vmstep</code>), a ne vreme.</p>
          <table><thead><tr><th>indeks na salary</th><th>MAX ispod MAX</th><th>DISTINCT i OFFSET</th><th>DENSE_RANK</th></tr></thead><tbody>
          <tr><td>ne</td><td>1.300.015</td><td>1.100.097</td><td>4.300.033</td></tr>
          <tr><td>da</td><td>34</td><td>33</td><td>3.700.031</td></tr></tbody></table>
          <p>Bez indeksa izabrano rešenje ovde ima čak nešto više koraka, jer tabelu čita dvaput. Koraci nisu jednako teški: kod drugog rešenja deo njih je upis u privremeno stablo, a ovde je svaki samo poređenje. Zato ova tabela ne kaže ko je brži, nego da se prva dva malo razlikuju, i da indeks sve menja. U MySQL-u plan može da bude drugačiji.</p>`],
        ["Zašto je NULL bolji od praznog rezultata", `
          <p>Program koji pozove upit obično uzme prvi red i iz njega prvu kolonu. Ako reda nema, to je poseban slučaj koji svaki pozivalac mora da obradi, a često ne obradi. Ako red uvek postoji, ostaje samo pitanje da li je vrednost poznata, i to svaki jezik ume da izrazi: u Rustu bi to bio <code>Option&lt;i32&gt;</code>.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b><code>WHERE salary NOT IN (SELECT MAX(salary) ...)</code>.</b> Isto što i prvo rešenje, sa <code>NOT IN</code> umesto <code>&lt;</code>.</li>
          <li><b>Spajanje tabele sa samom sobom</b>, <code>a.salary &lt; b.salary</code>, pa <code>MAX(a.salary)</code>. Tačno, ali pravi parove svakog sa svakim, do O(n²) redova.</li>
          <li><b>Prebrojavanje većih plata.</b> Suštinski drugačije, i važi za svako N, pa je obrađeno u <a href="../leetcode_0177_nth_highest_salary/index.html">zadatku 177</a>.</li>
          <li><b><code>ORDER BY</code> bez omotača.</b> Nije ispravno: vraća prazan rezultat kad druge plate nema.</li></ul>`],
      ],
    },
  });
})();
