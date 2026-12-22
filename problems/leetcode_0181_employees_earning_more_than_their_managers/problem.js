// Employees Earning More Than Their Managers: kadrovi i crtanje. Motor je u shared/lc.js, upite proverava scripts/dev/sql_check.mjs.
(() => {
  const { mark, sql, diagram, esc } = LC;
  const schema = { Employee: [["id", "int"], ["name", "text"], ["salary", "int"], ["managerId", "int"]] };
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0]));
  /** Oblik imenice uz broj: 1 red, 2 reda, 5 redova. */
  const noun = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const rowsWord = (n) => `${n} ${noun(n, "red", "reda", "redova")}`;
  const who = (r) => `<b>${esc(r.name)}</b>`;
  const names = (rows) => list(rows.map(who));

  // ---------- račun ----------
  const rowsOf = (input) => input.tables.Employee.map(([id, name, salary, managerId]) => ({ id, name, salary, managerId }));
  /** Red šefa, ili undefined kad šefa nema (managerId je NULL, ili takvog id-a nema u tabeli). */
  const bossOf = (rows, r) => (r.managerId === null ? undefined : rows.find((x) => x.id === r.managerId));
  const asRows = (rows) => rows.map((r) => ({ Employee: r.name }));
  /** Tri moguća ishoda uslova „plata > plata šefa“. */
  const verdictOf = (rows, r) => { const b = bossOf(rows, r); return !b ? "nepoznato" : r.salary > b.salary ? "tačno" : "netačno"; };

  // ---------- raspored ----------
  const RH = 30, T = 34, LEFT = 10;
  /** Tabela sa kolonama različite širine; rows je [{ id, v: [...] }]. undefined je još neizračunato polje. */
  const grid = (key, x, title, cols, rows, look = () => "idle") => {
    const left = cols.map((_, k) => x + cols.slice(0, k).reduce((s, c) => s + c[1], 0));
    return [
      mark.text(`${key}t`, x, T, title, { cls: "label", size: 14 }),
      ...cols.map(([name, w], k) => mark.text(`${key}h${k}`, left[k] + (w - 4) / 2, T + 22, name, { anchor: "middle", cls: "label", size: 12 })),
      ...rows.flatMap((r, i) => r.v.map((v, k) => mark.cell(`${key}${r.id}_${k}`, left[k], T + 30 + i * RH, cols[k][1] - 4, RH - 4, v === undefined ? "" : v === null ? "NULL" : String(v), { size: 13, state: v === undefined ? "ghost" : look(r, k, i) }))),
    ];
  };
  const midY = (i) => T + 43 + i * RH;
  const COLS = [["id", 40], ["name", 68], ["salary", 56], ["managerId", 74]];
  const employees = (key, title, rows, look) => grid(key, LEFT, title, COLS, rows.map((r) => ({ id: r.id, r, v: [r.id, r.name, r.salary, r.managerId] })), look);
  const output = (rows, x) => grid("out", x, "izlaz", [["Employee", 90]], rows.map((r) => ({ id: r.id, v: [r.name] })), () => "found");
  const EMPTY = [
    { blank: true, say: "Tabela je prazna, pa nema ni zaposlenih ni šefova." },
    { blank: true, out: true, answer: [], say: "Rezultat je tabela bez redova. To nije isto što i jedan red sa <code>NULL</code>." },
  ];
  const drawEmpty = (f) => [...employees("e", "Employee", [], undefined), ...(f.out ? output([], 300) : [])];

  /** Drvo firme: ko nema šefa stoji gore, ostali jedan nivo ispod svog šefa. */
  function chart(rows) {
    const kids = (r) => rows.filter((x) => bossOf(rows, x) === r), at = new Map();
    let leaf = 0;
    const put = (r, depth) => {
      const below = kids(r).map((k) => put(k, depth + 1));
      const x = below.length ? (below[0] + below.at(-1)) / 2 : 308 + 80 * leaf++;
      at.set(r.id, { x, y: 24 + depth * 54 });
      return x;
    };
    rows.filter((r) => !bossOf(rows, r)).forEach((r) => put(r, 0));
    return at;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaka strelica ka šefu je jedno poređenje", height: 344,
    lead: "Svi zaposleni su u jednoj tabeli, i šefovi među njima. Treba ispisati imena onih čija je plata <b>veća od plate njihovog šefa</b>.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Tabela ${code("Employee")} ima ${code("id")}, koji je ključ, zatim ${code("name")}, ${code("salary")} i ${code("managerId")}. U ${code("managerId")} stoji ${code("id")} šefa, a ${code("NULL")} ako ga nema. Traži se jedna kolona, ${code("Employee")}, sa imenima onih koji zarađuju više od svog šefa. Redosled nije zadat.</p>`],
      ["Ključno zapažanje", `
        <p>Posebne tabele šefova nema. Šef je običan red iste te tabele, a ${code("managerId")} je strelica do njega. Za svakog zaposlenog zato trebaju tačno <b>dva reda</b>: njegov i šefov. Nijedan treći red ne utiče na odgovor.</p>
        <p>Iz toga odmah sledi i broj poređenja: koliko strelica, toliko poređenja. Ko nema strelicu, nema ni poređenje. Težina zadatka je samo u tome da se dva reda iste tabele nađu jedan pored drugog, jer ${code("WHERE")} vidi samo jedan red odjednom.</p>`],
      ["Šta se ne pita", `
        <ul><li><b>Nije važna najveća plata.</b> Neko sa skromnom platom ulazi u odgovor ako mu je šef još skromnije plaćen.</li>
        <li><b>Nije važan šef mog šefa.</b> Gleda se samo jedan korak naviše. U početnom primeru Ana ima manje od Vere, ali joj Vera nije neposredni šef.</li>
        <li><b>Jednaka plata nije veća.</b> Ivo ima koliko i njegov šef, i ne ulazi.</li></ul>`],
      ["Ko nema šefa", `
        <p>Kod direktora je ${code("managerId")} jednak ${concept("null-u-sql", "NULL")}. Pošto nema sa kim da se poredi, ne može ni da zarađuje više od šefa. Oba rešenja ga izostavljaju bez posebnog uslova, ali iz dva različita razloga, i vredi videti oba.</p>`],
      ["Isto ime dvaput", `
        <p>Zaposleni se razlikuju po ${code("id")}, a ne po imenu. Ako dva Marka zarađuju više od svojih šefova, izlaz ima dva reda ${code("Marko")}. ${code("DISTINCT")} bi ovde bio greška, jer bi jednog izgubio. Ceo primer je u padajućem spisku.</p>`],
      ["Kako se ovde proverava", `
        <p>Oba upita su puštena u SQLite-u i u MariaDB-u, nad primerima sa stranice i nad slučajnim tabelama, i rezultat je upoređen sa animacijom. Tekst zadatka je napisan po sećanju, a na LeetCode nije poslato ništa. Vreme nije mereno.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length;
      if (!n) return EMPTY;
      const tied = rows.filter((r) => bossOf(rows, r)), free = rows.filter((r) => !bossOf(rows, r)), wins = tied.filter((r) => r.salary > bossOf(rows, r).salary);
      const lost = free.filter((r) => r.managerId !== null), first = tied[0], top = Math.max(...rows.map((r) => r.salary));
      const equal = tied.filter((r) => r.salary === bossOf(rows, r).salary);
      // Neko ko zarađuje više od neposrednog šefa, a manje od šefa iznad njega.
      const between = wins.find((r) => { const g = bossOf(rows, bossOf(rows, r)); return g && g.salary > r.salary; });
      return [
        { rows, step: 0, say: `Svi su u istoj tabeli. Nigde ne piše ko je šef: to se vidi samo po tome što neko pokazuje na njega iz kolone ${code("managerId")}.` },
        first
          ? { rows, step: 1, one: first, say: `${who(first)} ima ${code(`managerId = ${first.managerId}`)}. To nije ime ni plata, nego ${code("id")} drugog reda iste tabele: ${who(bossOf(rows, first))}. Dok se taj red ne nađe, šefova plata se ne zna.` }
          : { rows, step: 1, say: `Nijedan ${code("managerId")} ovde ne vodi do nekog reda, pa šefova praktično nema.` },
        { rows, step: 2, say: `Kad se isto uradi za sve, tabela postaje drvo. Svaka strelica vodi od zaposlenog ka šefu. Strelica je ${tied.length}, pa je i poređenja ${tied.length}.` },
        { rows, step: 3, say: `Bez strelice: ${names(free)}. ${lost.length ? `Kod ${names(lost)} ${code("managerId")} vodi na ${code("id")} kog u tabeli nema. ` : ""}Nema šefa, nema ni poređenja, pa ${free.length > 1 ? "takvi redovi ne mogu" : "taj red ne može"} u odgovor, ma kolika plata bila. Najveća plata, ${top}, ovde ništa ne znači.` },
        { rows, step: 4, say: wins.length ? `Sada svaka strelica poredi svoja dva kraja. Plata je veća od šefove na ${wins.length} ${noun(wins.length, "strelici", "strelice", "strelica")}: ${names(wins)}.${between ? ` ${who(between)} ima manje od reda ${who(bossOf(rows, bossOf(rows, between)))}, dva nivoa iznad, ali se taj red ne pita.` : ""}${equal.length ? ` Iste plate kao kod šefa: ${names(equal)}. To nije veće.` : ""}` : "Svaka strelica poredi svoja dva kraja. Nigde donja plata nije veća od gornje." },
        { rows, step: 5, wins, answer: asRows(wins), say: wins.length ? `Odgovor: ${names(wins)}. Svaki red izlaza potiče od jedne strelice, pa se niko ne javlja dvaput.` : "Odgovor je prazna tabela." },
      ];
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const { rows, step } = f, at = chart(rows), boss = f.one && bossOf(rows, f.one), win = (r) => verdictOf(rows, r) === "tačno";
      const lone = (r) => !bossOf(rows, r);
      const m = employees("e", "Employee", rows, ({ r }, k) => {
        if (step === 1 && !f.one) return k === 3 ? "compare" : "idle";
        if (step === 1) return r === f.one ? (k === 3 ? "active" : "seen") : r === boss ? (k ? "seen" : "found") : "idle";
        if (step === 3) return lone(r) ? "compare" : "dim";
        if (step >= 4) return win(r) ? "found" : "dim";
        return step === 2 && k === 3 && !lone(r) ? "active" : "idle";
      });
      if (step >= 1) for (const r of rows) {
        const p = at.get(r.id), b = bossOf(rows, r), shown = step >= 2 || r === f.one || r === boss;
        if (!shown) continue;
        const state = step === 1 ? (r === boss ? "found" : "active") : step === 3 ? (lone(r) ? "compare" : "dim") : step >= 4 ? (win(r) ? "found" : "idle") : "idle";
        m.push(...diagram.box(`b${r.id}`, { x: p.x - 36, y: p.y, w: 72, h: 38 }, r.name, { lines: [String(r.salary)], size: 12, small: 12, state }));
        if (b) { const q = at.get(b.id); m.push(mark.link(`l${r.id}`, p.x, p.y - 1, q.x, q.y + 40, { arrow: true, state: step === 1 ? "active" : step >= 4 ? (win(r) ? "found" : "dim") : step === 3 ? "dim" : "active" })); }
      }
      if (f.wins) m.push(mark.text("ans", LEFT, 290, "izlaz", { cls: "label", size: 14 }), ...f.wins.map((r, i) => mark.cell(`a${r.id}`, LEFT + i * 74, 300, 70, 26, r.name, { size: 13, state: "found" })));
      return m;
    },
  };

  // ---------- 1. samospajanje ----------
  const join = {
    id: "spoj", tab: "1. Samospajanje", name: "Samospajanje", file: "self_join", best: true, technique: ["Self join", "Table join"],
    title: "Dve kopije iste tabele, jedna pored druge", height: 264, time: "O(n log n)", space: "O(1)",
    lead: "Levo je tabela u ulozi zaposlenih, desno ista ta tabela u ulozi šefova. Spoj svakom zaposlenom dopiše red njegovog šefa, pa su obe plate u istom redu.",
    pro: "Oba reda su cela na raspolaganju, pa uz ime lako ide i šefovo ime ili razlika plata", con: "Uloge su samo u skraćenicama: obrnut <code>ON</code> prolazi bez greške i odgovara na drugo pitanje",
    why: [["Prednost", "Jedno spajanje po ključu, a zaposleni bez šefa otpadne sam."], ["Mana", "Ako se <code>e</code> i <code>m</code> u uslovu zamene, upit i dalje radi, samo vraća šefove."]],
    article: [
      ["Ideja", `
        <p>${code("WHERE")} gleda jedan red, a za odluku trebaju dva. ${concept("samospajanje", "Samospajanje")} to reši tako što se ista tabela u ${code("FROM")}-u navede dvaput, sa dva imena. ${code("e")} igra ulogu zaposlenog, a ${code("m")} ulogu šefa. Uslov ${code("m.id = e.managerId")} kaže da je ${code("m")} baš njegov šef.</p>
        <p>Podaci se pritom ne kopiraju. Baza drži jednu tabelu, a čita je na dva mesta.</p>`],
      ["Zašto je tačno", `
        <p>${code("id")} je ključ, pa za jedan ${code("managerId")} postoji <b>najviše jedan</b> red ${code("m")}. Zaposleni zato daje najviše jedan spojen red, i niko se ne umnožava.</p>
        <p>Kad je ${code("managerId")} jednak ${code("NULL")}, uslov u ${code("ON")} nije tačan ni za jedan ${code("m")}. Običan ${code("JOIN")} takav red izostavi još <i>pre</i> poređenja plata. Isto važi ako ${code("managerId")} pokazuje na red kog nema.</p>`],
      ["Zašto JOIN, a ne LEFT JOIN", `
        <p>${code("LEFT JOIN")} bi zadržao i direktora, sa ${code("NULL")} na mestu šefove plate. Zatim bi ga ${code("WHERE e.salary &gt; m.salary")} ipak izbacio, jer poređenje sa ${code("NULL")} nije tačno. Rezultat je isti, pa ${code("LEFT")} samo navodi čitaoca da traži razlog kog nema. Bio bi potreban da se uz svakog zaposlenog traži i ime šefa, pa i kad ga nema.</p>`],
      ["Složenost", `
        <p>Za svaki od n redova se po ključu nađe jedan red: n silazaka kroz indeks, ukupno O(n log n), bez dodatne memorije. Za 2.000 zaposlenih to je 2.000 kratkih pretraga, od po desetak poređenja.</p>
        <p>Provereno: u SQLite-u je plan ${code("SEARCH m USING INTEGER PRIMARY KEY")}, a u MariaDB-u ${code("eq_ref")} po ključu ${code("PRIMARY")}. Bez ključa bi baza mogla da napravi heš tabelu, pa je to O(n) vremena i O(n) memorije, ili da za svakog čita celu tabelu, O(n²). Ovde je ${code("id")} ključ, pa do toga ne dolazi.</p>`],
      ["Zamke", `
        <ul><li><b>Obrnut uslov.</b> ${code("ON e.id = m.managerId")} pravi od ${code("e")} šefa. Upit tada ispiše šefove koji zarađuju više od nekog svog podređenog. Na početnom primeru to su Vera i Boris, umesto Ane i Mile.</li>
        <li><b>Bez skraćenica.</b> ${code("name")} i ${code("salary")} postoje u obe kopije, pa samo ${code("SELECT name")} baza odbija kao dvosmisleno.</li>
        <li><b>Naziv kolone.</b> Traži se ${code("Employee")}, isto kao ime tabele. To je dozvoljeno, jer su imena kolona i tabela odvojena.</li>
        <li><b>${code("DISTINCT")} iz predostrožnosti.</b> Izbacio bi drugog zaposlenog istog imena.</li></ul>`],
      ["Kad treba više od jednog nivoa", `
        <p>Za šefa iznad šefa dodaje se treća kopija: ${code("JOIN Employee AS g ON g.id = m.managerId")}. Broj nivoa je tako upisan u upit. Kad je dubina nepoznata, potreban je rekurzivni ${code("WITH RECURSIVE")}, a to je već obilazak drveta.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length;
      if (!n) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "SELECT e.name" : "FROM Employee AS e"] }));
      const f = [{ rows, pairs: [], hl: ["FROM Employee AS e", "JOIN Employee AS m"], say: `Ista tabela stoji dvaput. Levo su redovi u ulozi zaposlenih, ${code("e")}, a desno isti ti redovi u ulozi šefova, ${code("m")}. U memoriji nema druge kopije; dva su samo imena.` }];
      const pairs = [], asked = new Map(), told = {};
      const once = (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; };
      rows.forEach((r) => {
        const b = bossOf(rows, r);
        if (b) { pairs.push({ r, b }); asked.set(b.id, (asked.get(b.id) ?? 0) + 1); }
        const times = b && asked.get(b.id);
        const say = r.managerId === null ? once("null", `${who(r)}: ${code("managerId")} je ${code("NULL")}. Uslov ${code("m.id = NULL")} nije tačan ni za jedan red desno, pa par ne postoji. Običan ${code("JOIN")} takav red izostavlja, i do poređenja plata ni ne dolazi.`, `${who(r)} takođe nema šefa, pa nema ni spojenog reda.`)
          : !b ? `${who(r)} pokazuje na ${code(`id = ${r.managerId}`)}, a takvog reda nema. Ishod je isti kao bez šefa: nema para.`
            : times > 1 ? `${who(r)} ima istog šefa, ${who(b)}. Šefov red sme da uđe u koliko god parova treba; ${times === 2 ? "ništa se ne troši" : `ovo mu je ${times}. put`}.`
              : once("pair", `${who(r)} traži desno ${code(`id = ${r.managerId}`)}. Pošto je ${code("id")} ključ, takav red je najviše jedan: ${who(b)}. Spojen red sada ima obe plate.`, `${who(r)} nalazi red ${who(b)}.`);
        f.push({ rows, cur: r, b, pairs: [...pairs], hl: ["ON m.id = e.managerId"], say });
      });
      const wins = pairs.filter((p) => p.r.salary > p.b.salary).map((p) => p.r), equal = pairs.filter((p) => p.r.salary === p.b.salary);
      f.push({ rows, pairs: [...pairs], judged: true, hl: ["WHERE e.salary > m.salary"], say: pairs.length ? `Spojenih redova je ${pairs.length}, a svaki ima sve što treba. ${code("WHERE")} zato poredi dve kolone <i>istog</i> reda. Prolazi ih ${wins.length}.${equal.length ? ` Ista plata kao šefova nije dovoljna, jer ${code("&gt;")} traži veću: ${names(equal.map((p) => p.r))}.` : ""}` : `Spojenih redova nema, pa ${code("WHERE")} nema šta da proveri.` });
      f.push({ rows, pairs: [...pairs], judged: true, wins, answer: asRows(wins), hl: ["SELECT e.name"], say: wins.length ? `Iz preostalih redova se uzima ${code("e.name")}, dakle ime zaposlenog, a ne šefa: ${names(wins)}.` : "Nijedan red nije ostao, pa je rezultat prazan." });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const { rows, cur, b } = f, done = (r) => f.pairs.some((p) => p.r === r), won = (p) => p.r.salary > p.b.salary;
      const m = employees("e", "Employee AS e (zaposleni)", rows, ({ r }, k) => (f.judged ? "dim" : !cur ? "idle" : r === cur ? (k === 3 && !b ? "compare" : "active") : done(r) ? "seen" : "idle"));
      m.push(...grid("m", 296, "Employee AS m (šefovi)", COLS.slice(0, 3), rows.map((r) => ({ id: r.id, r, v: [r.id, r.name, r.salary] })), ({ r }) => (f.judged ? "dim" : r === b ? "found" : cur ? "dim" : "idle")));
      if (b) m.push(mark.link("ask", 246, midY(rows.indexOf(cur)), 293, midY(rows.indexOf(b)), { arrow: true, state: "found" }));
      else if (cur) m.push(mark.text("none", 246, midY(rows.indexOf(cur)) + 5, "nema", { size: 13 }));
      if (f.wins) m.push(...output(f.wins, 500));
      else m.push(...grid("p", 478, "spojeni redovi", [["e.name", 68], ["e.salary", 68], ["m.name", 68], ["m.salary", 68]], f.pairs.map((p) => ({ id: p.r.id, p, v: [p.r.name, p.r.salary, p.b.name, p.b.salary] })), ({ p }, k) => (f.judged ? (won(p) ? "found" : k % 2 ? "compare" : "dim") : p.r === cur ? "active" : "seen")));
      return m;
    },
  };

  // ---------- 2. podupit po redu ----------
  const correlated = {
    id: "podupit", tab: "2. Podupit po redu", name: "Podupit po redu", file: "correlated", technique: ["Subquery", "NULL in SQL"],
    title: "Za svakog zaposlenog posebno pitaj za platu šefa", height: 264, time: "O(n log n)", space: "O(1)",
    lead: "Tabela se čita jednom, a šefova plata se za svaki red dobije malim upitom u zagradi. Kad šefa nema, zagrada vredi <code>NULL</code>, i uslov nije ni tačan ni netačan.",
    pro: "Broj redova se ne menja: podupit samo daje broj za poređenje", con: "Vraća jednu kolonu; čim zatreba i šefovo ime, isti red se traži još jednom",
    why: [["Prednost", "Čita se kao rečenica: plata veća od plate njegovog šefa."], ["Mana", "Za svaki red se pokreće poseban upit, i to da ga baza prevede u spoj nije zajamčeno."]],
    article: [
      ["Ideja", `
        <p>${concept("podupit", "Podupit")} u zagradi stoji tamo gde bi inače stajao broj. U njemu se pominje ${code("e.managerId")}, a ${code("e")} je red spoljnog upita. Zato nema jednu vrednost, nego za svakog zaposlenog svoju. Takav podupit se zove korelisan.</p>`],
      ["Zašto je tačno", `
        <p>Pošto je ${code("id")} ključ, podupit vraća najviše jedan red, pa je na mestu jedne vrednosti uvek dozvoljen. Moguća su tri ishoda:</p>
        <ul><li><b>tačno:</b> šef postoji i plaćen je manje; red prolazi;</li>
        <li><b>netačno:</b> šef postoji, ali plata nije veća;</li>
        <li><b>nepoznato:</b> šefa nema, podupit je ${concept("null-u-sql", "NULL")}, i poređenje nema odgovor.</li></ul>
        <p>${code("WHERE")} propušta samo „tačno“, pa su poslednja dva u rezultatu ista. Ali nisu ista čim se uslov okrene.</p>`],
      ["Zamka: suprotno pitanje", `
        <p>„Ko <i>ne</i> zarađuje više od svog šefa?“ izgleda kao isti upit sa ${code("NOT")}. Međutim, ${code("NOT")} od nepoznatog je opet nepoznato, pa direktor nije ni u jednom od dva rezultata. Zbir dva spiska tada nije ceo spisak zaposlenih. Ako ga treba ubrojati, to mora da se napiše: ${code("OR e.managerId IS NULL")}. Pretposlednji kadar to pokazuje.</p>`],
      ["Složenost", `
        <p>Jedan prolaz kroz tabelu i po jedna pretraga po ključu za svaki red: O(n log n), bez dodatne memorije. Dakle isto kao spoj. U MariaDB-u je i plan isti: pretraga ${code("eq_ref")} po ključu, samo se u ispisu zove ${code("DEPENDENT SUBQUERY")}.</p>
        <p>Razlika bi bila velika da ${code("id")} nije ključ. Spoju baza tada može da napravi pomoćni indeks ili heš tabelu. Za podupit SQLite to ne radi, nego za svakog zaposlenog čita tabelu redom (${code("SCAN m")}), što je u najgorem slučaju O(n²).</p>`],
      ["Zamke u pisanju", `
        <ul><li><b>Zaboravljen prefiks.</b> ${code("WHERE m.id = managerId")} ne gleda zaposlenog. Ime se prvo traži unutra, pa se dobije ${code("m.managerId")}: šef koji je sam sebi šef. Takvog nema, podupit je uvek ${code("NULL")} i rezultat je prazan, bez poruke o grešci.</li>
        <li><b>${code("ANY")} i ${code("IN")}.</b> Ovde nisu potrebni, jer je vrednost jedna.</li></ul>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad iz drugog reda treba samo jedan broj, i to samo za uslov. Za izveštaj „ime, plata, ime šefa, plata šefa“ bila bi potrebna tri podupita, sva tri do istog reda. Tu spajanje kaže isto jednom.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length;
      if (!n) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "SELECT e.name" : "FROM Employee AS e"] }));
      const f = [{ rows, upTo: 0, hl: ["FROM Employee AS e"], say: `Čita se samo jedna tabela, red po red. Da bi uslov mogao da se proveri, svakom redu nedostaje jedan broj: plata šefa. Njega daje podupit.` }];
      const told = {}, asked = new Map(), once = (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; };
      rows.forEach((r, i) => {
        const b = bossOf(rows, r), v = verdictOf(rows, r);
        if (b) asked.set(b.id, (asked.get(b.id) ?? 0) + 1);
        const again = b && asked.get(b.id) > 1 ? ` Isto pitanje je već postavljeno (${asked.get(b.id)}. put), jer je šef isti, ali ga podupit u načelu postavlja iznova.` : "";
        const say = r.managerId === null ? once("null", `${who(r)}: traži se red sa ${code("id = NULL")}, a takav ne može da se nađe. Podupit bez ijednog reda vredi ${code("NULL")}. Poređenje ${code(`${r.salary} &gt; NULL`)} je <b>nepoznato</b>, a ${code("WHERE")} propušta samo tačno.`, `${who(r)}: opet ${code("NULL")}, i opet nepoznato.`)
          : !b ? `${who(r)}: ${code(`id = ${r.managerId}`)} ne postoji, pa je i ovde vrednost podupita ${code("NULL")}, a ishod nepoznat.`
            : `${who(r)}: podupit nalazi red ${who(b)} i vraća samo njegovu platu, ${b.salary}. Uslov ${code(`${r.salary} &gt; ${b.salary}`)} je <b>${v}</b>${r.salary === b.salary ? ", jer su plate jednake" : ""}.${again}`;
        f.push({ rows, i, upTo: i + 1, hl: [b ? "WHERE m.id = e.managerId" : "SELECT m.salary"], say });
      });
      const wins = rows.filter((r) => verdictOf(rows, r) === "tačno"), not = rows.filter((r) => verdictOf(rows, r) === "netačno"), unknown = rows.filter((r) => verdictOf(rows, r) === "nepoznato");
      f.push({ rows, upTo: n, split: true, hl: ["WHERE e.salary > ("], say: `Ishoda je tri, a ne dva: tačno ${wins.length}, netačno ${not.length}, nepoznato ${unknown.length}. ${unknown.length ? `Zato pazi na suprotno pitanje: ${code("NOT (e.salary &gt; ...)")} bi vratio samo one sa „netačno“. U tom rezultatu, kao ni u ovom, nema reda: ${names(unknown)}.` : "Ovde nepoznatih nema, pa bi uslov i njegova negacija zajedno pokrili sve redove. Sa prvim direktorom to više ne bi važilo."}` });
      f.push({ rows, upTo: n, wins, answer: asRows(wins), hl: ["SELECT e.name"], say: wins.length ? `Ostaju redovi sa „tačno“: ${names(wins)}. Isto kao kod spoja, samo što o šefu ovde znamo jedino platu.` : `Nijedan red nema „tačno“, pa je rezultat prazan.` });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const { rows } = f, cur = f.i == null ? null : rows[f.i], b = cur && bossOf(rows, cur), v = rows.map((r) => verdictOf(rows, r));
      const tone = (i) => ({ tačno: "found", netačno: f.split ? "active" : "dim", nepoznato: f.split ? "compare" : "dim" })[v[i]];
      const m = employees("e", "Employee AS e", rows, ({ r }, k, i) => (f.split || f.wins ? tone(i) : r === cur ? "active" : r === b ? (k === 2 ? "found" : "seen") : i < f.upTo ? "seen" : "idle"));
      m.push(...grid("q", 262, "izračunato za svaki red", [["(podupit)", 84], ["salary > ...", 100]], rows.map((r, i) => ({ id: r.id, v: i < f.upTo ? [bossOf(rows, r)?.salary ?? null, v[i]] : [undefined, undefined] })),
        (_, k, i) => (f.split || f.wins ? tone(i) : i === f.i ? (v[i] === "tačno" ? "found" : "compare") : "seen")));
      if (f.wins) m.push(...output(f.wins, 500));
      else if (cur) m.push(mark.text("sub", 478, T, "podupit za ovaj red", { cls: "label", size: 14 }),
        ...diagram.box("ask", { x: 478, y: 64, w: 260, h: 34 }, `m.id = ${cur.managerId ?? "NULL"}`, { size: 14, state: "active" }),
        ...diagram.box("got", { x: 478, y: 124, w: 260, h: 50 }, b ? `plata šefa: ${b.salary}` : "NULL", { lines: [b ? `nađen red: ${b.name}` : "nijedan red nije nađen"], size: 14, state: b ? "found" : "compare" }),
        mark.link("w", 608, 99, 608, 121, { arrow: true, state: b ? "found" : "compare" }));
      return m;
    },
  };

  LC.start({
    number: 181, title: "Employees Earning More Than Their Managers", difficulty: "Lako", url: "https://leetcode.com/problems/employees-earning-more-than-their-managers/", strict: true,
    meta: {
      date: "2026-12-19",
      card: "uparivanje-po-kljucu",
      summary: "Ko zarađuje više od svog šefa, kad je i šef red iste tabele. Dve uloge, jedna tabela.",
      topics: ["Databases"],
      techniques: ["NULL in SQL", "Subquery", "Self join", "Table join"],
      structures: ["Relational table"],
      rust: [],
    },
    input: {
      fields: [{ id: "tabele", label: "tabele", size: 70 }],
      presets: [
        { label: "Isti šef za troje, direktor bez šefa", values: { tabele: "Employee: 1 Vera 100 null | 2 Boris 70 1 | 3 Ana 85 2 | 4 Goran 60 2 | 5 Mila 75 2 | 6 Ivo 75 5" } },
        { label: "Primer iz zadatka", values: { tabele: "Employee: 1 Joe 70000 3 | 2 Henry 80000 4 | 3 Sam 60000 null | 4 Max 90000 null" } },
        { label: "Dva Marka", values: { tabele: "Employee: 1 Iva 50 null | 2 Marko 60 1 | 3 Petar 40 null | 4 Marko 45 3" } },
        { label: "Svako zarađuje više od šefa", values: { tabele: "Employee: 1 Ana 10 null | 2 Bob 20 1 | 3 Cica 30 2 | 4 Dule 40 3" } },
        { label: "Šef kog nema u tabeli", values: { tabele: "Employee: 1 Ana 90 7 | 2 Bob 95 1" } },
        { label: "Niko nema šefa", values: { tabele: "Employee: 1 Ana 10 null | 2 Bob 20 null" } },
        { label: "Prazna tabela", values: { tabele: "Employee:" } },
      ],
      parse({ tabele }) {
        const tables = sql.parse(tabele, schema), rows = rowsOf({ tables });
        if (rows.length > 6) throw new Error("Za prikaz najviše 6 zaposlenih.");
        for (const r of rows) {
          if (r.id === null || r.name === null || r.salary === null) throw new Error("Samo managerId sme da bude null.");
          if (r.id < 1 || r.id > 999 || r.salary < 0 || r.salary > 99999 || (r.managerId ?? 1) < 1 || (r.managerId ?? 1) > 999) throw new Error("id i managerId su od 1 do 999, a plata od 0 do 99999.");
          if (r.name.length > 7) throw new Error("Ime može da ima najviše 7 znakova.");
        }
        if (new Set(rows.map((r) => r.id)).size < rows.length) throw new Error("id je ključ tabele, pa ne sme da se ponovi.");
        for (const r of rows) { let b = r; for (let k = 0; b; k++) { if (k > rows.length) throw new Error("Šefovi čine krug, pa drvo ne može da se nacrta."); b = bossOf(rows, b); } }
        return { tables };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)], n = Math.floor(rnd() * 7), ids = [1, 2, 3, 4, 5, 6].sort(() => rnd() - 0.5).slice(0, n);
        // Šef je neko ranije izabran, pa kruga nema; povremeno ga nema uopšte, ili vodi na nepostojeći id.
        const rows = ids.map((id, i) => [id, pick(["Ana", "Bob", "Mila", "Marko"]), 10 * (1 + Math.floor(rnd() * 5)), rnd() < 0.1 ? 77 : i && rnd() < 0.8 ? ids[Math.floor(rnd() * i)] : null]);
        return { tables: { Employee: rows.sort(() => rnd() - 0.5) } };
      },
      // Nezavisno od scena: plate po id-u u mapi. Redosled nije propisan, pa se porede uređeni spiskovi.
      valid({ tables }, answer) {
        const pay = new Map(tables.Employee.map(([id, , salary]) => [id, salary]));
        const want = tables.Employee.filter(([, , s, boss]) => pay.has(boss) && s > pay.get(boss)).map(([, name]) => name);
        return want.sort().join() === answer.map((r) => r.Employee).sort().join();
      },
    },
    sql: { tables: schema, ordered: false },
    scenes: [task, join, correlated],
    compare: {
      verdictTitle: "Izabrano: samospajanje",
      verdict: () => `<p>Oba upita daju isti rezultat i, dok je ${code("id")} ključ, imaju istu složenost. Samospajanje je izabrano jer dva reda iste tabele stavlja jedan pored drugog, pa je sve o oba odmah dostupno, i jer u SQLite-u troši manje koraka.</p>
        <ul><li><b>Prema podupitu:</b> na 2.000 zaposlenih SQLite izvrši 13.974 koraka virtuelne mašine, a za podupit 25.974. To je količina posla, a ne vreme.</li>
        <li><b>Gde je svejedno:</b> MariaDB za oba pravi istu pretragu po ključu.</li>
        <li><b>Gde izabrano gubi:</b> kad se traži samo jedan broj za poređenje, podupit se lakše čita, i ne može greškom da zameni uloge zaposlenog i šefa.</li>
        <li><b>Vreme nije mereno.</b></li></ul>`,
      article: [
        ["Zašto direktor otpada u oba", `
          <table><thead><tr><th></th><th>samospajanje</th><th>podupit po redu</th></tr></thead><tbody>
          <tr><td>direktor, ${code("managerId")} je NULL</td><td>nema para, red nestaje u ${code("JOIN")}-u</td><td>red stigne do ${code("WHERE")}, uslov je nepoznat</td></tr>
          <tr><td>isti upit za suprotno pitanje (${code("&lt;=")})</td><td>direktora nema</td><td>direktora nema</td></tr>
          <tr><td>isti šef za više ljudi</td><td>šefov red u više parova</td><td>isto pitanje više puta</td></tr>
          <tr><td>treba i ime šefa</td><td>još jedno ime u ${code("SELECT")}-u</td><td>još jedan podupit</td></tr>
          <tr><td>kolona sa šefom nije jedinstvena</td><td>zaposleni se umnoži</td><td>MySQL: greška 1242</td></tr></tbody></table>
          <p>Poslednji red se ovde ne javlja, jer je ${code("id")} ključ. Vredi ga zapamtiti za tabele u kojima nije.</p>`],
        ["Koliko posla u SQLite-u", `
          <p>SQLite 3.40, 2.000 zaposlenih, svaki šef ima oko deset podređenih. Broje se koraci virtuelne mašine (${code(".stats vmstep")}), a ne vreme.</p>
          <table><thead><tr><th>${code("id")} je ključ</th><th>samospajanje</th><th>podupit po redu</th></tr></thead><tbody>
          <tr><td>da, kao u zadatku</td><td>13.974</td><td>25.974</td></tr>
          <tr><td>ne</td><td>41.971</td><td>826.807</td></tr></tbody></table>
          <p>U drugom redu SQLite za spoj sam napravi privremeni indeks, a za podupit ne. I tih 826.807 je blag slučaj: šefovi su ovde pri početku tabele, pa čitanje rano stane.</p>`],
        ["Iz stvarnog sveta", `
          <p>Isti oblik imaju svi zapisi koji pokazuju na drugi zapis svoje vrste: odgovor i komentar na koji odgovara, kategorija i nadkategorija, porudžbina i porudžbina koju zamenjuje. Pitanja su slična: gde je popust podređene kategorije veći od popusta nadređene, koji je zadatak zakazan pre onog od kog zavisi.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>${code("FROM Employee e, Employee m WHERE m.id = e.managerId AND ...")}.</b> Isti spoj u starijem zapisu. Kad se uslov zaboravi, nastaje svaki sa svakim.</li>
          <li><b>${code("EXISTS")}</b> sa oba uslova unutra: ${code("EXISTS (SELECT 1 FROM Employee AS m WHERE m.id = e.managerId AND m.salary &lt; e.salary)")}. Ista pretraga po ključu kao u drugom rešenju, samo se poređenje preselilo u podupit. Korisna razlika: ${code("EXISTS")} nikad nije nepoznat, pa ${code("NOT EXISTS")} vraća i direktora.</li>
          <li><b>Prozorska funkcija.</b> Šef i njegovi podređeni nemaju zajedničku vrednost u istoj koloni, pa bi tabela prvo morala da se udvoji sa ${code("UNION ALL")}. Više posla za isti odgovor.</li></ul>`],
      ],
    },
  });
})();
