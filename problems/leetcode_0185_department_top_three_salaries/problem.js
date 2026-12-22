// Department Top Three Salaries: kadrovi i crtanje. Motor je u shared/lc.js, upite proverava scripts/dev/sql_check.mjs.
(() => {
  const { mark, sql, esc } = LC;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0] ?? ""));
  /** Oblik imenice uz broj: 1 red, 2 reda, 5 redova. */
  const noun = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const count = (n, one, few, many) => `${n} ${noun(n, one, few, many)}`;
  const schema = { Employee: [["id", "int"], ["name", "text"], ["salary", "int"], ["departmentId", "int"]], Department: [["id", "int"], ["name", "text"]] };

  // ---------- račun ----------
  const peopleOf = (input) => input.tables.Employee.map(([id, name, salary, dep]) => ({ id, name, salary, dep }));
  const depsOf = (input) => input.tables.Department.map(([id, name]) => ({ id, name }));
  /** Odeljenja sa svojim ljudima: redom iz tabele, ili od najveće plate (jednaki ostaju po redu unosa). */
  const teams = (input, byPay = false) => depsOf(input).map((d) => ({ ...d, staff: peopleOf(input).filter((e) => e.dep === d.id).sort((a, b) => (byPay ? b.salary - a.salary : 0)) }));
  const depName = (input, id) => depsOf(input).find((d) => d.id === id).name;
  const rowsOut = (input, people) => people.map((e) => ({ Department: depName(input, e.dep), Employee: e.name, Salary: e.salary }));

  // ---------- crtanje ----------
  // Polja iste osobe (n<id> ime, s<id> plata) imaju isti ključ u tabeli, u traci odeljenja i u izlazu, pa putuju između njih.
  const RH = 28, rowY = (i) => 48 + i * RH;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const head = (key, x, w, t) => label(key, x + w / 2, 41, t, { anchor: "middle", size: 12 });
  const box = (key, x, y, w, t, state, o = {}) => mark.cell(key, x, y, w, 25, String(t), { size: 13, state: state ?? "idle", ...o });
  const caption = (t, y) => mark.text("cap", 380, y, t, { anchor: "middle", cls: "strong", size: 16 });

  const staffTable = (input, look = () => "idle") => [label("et", 16, 20, "Employee"), head("eh0", 16, 32, "id"), head("eh1", 50, 64, "name"), head("eh2", 116, 64, "salary"), head("eh3", 182, 84, "departmentId"),
    ...peopleOf(input).flatMap((e, i) => { const st = look(e); return [box(`i${e.id}`, 16, rowY(i), 32, e.id, st), box(`n${e.id}`, 50, rowY(i), 64, e.name, st, { size: 12 }), box(`s${e.id}`, 116, rowY(i), 64, e.salary, st), box(`p${e.id}`, 182, rowY(i), 84, e.dep, st)]; })];
  const depTable = (input, x, y, look = () => "idle") => [label("dt", x, y - 28, "Department"), label("dh0", x + 16, y - 7, "id", { anchor: "middle", size: 12 }), label("dh1", x + 75, y - 7, "name", { anchor: "middle", size: 12 }),
    ...depsOf(input).flatMap((d, i) => [box(`Di${d.id}`, x, y + i * RH, 32, d.id, look(d)), box(`Dn${d.id}`, x + 34, y + i * RH, 82, d.name, look(d))])];

  /** Svako odeljenje je jedna traka: ime levo, ljudi redom, i po potrebi jedan zaključak desno (f.box). */
  const PITCH = 78, laneX = (j) => 108 + j * 70;
  const lanes = (f, input) => teams(input, f.byPay).flatMap((d, k) => {
    const y = 14 + k * PITCH, b = f.box?.[d.id];
    return [box(`Dn${d.id}`, 16, y, 82, d.name, f.dep?.[d.id]),
      ...(d.staff.length ? [] : [label(`z${d.id}`, 110, y + 17, "nema zaposlenih", { size: 13 })]),
      ...d.staff.flatMap((e, j) => { const st = f.look?.[e.id]; return [box(`s${e.id}`, laneX(j), y, 66, e.salary, st, { size: 14 }), mark.cell(`n${e.id}`, laneX(j), y + 25, 66, 21, e.name, { size: 12, state: st ?? "idle", sub: f.sub?.[e.id] })]; }),
      ...(b ? [mark.cell(`b${d.id}`, 676, y, 76, 46, String(b.t), { size: 18, state: b.s ?? "idle", sub: b.sub })] : [])];
  });
  const outTable = (input, people) => [label("ot", 225, 20, "izlaz"), head("oh0", 225, 100, "Department"), head("oh1", 329, 100, "Employee"), head("oh2", 433, 100, "Salary"),
    ...people.flatMap((e, i) => [box(`o${e.id}`, 225, rowY(i), 100, depName(input, e.dep), "found"), box(`n${e.id}`, 329, rowY(i), 100, e.name, "found", { size: 12 }), box(`s${e.id}`, 433, rowY(i), 100, e.salary, "found")])];

  const HEIGHT = 358;
  /** Crtež zajednički za scene: obe tabele, trake ili izlaz. Kadar nosi i stanje svakog polja. */
  const draw = (f, input) => [
    ...(f.view === "tables" ? [...staffTable(input, (e) => f.look?.[e.id]), ...depTable(input, 400, 48)] : f.view === "out" ? outTable(input, f.people) : lanes(f, input)),
    caption(f.cap, HEIGHT - 14)];
  const paintAll = (people, s) => Object.fromEntries(people.map((e) => [e.id, s]));
  /** Poslednji kadar svake scene: izabrani ljudi prelaze iz traka u izlaznu tabelu. */
  const finish = (input, people, hl, say) => ({ view: "out", people, hl, answer: rowsOut(input, people), say, cap: people.length ? `izlaz: ${count(people.length, "red", "reda", "redova")}` : "izlaz je prazan" });
  const NOBODY = "Tabela <code>Employee</code> je prazna, pa je prazan i izlaz. Odeljenje bez ljudi ne dobija red sa <code>NULL</code>.";
  const LIMIT = 3;
  const distinct = (staff) => [...new Set(staff.map((e) => e.salary))].sort((a, b) => b - a);
  /** Razred osobe: mesto njene plate među različitim platama odeljenja. */
  const gradeIn = (staff, e) => distinct(staff).indexOf(e.salary) + 1;
  const winners = (input, byPay = true) => teams(input, byPay).flatMap((d) => d.staff.filter((e) => gradeIn(d.staff, e) <= LIMIT));
  const names = (people) => esc(list(people.map((e) => e.name)));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tri plate, a ne tri osobe", height: HEIGHT,
    lead: "U svakom odeljenju treba naći sve zaposlene čija je plata među <b>tri najveće različite</b>. Takvih ljudi može da bude i više od tri, a i manje.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Tabele su iste kao u ${problem("0184_department_highest_salary", "zadatku 184")}: <code>Employee</code> (<code>id</code>, <code>name</code>, <code>salary</code>, <code>departmentId</code>) i <code>Department</code> (<code>id</code>, <code>name</code>). Izlaz ima kolone <code>Department</code>, <code>Employee</code> i <code>Salary</code>, a redosled redova nije propisan.</p>
        <p>U početnom primeru IT ima plate 90, 85, 85, 70 i 69. Tri najveće različite su 90, 85 i 70, pa iz tog odeljenja izlaze <b>četiri</b> osobe. HR ima samo dve plate, i izlaze obe.</p>`],
      ["Ključno zapažanje", `
        <p>Pitanje nije „ko su prva trojica“, nego „koliko je <b>različitih</b> plata iznad ove“. Ako ih je 0, 1 ili 2, plata je među prve tri. Koliko <i>ljudi</i> stoji iznad, nije važno.</p>
        <p>Odatle slede i sva tri rešenja: različite plate iznad mogu da se broje usput dok se ide kroz uređen spisak, da se prebroje za svakog posebno, ili da se jednom nađe treća plata i služi kao prag.</p>`],
      ["Tri brojača, tri odgovora", `
        <table><thead><tr><th>IT</th><th>90</th><th>85</th><th>85</th><th>70</th><th>69</th><th>prolazi uz <code>&lt;= 3</code></th></tr></thead><tbody>
        <tr><td><code>ROW_NUMBER</code></td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>3 osobe</td></tr>
        <tr><td><code>RANK</code></td><td>1</td><td>2</td><td>2</td><td>4</td><td>5</td><td>3 osobe</td></tr>
        <tr><td><code>DENSE_RANK</code></td><td>1</td><td>2</td><td>2</td><td>3</td><td>4</td><td>4 osobe, tačno</td></tr></tbody></table>
        <p>Prva dva daju isti pogrešan odgovor iz različitih razloga. Prvi broji redove, a drugi preskače mesto 3, jer su jednaki zauzeli dva mesta. Više o tome je na stranici ${concept("rangiranje", "Rangiranje")}.</p>`],
      ["Zamke", `
        <ul><li><b><code>LIMIT 3</code> na kraju upita</b> uzima tri reda iz celog rezultata, a ne iz svakog odeljenja.</li>
        <li><b>Odeljenje sa manje od tri plate.</b> Tada izlaze svi. Rešenje koje traži treću platu mora da ima odgovor i kad je nema.</li>
        <li><b>Jednaki ispod vrha.</b> Primer u kome su izjednačeni samo poslednji ne razlikuje <code>RANK</code> od <code>DENSE_RANK</code>. Ovde su izjednačeni baš na drugom mestu.</li>
        <li><b>Odeljenje bez ljudi</b> se ne pojavljuje u izlazu.</li></ul>`],
      ["Tri načina", `
        <ol><li><b>Razred za svakog:</b> <code>DENSE_RANK</code> unutar odeljenja, pa ostavi razrede 1, 2 i 3.</li>
        <li><b>Prebroj veće:</b> za svakog zaposlenog koliko različitih plata je iznad.</li>
        <li><b>Prag:</b> jednom po odeljenju nađi treću platu, pa ljude uporedi sa njom.</li></ol>
        <p>Tekst zadatka je pisan po sećanju, i rešenja nisu slata na sajt.</p>`],
    ],
    frames(input) {
      const people = peopleOf(input), ts = teams(input, true), win = winners(input), f = [];
      f.push({ view: "tables", say: `Zaposlenih: ${people.length}, odeljenja: ${ts.length}. Traže se tri najveće plate, ali u svakom odeljenju posebno.`, cap: "dve tabele" });
      if (!people.length) return [...f, finish(input, [], undefined, NOBODY)];
      f.push({ view: "lanes", say: "Zaposleni se prvo razdvoje po odeljenju. <code>LIMIT 3</code> na kraju upita to ne ume: uzeo bi tri reda iz cele firme.", cap: "svako odeljenje za sebe" });
      f.push({ view: "lanes", byPay: true, dep: Object.fromEntries(ts.filter((d) => d.staff.length).map((d) => [d.id, "seen"])), say: "U svakoj traci se poređaju od najveće plate. Ostaje pitanje dokle se uzima.", cap: "od najveće plate" });
      // Najzanimljivije odeljenje: ono gde prva tri reda nisu dovoljna, inače najveće.
      const hard = ts.find((d) => d.staff.filter((e) => gradeIn(d.staff, e) <= LIMIT).length > LIMIT), d0 = hard ?? [...ts].sort((a, b) => b.staff.length - a.staff.length)[0];
      const row = Object.fromEntries(d0.staff.map((e, j) => [e.id, String(j + 1)])), gap = Object.fromEntries(d0.staff.map((e) => [e.id, String(d0.staff.findIndex((x) => x.salary === e.salary) + 1)])), dense = Object.fromEntries(d0.staff.map((e) => [e.id, String(gradeIn(d0.staff, e))]));
      const lost = (num) => d0.staff.filter((e) => gradeIn(d0.staff, e) <= LIMIT && +num[e.id] > LIMIT);
      const paint = (num) => ({ ...paintAll(people, "idle"), ...Object.fromEntries(d0.staff.map((e) => [e.id, +num[e.id] <= LIMIT ? "active" : gradeIn(d0.staff, e) <= LIMIT ? "compare" : "dim"])) });
      const verdict = (num) => (lost(num).length ? `${lost(num).length > 1 ? "Ispadaju" : "Ispada"}: ${names(lost(num))}, a to je <b>pogrešno</b>.` : "Ovde slučajno niko ne ispada.");
      f.push({ view: "lanes", byPay: true, sub: row, look: paint(row), dep: { [d0.id]: "active" }, say: `Prvi pokušaj: ${esc(d0.name)}, prva tri <b>reda</b>. ${verdict(row)}${lost(row).length ? " Jednake plate su potrošile dva mesta na jednu platu." : ""}`, cap: lost(row).length ? `prva tri reda: gubi se ${list(lost(row).map((e) => e.name))}` : "prva tri reda" });
      if (d0.staff.some((e) => gap[e.id] !== row[e.id])) f.push({ view: "lanes", byPay: true, sub: gap, look: { ...paint(gap) }, dep: { [d0.id]: "compare" }, say: `Drugi pokušaj: mesta kao na takmičenju, gde jednaki dele mesto, a posle njih ostaje rupa. ${verdict(gap)}`, cap: "RANK: posle izjednačenih ostaje rupa" });
      f.push({ view: "lanes", byPay: true, sub: dense, look: paint(dense), box: { [d0.id]: { t: Math.min(LIMIT, distinct(d0.staff).length), sub: "plate", s: "active" } }, dep: { [d0.id]: "active" }, say: `Ispravno: broje se <b>različite plate</b>, ${code(distinct(d0.staff).slice(0, LIMIT).join(", "))}. Svako ko prima neku od njih ostaje, pa je ljudi ${d0.staff.filter((e) => gradeIn(d0.staff, e) <= LIMIT).length}.`, cap: `različite: ${distinct(d0.staff).slice(0, LIMIT).join(", ")}` });
      const few = ts.filter((d) => d.staff.length && distinct(d.staff).length < LIMIT);
      f.push({ view: "lanes", byPay: true, look: { ...paintAll(people, "dim"), ...paintAll(win, "found") }, box: Object.fromEntries(ts.filter((d) => d.staff.length).map((d) => [d.id, { t: Math.min(LIMIT, distinct(d.staff).length), sub: "plate", s: "found" }])), say: `Isto pravilo za sva odeljenja.${few.length ? ` Manje od tri različite plate: ${esc(list(few.map((d) => d.name)))}. Tada ostaju svi, jer se tri najveće ne „dopunjavaju“.` : " Svuda gde neko radi ima bar tri različite plate."}`, cap: few.length ? "kad je plata manje od tri, ostaju svi" : "najviše tri plate po odeljenju" });
      f.push(finish(input, win, undefined, `U izlazu: ${count(win.length, "red", "reda", "redova")}. Broj redova se ne zna unapred, jer zavisi od toga koliko ljudi deli istu platu.`));
      return f;
    },
    draw,
  };

  // ---------- 1. DENSE_RANK ----------
  const dense = {
    id: "rang", tab: "1. DENSE_RANK", name: "DENSE_RANK", file: "dense_rank", best: true, title: "Razred raste samo kad se plata promeni", height: HEIGHT,
    technique: ["Subquery", "Window function", "Ranking", "Sorting", "Table join"],
    time: "O(n log n)", space: "O(n)",
    lead: "Zaposleni se podele po odeljenju i poređaju od najveće plate. Ista plata zadržava razred, manja dobija sledeći. Spolja ostaju razredi do 3.",
    pro: "Jedno uređivanje za sva odeljenja; za „prvih deset“ se menja samo broj", con: "Numeriše i one koji nemaju šanse, pa mu indeks slabo pomaže",
    why: [["Prednost", "Posao ne zavisi od toga koliko odeljenja ima, ni od toga koliko se plata traži."], ["Mana", "Traži MySQL 8 ili noviji."]],
    article: [
      ["Ideja", `
        <p>Kad su plate u odeljenju uređene od najveće, za svaku se zna koliko je različitih pred njom: onoliko koliko se puta vrednost do tada <b>promenila</b>. <code>DENSE_RANK</code> je upravo taj brojač, uvećan za jedan. ${concept("prozorska-funkcija", "Prozor")} ga pušta iz početka za svako odeljenje.</p>`],
      ["Zašto je tačno", `
        <p>Jednake plate stoje jedna do druge, pa svaka promena donosi platu koje do tada nije bilo. Na razredu k su zato tačno oni iznad kojih je k − 1 različitih plata. Uslov <code>place &lt;= 3</code> ostavlja one iznad kojih su 0, 1 ili 2, a to su tri najveće različite.</p>
        <p>Kad plata ima manje od tri, najveći razred je 1 ili 2, i svi prolaze. Poseban slučaj ne postoji, pa nema šta da se zaboravi.</p>`],
      ["Zašto ne RANK ni ROW_NUMBER", `
        <p><code>RANK</code> posle dva jednaka preskače broj: 1, 2, 2, 4. Čovek sa trećom platom ima mesto 4 i ispada. <code>ROW_NUMBER</code> broji redove, pa izjednačeni potroše mesta, a pri tome nije ni određeno ko je od njih ispred. Oba upita rade bez greške i na podacima bez jednakih plata daju tačan odgovor, pa se propust otkrije tek kasnije.</p>`],
      ["Uslov mora spolja", `
        <p>Logički redosled je: prvo <code>WHERE</code>, pa tek onda prozori. U istom upitu razred još nije izračunat kad se redovi filtriraju, i baza <code>WHERE DENSE_RANK() ... &lt;= 3</code> odbija. ${concept("podupit", "Upit u zagradi")} zato računa razred, a spoljni filtrira. MySQL za izvedenu tabelu traži i ime, ovde je to <code>r</code>.</p>`],
      ["Složenost", `
        <p>Uređivanje po odeljenju i plati je O(n log n), a redovi sa razredom zauzimaju O(n). Za 100.000 zaposlenih u 100 odeljenja SQLite 3.40 napravi 5,7 miliona koraka virtuelne mašine.</p>
        <p>Indeks na <code>(departmentId, salary)</code> tu ne štedi ništa: 6,2 miliona. Razred dobija svaki od 100.000 redova, iako ih u izlaz ide 300, jer unutrašnji upit ne zna da će spolja ostati samo prva tri.</p>`],
      ["Šta se lako menja", `
        <ul><li><b>Prvih k plata:</b> samo broj u uslovu.</li>
        <li><b>Najviše tri osobe po odeljenju:</b> <code>ROW_NUMBER</code>, uz <code>ORDER BY salary DESC, id</code>, da izbor među jednakima bude uvek isti.</li>
        <li><b>Samo treća plata:</b> <code>place = 3</code>. Odeljenja sa manje plata tada nestaju, pa pazi da li je to ono što želiš.</li></ul>`],
    ],
    frames(input) {
      const people = peopleOf(input), ts = teams(input, true), win = winners(input), f = [];
      f.push({ view: "tables", hl: ["FROM Employee"], say: "Unutrašnji upit čita samo zaposlene. Broj odeljenja je dovoljan, a ime se dodaje tek na kraju.", cap: "ulaz" });
      if (!people.length) return [...f, finish(input, [], ["WHERE r.place <= 3"], NOBODY)];
      f.push({ view: "lanes", hl: ["PARTITION BY departmentId"], say: "<code>PARTITION BY</code> razdvoji odeljenja. Razredi se u svakoj traci broje iz početka.", cap: "PARTITION BY departmentId" });
      f.push({ view: "lanes", byPay: true, dep: Object.fromEntries(ts.filter((d) => d.staff.length).map((d) => [d.id, "seen"])), hl: ["ORDER BY salary DESC"], say: "<code>ORDER BY salary DESC</code> poređa svaku traku. Jednake plate su sada susedi, pa je za razred dovoljno pogledati jedno mesto unazad.", cap: "ORDER BY salary DESC" });
      const sub = {}, look = {};
      for (const d of ts) d.staff.forEach((e, j) => {
        const g = gradeIn(d.staff, e), prev = d.staff[j - 1], tie = prev?.salary === e.salary;
        sub[e.id] = String(g);
        f.push({ view: "lanes", byPay: true, sub: { ...sub }, look: { ...look, ...(prev ? { [prev.id]: "compare" } : {}), [e.id]: "active" }, dep: { [d.id]: "active" }, box: { [d.id]: { t: g, sub: "razred", s: tie ? "seen" : "active" } }, hl: [tie ? "DENSE_RANK() OVER (" : j ? "ORDER BY salary DESC" : "PARTITION BY departmentId"], say: !prev ? `${esc(d.name)}: ${esc(e.name)} je na početku trake, pa je razred 1.` : tie ? `${esc(e.name)} prima isto što i ${esc(prev.name)}, ${code(e.salary)}. Brojač stoji, razred je opet ${g}.` : `${esc(e.name)}: ${code(e.salary)} je manje od ${code(prev.salary)}, pa razred raste za jedan, na ${g}.${j >= g && g <= LIMIT ? ` Redova ispred je ${j}, ali to nije važno.` : g === LIMIT + 1 ? " Odavde nadalje niko u ovoj traci ne prolazi." : ""}`, cap: `${d.name}: ${e.name} je u razredu ${g}` });
        look[e.id] = g <= LIMIT ? "seen" : "dim";
      });
      f.push({ view: "lanes", byPay: true, sub, look: { ...paintAll(people, "dim"), ...paintAll(win, "found") }, hl: ["WHERE r.place <= 3"], say: `Spoljni upit zadržava razrede 1, 2 i 3. Ostaje ${count(win.length, "red", "reda", "redova")} od ${people.length}.`, cap: "uslov: place <= 3" });
      f.push(finish(input, win, ["ON d.id = r.departmentId"], "Svakom redu se doda ime odeljenja. Razred je poslužio samo za izbor, i u izlazu ga nema."));
      return f;
    },
    draw,
  };

  // ---------- 2. prebroj veće ----------
  const above = {
    id: "prebroj_vece", tab: "2. Prebroj veće", name: "Prebrojavanje većih", file: "count_greater", title: "Koliko različitih plata je iznad ove?", height: HEIGHT,
    technique: ["GROUP BY and aggregates", "Subquery", "Counting", "Self join", "Table join"],
    time: "O(n²)", space: "O(n)",
    lead: "Ništa se ne uređuje. Za svakog zaposlenog se u njegovom odeljenju prebroje različite veće plate. Ako ih je manje od tri, ostaje.",
    pro: "Samo osnovni SQL, radi i u MySQL-u 5.7; uslov je doslovno tekst zadatka", con: "Za svakog zaposlenog broji iz početka, i ne staje kad dođe do tri",
    why: [["Prednost", "Svaki red se odlučuje nezavisno, pa se lako proveri za jednu osobu."], ["Mana", "Za 10.000 zaposlenih bez indeksa to je 100 miliona pročitanih redova."]],
    article: [
      ["Ideja", `
        <p>Plata je među prve tri kad iznad nje ima manje od tri različite. To može da se prepiše u uslov: <code>(SELECT COUNT(DISTINCT c.salary) ...) &lt; 3</code>. ${concept("podupit", "Podupit")} pominje <code>e</code> iz spoljnog upita, pa se računa za svaki red.</p>`],
      ["Zašto je tačno", `
        <p>Neka su različite plate odeljenja od najveće v₁, v₂, v₃, v₄ i tako dalje. Iznad v₁ ih je 0, iznad v₂ jedna, iznad v₃ dve, a iznad v₄ već tri. Uslov „manje od 3“ zato prolaze tačno v₁, v₂ i v₃, sa svima koji ih primaju. Kad plata ima manje od tri, iznad bilo koje su najviše dve, dakle prolaze svi.</p>`],
      ["Čemu DISTINCT", `
        <p>Bez njega bi se brojali ljudi. Iznad plate 70 su tri osobe (90, 85, 85), pa bi Vesna ispala, iako je njena plata treća po veličini. <code>COUNT(*)</code> bi ovde značio isto što i <code>RANK() &lt;= 3</code>, a to je pogrešan brojač.</p>`],
      ["Veza sa zadatkom 184", `
        <p>U ${problem("0184_department_highest_salary", "zadatku 184")} je uslov bio „ne postoji niko iznad“, a to je isto što i „iznad ih je 0“. Ovde prag 1 postaje prag 3, pa <code>NOT EXISTS</code> više nije dovoljan: mora da se broji. Time se gubi i rano zaustavljanje, jer <code>COUNT</code> čita do kraja.</p>`],
      ["Složenost", `
        <p>Bez indeksa je to n čitanja cele tabele, O(n²). Pri tome <code>DISTINCT</code> za svaki red pamti viđene plate, najviše O(n). U SQLite-u 3.40, za samo 2.000 zaposlenih u 20 odeljenja, to je 17 miliona koraka virtuelne mašine, prema 115 hiljada kod <code>DENSE_RANK</code>.</p>
        <p>Indeks na <code>(departmentId, salary)</code> dozvoli da se čitaju samo veće plate iz istog odeljenja, pa isti upit padne na 636 hiljada. Za 100.000 zaposlenih je i sa indeksom 302 miliona, jer je onima na dnu iznad skoro celo odeljenje.</p>`],
      ["Zamke", `
        <ul><li><b><code>&lt;= 3</code> umesto <code>&lt; 3</code>.</b> Broje se plate <i>iznad</i>, pa treća ima dve. Uz <code>c.salary &gt;= e.salary</code> bi se brojala i sama plata, i tada bi <code>&lt;= 3</code> bilo ispravno.</li>
        <li><b>Prefiks.</b> Uslov <code>departmentId = departmentId</code> poredi kolonu iz unutrašnje tabele sa samom sobom, pa je tačan za sve.</li>
        <li><b>Podupit u <code>SELECT</code>-u ili <code>WHERE</code>-u?</b> Ako broj ne treba u izlazu, <code>WHERE</code> je dovoljan i ne traži omotač.</li></ul>`],
    ],
    frames(input) {
      const people = peopleOf(input), ts = teams(input), win = winners(input, false), f = [], look = {}, sub = {};
      f.push({ view: "tables", hl: ["FROM Employee AS e"], say: "Za svakog zaposlenog se postavlja isto pitanje: koliko različitih plata u njegovom odeljenju je veće od njegove?", cap: "ulaz" });
      if (!people.length) return [...f, finish(input, [], [") < 3"], NOBODY)];
      f.push({ view: "lanes", hl: ["WHERE c.departmentId = e.departmentId"], say: "Broji se samo unutar iste trake. Redosled je onaj iz tabele, ništa se ne uređuje.", cap: "broji se unutar odeljenja" });
      let told = false;
      for (const d of ts) for (const e of d.staff) {
        const big = d.staff.filter((c) => c.salary > e.salary), vals = distinct(big), n = vals.length, ok = n < LIMIT, dup = big.length > n;
        const now = { ...paintAll(d.staff, "idle"), ...paintAll(big, "seen") };
        for (const v of vals) now[big.find((c) => c.salary === v).id] = "compare";
        now[e.id] = ok ? "found" : "active";
        sub[e.id] = ok ? "ostaje" : "ispada";
        f.push({ view: "lanes", look: { ...look, ...now }, sub: { ...sub }, dep: { [d.id]: "active" }, box: { [d.id]: { t: n, sub: noun(n, "veća", "veće", "većih"), s: ok ? "found" : "compare" } }, hl: [ok ? ") < 3" : "AND c.salary > e.salary"], say: `${esc(e.name)} (${code(e.salary)}): ${n ? `iznad ${n === 1 ? "je" : "su"} ${code(vals.join(", "))}` : "iznad nema nijedne plate"}, dakle ${n}.${dup && !told ? ` Ljudi iznad ima ${big.length}, ali <code>COUNT(DISTINCT ...)</code> istu platu broji jednom.` : ""} ${ok ? "To je manje od 3, red ostaje." : `${n} nije manje od 3, red ispada.`}`, cap: `${e.name}: ${n} ${ok ? "<" : "≥"} 3` });
        if (dup) told = true;
        look[e.id] = ok ? "found" : "dim";
      }
      f.push(finish(input, win, ["ON d.id = e.departmentId"], "Odgovor je isti kao sa <code>DENSE_RANK</code>, jer je razred isto što i broj većih plata uvećan za jedan. Samo je ovde izračunat za svakog iz početka."));
      return f;
    },
    draw,
  };

  // ---------- 3. prag ----------
  const cut = {
    id: "prag", tab: "3. Prag po odeljenju", name: "Treća plata kao prag", file: "third_salary", title: "Jedna granica za celo odeljenje", height: HEIGHT,
    technique: ["NULL in SQL", "Subquery", "Sorting", "Table join"],
    time: "O(m · n)", space: "O(n)",
    lead: "Za svako odeljenje se jednom nađe treća različita plata. Ko prima bar toliko, ostaje. Ako treće plate nema, nema ni granice, pa ostaju svi.",
    pro: "Sa indeksom, kad se granica računa jednom po odeljenju, čita samo vrh i radi najmanje posla", con: "Bez indeksa za svako odeljenje čita celu tabelu zaposlenih; slučaj bez praga mora da se napiše",
    why: [["Prednost", "Granica se računa m puta, koliko ima odeljenja, a ne n puta."], ["Mana", "Od baze zavisi da li će granicu stvarno izračunati samo jednom."]],
    article: [
      ["Ideja", `
        <p>Umesto da se za svakoga računa razred, dovoljno je znati gde se povlači crta. Crta je treća različita plata, a nju daje upit iz ${problem("0177_nth_highest_salary", "zadatka 177")}: <code>DISTINCT</code>, uređeno od najveće, preskoči dve, uzmi jednu. Ovde se postavlja za svako odeljenje posebno.</p>`],
      ["Zašto je tačno", `
        <p>Plata je među tri najveće različite ako i samo ako nije manja od treće. Ništa drugo o njoj ne treba znati, pa je poređenje sa jednim brojem dovoljno. Izjednačeni sa granicom prolaze, jer stoji <code>&gt;=</code>.</p>`],
      ["Kad granice nema", `
        <p>Odeljenje sa jednom ili dve različite plate nema treću, pa upit u zagradi ne nađe red i vredi <code>NULL</code>. Poređenje <code>e.salary &gt;= NULL</code> nije tačno ni za koga, i celo odeljenje bi ćutke nestalo iz izlaza. Zato uslov počinje sa <code>t.third IS NULL OR</code>. Vidi ${concept("null-u-sql", "NULL u SQL-u")}.</p>
        <p>Često se vidi i <code>COALESCE(third, 0)</code>. To radi samo dok je sigurno da plata ne može da bude negativna.</p>`],
      ["Složenost", `
        <p>Bez indeksa je to m čitanja tabele od n redova, O(m · n), jer za svako odeljenje treba naći njegove ljude. Sa malo odeljenja je to podnošljivo, a kad je m blizu n isto je što i kvadrat.</p>
        <p>Sa indeksom na <code>(departmentId, salary)</code> plate odeljenja su već uređene, pa se do treće stiže posle nekoliko koraka. Onda se iz istog indeksa pročitaju samo oni iznad granice. Za malo k i velika odeljenja to je skoro najmanji mogući posao: čita se skoro samo ono što ide u izlaz.</p>`],
      ["Šta baza od ovoga napravi", `
        <p>Upit kaže „granica za svako odeljenje“, ali baza sme da ga preuredi. SQLite 3.40 izvedenu tabelu <code>t</code> <b>raspakuje</b> u spoljni upit, pa granicu računa za svakog zaposlenog, i to dvaput, jer se pominje na dva mesta. Za 2.000 zaposlenih bez indeksa to je 36 miliona koraka. Sa <code>WITH t AS MATERIALIZED (...)</code> izračuna je jednom po odeljenju, i korake spusti na 213 hiljada.</p>
        <p>MySQL, prema svojoj dokumentaciji, izvedenu tabelu sa podupitom u <code>SELECT</code> listi ne spaja sa spoljnim upitom, pa tamo ta dorada ne treba. U MySQL-u ovo nije mereno.</p>`],
      ["Zamke", `
        <ul><li><b><code>OFFSET 3</code></b> daje četvrtu platu. Za treću se preskaču dve.</li>
        <li><b>Bez <code>DISTINCT</code></b> bi granica u IT-u bila 85, jer je to plata u trećem redu, i Vesna bi ispala.</li>
        <li><b><code>LIMIT</code> na pogrešnom mestu.</b> Na mestu jedne vrednosti MySQL ga prima. Unutar <code>IN (SELECT ... LIMIT 3)</code> ne prima, i zato se traži jedna granica, a ne spisak od tri plate.</li></ul>`],
    ],
    frames(input) {
      const people = peopleOf(input), ts = teams(input, true), win = winners(input), f = [], look = {}, box = {};
      f.push({ view: "tables", hl: ["FROM Department AS d"], say: "Ovog puta se kreće od odeljenja, a ne od zaposlenih. Za svako se računa samo jedan broj: treća najveća različita plata.", cap: "ulaz" });
      for (const d of ts) {
        const vals = distinct(d.staff), third = vals[LIMIT - 1] ?? null, firsts = d.staff.filter((e, j) => j === 0 || d.staff[j - 1].salary !== e.salary);
        const sub = Object.fromEntries(firsts.slice(0, LIMIT).map((e, j) => [e.id, `${j + 1}.`])), scan = Object.fromEntries(d.staff.map((e) => [e.id, firsts.includes(e) ? (firsts.indexOf(e) < LIMIT - 1 ? "seen" : firsts.indexOf(e) === LIMIT - 1 ? "active" : "idle") : "ghost"]));
        box[d.id] = { t: third ?? "NULL", sub: "granica", s: "seen" };
        f.push({ view: "lanes", byPay: true, sub, look: { ...look, ...scan }, dep: { [d.id]: "active" }, box: { ...box, [d.id]: { ...box[d.id], s: third === null ? "compare" : "active" } }, hl: [third === null ? "-- Treća različita plata; NULL kad ih je manje od tri." : "LIMIT 1 OFFSET 2"], say: `${esc(d.name)}: ${vals.length ? `različite plate su ${code(vals.join(", "))}` : "nema nijedne plate"}. ${third === null ? "Za treće mesto nema šta da se uzme, pa je granica <code>NULL</code>." : `Preskoče se ${code(vals[0])} i ${code(vals[1])}, i uzme ${code(third)}.${d.staff.length > vals.length ? " Ponovljene plate <code>DISTINCT</code> ne broji." : ""}`}`, cap: third === null ? `${d.name}: treće plate nema` : `${d.name}: granica je ${third}` });
        if (!d.staff.length) continue;
        const ok = d.staff.filter((e) => win.includes(e) || third === null || e.salary >= third), out = d.staff.filter((e) => !ok.includes(e));
        Object.assign(look, paintAll(ok, "found"), paintAll(out, "dim"));
        f.push({ view: "lanes", byPay: true, look: { ...look }, dep: { [d.id]: "active" }, box: { ...box, [d.id]: { ...box[d.id], s: "found" } }, hl: [third === null ? "WHERE t.third IS NULL" : "OR e.salary >= t.third"], say: third === null ? `Granice nema, pa iz ${esc(d.name)} prolaze svi: ${names(ok)}. Bez provere <code>IS NULL</code> ne bi prošao niko.` : `Porede se samo sa brojem ${code(third)}. ${ok.length > 1 ? "Prolaze" : "Prolazi"}: ${names(ok)}.${out.length ? ` ${out.length > 1 ? "Ispadaju" : "Ispada"}: ${names(out)}.` : ""}`, cap: third === null ? "bez granice: prolaze svi" : `plata >= ${third}` });
      }
      f.push(finish(input, win, ["ON e.departmentId = t.id"], people.length ? "Granica je izračunata po odeljenju, a ljudi su samo upoređeni sa njom. Niko nije dobio razred." : NOBODY));
      return f;
    },
    draw,
  };

  LC.start({
    number: 185, title: "Department Top Three Salaries", difficulty: "Teško", url: "https://leetcode.com/problems/department-top-three-salaries/", strict: true,
    meta: {
      date: "2026-12-19",
      card: "prvih-k-po-grupi",
      summary: "Zaposleni čija je plata među tri najveće različite u svom odeljenju. Broje se plate, a ne ljudi.",
      topics: ["Databases"],
      techniques: ["GROUP BY and aggregates", "NULL in SQL", "Subquery", "Counting", "Window function", "Ranking", "Self join", "Sorting", "Table join"],
      structures: ["Relational table"],
      rust: [],
    },
    input: {
      fields: [{ id: "tabele", label: "tabele", size: 70 }],
      presets: [
        { label: "Dvoje na drugom mestu, HR sa dve plate", values: { tabele: "Employee: 1 Joca 85 1 | 2 Hana 80 2 | 3 Sava 60 2 | 4 Maks 90 1 | 5 Jana 69 1 | 6 Rade 85 1 | 7 Vesna 70 1 ; Department: 1 IT | 2 HR | 3 Pravo" } },
        { label: "Dvoje na vrhu", values: { tabele: "Employee: 1 Ana 90 1 | 2 Bob 90 1 | 3 Ceca 80 1 | 4 Dule 70 1 | 5 Eva 60 1 ; Department: 1 IT" } },
        { label: "Svi imaju istu platu", values: { tabele: "Employee: 1 Ana 50 1 | 2 Bob 50 1 | 3 Ceca 50 1 | 4 Dule 50 1 ; Department: 1 IT" } },
        { label: "Sve različite, dva odeljenja", values: { tabele: "Employee: 1 Ana 10 1 | 2 Bob 20 1 | 3 Ceca 30 1 | 4 Dule 40 1 | 5 Eva 15 2 | 6 Filip 25 2 | 7 Goca 35 2 | 8 Hana 45 2 ; Department: 1 IT | 2 HR" } },
        { label: "Bez zaposlenih", values: { tabele: "Employee: ; Department: 1 IT" } },
      ],
      parse({ tabele }) {
        const tables = sql.parse(tabele, schema), { Employee, Department } = tables;
        if (Employee.length > 8 || Department.length > 4) throw new Error("Za prikaz najviše 8 zaposlenih i 4 odeljenja.");
        if ([...Employee, ...Department].flat().some((v) => v === null)) throw new Error("Ulazne tabele ovde nemaju NULL.");
        if (Employee.some(([id, name, pay]) => id < 0 || id > 999 || name.length > 7 || pay < 0 || pay > 999999)) throw new Error("id je od 0 do 999, ime ima najviše 7 znakova, a plata je od 0 do 999999.");
        if (Department.some(([id, name]) => id < 0 || id > 999 || name.length > 8)) throw new Error("id odeljenja je od 0 do 999, a ime ima najviše 8 znakova.");
        for (const t of [Employee, Department]) if (new Set(t.map((r) => r[0])).size < t.length) throw new Error("id je ključ tabele, pa ne sme da se ponovi.");
        if (Employee.some((e) => !Department.some((d) => d[0] === e[3]))) throw new Error("departmentId mora da postoji u tabeli Department.");
        return { tables };
      },
      random(rnd) {
        const Department = ["IT", "HR", "Pravo", "Prodaja"].slice(0, 1 + Math.floor(rnd() * 4)).map((n, i) => [i + 1, n]), steps = 1 + Math.floor(rnd() * 6);
        const names = ["Ana", "Bob", "Ceca", "Dule", "Eva", "Filip", "Goca", "Hana"];
        const Employee = Array.from({ length: Math.floor(rnd() * 9) }, (_, i) => [i + 1, names[i], 10 * (1 + Math.floor(rnd() * steps)), 1 + Math.floor(rnd() * Department.length)]);
        return { tables: { Employee, Department } };
      },
      // Nezavisno od scena: iz svakog odeljenja tri puta skini najveću preostalu platu i uzmi sve koji je primaju.
      valid({ tables: { Employee, Department } }, answer) {
        const want = [];
        for (const [id, name] of Department) {
          let left = Employee.filter((e) => e[3] === id);
          for (let i = 0; i < 3 && left.length; i++) {
            const most = left.reduce((a, e) => (e[2] > a ? e[2] : a), left[0][2]);
            want.push(...left.filter((e) => e[2] === most).map((e) => JSON.stringify([name, e[1], e[2]])));
            left = left.filter((e) => e[2] !== most);
          }
        }
        return want.sort().join() === answer.map((r) => JSON.stringify([r.Department, r.Employee, r.Salary])).sort().join();
      },
    },
    sql: { tables: schema, ordered: false },
    scenes: [task, dense, above, cut],
    compare: {
      verdictTitle: "Izabrano: DENSE_RANK",
      verdict: () => `<p>Sva tri upita su tačna. Izabran je <code>DENSE_RANK</code> jer mu je najgori slučaj najbolji: jedno uređivanje za sva odeljenja, O(n log n), bez obzira na to ima li indeksa i koliko je odeljenja. Uz to nema posebnog slučaja kad je plata manje od tri.</p>
        <ul><li><b>Prema prebrojavanju:</b> ne broji iznova za svaki red, pa nema O(n²).</li>
        <li><b>Prema pragu:</b> ne zavisi od broja odeljenja, i ne zavisi od toga da li će baza granicu izračunati jednom ili za svaki red.</li>
        <li><b>Gde izabrano gubi:</b> kad postoji indeks na <code>(departmentId, salary)</code>, a odeljenja su velika. Prag tada čita samo vrh svakog odeljenja. U SQLite-u je za 100.000 zaposlenih napravio 806 hiljada koraka, prema 6,2 miliona, ali tek kad mu je naređeno da izvedenu tabelu ne raspakuje.</li>
        <li><b>I gde još:</b> u MySQL-u 5.7 prozora nema. Tada je, uz indeks, prag bolja zamena od prebrojavanja.</li>
        <li><b>Vreme nije mereno.</b> Brojke ispod su koraci SQLite-ove virtuelne mašine, dakle količina posla, a ne sekunde.</li></ul>`,
      article: [
        ["Koliko posla, sa indeksom i bez njega", `
          <p>SQLite 3.40, indeks na <code>(departmentId, salary)</code>. Korake broji naredba <code>.stats vmstep</code>. Poslednja kolona je isti upit sa pragom, samo što izvedena tabela stoji u <code>WITH t AS MATERIALIZED</code>.</p>
          <table><thead><tr><th>zaposlenih / odeljenja</th><th>indeks</th><th>DENSE_RANK</th><th>prebrojavanje</th><th>prag</th><th>prag, jednom po odeljenju</th></tr></thead><tbody>
          <tr><td>2.000 / 20</td><td>ne</td><td>115.255</td><td>17.121.928</td><td>36.186.611</td><td>213.259</td></tr>
          <tr><td>2.000 / 20</td><td>da</td><td>125.373</td><td>636.248</td><td>152.349</td><td>17.196</td></tr>
          <tr><td>100.000 / 100</td><td>ne</td><td>5.706.135</td><td>preko minuta, prekinuto</td><td>preko minuta, prekinuto</td><td>42.607.967</td></tr>
          <tr><td>100.000 / 100</td><td>da</td><td>6.206.733</td><td>301.800.708</td><td>7.601.709</td><td>805.916</td></tr></tbody></table>
          <p>Isti upit sa pragom se, prema planu koji baza izabere, kreće od najgoreg do najboljeg. <code>DENSE_RANK</code> je svuda skoro isti. To je i razlog izbora: njegov posao se može predvideti.</p>`],
        ["Isti broj iz tri ugla", `
          <table><thead><tr><th></th><th>DENSE_RANK</th><th>prebrojavanje</th><th>prag</th></tr></thead><tbody>
          <tr><td>šta se računa</td><td>razred svakog reda</td><td>broj većih plata za svaki red</td><td>jedna granica po odeljenju</td></tr>
          <tr><td>uslov</td><td><code>place &lt;= 3</code></td><td><code>&lt; 3</code></td><td><code>&gt;= third</code> ili granice nema</td></tr>
          <tr><td>najlakša greška</td><td><code>RANK</code></td><td>zaboravljen <code>DISTINCT</code></td><td>zaboravljen <code>IS NULL</code></td></tr>
          <tr><td>prvih 10 umesto 3</td><td>broj u uslovu</td><td>broj u uslovu</td><td>broj u <code>OFFSET</code>, umanjen za jedan</td></tr></tbody></table>`],
        ["Iz stvarnog sveta", `
          <p>„Prvih k u svakoj grupi“ je jedan od najčešćih izveštaja: tri najprodavanija proizvoda po kategoriji, pet poslednjih prijava svakog korisnika, deset najsporijih zahteva po servisu. Prvo se odluči šta se broji. Za stranicu sa tri mesta treba tačno tri reda, dakle <code>ROW_NUMBER</code>. Za nagradu po rezultatu obično ide <code>RANK</code>. Za platne razrede i cene, kao ovde, <code>DENSE_RANK</code>.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b><code>LATERAL</code>.</b> Podupit u <code>FROM</code> koji sme da pomene prethodnu tabelu, pa za svako odeljenje vrati do tri plate. Ista ideja kao prag, a MySQL ga ima od verzije 8.0.14. SQLite ga nema, pa ne bi mogao da se proveri.</li>
          <li><b>Spoj zaposlenog sa većim platama, pa <code>GROUP BY</code> i <code>HAVING COUNT(DISTINCT ...) &lt; 3</code>.</b> Prebrojavanje napisano spajanjem. Traži <code>LEFT JOIN</code>, inače ispadne onaj na vrhu, jer nema nikoga iznad.</li>
          <li><b><code>MAX</code> ispod <code>MAX</code>, tri puta.</b> Tri grupisanja jedno u drugom. Radi, ali se za svako novo k piše novi upit.</li>
          <li><b>Korisničke promenljive</b> (<code>@rank := ...</code>) su stari zamenik za prozor u MySQL-u 5.7. Oslanjaju se na redosled izvršavanja koji MySQL ne obećava.</li></ul>`],
      ],
    },
  });
})();
