// Combine Two Tables: kadrovi i crtanje. Motor i oznake su u shared/lc.js, upite proverava scripts/dev/sql_check.mjs.
(() => {
  const { mark, sql, diagram, esc } = LC;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const schema = {
    Person: [["personId", "int"], ["firstName", "text"], ["lastName", "text"]],
    Address: [["addressId", "int"], ["personId", "int"], ["city", "text"], ["state", "text"]],
  };
  const OUT = ["firstName", "lastName", "city", "state"];
  const names = (t) => schema[t].map(([c]) => c);

  // ---------- raspored ----------
  const CW = 82, RH = 28, TOP = 24, LOW = 226, CAP = 420, LEFT = 16, RIGHT = 416, HASH = 498;
  const rowY = (y, r) => y + 26 + r * RH;
  const midY = (y, r) => rowY(y, r) + 12.5;
  /** Tabela: naslov, imena kolona i redovi { id, cells, state }. Ključ polja je id reda, pa se red seli kad promeni mesto. */
  function grid(key, x, y, title, cols, rows) {
    const out = [mark.text(`${key}_t`, x, y, title, { cls: "label", size: 14 })];
    cols.forEach((c, k) => out.push(mark.text(`${key}_h${k}`, x + k * CW + 39, y + 19, c, { anchor: "middle", cls: "label", size: 12 })));
    rows.forEach((r, i) => r.cells.forEach((v, k) => out.push(mark.cell(`${key}${r.id}_${k}`, x + k * CW, rowY(y, i), 78, 25, v === null ? "NULL" : String(v), { size: 13, state: (Array.isArray(r.state) ? r.state[k] : r.state) ?? "idle" }))));
    return out;
  }
  const caption = (t) => (t ? [mark.text("cap", 380, CAP, t, { anchor: "middle", cls: "strong", size: 16 })] : []);
  const person = (input, state) => grid("p", LEFT, TOP, "Person", names("Person"), input.tables.Person.map((r, i) => ({ id: i, cells: r, state: state(i) })));
  const address = (input, y, state, extra = []) => grid("a", RIGHT, y, "Address", names("Address"), [...input.tables.Address.map((r, i) => ({ id: i, cells: r, state: state(i) })), ...extra]);

  // ---------- račun ----------
  /** Za svaku osobu: red iz Address, ili -1. Sama logika spoja, bez ičega iz upita. */
  const partners = ({ tables: { Person, Address } }) => Person.map(([id]) => Address.findIndex((a) => a[1] === id));
  const result = (input, i, j) => [input.tables.Person[i][1], input.tables.Person[i][2], j < 0 ? null : input.tables.Address[j][2], j < 0 ? null : input.tables.Address[j][3]];
  const asRows = (cells) => cells.map((c) => Object.fromEntries(OUT.map((k, i) => [k, c[i]])));
  const who = (input, i) => `<b>${esc(input.tables.Person[i][1])}</b>`;
  const list = (input, ids) => ids.map((i) => who(input, i)).join(", ");
  const rowsWord = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "red" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "reda" : "redova"}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaka osoba, i adresa ako je ima", height: 436,
    lead: "Osobe su u jednoj tabeli, adrese u drugoj. Za svaku osobu treba ispisati ime, prezime, grad i državu, a za onu bez adrese umesto grada i države <code>NULL</code>.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Tabela <code>Person</code> ima <code>personId</code>, <code>firstName</code> i <code>lastName</code>. Tabela <code>Address</code> ima <code>addressId</code>, <code>personId</code>, <code>city</code> i <code>state</code>. Traži se upit koji vraća <code>firstName, lastName, city, state</code> za <b>svaku</b> osobu iz <code>Person</code>. Ako osoba nema adresu, <code>city</code> i <code>state</code> su <code>NULL</code>.</p>
        <p>Cela težina zadatka je u reči „svaka“. Upit koji ispisuje samo osobe koje adresu imaju liči na tačan, i na mnogim podacima jeste tačan.</p>`],
      ["Šta veza između tabela jeste, a šta nije", `
        <p>Red iz <code>Person</code> ne pokazuje na red iz <code>Address</code>. Jedino što ih povezuje je jednaka vrednost u koloni <code>personId</code>. Niko zato ne garantuje da par postoji: osoba može da bude bez adrese, a adresa može da nosi broj osobe koje u <code>Person</code> nema. U početnom primeru ima i jednog i drugog.</p>
        <p>Više o tome: ${concept("relaciona-tabela", "relaciona tabela")}.</p>`],
      ["Koliko adresa sme da ima jedna osoba", `
        <p>Koliko se sećamo teksta zadatka, ključ tabele <code>Address</code> je <code>addressId</code>. To znači da se <code>addressId</code> ne ponavlja, ali ne kaže ništa o <code>personId</code>. Primeri se ipak ponašaju kao da osoba ima najviše jednu adresu, i ova stranica tu pretpostavku uzima izričito: ulaz sa dve adrese za istu osobu ne prima.</p>
        <p>Pretpostavka nije sitnica. Kad ne bi važila, <code>LEFT JOIN</code> bi dao po red za svaku adresu, a podupit po redu bi u MySQL-u prijavio grešku. To se vidi u scenama.</p>`],
      ["Tri načina", `
        <ol><li><b><code>LEFT JOIN</code>:</b> spajanje koje levi red zadržava i kad nema para.</li>
        <li><b>Podupit po redu:</b> za svaku osobu se posebno pita za grad, pa posebno za državu.</li>
        <li><b>Dve gomile:</b> osobe sa parom i osobe bez para, svake svojim upitom, pa <code>UNION ALL</code>. To je <code>LEFT JOIN</code> rastavljen na delove.</li></ol>`],
      ["Šta se ovde proverava, a šta ne", `
        <p>Svaki upit sa ove stranice se pri izradi stranice stvarno izvršava u SQLite-u, nad primerima iz padajućeg spiska i nad slučajnim tabelama, i rezultat se poredi sa animacijom. LeetCode koristi MySQL. Korišćeni delovi jezika su isti u oba, a razlike su navedene tamo gde postoje. Tekst zadatka je napisan po sećanju, i rešenja nisu slata na sajt.</p>`],
    ],
    frames(input) {
      const { Person, Address } = input.tables, pair = partners(input), n = Person.length;
      const have = pair.flatMap((j, i) => (j < 0 ? [] : [i])), lack = pair.flatMap((j, i) => (j < 0 ? [i] : []));
      const orphan = Address.flatMap((_, j) => (pair.includes(j) ? [] : [j]));
      const all = Person.map((_, i) => result(input, i, pair[i]));
      return [
        { say: `Osobe su u jednoj tabeli, adrese u drugoj. U <code>Address</code> nema imena, a u <code>Person</code> nema gradova, pa odgovor mora da se sastavi iz obe.`, cap: `osoba: ${n}, adresa: ${Address.length}` },
        { links: true, say: have.length ? `Povezuje ih samo <b>jednaka vrednost</b> u koloni <code>personId</code>. Tako su nađeni parovi: ${have.length}.` : `Povezuje ih samo jednaka vrednost u koloni <code>personId</code>. Ovde nijedna osoba nema par u drugoj tabeli.`, cap: `parova: ${have.length}` },
        { links: true, lonely: true, say: `Niko ne obećava da par postoji. ${lack.length ? `Bez adrese: ${list(input, lack)}.` : n ? "Ovde svaka osoba ima adresu." : "Ovde osoba i nema."} ${orphan.length ? `Ima i adresa čije osobe nema u <code>Person</code>; ona se ne traži, jer zadatak polazi od osoba.` : ""}`, cap: `osoba bez adrese: ${lack.length}` },
        { links: true, title: "JOIN", rows: have, say: `Prvi pokušaj je običan <code>JOIN</code>. On po definiciji vraća samo <b>parove</b>, pa rezultat ima ${rowsWord(have.length)}.`, cap: `JOIN: ${rowsWord(have.length)}, a osoba je ${n}` },
        { links: true, title: "JOIN", rows: have, gone: lack, say: lack.length ? `Nedostaje: ${list(input, lack)}. Nema greške ni upozorenja, a ostali redovi su ispravni. Zato se ova greška obično otkrije kasno.` : n ? "Na ovim podacima se razlika ne vidi, jer svako ima par. Zato jedan primer nije dokaz da je upit ispravan." : "Nema osoba, pa nema ni šta da nestane.", cap: lack.length ? `izgubljeno osoba: ${lack.length}` : "ništa nije izgubljeno, ovaj put" },
        { links: true, title: "traženi rezultat", rows: Person.map((_, i) => i), done: true, answer: asRows(all), say: n ? `Traži se tačno po jedan red za svaku osobu. Gde para nema, u <code>city</code> i <code>state</code> stoji <code>NULL</code>, što znači „nepoznato“, a ne prazan tekst.` : "Bez osoba je i rezultat prazan, bez obzira na to koliko ima adresa.", cap: `redova: ${n}, koliko i osoba` },
      ];
    },
    draw(f, input) {
      const { Person, Address } = input.tables, pair = partners(input), m = [];
      m.push(...person(input, (i) => (f.gone?.includes(i) ? "compare" : f.lonely && pair[i] < 0 ? "compare" : f.links && pair[i] >= 0 ? "active" : "idle")));
      m.push(...address(input, TOP, (j) => (f.links && pair.includes(j) ? "active" : f.lonely ? "dim" : "idle")));
      if (f.links) pair.forEach((j, i) => { if (j >= 0) m.push(mark.link(`l${i}`, 262, midY(TOP, i), 412, midY(TOP, j), { state: "active" })); });
      if (f.title) m.push(...grid("o", LEFT, LOW, f.title, OUT, [...f.rows.map((i) => ({ id: i, cells: result(input, i, pair[i]), state: f.done ? "found" : "seen" })), ...(f.gone ?? []).map((i) => ({ id: i, cells: [Person[i][1], Person[i][2], "", ""], state: "ghost" }))]));
      if (f.gone?.length) m.push(mark.text("miss", RIGHT, midY(LOW, f.rows.length) + 5, "← ovih redova nema u rezultatu", { size: 14 }));
      return [...m, ...caption(f.cap)];
    },
  };

  // ---------- 1. LEFT JOIN ----------
  const join = {
    id: "spoj", tab: "1. LEFT JOIN", name: "LEFT JOIN", file: "left_join", best: true, technique: ["Table join", "NULL in SQL"],
    title: "Adrese u heš tabelu, pa jedno pitanje po osobi", height: 436,
    time: "O(m + n)", space: "O(m)",
    lead: "Levo je <code>Person</code>, i svaki njen red ostaje. Baza može prvo da složi adrese po <code>personId</code>, a zatim za svaku osobu postavi samo jedno pitanje.",
    pro: "Svaka tabela se čita jednom; red osobe ne može da nestane", con: "Uslov o desnoj tabeli, greškom stavljen u <code>WHERE</code>, ćutke poništi <code>LEFT</code>",
    why: [["Prednost", "Upit kaže tačno ono što zadatak kaže: svaka osoba, i adresa ako postoji. Kako će se par tražiti, bira baza."], ["Mana", "Ako osoba ima više adresa, dobije i više redova. Spoj to ne prijavljuje."]],
    article: [
      ["Ideja", `
        <p><code>LEFT JOIN</code> radi isto što i <code>JOIN</code>, uz jedno obećanje više: red leve tabele koji nije našao par ipak ide u rezultat, a kolone desne tabele u njemu su ${concept("null-u-sql", "NULL")}. „Leva“ je ona koja u upitu stoji ispred reči <code>LEFT JOIN</code>. Ovde je to <code>Person</code>, jer se traži svaka osoba.</p>
        <p>Da su tabele zamenjene, <code>FROM Address LEFT JOIN Person</code>, zadržala bi se svaka adresa, i ona bez osobe, a osoba bez adrese bi opet nestala.</p>`],
      ["Zašto je tačno", `
        <p>Za svaku osobu važi jedno od dvoje. Ako njen <code>personId</code> postoji u <code>Address</code>, uslov u <code>ON</code> prolazi tačno jednom, jer osoba ima najviše jednu adresu, i dobija se jedan red sa gradom i državom. Ako ne postoji, uslov ne prolazi nijednom, i baš za taj slučaj <code>LEFT</code> dodaje jedan red sa <code>NULL</code>. U oba slučaja je to jedan red po osobi.</p>
        <p>Adresa čije osobe nema ostaje neiskorišćena: niko iz leve tabele nije pitao za njen broj.</p>`],
      ["Šta baza zaista radi", `
        <p>Animacija prikazuje <b>heš spoj</b>: jednim prolazom se napravi ${concept("hes-tabela", "heš tabela")} od adresa, drugim se za svaku osobu pogleda u nju. Za n osoba i m adresa to je O(m + n) vremena i O(m) memorije. To je isti postupak kao traženje dopune u <a href="../leetcode_0001_two_sum/index.html">zadatku 1</a>.</p>
        <p>Plan ipak bira baza. <code>EXPLAIN QUERY PLAN</code> u SQLite-u 3.40 za ovaj upit, kad indeksa nema, kaže <code>SEARCH a USING AUTOMATIC COVERING INDEX (personId=?)</code>: SQLite nema heš spoj, nego sam napravi privremeni uređeni indeks, pa je to O((m + n) log m). Kad indeks na <code>personId</code> već postoji, koristi njega i ništa ne gradi. MySQL ume heš spoj od verzije 8.0.18, a za <code>LEFT JOIN</code> od 8.0.20. Bez ijedne od tih pomoći ostaje petlja u petlji, O(m · n).</p>`],
      ["Zamka: WHERE poništi LEFT", `
        <p>Recimo da treba ispisati adresu samo ako je u Srbiji, ali i dalje sve osobe. Dva upita liče, a nisu isti:</p>
        <pre>... LEFT JOIN Address AS a
  ON a.personId = p.personId AND a.state = 'Srbija'   -- sve osobe

... LEFT JOIN Address AS a
  ON a.personId = p.personId
WHERE a.state = 'Srbija'                              -- osobe nestaju</pre>
        <p><code>ON</code> odlučuje šta je <i>par</i>. <code>WHERE</code> se primenjuje posle spajanja, na gotove redove, i od njih zadrži samo one za koje je uslov tačan. U dopisanom redu je <code>a.state</code> jednako <code>NULL</code>, a <code>NULL = 'Srbija'</code> nije tačno, nego nepoznato. Red otpada, i <code>LEFT JOIN</code> se ponaša kao običan <code>JOIN</code>. Predposlednji kadar animacije pokazuje koji bi red tako nestao.</p>
        <p>Izuzetak je <code>WHERE a.personId IS NULL</code>: tu se namerno traže baš redovi bez para, kao u <a href="../leetcode_0183_customers_who_never_order/index.html">zadatku 183</a>.</p>`],
      ["Detalji u SQL-u", `
        <ul><li><code>LEFT JOIN</code> i <code>LEFT OUTER JOIN</code> su isto. Reč <code>OUTER</code> se sme izostaviti.</li>
        <li>Skraćenice <code>p</code> i <code>a</code> ovde nisu samo ukras: <code>personId</code> postoji u obe tabele, pa bez prefiksa upit ne prolazi, jer se ne zna na koju se misli.</li>
        <li><code>ON p.personId = a.personId</code> može da se napiše i kao <code>USING (personId)</code>. Značenje je isto.</li>
        <li>Redosled redova nije zadat, i bez <code>ORDER BY</code> nije obećan. Zadatak prima bilo koji.</li></ul>`],
    ],
    frames(input) {
      const { Person, Address } = input.tables, pair = partners(input), f = [], n = Person.length, m = Address.length;
      f.push({ built: 0, out: 0, hl: ["FROM Person AS p"], say: `Leva tabela je <code>Person</code>: svaki njen red će završiti u rezultatu. Za desnu baza može prvo da napravi heš tabelu po <code>personId</code>, da je ne bi čitala iznova za svaku osobu.`, cap: "1. deo: složi adrese po personId" });
      Address.forEach((a, j) => f.push({ built: j + 1, add: j, out: 0, hl: ["ON a.personId = p.personId"], say: j === 0 ? `Red adrese ${code(a[0])} ide pod ključ ${code(a[1])}, jer se upravo po toj koloni kasnije traži. <code>addressId</code> nikome ne treba, pa se i ne čuva.` : `Ključ ${code(a[1])}: ${esc(a[2])}, ${esc(a[3])}.${j === m - 1 ? " Tabela <code>Address</code> je pročitana jednom i više se ne dira." : ""}`, cap: `pročitano adresa: ${j + 1} od ${m}` }));
      Person.forEach(([id], i) => {
        const j = pair[i];
        f.push({ built: m, ask: i, out: i + 1, hl: j < 0 ? ["LEFT JOIN Address AS a"] : ["SELECT p.firstName"], say: j < 0 ? `${who(input, i)} traži ključ ${code(id)}, a njega nema. Običan <code>JOIN</code> bi ovaj red odbacio. <code>LEFT</code> ga zadržava i upisuje <code>NULL</code> za grad i državu.` : `${who(input, i)} traži ključ ${code(id)} i odmah ga nalazi: ${esc(Address[j][2])}, ${esc(Address[j][3])}.${i === pair.findIndex((x) => x >= 0) ? " Jedno pitanje, bez prolaska kroz sve adrese." : ""}`, cap: `pitanja: ${i + 1}, pročitano adresa: ${m}` });
      });
      const lost = pair.flatMap((j, i) => (j < 0 ? [i] : [])), known = pair.find((j) => j >= 0);
      if (lost.length && known != null) {
        const state = Address[known][3];
        f.push({ built: m, out: n, trap: state, hl: ["ON a.personId = p.personId"], say: `Zamka: da na kraju upita stoji ${code(`WHERE a.state = '${state}'`)}, otpali bi i redovi sa <code>NULL</code> (${list(input, lost)}), jer ${code(`NULL = '${state}'`)} nije tačno. <code>LEFT</code> bi bio poništen. Takav uslov ide u <code>ON</code>.`, cap: "WHERE na desnu tabelu briše redove bez para" });
      }
      f.push({ built: m, out: n, done: true, answer: asRows(Person.map((_, i) => result(input, i, pair[i]))), hl: ["LEFT JOIN Address AS a"], say: `Gotovo: po jedan red za svaku osobu. Svaka tabela je pročitana jednom, ukupno ${rowsWord(n + m)}.`, cap: `rezultat: ${rowsWord(n)}` });
      return f;
    },
    draw(f, input) {
      const { Person, Address } = input.tables, pair = partners(input), hit = f.ask != null ? pair[f.ask] : -1;
      const m = person(input, (i) => (i === f.ask ? "active" : i < f.out ? "seen" : "idle"));
      m.push(...address(input, LOW, (j) => (j === f.add ? "active" : j < f.built ? "dim" : "idle")));
      m.push(...grid("h", HASH, TOP, "heš tabela u memoriji", ["ključ", "city", "state"], Address.slice(0, f.built).map((a, j) => ({ id: j, cells: a.slice(1), state: j === f.add ? "active" : j === hit ? "found" : "idle" }))));
      if (f.ask != null && hit >= 0) m.push(mark.link("ask", 262, midY(TOP, f.ask), 494, midY(TOP, hit), { arrow: true, state: "found" }));
      if (f.ask != null && hit < 0) m.push(mark.link("ask", 262, midY(TOP, f.ask), 306, midY(TOP, f.ask), { arrow: true, state: "compare" }), mark.text("none", 314, midY(TOP, f.ask) + 5, `nema ključa ${Person[f.ask][0]}`, { size: 14 }));
      m.push(...grid("o", LEFT, LOW, "rezultat", OUT, Person.slice(0, f.out).map((_, i) => ({ id: i, cells: result(input, i, pair[i]), state: f.trap ? (pair[i] < 0 ? "compare" : Address[pair[i]][3] === f.trap ? "seen" : "dim") : f.done || i === f.ask ? "found" : "seen" }))));
      return [...m, ...caption(f.cap)];
    },
  };

  // ---------- 2. podupit po redu ----------
  const correlated = {
    id: "podupit", tab: "2. Podupit po redu", name: "Podupit po redu", file: "correlated", title: "Za svaku osobu se posebno traži grad, pa posebno država", height: 436,
    technique: ["Subquery", "NULL in SQL"],
    time: "O(m · n)", space: "O(1)",
    lead: "Nema spajanja: kolona u rezultatu je mali upit koji zna za trenutnu osobu. Ako ne nađe ništa, njegova vrednost je <code>NULL</code>.",
    pro: "Osoba ne može da nestane, jer <code>FROM</code> čita samo <code>Person</code>", con: "Svaka kolona iz druge tabele je nova pretraga; uz dve adrese u MySQL-u je greška",
    why: [["Prednost", "Broj redova je očigledan: koliko osoba, toliko redova. Podupit može samo da popuni polje, a ne da doda ili ukloni red."], ["Mana", "Za grad i državu iste osobe ista adresa se traži dvaput."]],
    article: [
      ["Ideja", `
        <p>${concept("podupit", "Podupit")} u zagradi stoji na mestu gde bi inače stajala kolona. U njemu se pominje <code>p.personId</code>, a <code>p</code> je red <i>spoljnog</i> upita. Takav podupit se zove <b>korelisan</b>: nema jedan rezultat, nego po jedan za svaku osobu.</p>
        <p>Spoljni <code>FROM</code> čita samo <code>Person</code>, pa je sigurno da će svaka osoba biti u rezultatu. <code>LEFT</code> ovde ne treba, jer se ništa i ne spaja.</p>`],
      ["Zašto je tačno, i pod kojim uslovom", `
        <p>Podupit na mestu jedne vrednosti može da vrati:</p>
        <ul><li><b>jedan red:</b> to je vrednost;</li>
        <li><b>nijedan red:</b> vrednost je <code>NULL</code>, što je baš ono što zadatak traži za osobu bez adrese;</li>
        <li><b>više redova:</b> u jedno polje ne može da stane više vrednosti. MySQL tada prekida ceo upit greškom 1242, „Subquery returns more than 1 row“. SQLite ćutke uzme prvi red.</li></ul>
        <p>Upit je dakle ispravan <b>samo zato što je <code>personId</code> u tabeli <code>Address</code> jedinstven po osobi</b>. Ništa u samom upitu tu pretpostavku ne čuva. <code>LIMIT 1</code> bi uklonio grešku, ali bi birao proizvoljnu adresu, i to u dva podupita nezavisno, pa bi grad mogao da bude iz jedne, a država iz druge.</p>`],
      ["Složenost", `
        <p>Bez indeksa svaki podupit čita tabelu <code>Address</code>. MySQL je čita do kraja, da bi otkrio eventualni drugi red; SQLite staje na prvom pogotku, što u najgorem slučaju ne menja ništa. Za n osoba, m adresa i dve kolone to je 2 · n · m pročitanih redova: za 10.000 osoba i 10.000 adresa 200 miliona, prema 20.000 kod spoja.</p>
        <p>Sa indeksom na <code>Address.personId</code> svaka pretraga je O(log m), i razlika se uglavnom izgubi. <code>EXPLAIN QUERY PLAN</code> u SQLite-u 3.40 bez indeksa za oba podupita ispisuje <code>SCAN a</code>: privremeni indeks, koji je napravio za <code>LEFT JOIN</code>, ovde ne pravi. Neke baze korelisan podupit same prevedu u spoj, ali na to ne treba računati.</p>`],
      ["Zamke", `
        <ul><li><b>Prefiks.</b> U <code>WHERE a.personId = personId</code> obe strane su kolona iz <code>Address</code>, jer se ime prvo traži u unutrašnjem upitu. Uslov je tada tačan za svaki red sa poznatim <code>personId</code>, i svaka osoba dobije tuđu adresu ili grešku.</li>
        <li><b>Dve adrese.</b> Upit radi mesecima, i stane onog dana kad neko unese drugu adresu.</li>
        <li><b>Treća kolona.</b> Kad zatreba i ulica, dodaje se treći podupit, i treća pretraga.</li></ul>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad iz druge tabele treba samo <b>jedna</b> vrednost, i kad je ona zaista jedna: broj porudžbina po kupcu, datum poslednje prijave. Agregat u podupitu, <code>(SELECT COUNT(*) ...)</code> ili <code>(SELECT MAX(...) ...)</code>, uvek vraća tačno jedan red, pa opasnosti od greške nema. Spoj bi u tom slučaju umnožio redove i tražio <code>GROUP BY</code>.</p>`],
    ],
    frames(input) {
      const { Person, Address } = input.tables, pair = partners(input), n = Person.length, m = Address.length, f = [];
      const k = pair.findIndex((j) => j >= 0);
      let read = 0;
      f.push({ read, filled: 0, hl: ["FROM Person AS p"], say: `Spoljni upit čita samo <code>Person</code>, pa rezultat ima tačno ${rowsWord(n)}. Ostaje da se za svaki popune dva polja, i za svako postoji poseban podupit.`, cap: "redovi su već poznati, polja nisu" });
      Person.forEach(([id], i) => {
        const j = pair[i];
        read += m;
        f.push({ read, at: i, col: "city", filled: 2 * i + 1, hl: ["SELECT a.city"], say: j < 0 ? `Podupit za grad osobe ${who(input, i)}: ${m ? `nijedan red u <code>Address</code> nema ${code(`personId = ${id}`)}` : "tabela adresa je prazna"}. Podupit koji ništa ne nađe ima vrednost <code>NULL</code>.` : `Podupit za grad osobe ${who(input, i)} upoređuje ${code(id)} sa svakim redom tabele <code>Address</code>. Poklapa se jedan: ${esc(Address[j][2])}.${i === k ? " MySQL ipak mora do kraja, jer bi drugi pogodak bio greška. SQLite bi stao na prvom." : ""}`, cap: `pročitano redova iz Address: ${read}` });
        read += m;
        f.push({ read, at: i, col: "state", filled: 2 * i + 2, hl: ["SELECT b.state"], say: i === 0 ? `Zatim podupit za državu iste osobe. On ne zna šta je prethodni našao, pa istu tabelu čita <b>ispočetka</b>.` : `Ista pretraga još jednom, za državu${j < 0 ? ", i opet bez rezultata" : `: ${esc(Address[j][3])}`}.`, cap: `pročitano redova iz Address: ${read}` });
      });
      if (k >= 0 && m < 5) f.push({ read, at: k, twice: true, filled: 2 * n, hl: ["(SELECT a.city"], say: `Zamka: kad bi osoba ${who(input, k)} imala još jednu adresu, podupit bi vratio dva grada za jedno polje. MySQL tada prekida ceo upit greškom, a SQLite uzme prvi red i ćuti.`, cap: "dva reda za jedno polje: greška 1242 u MySQL-u" });
      f.push({ read, done: true, filled: 2 * n, answer: asRows(Person.map((_, i) => result(input, i, pair[i]))), hl: ["FROM Person AS p"], say: n * m < 2 ? "Rezultat je isti kao kod spoja. Na ovako malom ulazu se cena ne vidi: ona je dva čitanja tabele <code>Address</code> po osobi." : `Rezultat je isti kao kod spoja, ali je iz <code>Address</code> pročitano ${rowsWord(read)}, a spoju je bilo dovoljno ${m}. Ovo važi bez indeksa; sa indeksom na <code>personId</code> razlika je mala.`, cap: n * m < 2 ? "isti rezultat kao spoj" : `pročitano ${read} umesto ${m}` });
      return f;
    },
    draw(f, input) {
      const { Person, Address } = input.tables, pair = partners(input), hit = f.at != null ? pair[f.at] : -1;
      const m = person(input, (i) => (i === f.at ? "active" : 2 * i + 2 <= f.filled ? "seen" : "idle"));
      m.push(...address(input, TOP, (j) => (f.at == null ? "idle" : j === hit ? "found" : "compare"), f.twice ? [{ id: "x", cells: ["?", Person[f.at][0], "drugi", "drugi"], state: "found" }] : []));
      if (f.at != null) for (let j = 0; j < Address.length + (f.twice ? 1 : 0); j++) m.push(mark.link(`s${j}`, 262, midY(TOP, f.at), 412, midY(TOP, j), { state: j === hit || j === Address.length ? "found" : "compare" }));
      m.push(...grid("o", LEFT, LOW, "rezultat", OUT, Person.map((p, i) => {
        const c = result(input, i, pair[i]), known = [true, true, 2 * i + 1 <= f.filled, 2 * i + 2 <= f.filled];
        const now = f.at === i ? (f.twice ? 2 : f.col === "city" ? 2 : 3) : -1;
        return { id: i, cells: c.map((v, q) => (known[q] ? v : "")), state: known.map((ok, q) => (f.done ? "found" : !ok ? "ghost" : q === now ? (f.twice ? "compare" : "active") : "seen")) };
      })));
      m.push(...diagram.box("read", { x: 470, y: 270, w: 220, h: 70 }, String(f.read), { lines: ["pročitano redova iz Address"], size: 24, state: f.done ? "compare" : "idle" }));
      return [...m, ...caption(f.cap)];
    },
  };

  // ---------- 3. dve gomile ----------
  const union = {
    id: "dve_gomile", tab: "3. Dve gomile", name: "UNION ALL dve gomile", file: "two_piles", title: "Osobe sa parom i osobe bez para, svake svojim upitom", height: 436,
    technique: ["Table join", "Subquery", "NULL in SQL"],
    time: "O(m · n)", space: "O(m)",
    lead: "<code>LEFT JOIN</code> rastavljen na delove: običan <code>JOIN</code> daje osobe koje par imaju, <code>NOT EXISTS</code> one koje nemaju, a <code>UNION ALL</code> ih stavi jedne ispod drugih.",
    pro: "Dve grupe mogu da dobiju sasvim različite kolone", con: "Isti uslov piše na dva mesta, i obe tabele se čitaju dvaput",
    why: [["Prednost", "Vidi se šta <code>LEFT JOIN</code> u stvari obećava: parove, i još one kojih među parovima nema."], ["Mana", "Dva uslova moraju da ostanu tačno suprotna. Ko promeni jedan, a drugi zaboravi, izgubi ili udvostruči redove."]],
    article: [
      ["Ideja", `
        <p>Svaka osoba pripada tačno jednoj od dve gomile: ima adresu, ili je nema. Prvu gomilu daje <code>JOIN</code>. Drugu daje <code>NOT EXISTS</code>, koji propušta osobu samo ako podupit ne nađe nijedan red. Za nju <code>NULL</code> upisujemo sami, kao običnu vrednost u <code>SELECT</code>-u.</p>
        <p>Delovi <code>UNION</code>-a moraju da imaju isti broj kolona istim redom. Imena kolona se uzimaju iz prvog.</p>`],
      ["Zašto je tačno", `
        <p>Uslovi „postoji red sa istim <code>personId</code>“ i „ne postoji red sa istim <code>personId</code>“ su suprotni. Zato nijedna osoba nije u obe gomile, i nijedna nije izostavljena. Kako osoba sa adresom ima najviše jednu, i u prvoj gomili se javlja jednom.</p>
        <p>Ovo je ujedno i definicija: <code>LEFT JOIN</code> je unija običnog spoja i levih redova bez para.</p>`],
      ["UNION ili UNION ALL", `
        <p>Razlika je cela reč i jedna prava greška. <code>UNION</code> izbacuje jednake redove. Dve <i>različite</i> osobe istog imena i prezimena, obe bez adrese, daju dva jednaka reda, <code>Ana Ilic NULL NULL</code>, i <code>UNION</code> bi od njih napravio jedan. U rezultatu nema <code>personId</code>, pa se to ne bi ni primetilo.</p>
        <p><code>UNION ALL</code> samo nadovezuje. Tačan je, i jeftiniji, jer ne mora da traži jednake redove. Primer „Dve Ane“ u padajućem spisku ima baš takve dve osobe.</p>`],
      ["Složenost", `
        <p>Prva polovina je isti spoj kao u prvom rešenju. Druga zavisi od toga kako baza izvršava <code>NOT EXISTS</code>. <code>EXPLAIN QUERY PLAN</code> u SQLite-u 3.40, bez indeksa, pokazuje <code>CORRELATED SCALAR SUBQUERY</code> sa <code>SCAN a</code>: za svaku osobu se adrese čitaju iznova, pa je najgori slučaj O(m · n). Sa indeksom na <code>personId</code> to je O(n log m). Baza koja ume <i>antispoj</i> obaviće i to jednim prolazom, O(m + n).</p>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad dve gomile ne treba da izgledaju isto: kupci sa porudžbinama dobijaju iznos, a oni bez njih datum prijave i oznaku „neaktivan“. Za ovaj zadatak, gde je razlika samo <code>NULL</code>, <code>LEFT JOIN</code> kaže isto jednom rečju.</p>`],
    ],
    frames(input) {
      const { Person } = input.tables, pair = partners(input), n = Person.length, f = [];
      const have = pair.flatMap((j, i) => (j < 0 ? [] : [i])), lack = pair.flatMap((j, i) => (j < 0 ? [i] : []));
      f.push({ one: [], two: [], hl: ["FROM Person AS p"], say: "Svaka osoba ili ima adresu ili je nema. Umesto jednog spoja koji pokriva oba slučaja, svaki slučaj dobija svoj upit.", cap: "dve gomile, zasad prazne" });
      have.forEach((i, k) => f.push({ at: i, link: true, one: have.slice(0, k + 1), two: [], hl: ["JOIN Address AS a"], say: k === 0 ? `Prvi upit, običan <code>JOIN</code>, vraća parove. ${who(input, i)} ima adresu, pa ide u prvu gomilu.` : `${who(input, i)} takođe ima par.`, cap: `prva gomila: ${k + 1}` }));
      if (!have.length) f.push({ one: [], two: [], hl: ["JOIN Address AS a"], say: "Prvi upit, običan <code>JOIN</code>, ovde nema nijedan par, pa prva gomila ostaje prazna.", cap: "prva gomila: 0" });
      const two = [];
      Person.forEach((_, i) => {
        const miss = pair[i] < 0;
        if (miss) two.push(i);
        f.push({ at: i, check: true, one: have, two: [...two], hl: ["WHERE NOT EXISTS"], say: miss ? `${who(input, i)}: u <code>Address</code> nema nijednog reda sa tim <code>personId</code>, pa <code>NOT EXISTS</code> propušta osobu u drugu gomilu. <code>NULL</code> za grad i državu upisujemo sami.` : `${who(input, i)}: adresa postoji, pa <code>NOT EXISTS</code> odbija.${i === have[0] ? " Osoba je već u prvoj gomili, i dvaput ne sme da se pojavi." : ""}`, cap: `druga gomila: ${two.length}` });
      });
      f.push({ one: [...have, ...lack], two: [], joined: true, hl: ["UNION ALL"], say: `<code>UNION ALL</code> nadovezuje drugu gomilu na prvu. Običan <code>UNION</code> bi usput izbacio jednake redove, pa bi dve osobe istog imena, obe bez adrese, postale jedna.`, cap: `${have.length} + ${lack.length} = ${n}` });
      f.push({ one: [...have, ...lack], two: [], joined: true, done: true, answer: asRows([...have, ...lack].map((i) => result(input, i, pair[i]))), hl: ["SELECT p.firstName"], say: `Rezultat ima ${rowsWord(n)}, koliko i <code>LEFT JOIN</code>. Redosled može da bude drugačiji, ali ga zadatak i ne propisuje.`, cap: `rezultat: ${rowsWord(n)}` });
      return f;
    },
    draw(f, input) {
      const pair = partners(input), hit = f.at != null ? pair[f.at] : -1;
      const m = person(input, (i) => (i === f.at ? "active" : f.one.includes(i) || f.two.includes(i) ? "seen" : "idle"));
      m.push(...address(input, TOP, (j) => (j === hit ? (f.check ? "compare" : "found") : "idle")));
      if (f.link) m.push(mark.link("pair", 262, midY(TOP, f.at), 412, midY(TOP, hit), { state: "found" }));
      if (f.check && hit >= 0) m.push(mark.link("pair", 262, midY(TOP, f.at), 412, midY(TOP, hit), { state: "compare" }));
      if (f.check && hit < 0) m.push(mark.text("none", 280, midY(TOP, f.at) + 5, "nema para", { size: 14 }));
      const rows = (ids) => ids.map((i) => ({ id: i, cells: result(input, i, pair[i]), state: f.done ? "found" : i === f.at ? "active" : pair[i] < 0 ? "compare" : "seen" }));
      m.push(...grid("o", LEFT, LOW, f.joined ? "UNION ALL" : "1. JOIN: imaju par", OUT, rows(f.one)));
      // Isti ključ „o“: redovi druge gomile se pri spajanju presele ispod prve.
      if (!f.joined) { const g = grid("o", RIGHT, LOW, "2. NOT EXISTS: nemaju par", OUT, rows(f.two)); m.push(...g.map((x) => (x.type === "text" ? { ...x, key: `q${x.key}` } : x))); }
      return [...m, ...caption(f.cap)];
    },
  };

  LC.start({
    number: 175, title: "Combine Two Tables", difficulty: "Lako", url: "https://leetcode.com/problems/combine-two-tables/", strict: true,
    meta: {
      date: "2026-12-19",
      card: "uparivanje-po-kljucu",
      summary: "Ime i adresa svake osobe iz dve tabele, i kad adrese nema. Običan JOIN takve osobe ćutke izgubi.",
      topics: ["Databases"],
      techniques: ["NULL in SQL", "Subquery", "Table join"],
      structures: ["Relational table"],
      rust: [],
    },
    input: {
      fields: [{ id: "tabele", label: "tabele", size: 70 }],
      presets: [
        { label: "Osoba bez adrese i adresa bez osobe", values: { tabele: "Person: 1 Ana Ilic | 2 Bob Stojic | 3 Mila Popov ; Address: 1 2 Nis Srbija | 2 4 Split Hrvatska | 3 3 Rim Italija" } },
        { label: "Dve Ane bez adrese", values: { tabele: "Person: 1 Ana Ilic | 2 Ana Ilic | 3 Bob Stojic ; Address: 1 3 Nis Srbija" } },
        { label: "Svi imaju adresu", values: { tabele: "Person: 1 Ana Ilic | 2 Bob Stojic ; Address: 1 2 Nis Srbija | 2 1 Rim Italija" } },
        { label: "Bez adresa", values: { tabele: "Person: 1 Ana Ilic | 2 Bob Stojic ; Address:" } },
        { label: "Bez osoba", values: { tabele: "Person: ; Address: 1 1 Nis Srbija" } },
        { label: "Obe prazne", values: { tabele: "Person: ; Address:" } },
      ],
      parse({ tabele }) {
        const tables = sql.parse(tabele, schema), { Person, Address } = tables;
        if (Person.length > 5 || Address.length > 5) throw new Error("Za prikaz najviše 5 osoba i 5 adresa.");
        if ([...Person, ...Address].flat().some((v) => v === null)) throw new Error("Ulazne tabele ovde nemaju NULL.");
        if ([...Person, ...Address].flat().some((v) => String(v).length > 9)) throw new Error("Vrednost može da ima najviše 9 znakova.");
        if (new Set(Person.map((r) => r[0])).size < Person.length) throw new Error("personId u tabeli Person mora da bude različit za svaku osobu.");
        if (new Set(Address.map((r) => r[1])).size < Address.length) throw new Error("Osoba ovde ima najviše jednu adresu; sa dve podupit po redu više nije ispravan.");
        return { tables };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)];
        const Person = Array.from({ length: Math.floor(rnd() * 6) }, (_, i) => [i + 1, pick(["Ana", "Bob", "Mila", "Ivan"]), pick(["Ilic", "Popov"])]);
        // Neki brojevi osoba iz Address namerno ne postoje u Person.
        const Address = [1, 2, 3, 4, 5, 6, 7].filter(() => rnd() < 0.5).slice(0, 5).sort(() => rnd() - 0.5).map((id, i) => [i + 1, id, pick(["Nis", "Rim", "Split"]), pick(["Srbija", "Italija"])]);
        return { tables: { Person, Address } };
      },
      // Nezavisno od scena: mapa po personId. Redosled nije propisan, pa se porede uređeni spiskovi.
      valid({ tables }, answer) {
        const by = new Map(tables.Address.map(([, id, city, state]) => [id, [city, state]]));
        const want = tables.Person.map(([id, a, b]) => JSON.stringify([a, b, ...(by.get(id) ?? [null, null])]));
        return want.sort().join() === answer.map((r) => JSON.stringify([r.firstName, r.lastName, r.city, r.state])).sort().join();
      },
    },
    sql: { tables: schema, ordered: false },
    scenes: [task, join, correlated, union],
    compare: {
      verdictTitle: "Izabrano: LEFT JOIN",
      verdict: () => `<p>Sva tri upita daju isti rezultat dok osoba ima najviše jednu adresu. <code>LEFT JOIN</code> je izabran jer ceo zahtev kaže jednom rečju, a bazi ostavlja da par traži kako joj je najjeftinije.</p>
        <ul><li><b>Prema podupitu:</b> bez indeksa se adrese čitaju jednom, a ne dvaput po osobi. U početnom primeru je to 3 prema 18 pročitanih redova, kad podupit ide do kraja tabele.</li>
        <li><b>Prema dve gomile:</b> uslov spajanja piše jednom, pa ne može da se razilazi sam sa sobom.</li>
        <li><b>Gde izabrano gubi:</b> kad osoba ipak ima dve adrese, <code>LEFT JOIN</code> ćutke vrati dva reda za nju. Podupit u MySQL-u tada stane sa greškom, što je ponekad baš ono što želiš.</li>
        <li><b>Vreme nije mereno.</b> Zavisi od baze, indeksa i plana, pa bi brojke iz jednog alata važile samo za njega.</li></ul>`,
      article: [
        ["Šta se menja kad se podaci promene", `
          <table><thead><tr><th>podaci</th><th>LEFT JOIN</th><th>podupit po redu</th><th>dve gomile</th></tr></thead><tbody>
          <tr><td>osoba bez adrese</td><td>red sa NULL</td><td>red sa NULL</td><td>red sa NULL</td></tr>
          <tr><td>adresa bez osobe</td><td>ne vidi se</td><td>ne vidi se</td><td>ne vidi se</td></tr>
          <tr><td>osoba sa dve adrese</td><td>dva reda</td><td>MySQL: greška; SQLite: prva</td><td>dva reda</td></tr>
          <tr><td>adresa bez <code>personId</code> (NULL)</td><td>ničiji par</td><td>ničiji par</td><td>ničiji par</td></tr>
          <tr><td>treba i treća kolona iz <code>Address</code></td><td>još jedno ime u SELECT-u</td><td>još jedan podupit</td><td>ime u prvoj i NULL u drugoj gomili</td></tr></tbody></table>`],
        ["Šta je sa indeksom", `
          <p>Indeks na <code>Address.personId</code> pomaže svim trima rešenjima, a najviše podupitu: njegovo O(m · n) postaje O(n log m). U stvarnoj bazi takva kolona je gotovo uvek indeksirana, jer se po njoj stalno spaja. Tada razlog za <code>LEFT JOIN</code> više nije brzina, nego to što uslov stoji na jednom mestu i što se iz upita vidi namera.</p>`],
        ["Koliko posla u SQLite-u", `
          <p>SQLite 3.40, 2.000 osoba i 2.000 adresa, od kojih 1.000 ima par. Broji se količina posla, u koracima virtuelne mašine (<code>.stats vmstep</code>), a ne vreme.</p>
          <table><thead><tr><th>indeks na <code>Address.personId</code></th><th>LEFT JOIN</th><th>podupit po redu</th><th>dve gomile</th></tr></thead><tbody>
          <tr><td>ne</td><td>52.010</td><td>20.042.006</td><td>10.061.012</td></tr>
          <tr><td>da</td><td>34.008</td><td>58.006</td><td>47.010</td></tr></tbody></table>
          <p>Za <code>LEFT JOIN</code> bez indeksa SQLite sam napravi privremeni, pa razlika u prvom redu nije u spajanju, nego u tome što za podupite to ne radi. U MySQL-u plan može da bude drugačiji.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Običan <code>JOIN</code>.</b> Nije ispravan: gubi osobe bez adrese. Prikazan je u sceni „Zadatak“.</li>
          <li><b><code>RIGHT JOIN</code></b> sa zamenjenim tabelama. Isti spoj napisan naopako; čita se teže.</li>
          <li><b><code>NATURAL LEFT JOIN</code>.</b> Spaja po svim kolonama istog imena. Ovde je to samo <code>personId</code>, pa radi, ali prestaje da radi čim neko u obe tabele doda, recimo, <code>createdAt</code>.</li>
          <li><b>Spajanje uređenih tabela.</b> Ako su obe već uređene po <code>personId</code>, dovoljan je jedan zajednički prolaz. To je plan koji bira baza, a ne drugi upit.</li></ul>`],
      ],
    },
  });
})();
