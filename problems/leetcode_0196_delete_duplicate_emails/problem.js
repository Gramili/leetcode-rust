// Delete Duplicate Emails: kadrovi i crtanje. Motor je u shared/lc.js, upite proverava scripts/dev/sql_check.mjs.
(() => {
  const { mark, sql, esc } = LC;
  const schema = { Person: [["id", "int"], ["email", "text"]] };
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0]));
  /** Oblik imenice uz broj: 1 red, 2 reda, 5 redova. */
  const noun = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const rowsWord = (n) => `${n} ${noun(n, "red", "reda", "redova")}`;
  const mail = (e) => `<b>${esc(e)}</b>`;
  const onceOf = () => { const told = {}; return (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; }; };

  // ---------- račun ----------
  // Redosled iz ulaza se čuva: najmanji id ne mora da bude prvi red koji se pročita.
  const rowsOf = (input) => input.tables.Person.map(([id, email]) => ({ id, email }));
  /** Grupe po adresi, redom prvog pojavljivanja: { email, keep } sa najmanjim id-om. */
  function groupsOf(rows) {
    const g = [];
    for (const r of rows) { const x = g.find((y) => y.email === r.email); if (x) x.keep = Math.min(x.keep, r.id); else g.push({ email: r.email, keep: r.id }); }
    return g;
  }
  /** Stanje tabele posle brisanja, onako kako ga čita `after`: po id-u. */
  const state = (rows) => [...rows].sort((a, b) => a.id - b.id).map(({ id, email }) => ({ id, email }));

  // ---------- raspored ----------
  const RH = 30, T = 34, MAIL = 106;
  /** Tabela sa kolonama različite širine; rows je [{ id, v: [...] }]. undefined je prazno mesto. */
  const grid = (key, x, title, cols, rows, look = () => "idle") => {
    const left = cols.map((_, k) => x + cols.slice(0, k).reduce((s, c) => s + c[1], 0));
    return [
      mark.text(`${key}t`, x, T, title, { cls: "label", size: 14 }),
      ...cols.map(([name, w], k) => mark.text(`${key}h${k}`, left[k] + (w - 4) / 2, T + 22, name, { anchor: "middle", cls: "label", size: 12 })),
      ...rows.flatMap((r, i) => r.v.map((v, k) => mark.cell(`${key}${r.id}_${k}`, left[k], T + 30 + i * RH, cols[k][1] - 4, RH - 4, v === undefined ? "" : String(v), { size: 13, state: v === undefined ? "ghost" : look(r, k, i) }))),
    ];
  };
  const midY = (i) => T + 43 + i * RH;
  const COLS = [["id", 40], ["email", MAIL]];
  const table = (key, x, title, rows, look) => grid(key, x, title, COLS, rows.map((r) => ({ id: r.id, r, v: [r.id, r.email] })), look);
  const after = (rows, x = 590, title = "Person posle brisanja") => table("out", x, title, rows, () => "found");
  const EMPTY = [
    { blank: true, say: "Tabela je prazna, pa nema šta da se obriše." },
    { blank: true, out: true, answer: [], say: "Brisanje prođe bez greške i obriše nula redova." },
  ];
  const drawEmpty = (f) => [...table("p", 16, "Person", []), ...(f.out ? after([], 300) : [])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Pravilo koje važi i dok redovi nestaju", height: 264,
    lead: "U tabeli se neke adrese ponavljaju. Obriši višak, tako da svaka adresa ostane jednom, i to u redu sa <b>najmanjim</b> <code>id</code>-om.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Tabela ${code("Person")} ima ključ ${code("id")} i kolonu ${code("email")}. Traži se ${code("DELETE")}, a ne ${code("SELECT")}: naredba ništa ne vraća, a ocenjuje se sadržaj tabele posle nje. Od svake grupe istih adresa ostaje samo red sa najmanjim ${code("id")}-om. Adrese su, koliko se sećamo teksta, bez velikih slova i bez ${code("NULL")}-a.</p>`],
      ["Ključno zapažanje", `
        <p>Pravilo „obriši red ako postoji drugi red sa istom adresom“ zvuči ispravno, ali važi za <i>svaki</i> primerak, pa i za onaj koji treba da ostane. Šta će se stvarno desiti, zavisi od toga kada se pravilo proverava:</p>
        <ul><li>ako se prvo odluči za sve redove, pa tek onda briše, nestanu svi primerci;</li>
        <li>ako se briše usput, preživi onaj koji je poslednji došao na red, jer tada više nema para.</li></ul>
        <p>Pravilo „postoji red sa istom adresom i <b>manjim</b> ${code("id")}-om“ nema tu manu. Red sa najmanjim ${code("id")}-om ga nikad ne ispunjava, pa nikad ne nestaje. A dok je on tu, svi ostali ga ispunjavaju. Zato je ishod isti, kojim god redom da se briše.</p>`],
      ["Zašto MySQL ne da da se čita tabela iz koje se briše", `
        <p>Baš zbog ove dvosmislenosti MySQL odbija ${code("DELETE")} čiji podupit čita istu tabelu, porukom 1093: „You can't specify target table 'Person' for update in FROM clause“. Rešenje je da se odluka prvo izračuna i sačuva sa strane, u ${concept("podupit", "izvedenoj tabeli")}. Sva tri upita na stranici rade tako.</p>`],
      ["Veza sa zadatkom 182", `
        <p>U <a href="../leetcode_0182_duplicate_emails/index.html">zadatku 182</a> se pitalo koje se adrese ponavljaju. Ovde se pita koji su <i>redovi</i> višak. Adresa iz tri reda je tamo jedan red odgovora, a ovde dva obrisana reda.</p>`],
      ["Kako se ovde proverava", `
        <p>Svaki upit je pušten u SQLite-u 3.40 i u MariaDB-u 10.11, nad primerima i nad slučajnim tabelama, a zatim je sadržaj tabele upoređen sa animacijom. Pravi MySQL ovde nije bio dostupan. Ta razlika je važna: ova MariaDB dozvoljava i upit koji MySQL odbija greškom 1093, pa je to pravilo preuzeto iz dokumentacije, a ne viđeno. Na LeetCode nije poslato ništa.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input);
      if (!rows.length) return EMPTY;
      const count = (e, set = rows) => set.filter((r) => r.email === e).length, single = rows.filter((r) => count(r.email) === 1), keep = rows.filter((r) => !rows.some((q) => q.email === r.email && q.id < r.id));
      // Brisanje usput: red nestaje čim se pri čitanju nađe drugi primerak.
      let live = [...rows];
      for (const r of rows) if (count(r.email, live) > 1) live = live.filter((q) => q !== r);
      const twice = rows.length > single.length, wrong = live.find((r) => !keep.includes(r)), right = wrong && keep.find((r) => r.email === wrong.email), gone = rows.length - keep.length;
      const base = { rows, single, live, keep };
      return [
        { ...base, step: 0, say: `Od svake adrese treba da ostane jedan red, sa najmanjim ${code("id")}-om. Redovi su nacrtani redom kojim ih baza čita, a on ne mora da prati ${code("id")}.` },
        { ...base, step: 1, say: twice ? `Prvo pravilo: obriši red ako postoji <b>drugi</b> sa istom adresom. Ako se odluka donese za sve odjednom, pravilo pogađa svaki primerak. Ostaju samo adrese koje se nikad nisu ponavljale (${single.length}), a ostale nestanu potpuno.` : "Prvo pravilo: obriši red ako postoji <b>drugi</b> sa istom adresom. Ovde takvih nema, pa pravilo ne pogađa nijedan red." },
        { ...base, step: 2, say: twice ? `Isto pravilo, a briše se odmah, red po red. Sada preživi onaj koji je <b>poslednji</b> pročitan, jer tada više nema para. ${wrong ? `Za ${mail(wrong.email)} je to ${code("id")} ${wrong.id}, a trebalo je ${right.id}.` : "Ovde je to slučajno baš najmanji id."} Isti uslov, a drugačiji ishod.` : "Kad se briše odmah, ishod je ovde isti. Razlika se pojavi tek kad neka adresa ima par." },
        { ...base, step: 3, say: `Drugo pravilo: obriši red ako postoji isti sa <b>manjim</b> ${code("id")}-om. Najmanji u grupi ga nikad ne ispunjava, pa ne može da nestane, a svi ostali ga ispunjavaju dok god je on tu. Redosled više ne utiče.` },
        { ...base, step: 4, answer: state(keep), say: gone ? `Obrisano je ${rowsWord(gone)}, a ${noun(keep.length, "ostao je", "ostala su", "ostalo je")} ${rowsWord(keep.length)}: po jedan za svaku adresu.` : "Nijedan red nije višak, pa tabela ostaje ista." },
      ];
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const { rows, single, live, keep, step } = f;
      const m = table("p", 10, "Person", rows, ({ r }) => (step === 0 ? "idle" : step === 1 ? (single.includes(r) ? "seen" : "compare") : step === 2 ? (live.includes(r) ? "seen" : "compare") : keep.includes(r) ? "found" : step === 4 ? "dim" : "compare"));
      const bad = ({ r }) => (keep.includes(r) ? "seen" : "compare");
      if (step >= 1 && step < 4) m.push(...table("a", 190, "prvo odluči, pa briši", single, bad));
      if (step >= 2 && step < 4) m.push(...table("b", 380, "briši usput", live, bad));
      if (step >= 3) m.push(...(step === 4 ? after(state(keep), 570) : table("c", 570, "„manji id“", keep, () => "found")));
      return m;
    },
  };

  // ---------- 1. izvedena tabela ----------
  const derived = {
    id: "izvedena", tab: "1. Spisak za čuvanje", name: "MIN(id) po grupi u izvedenoj tabeli", file: "derived_table", best: true, technique: ["Deleting rows", "GROUP BY and aggregates", "Subquery"],
    title: "Prvo zapiši koji ostaju, pa obriši sve ostale", height: 264, time: "O(n)", space: "O(n)",
    lead: "Iz svake grupe adresa zapamti se najmanji <code>id</code>. Taj spisak je gotov pre nego što prvi red nestane, i posle se više ne menja.",
    pro: "Cena ne zavisi od toga koliko se adresa ponavlja; spisak je odvojen od tabele iz koje se briše", con: "Spisak sadrži i adrese koje se ne ponavljaju, pa je dugačak i kad je duplikata malo",
    why: [["Prednost", "Unutrašnji <code>SELECT</code> može prvo da se pusti sam i da se vidi šta bi ostalo."], ["Mana", "<code>NOT IN</code> briše sve što nije na spisku, pa greška u spisku briše previše, a ne premalo."]],
    article: [
      ["Ideja", `
        <p>Umesto pitanja „koji je red višak“, postavi se lakše: koji red ostaje? To je po jedan za svaku adresu, i dobija se jednim ${concept("group-by-i-agregati", "grupisanjem")}: ${code("SELECT MIN(id) ... GROUP BY email")}. Sve što nije na tom spisku se briše.</p>`],
      ["Zašto je tačno", `
        <p>Svaki red pripada tačno jednoj grupi. Na spisku je iz svake grupe tačno jedan ${code("id")}, najmanji, a ${code("id")} je ključ, pa označava tačno jedan red. Zato od svake adrese ostane jedan red, ni manje ni više. Adresa koja se ne ponavlja je grupa od jednog reda i sama je svoj najmanji.</p>`],
      ["Čemu služi t", `
        <p>Na prvi pogled su dva ${code("SELECT")}-a suvišna: ${code("NOT IN (SELECT MIN(id) ... GROUP BY email)")} kaže isto. U MySQL-u taj kraći upit ne prolazi, zbog greške 1093. Kad se rezultat upakuje u ${code("( ... ) AS t")}, mora prvo da se izračuna ceo i smesti u privremenu tabelu. Brisanje onda čita nju, a ne ${code("Person")}.</p>
        <p>Omotač sam po sebi nije uvek dovoljan. MySQL od verzije 5.7 ume jednostavnu izvedenu tabelu da <i>stopi</i> sa spoljnim upitom, i tada greška ostaje. Dokumentacija navodi šta sprečava stapanje: agregat, ${code("GROUP BY")}, ${code("DISTINCT")}, ${code("LIMIT")}, prozorska funkcija. Ovde su prva dva već tu.</p>`],
      ["Složenost", `
        <p>Jedan prolaz za grupisanje i jedan za brisanje, a provera ${code("NOT IN")} je pretraga po spisku: sa heš tabelama O(n) vremena i memorije. SQLite umesto toga uređuje, pa je kod njega O(n log n). Za 2.000 redova sa istom adresom izvrši 54.043 koraka virtuelne mašine, a za 2.000 različitih adresa 84.028. Raste, dakle, sa brojem adresa, a ne sa brojem duplikata.</p>`],
      ["Zamke", `
        <ul><li><b>${code("NULL")} na spisku.</b> ${code("NOT IN")} sa makar jednim ${concept("null-u-sql", "NULL-om")} ne bi obrisao ništa. Ovde ga nema: ${code("id")} je ključ, pa je i ${code("MIN(id)")} uvek poznat.</li>
        <li><b>${code("NULL")} u adresi.</b> ${code("GROUP BY")} sve redove bez adrese stavlja u jednu grupu, pa od njih ostane samo jedan. Provereno u MariaDB-u. Ako to nisu duplikati, dodaj ${code("AND email IS NOT NULL")} u spoljni ${code("WHERE")}.</li>
        <li><b>Zaboravljen ${code("GROUP BY")}.</b> Tada je na spisku jedan jedini ${code("id")}, i obriše se cela ostala tabela.</li>
        <li><b>${code("MAX")} umesto ${code("MIN")}</b> ostavlja najnoviji zapis. To je ponekad ono što se zaista želi, ali nije ovaj zadatak.</li></ul>`],
      ["Pre nego što se pusti", `
        <p>${concept("brisanje-redova", "Brisanje")} se ne vidi dok ne bude gotovo. Zato se isti uslov prvo pusti kao ${code("SELECT * FROM Person WHERE id NOT IN (...)")}, pa se pročita šta bi nestalo. Zatim ${code("START TRANSACTION")}, brisanje, provera broja obrisanih redova, i tek onda ${code("COMMIT")}.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length;
      if (!n) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "DELETE FROM Person" : "GROUP BY email"] }));
      const once = onceOf(), f = [{ rows, upTo: 0, groups: [], gone: [], hl: ["GROUP BY email"], say: `Prvo se pravi tabela ${code("t")}. Za svaku adresu se pamti samo jedan broj: najmanji ${code("id")} do sada. Iz ${code("Person")} još ništa nije obrisano.` }];
      rows.forEach((r, i) => {
        const before = groupsOf(rows.slice(0, i)).find((g) => g.email === r.email);
        f.push({ rows, i, upTo: i + 1, groups: groupsOf(rows.slice(0, i + 1)), cur: r.email, gone: [], hl: ["SELECT MIN(id) AS keep"], say: !before ? once("new", `Red ${r.id}: ${mail(r.email)} se vidi prvi put, pa je ${r.id} za sada najmanji.`, `Red ${r.id}: nova adresa, ${mail(r.email)}.`)
          : r.id < before.keep ? once("less", `Red ${r.id}: ${r.id} je manje od ${before.keep}, pa zamenjuje zapamćeni broj. Prvi pročitani red, dakle, ne mora da bude onaj koji ostaje.`, `Red ${r.id}: opet manji broj, ${before.keep} ispada.`) : once("more", `Red ${r.id}: za ${mail(r.email)} je već zapamćeno ${before.keep}, što je manje. Broj se ne menja.`, `Red ${r.id}: ${before.keep} je i dalje najmanji.`) });
      });
      const groups = groupsOf(rows), keeps = groups.map((g) => g.keep), gone = [];
      f.push({ rows, upTo: n, groups, frozen: true, gone: [], hl: [") AS t"], say: `Tabela ${code("t")} je gotova: ostaju ${code("id")} ${list([...keeps].sort((a, b) => a - b))}. Od sada se ne menja, ma šta se dešavalo u ${code("Person")}.` });
      rows.forEach((r, i) => {
        const stays = keeps.includes(r.id);
        if (!stays) gone.push(r.id);
        f.push({ rows, i, upTo: n, groups, frozen: true, cur: r.email, stays, gone: [...gone], hl: ["WHERE id NOT IN ("], say: stays ? once("stay", `Red ${r.id}: broj ${r.id} je na spisku, pa red ostaje.`, `Red ${r.id} je na spisku, ostaje.`) : once("del", `Red ${r.id}: broja ${r.id} nema na spisku, jer za ${mail(r.email)} ostaje ${groups.find((g) => g.email === r.email).keep}. Red se briše. Spisak je odvojen, pa ga to ne dira.`, `Reda ${r.id} nema na spisku, briše se.`) });
      });
      const left = state(rows.filter((r) => keeps.includes(r.id)));
      f.push({ rows, upTo: n, groups, frozen: true, gone, left, answer: left, hl: ["DELETE FROM Person"], say: gone.length ? `Obrisano: ${rowsWord(gone.length)}. Svaka adresa je ostala jednom, sa najmanjim ${code("id")}-om.` : "Svi su bili na spisku, pa nijedan red nije obrisan." });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const { rows, groups, gone, i: at, frozen, left } = f, row = (r, i) => {
        if (gone.includes(r.id)) return i === at ? "compare" : "dim";
        return i === at ? (frozen ? "found" : "active") : left ? "found" : !frozen && i < f.upTo ? "seen" : "idle";
      };
      const m = table("p", 16, "Person", rows, ({ r }, k, i) => row(r, i));
      rows.forEach((r, i) => { if (gone.includes(r.id)) m.push(mark.text(`d${r.id}`, 170, midY(i) + 5, "obrisan", { size: 13, cls: "label" })); });
      m.push(...grid("t", 320, frozen ? "t (gotova)" : "t (pravi se)", [["email", MAIL], ["keep", 50]], groups.map((g) => ({ id: g.email, g, v: [g.email, g.keep] })), ({ g }, k) => (g.email === f.cur ? (frozen ? (f.stays ? "found" : "compare") : "active") : frozen && k ? "found" : "seen")));
      if (!frozen && f.cur) m.push(mark.link("put", 162, midY(at), 317, midY(groups.findIndex((g) => g.email === f.cur)), { arrow: true, state: "active" }));
      if (left) m.push(...after(left));
      return m;
    },
  };

  // ---------- 2. manji primerak ----------
  const smaller = {
    id: "manji", tab: "2. Postoji manji", name: "Samospajanje", file: "smaller_copy", technique: ["Deleting rows", "Self join", "Subquery"],
    title: "Višak je svaki red koji ima stariji primerak", height: 264, time: "O(n²)", space: "O(n)",
    lead: "Tabela se spoji sama sa sobom: red <code>p2</code> je višak ako postoji <code>p1</code> sa istom adresom i manjim <code>id</code>-om. Na spisku su ovoga puta oni koji se brišu.",
    pro: "Spisak sadrži samo višak, pa je kratak kad je duplikata malo; uslov „isti“ može da bude bilo koji", con: "Adresa iz k redova daje k · (k − 1) / 2 parova, pa jedna česta adresa uspori sve",
    why: [["Prednost", "Kad su duplikati retki, SQLite ovde izvrši manje koraka nego kod spiska za čuvanje."], ["Mana", "Kad su sve adrese iste, posao raste sa kvadratom broja redova."]],
    article: [
      ["Ideja", `
        <p>Ovo je pravilo iz prve scene, zapisano doslovno. ${concept("samospajanje", "Samospajanje")} za svaki red ${code("p2")} traži red ${code("p1")} sa istom adresom i manjim ${code("id")}-om. Ako ga nađe, ${code("p2")} je višak i ide na spisak ${code("extra")}.</p>`],
      ["Zašto je tačno", `
        <p>Red sa najmanjim ${code("id")}-om u grupi nema manjeg, pa nikad nije ${code("p2")} ni u jednom paru. Svaki drugi red je u paru bar sa tim najmanjim. Na spisku su zato tačno svi osim jednog iz svake grupe.</p>`],
      ["Zašto DISTINCT", `
        <p>Treći primerak ima dva manja, pa se u spoju pojavi dvaput. Za ${code("IN")} ponavljanje ne smeta. Ali ${code("DISTINCT")} ima još jedan posao: sprečava MySQL da izvedenu tabelu stopi sa spoljnim upitom i vrati grešku 1093. Ovde nema ni agregata ni grupisanja koji bi to sprečili. To je preuzeto iz dokumentacije MySQL-a 8.0, i ovde nije pušteno.</p>`],
      ["Kraći oblik u MySQL-u", `
        <p>MySQL i MariaDB imaju ${code("DELETE")} nad spojem, pa isto može bez ijednog podupita:</p>
        <pre>DELETE p2
FROM Person AS p1
JOIN Person AS p2
  ON p2.email = p1.email AND p2.id &gt; p1.id;</pre>
        <p>Ime iza ${code("DELETE")} kaže iz koje se kopije briše. Ako se napiše ${code("p1")}, ostaje red sa <i>najvećim</i> ${code("id")}-om. Ovaj oblik je pušten u MariaDB-u i daje isto. SQLite ga nema, pa zato nije u animaciji. Na LeetCode-u je verovatno najčešći odgovor.</p>`],
      ["Složenost", `
        <p>Za k istih adresa parova je k · (k − 1) / 2. Sa 2.000 istih adresa SQLite izvrši 24.048.010 koraka, prema 54.043 kod spiska za čuvanje. Sa 2.000 različitih je obrnuto: 36.022 prema 84.028, jer spisak viška ostane prazan.</p>`],
      ["Kada je baš ovo potrebno", `
        <p>Kad „duplikat“ nije jednakost jedne kolone, na primer ista adresa uneta u razmaku kraćem od jednog minuta. Takav odnos dva reda ${code("GROUP BY")} ne ume da izrazi, a u ${code("ON")} se samo dopiše.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length;
      if (!n) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "DELETE FROM Person" : "FROM Person AS p1"] }));
      const once = onceOf(), f = [{ rows, extra: [], hl: ["FROM Person AS p1", "JOIN Person AS p2"], say: `Ista tabela dvaput. Za svaki red ${code("p2")} pitanje je samo jedno: postoji li ${code("p1")} sa istom adresom i manjim ${code("id")}-om?` }], extra = [];
      let pairs = 0;
      rows.forEach((r, i) => {
        const same = rows.filter((q) => q !== r && q.email === r.email), less = same.filter((q) => q.id < r.id).map((q) => q.id).sort((a, b) => a - b);
        pairs += less.length;
        if (less.length) extra.push(r.id);
        f.push({ rows, i, less, extra: [...extra], hl: less.length || same.length ? ["AND p2.id > p1.id"] : ["ON p2.email = p1.email"], say: !same.length ? once("none", `Red ${r.id}: adrese ${mail(r.email)} nema ni u jednom drugom redu, pa nema ni para.`, `Red ${r.id}: ${mail(r.email)} je jedina takva.`)
          : !less.length ? once("min", `Red ${r.id}: ima istih adresa, ali nijedna sa manjim brojem. Ovo je red koji ostaje, i nijedan par ne može da ga obriše.`, `Red ${r.id}: i ovde je ${r.id} najmanji, ostaje.`)
            : less.length > 1 ? `Red ${r.id}: manji su i ${list(less)}, dakle ${less.length} para. Za odluku je dovoljan jedan, pa ${code("DISTINCT")} broj ${r.id} zapiše jednom.` : once("one", `Red ${r.id}: ista adresa je u redu ${less[0]}, a ${less[0]} je manje. Red ${r.id} je višak i ide na spisak.`, `Red ${r.id}: manji je ${less[0]}, i ovo je višak.`) });
      });
      const left = state(rows.filter((r) => !extra.includes(r.id)));
      f.push({ rows, extra, judged: true, hl: [") AS extra"], say: extra.length ? `Spisak je gotov: ${list(extra)}. Parova je bilo ${pairs}. Tek sada počinje brisanje, pa nijedan par nije mogao da nestane dok se tražio.` : "Nijedan par nije nađen, pa je spisak prazan." });
      f.push({ rows, extra, judged: true, left, answer: left, hl: ["DELETE FROM Person"], say: extra.length ? `Obrisano je ${rowsWord(extra.length)}, a ${noun(left.length, "ostao je", "ostala su", "ostalo je")} ${rowsWord(left.length)}.` : "Ništa nije obrisano; tabela je ista." });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const { rows, extra, less = [], i: at } = f;
      const m = table("p", 16, "p1", rows, ({ r }) => (f.left ? (extra.includes(r.id) ? "dim" : "found") : less.includes(r.id) ? "found" : at != null && r.email === rows[at].email && r !== rows[at] ? "compare" : "dim"));
      m.push(...table("q", 260, "p2", rows, ({ r }, k, i) => (f.left ? (extra.includes(r.id) ? "dim" : "found") : f.judged ? (extra.includes(r.id) ? "compare" : "seen") : i === at ? "active" : at != null && i < at ? "seen" : "idle")));
      for (const id of less) { const i = rows.findIndex((r) => r.id === id); m.push(mark.link(`e${id}`, 162, midY(i), 257, midY(at), { arrow: true, state: "found" })); }
      m.push(...grid("x", 470, "extra", [["id", 60]], extra.map((id) => ({ id, v: [id] })), (r) => (at != null && r.id === rows[at].id ? "compare" : "seen")));
      if (f.left) m.push(...after(f.left));
      return m;
    },
  };

  // ---------- 3. redni broj ----------
  const numbered = {
    id: "brojevi", tab: "3. Redni broj primerka", name: "ROW_NUMBER", file: "numbered_copies", technique: ["Deleting rows", "Window function", "Subquery"],
    title: "Numeriši primerke i obriši sve posle prvog", height: 264, time: "O(n log n)", space: "O(n)",
    lead: "Unutar svake adrese redovi dobijaju brojeve po <code>id</code>-u. Broj 1 je onaj koji ostaje, a sve veće od jedan je višak.",
    pro: "Koji primerak ostaje određuje samo <code>ORDER BY</code>: najstariji, najnoviji ili najpotpuniji", con: "Numeriše i uređuje sve redove, i one čija se adresa nikad ne ponavlja",
    why: [["Prednost", "„Ostavi tri najnovija po korisniku“ je isti upit: <code>copy &gt; 3</code> i drugi redosled."], ["Mana", "Traži MySQL 8, i u SQLite-u uvek izvrši više koraka nego spisak za čuvanje."]],
    article: [
      ["Ideja", `
        <p>${concept("prozorska-funkcija", "Prozorska funkcija")} ${code("ROW_NUMBER()")} za svaku adresu broji ispočetka, a ${code("ORDER BY id")} kaže kojim redom. Svaki red zadrži svoj ${code("id")} i dobije još jedan podatak: koji je po redu primerak.</p>`],
      ["Zašto je tačno", `
        <p>U grupi od k redova brojevi su 1, 2, ..., k, bez ponavljanja. Broj 1 ima tačno jedan red, i to onaj sa najmanjim ${code("id")}-om. Uslov ${code("copy &gt; 1")} zato iz svake grupe uzme sve osim njega.</p>`],
      ["Zašto ne MIN", `
        <p>${code("MIN(id)")} je dovoljan dok je pravilo „ostaje najmanji ${code("id")}“. Kad je pravilo „ostaje red sa najnovijom izmenom, a ako ih je više, onaj sa manjim ${code("id")}-om“, ${code("MIN")} više ne pomaže: najnovije vreme nije ključ, pa ne kaže koji je to red. Ovde se promeni samo redosled: ${code("ORDER BY updated_at DESC, id")}.</p>`],
      ["Omotač je potreban iz dva razloga", `
        <p>Prvo, prozorska funkcija ne sme u ${code("WHERE")} istog upita, jer se računa kasnije. Drugo, MySQL traži da brisanje ne čita direktno istu tabelu. Izvedena tabela ${code("numbered")} rešava oba, a prozorska funkcija u njoj sprečava i stapanje sa spoljnim upitom.</p>`],
      ["Složenost", `
        <p>Uređivanje po adresi, pa po ${code("id")}-u: O(n log n) vremena, O(n) memorije. Za 2.000 redova SQLite izvrši između 80.036 i 94.038 koraka, zavisno od podataka i indeksa. To je malo zavisno od broja duplikata, ali je uvek iznad spiska za čuvanje.</p>`],
      ["Zamke", `
        <ul><li><b>Jednaki u ${code("ORDER BY")}.</b> Ako kolona po kojoj se numeriše nije jedinstvena, nije određeno koji će red biti prvi. Na kraj uvek dodaj ključ.</li>
        <li><b>${code("RANK")} umesto ${code("ROW_NUMBER")}.</b> Jednakima daje isti broj, pa bi dva reda mogla da budu „prva“ i oba bi ostala.</li></ul>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length;
      if (!n) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "DELETE FROM Person" : ") AS numbered"] }));
      const order = groupsOf(rows).map((g) => g.email).sort(), by = order.flatMap((e) => rows.filter((r) => r.email === e).sort((a, b) => a.id - b.id).map((r, k) => ({ ...r, copy: k + 1 })));
      const once = onceOf(), P = ["ROW_NUMBER()"], f = [
        { rows, upTo: 0, hl: [") AS numbered"], say: "Redovi su razbacani: primerci iste adrese nisu jedan do drugog, a ni <code>id</code> ne ide redom." },
        { rows: by, sorted: true, upTo: 0, hl: P, say: `Baza ih uredi po adresi, pa unutar adrese po ${code("id")}-u. Uređuje se samo međurezultat; u ${code("Person")} se ništa ne pomera.` },
      ];
      by.forEach((r, i) => f.push({ rows: by, sorted: true, i, upTo: i + 1, hl: P, say: r.copy === 1 ? (i ? once("again", `Nova adresa, ${mail(r.email)}, pa brojanje kreće opet od 1.`, `${mail(r.email)}: opet od 1.`) : `Red ${r.id} je prvi primerak adrese ${mail(r.email)}, jer mu je ${code("id")} najmanji.`) : once("extra", `Red ${r.id} je ${r.copy}. primerak. Sve što ima broj veći od 1 je višak.`, `Red ${r.id}: ${r.copy}. primerak.`) }));
      const gone = by.filter((r) => r.copy > 1), left = state(by.filter((r) => r.copy === 1));
      f.push({ rows: by, sorted: true, upTo: n, judged: true, hl: ["WHERE copy > 1"], say: gone.length ? `Na spisku za brisanje su ${code("id")} ${list(gone.map((r) => r.id))}. Broj 1 svaka adresa ima tačno jednom.` : "Svi brojevi su 1, pa je spisak za brisanje prazan." });
      f.push({ rows: by, sorted: true, upTo: n, judged: true, left, answer: left, hl: ["DELETE FROM Person"], say: gone.length ? `Brisanje po ${code("id")}-u skloni ${rowsWord(gone.length)}. Ostaju prvi primerci.` : "Ništa nije obrisano; tabela je ista." });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const cols = [...COLS, ...(f.sorted ? [["copy", 56]] : [])];
      const m = grid("p", 16, f.sorted ? "numbered" : "Person", cols, f.rows.map((r, i) => ({ id: r.id, r, v: [r.id, r.email, ...(f.sorted ? [i < f.upTo ? r.copy : undefined] : [])] })), ({ r }, k, i) => (f.left ? (r.copy > 1 ? "dim" : "found") : f.judged ? (r.copy > 1 ? "compare" : "seen") : i === f.i ? (k === 2 && r.copy > 1 ? "compare" : "active") : i < f.upTo ? "seen" : "idle"));
      if (f.judged) m.push(...grid("x", 330, "za brisanje", [["id", 60]], f.rows.filter((r) => r.copy > 1).map((r) => ({ id: r.id, v: [r.id] })), () => "compare"));
      if (f.left) m.push(...after(f.left));
      return m;
    },
  };

  LC.start({
    number: 196, title: "Delete Duplicate Emails", difficulty: "Lako", url: "https://leetcode.com/problems/delete-duplicate-emails/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "bez-duplikata",
      summary: "Obriši ponovljene adrese, a ostavi red sa najmanjim id-om. Odluka mora da bude gotova pre prvog brisanja.",
      topics: ["Databases"],
      techniques: ["Deleting rows", "GROUP BY and aggregates", "Subquery", "Window function", "Self join"],
      structures: ["Relational table"],
      rust: [],
    },
    input: {
      fields: [{ id: "tabele", label: "tabele", size: 70 }],
      presets: [
        { label: "Najmanji id nije prvi", values: { tabele: "Person: 5 ana@x.rs | 2 bob@x.rs | 1 ana@x.rs | 4 eva@x.rs | 7 bob@x.rs | 6 ana@x.rs" } },
        { label: "Primer iz zadatka", values: { tabele: "Person: 1 john@x.com | 2 bob@x.com | 3 john@x.com" } },
        { label: "Sve su iste", values: { tabele: "Person: 4 a@b.rs | 2 a@b.rs | 6 a@b.rs | 1 a@b.rs | 5 a@b.rs | 3 a@b.rs" } },
        { label: "Nema duplikata", values: { tabele: "Person: 1 a@b.rs | 2 c@d.rs | 3 e@f.rs" } },
        { label: "Jedan red", values: { tabele: "Person: 1 a@b.rs" } },
        { label: "Prazna tabela", values: { tabele: "Person:" } },
      ],
      parse({ tabele }) {
        const tables = sql.parse(tabele, schema), rows = tables.Person;
        if (rows.length > 6) throw new Error("Za prikaz najviše 6 redova.");
        for (const [id, email] of rows) {
          if (id === null || email === null) throw new Error("Ni id ni email ovde ne smeju da budu null.");
          if (id < 1 || id > 999) throw new Error("id je od 1 do 999.");
          if (email.length > 12) throw new Error("Adresa može da ima najviše 12 znakova.");
          if (email !== email.toLowerCase()) throw new Error("Adrese su samo malim slovima: velika slova neke baze smatraju istim, a neke ne.");
        }
        if (new Set(rows.map((r) => r[0])).size < rows.length) throw new Error("id je ključ tabele, pa ne sme da se ponovi.");
        return { tables };
      },
      random(rnd) {
        const n = Math.floor(rnd() * 7), kinds = 1 + Math.floor(rnd() * 5);
        return { tables: { Person: Array.from({ length: n }, (_, i) => [2 * i + 1, `${"abcde"[Math.floor(rnd() * kinds)]}@x.rs`]).sort(() => rnd() - 0.5) } };
      },
      // Nezavisno od scena: upis u mapu od najvećeg id-a ka najmanjem, pa poslednji upis pobeđuje.
      valid({ tables }, answer) {
        const keep = new Map([...tables.Person].sort((a, b) => b[0] - a[0]).map(([id, email]) => [email, id]));
        const want = [...keep].map(([email, id]) => `${id} ${email}`).sort();
        return want.join() === answer.map((r) => `${r.id} ${r.email}`).sort().join() && answer.every((r, i) => !i || answer[i - 1].id < r.id);
      },
    },
    sql: { tables: schema, ordered: true, after: "SELECT id, email FROM Person ORDER BY id;" },
    scenes: [task, derived, smaller, numbered],
    compare: {
      verdictTitle: "Izabrano: spisak redova koji ostaju",
      verdict: () => `<p>Sva tri upita ostavljaju isto. Izabran je ${code("MIN(id)")} po grupi u izvedenoj tabeli, jer mu cena ne zavisi od toga koliko se adrese ponavljaju.</p>
        <ul><li><b>Prema samospajanju:</b> kad je svih 2.000 adresa isto, SQLite izvrši 54.043 koraka virtuelne mašine, a spoj 24.048.010. Koraci su količina posla, a ne vreme.</li>
        <li><b>Prema rednom broju:</b> manje koraka u svih šest merenih slučajeva, i radi i pre MySQL-a 8.</li>
        <li><b>Gde izabrano gubi:</b> kad su duplikati retki. Za 2.000 različitih adresa sa indeksom nad ${code("email")} spoj izvrši 12.020 koraka, a izabrano 72.026.</li>
        <li><b>I gde još:</b> kad ostaje red po složenijem pravilu nego što je najmanji ${code("id")}. Tada je pravi izbor ${code("ROW_NUMBER")}.</li>
        <li><b>Vreme nije mereno.</b></li></ul>`,
      article: [
        ["Razlike na jednom mestu", `
          <table><thead><tr><th></th><th>spisak za čuvanje</th><th>postoji manji</th><th>redni broj</th></tr></thead><tbody>
          <tr><td>šta je na spisku</td><td>redovi koji ostaju</td><td>redovi koji se brišu</td><td>redovi koji se brišu</td></tr>
          <tr><td>k istih adresa</td><td>jedan broj</td><td>k · (k − 1) / 2 parova</td><td>k rednih brojeva</td></tr>
          <tr><td>redovi sa ${code("NULL")} adresom</td><td>ostane samo jedan</td><td>ostanu svi</td><td>ostane samo jedan</td></tr>
          <tr><td>„ostavi najnoviji“</td><td>samo ako je to najveći ${code("id")}</td><td>drugi uslov u ${code("ON")}</td><td>drugi ${code("ORDER BY")}</td></tr>
          <tr><td>šta sprečava grešku 1093</td><td>${code("GROUP BY")} u ${code("t")}</td><td>${code("DISTINCT")} u ${code("extra")}</td><td>prozorska funkcija</td></tr></tbody></table>`],
        ["Koliko posla u SQLite-u", `
          <p>SQLite 3.40, 2.000 redova, koraci virtuelne mašine (${code(".stats vmstep")}), a ne vreme.</p>
          <table><thead><tr><th>podaci</th><th>indeks nad ${code("email")}</th><th>za čuvanje</th><th>postoji manji</th><th>redni broj</th></tr></thead><tbody>
          <tr><td>sve različite</td><td>ne</td><td>84.028</td><td>36.022</td><td>94.038</td></tr>
          <tr><td>sve različite</td><td>da</td><td>72.026</td><td>12.020</td><td>80.036</td></tr>
          <tr><td>svaka dvaput</td><td>ne</td><td>69.028</td><td>61.021</td><td>93.038</td></tr>
          <tr><td>svaka dvaput</td><td>da</td><td>61.027</td><td>33.021</td><td>83.037</td></tr>
          <tr><td>sve iste</td><td>ne</td><td>54.043</td><td>24.048.010</td><td>92.039</td></tr>
          <tr><td>sve iste</td><td>da</td><td>50.038</td><td>8.042.004</td><td>86.034</td></tr></tbody></table>
          <p>U stvarnim tabelama su duplikati obično retki, i tada je spoj jeftiniji. Izabrano je ipak ono što nema loš slučaj: jedna adresa upisana hiljadu puta, na primer zbog greške u programu, baš je razlog zbog kog se ovakvo brisanje pokreće.</p>`],
        ["Iz stvarnog sveta", `
          <p>Brisanje duplikata je pola posla. Druga polovina je da se ne vrate: ${code("CREATE UNIQUE INDEX ... ON Person (email)")} odmah posle brisanja. A pre brisanja treba pogledati da li druge tabele pokazuju na redove koji nestaju. Porudžbina vezana za obrisani ${code("id")} mora prvo da se prebaci na onaj koji ostaje.</p>
          <p>Kod vrlo velikih tabela brisanje miliona redova jednom naredbom dugo drži zaključane redove. Tada se briše u delovima, ili se redovi koji ostaju prepišu u novu tabelu.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>${code("DELETE p2 FROM Person AS p1 JOIN ...")}.</b> Isto što i drugo rešenje, samo kraće. Radi u MySQL-u i MariaDB-u, a u SQLite-u ne. Stoji u odeljku drugog rešenja.</li>
          <li><b>${code("WHERE id &gt; (SELECT MIN(p.id) FROM Person AS p WHERE p.email = Person.email)")}.</b> Korelisan podupit, jedan po redu. Radi u SQLite-u i u MariaDB-u 10.11, a MySQL ga odbija greškom 1093.</li>
          <li><b>Prepisivanje u novu tabelu</b> sa ${code("SELECT DISTINCT")}. Dobro za velike tabele, ali to više nije jedna naredba ${code("DELETE")}, kakvu zadatak traži.</li></ul>`],
      ],
    },
  });
})();
