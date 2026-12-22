// Department Highest Salary: kadrovi i crtanje. Motor je u shared/lc.js, upite proverava scripts/dev/sql_check.mjs.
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
  const top = (staff) => Math.max(...staff.map((e) => e.salary));
  const winners = (input) => teams(input).flatMap((d) => d.staff.filter((e) => e.salary === top(d.staff)));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najveća plata je broj, a traže se ljudi", height: HEIGHT,
    lead: "Za svako odeljenje treba vratiti sve zaposlene koji u njemu imaju najveću platu. Kad su dvoje izjednačeni, oboje idu u izlaz.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Tabela <code>Employee</code> ima kolone <code>id</code>, <code>name</code>, <code>salary</code> i <code>departmentId</code>, a <code>Department</code> ima <code>id</code> i <code>name</code>. Izlaz ima tri kolone: <code>Department</code>, <code>Employee</code> i <code>Salary</code>. Redosled redova nije propisan.</p>
        <p>U početnom primeru u odeljenju IT rade Ana (90), Bob (80) i Eva (90), a u HR-u Ceca (80) i Dule (60). Izlaz ima tri reda: Ana i Eva za IT, i Ceca za HR.</p>`],
      ["Ključno zapažanje", `
        <p>Pitanje se sastoji od dva dela. Prvi je „kolika je najveća plata u svakom odeljenju“ i njegov odgovor je <b>jedan broj po odeljenju</b>. Drugi je „ko je prima“ i njegov odgovor je <b>nekoliko redova po odeljenju</b>.</p>
        <p>${concept("group-by-i-agregati", "GROUP BY")} odgovara samo na prvi deo. Grupa se pretvori u jedan red, a u njemu nema mesta za dva imena. Zato svako rešenje na neki način posle maksimuma mora ponovo da pogleda ljude.</p>`],
      ["Zašto ime ne sme samo da se doda", `
        <p>Najčešći prvi pokušaj izgleda ovako:</p>
        <pre>SELECT departmentId, name, MAX(salary)
FROM Employee
GROUP BY departmentId;</pre>
        <p>MySQL ga odbija greškom 1055, jer <code>name</code> nije ni u <code>GROUP BY</code> ni u agregatu, pa za grupu nema jednu vrednost. To radi dok je uključen način <code>ONLY_FULL_GROUP_BY</code>, a od verzije 5.7 je uključen unapred. Kad je isključen, baza sme da upiše <b>bilo čije</b> ime iz odeljenja, i onda uz 90 može da piše Bob.</p>
        <p>SQLite ovaj upit prima i uz <code>MAX</code> uzme ime iz reda sa najvećom platom. Ime je tada tačno, ali je samo jedno: Ana se vidi, a Eva ne.</p>`],
      ["Još zamki", `
        <ul><li><b>Isti broj u drugom odeljenju.</b> Bob ima 80, a 80 je najveća plata u HR-u. Ko poredi samo plate, bez odeljenja, dobije i Boba.</li>
        <li><b>Izjednačeni.</b> Uslov „po jedan čovek iz svakog odeljenja“ je pogrešno pročitan zadatak.</li>
        <li><b>Odeljenje bez ljudi.</b> U primeru je to Pravo. U njemu niko nema najveću platu, pa ga u izlazu nema. <code>LEFT JOIN</code> od tabele <code>Department</code> bi dodao red sa <code>NULL</code>, a to se ne traži.</li></ul>`],
      ["Tri načina", `
        <ol><li><b>Nađi broj, pa se vrati po ljude:</b> <code>GROUP BY</code> sa <code>MAX</code>, pa spajanje.</li>
        <li><b>Daj svakome mesto:</b> <code>RANK</code> unutar odeljenja, pa ostavi prvo.</li>
        <li><b>Traži nekoga ko ima više:</b> ko u odeljenju nema nikog iznad sebe, taj je na vrhu.</li></ol>
        <p>Tekst zadatka je pisan po sećanju, i rešenja nisu slata na sajt.</p>`],
    ],
    frames(input) {
      const people = peopleOf(input), ts = teams(input), win = winners(input), f = [];
      f.push({ view: "tables", say: `Zaposlenih: ${people.length}, odeljenja: ${ts.length}. Plata stoji u jednoj tabeli, a ime odeljenja u drugoj. Povezuje ih <code>departmentId</code>.`, cap: "dve tabele" });
      if (!people.length) return [...f, finish(input, [], undefined, NOBODY)];
      const all = people.filter((e) => e.salary === top(people)), ids = new Set(all.map((e) => e.dep));
      f.push({ view: "tables", look: paintAll(all, "active"), say: `Prvi pokušaj: <code>MAX(salary)</code> nad celom tabelom je ${code(top(people))}. To je jedan broj za celu firmu, a ${ids.size < ts.length ? `javlja se samo u: ${esc(list([...ids].map((d) => depName(input, d))))}. Ostala odeljenja ne bi dobila odgovor.` : "traži se po jedan za svako odeljenje. Ovde je slučajno svuda isti."}`, cap: `MAX cele tabele: ${top(people)}` });
      f.push({ view: "lanes", say: "Zato se zaposleni prvo razdvoje po odeljenju. Svaka traka je jedno odeljenje, i dalje se gleda samo unutar trake.", cap: "svako odeljenje za sebe" });
      const look = {}, boxes = {};
      for (const d of ts) {
        if (!d.staff.length) { f.push({ view: "lanes", look: { ...look }, box: { ...boxes }, dep: { [d.id]: "compare" }, say: `${esc(d.name)} postoji u tabeli <code>Department</code>, ali u njemu niko ne radi. Nema plate, pa nema ni najveće. U izlazu se neće pojaviti.`, cap: `${d.name}: nema koga da vrati` }); continue; }
        const best = d.staff.filter((e) => e.salary === top(d.staff));
        boxes[d.id] = { t: top(d.staff), sub: "MAX", s: "seen" };
        Object.assign(look, paintAll(best, "active"));
        f.push({ view: "lanes", look: { ...look }, box: { ...boxes, [d.id]: { t: top(d.staff), sub: "MAX", s: "active" } }, dep: { [d.id]: "active" }, say: `${esc(d.name)}: najveća plata je ${code(top(d.staff))}. ${best.length > 1 ? `Prima je više ljudi: ${esc(list(best.map((e) => e.name)))}.` : `Prima je samo ${esc(best[0].name)}.`}`, cap: `${d.name}: MAX = ${top(d.staff)}` });
        for (const e of best) look[e.id] = "seen";
      }
      const tie = ts.find((d) => d.staff.filter((e) => e.salary === top(d.staff)).length > 1);
      if (tie) { const b = tie.staff.filter((e) => e.salary === top(tie.staff)); f.push({ view: "lanes", look: { ...look, ...paintAll(b, "compare"), [b[0].id]: "active" }, box: boxes, dep: { [tie.id]: "active" }, say: `Zašto nije dovoljan <code>GROUP BY</code> sa dodatim imenom? On za ${esc(tie.name)} vraća <b>jedan red</b>, a u jedan red staje jedno ime. Da je ispisano ${esc(b[0].name)}, ${esc(list(b.slice(1).map((e) => e.name)))} bi ${b.length > 2 ? "nestali" : "nestalo"} iz odgovora.`, cap: `GROUP BY: jedan red, a na vrhu ih je ${b.length}` }); }
      const alien = people.filter((e) => !win.includes(e) && ts.some((d) => d.id !== e.dep && d.staff.length && top(d.staff) === e.salary));
      if (alien.length) { const e = alien[0], other = ts.find((d) => d.id !== e.dep && d.staff.length && top(d.staff) === e.salary); f.push({ view: "lanes", look: { ...look, [e.id]: "compare" }, box: { ...boxes, [other.id]: { ...boxes[other.id], s: "compare" } }, say: `Još jedna zamka: ${esc(e.name)} prima ${code(e.salary)}, a to <b>jeste</b> najveća plata, samo u odeljenju ${esc(other.name)}. Zato broj nije dovoljan. Porede se odeljenje i plata zajedno.`, cap: `${e.salary} je najviše u ${other.name}, a ne u ${depName(input, e.dep)}` }); }
      f.push(finish(input, win, undefined, `Izlaz: ${esc(list(win.map((e) => `${e.name} (${depName(input, e.dep)})`)))}. Upit treba da spoji broj sa ljudima, a da pri tome ne izgubi izjednačene.`));
      return f;
    },
    draw,
  };

  // ---------- 1. MAX, pa spoj ----------
  const BX = 392, OX = 566;
  const join = {
    id: "spoj", tab: "1. MAX i spoj", name: "GROUP BY i spoj", file: "max_join", best: true, technique: ["GROUP BY and aggregates", "Subquery", "Table join"],
    title: "Prvo broj za svako odeljenje, pa nazad po ljude", height: 370,
    time: "O(m + n)", space: "O(m)",
    lead: "Unutrašnji upit napravi malu tabelu: odeljenje i njegova najveća plata. Spoljni upit zatim traži zaposlene kod kojih se poklapa <b>i jedno i drugo</b>.",
    pro: "Dva prolaza kroz zaposlene, bez uređivanja; radi i u starom MySQL-u", con: "Tabela <code>Employee</code> se pominje dvaput, i uslov spajanja mora da ima oba dela",
    why: [["Prednost", "Posle grupisanja se pamti samo jedan broj po odeljenju."], ["Mana", "Već za „prve tri plate“ ne pomaže, jer <code>MAX</code> zna samo za prvu."]],
    article: [
      ["Ideja", `
        <p>Grupisanje zna broj, a ne zna ljude. Osnovna tabela zna ljude, a ne zna ko je najveći. ${concept("spajanje-tabela", "Spajanje")} te dve tabele daje i jedno i drugo: za svakog zaposlenog se pogleda najveća plata njegovog odeljenja, i ostaje ako je ista kao njegova.</p>
        <p>Upit u zagradi iza <code>FROM</code> je izvedena tabela, jedna vrsta ${concept("podupit", "podupita")}. Ima najviše onoliko redova koliko i odeljenja.</p>`],
      ["Zašto je tačno", `
        <p>U <code>best</code> za svako odeljenje sa bar jednim zaposlenim stoji tačno jedan red. Zato se zaposleni spaja najviše sa jednim redom, i ne može da se pojavi dvaput. Spaja se tačno onda kad mu je plata jednaka najvećoj, dakle kad je na vrhu.</p>
        <p>Izjednačeni prolaze svi, jer se svaki od njih proverava zasebno. Odeljenje bez ljudi nema grupu, pa nema ni red u <code>best</code>, i iz izlaza nestaje bez posebnog uslova.</p>`],
      ["Oba dela uslova su potrebna", `
        <p>Bez <code>e.salary = best.top</code> izašli bi svi zaposleni. Bez <code>e.departmentId = best.departmentId</code> plata bi se poredila sa maksimumima svih odeljenja, pa bi u primeru Bob (IT, 80) prošao kao najbolje plaćen u HR-u. Takav upit ne javlja grešku, a kod drugačijih podataka slučajno daje i tačan odgovor.</p>`],
      ["Isti upit, kraće napisan", `
        <p>Par kolona može da se proveri i kroz <code>IN</code>:</p>
        <pre>WHERE (e.departmentId, e.salary) IN (
  SELECT departmentId, MAX(salary)
  FROM Employee
  GROUP BY departmentId
)</pre>
        <p>Značenje je isto, a redovi se ne umnožavaju čak ni kad bi unutrašnji spisak imao ponavljanja. MySQL i SQLite primaju poređenje para, a SQL Server ne, pa je spajanje prenosivije.</p>`],
      ["Složenost", `
        <p>Neka je n broj zaposlenih, a m broj odeljenja. Uz ${concept("hes-tabela", "heš tabele")}, maksimumi se nađu jednim prolazom, a ljudi uporede drugim: O(m + n) vremena. Pamti se po jedan broj i jedno ime za odeljenje, dakle O(m).</p>
        <p>Baza sme da izabere i drugačiji plan. SQLite 3.40 bez indeksa redove za <code>GROUP BY</code> prvo uredi, pa je kod njega to O(n log n). Sa indeksom na <code>(departmentId, salary)</code> grupe čita već uređene, a ljude sa najvećom platom nađe pretragom.</p>`],
      ["Zamke", `
        <ul><li><b><code>GROUP BY departmentId, name</code></b> jeste ispravan SQL, ali pravi grupu za svakog čoveka. Svako je tada najveći u svojoj grupi, i izlaze svi.</li>
        <li><b>Grupisanje po imenu odeljenja.</b> Ime ne mora da bude jedinstveno, a <code>id</code> jeste. Grupiši po ključu, a ime dodaj na kraju.</li>
        <li><b>Nepoznata plata.</b> <code>MAX</code> preskače <code>NULL</code>, a <code>NULL = 90</code> nije tačno, pa takav zaposleni ne prolazi. Ako u odeljenju niko nema poznatu platu, <code>top</code> je <code>NULL</code> i odeljenja nema u izlazu.</li></ul>`],
    ],
    frames(input) {
      const people = peopleOf(input), best = [], out = [], f = [];
      const push = (o) => f.push({ best: best.map((b) => ({ ...b })), out: [...out], ...o });
      push({ hl: ["FROM Employee"], say: "Prvo radi upit u zagradi. On čita zaposlene redom i za svako odeljenje pamti samo najveću platu do sada.", cap: "prvi prolaz: traži se MAX po odeljenju" });
      if (!people.length) { push({ done: true, answer: [], hl: ["GROUP BY departmentId"], say: NOBODY, cap: "izlaz je prazan" }); return f; }
      people.forEach((e, i) => {
        const g = best.find((b) => b.dep === e.dep), old = g?.top;
        if (!g) best.push({ dep: e.dep, top: e.salary }); else g.top = Math.max(old, e.salary);
        push({ at: i, up: old == null || e.salary > old, hl: [old == null ? "GROUP BY departmentId" : "SELECT departmentId, MAX(salary) AS top"], say: old == null ? `${esc(e.name)} je prvi red sa odeljenjem ${code(e.dep)}, pa nastaje nova grupa. Njena najveća plata je za sada ${code(e.salary)}.` : e.salary > old ? `${esc(e.name)}: ${code(e.salary)} je veće od ${code(old)}, pa grupa ${code(e.dep)} pamti novi broj.` : e.salary === old ? `${esc(e.name)} ima istu platu, ${code(e.salary)}. Broj ostaje isti. Da ga prima više ljudi, iz grupe se ne vidi.` : `${esc(e.name)}: ${code(e.salary)} nije veće od ${code(old)}, pa se ništa ne menja.`, cap: `odeljenje ${e.dep}: MAX = ${best.find((b) => b.dep === e.dep).top}` });
      });
      const idle = depsOf(input).filter((d) => !best.some((b) => b.dep === d.id));
      push({ ready: true, hl: [") AS best"], say: `Tabela <code>best</code> je gotova: ${count(best.length, "red", "reda", "redova")}, a u njima nijedno ime.${idle.length ? ` ${idle.length > 1 ? "Odeljenja" : "Odeljenje"} bez ljudi (${esc(list(idle.map((d) => d.name)))}) nema grupu, pa ni red.` : ""} Sada se ide nazad po ljude.`, cap: "best: broj po odeljenju, bez imena" });
      people.forEach((e, i) => {
        const g = best.find((b) => b.dep === e.dep), ok = g.top === e.salary, alien = best.find((b) => b.dep !== e.dep && b.top === e.salary);
        if (ok) out.push(i);
        push({ ready: true, check: i, ok, hl: [ok ? "ON d.id = best.departmentId" : "AND e.salary = best.top"], say: ok ? `${esc(e.name)}: odeljenje ${code(e.dep)} i plata ${code(e.salary)} su isti kao u <code>best</code>. Red ide u izlaz, a iz <code>Department</code> dobija ime ${esc(depName(input, e.dep))}.` : `${esc(e.name)}: u odeljenju ${code(e.dep)} najviše je ${code(g.top)}, a ovde je ${code(e.salary)}. Nema para.${alien ? ` Isti broj postoji kod odeljenja ${code(alien.dep)}, a to nije odeljenje ovog reda. Zato uslov traži oba.` : ""}`, cap: `${e.name}: ${e.salary} ${ok ? "=" : "≠"} ${g.top}` });
      });
      push({ ready: true, done: true, answer: rowsOut(input, out.map((i) => people[i])), hl: ["e.name AS Employee"], say: `U izlazu: ${count(out.length, "red", "reda", "redova")}. Tabela zaposlenih je pročitana dvaput, i ništa nije moralo da se uređuje.`, cap: `izlaz: ${count(out.length, "red", "reda", "redova")}` });
      return f;
    },
    draw(f, input) {
      const people = peopleOf(input), cur = f.at ?? f.check, tone = f.check != null ? (f.ok ? "found" : "compare") : "active", m = [];
      m.push(...staffTable(input, (e) => { const i = people.indexOf(e); return i === cur ? tone : f.out.includes(i) ? "found" : f.ready ? (f.check > i || f.done ? "dim" : "idle") : i < cur ? "seen" : "idle"; }));
      m.push(label("bt", BX, 20, f.ready ? "best" : "best, u izradi"), head("bh0", BX, 88, "departmentId"), head("bh1", BX + 90, 60, "top"));
      f.best.forEach((b, g) => {
        const on = cur != null && people[cur].dep === b.dep, st = on ? (f.at != null && !f.up ? "seen" : tone) : f.ready ? "seen" : "idle";
        m.push(box(`bd${b.dep}`, BX, rowY(g), 88, b.dep, on ? (f.check != null ? "active" : st) : st), box(`bm${b.dep}`, BX + 90, rowY(g), 60, b.top, st));
        if (on) m.push(mark.link("l", 268, rowY(cur) + 12.5, BX - 3, rowY(g) + 12.5, { arrow: true, state: tone }));
      });
      m.push(...depTable(input, BX, 220, (d) => (f.check != null && f.ok && people[cur].dep === d.id ? "found" : "idle")));
      if (f.ready) {
        m.push(label("ot", OX, 20, "izlaz"), head("oh0", OX, 66, "Department"), head("oh1", OX + 68, 60, "Employee"), head("oh2", OX + 130, 52, "Salary"));
        f.out.forEach((i, r) => { const e = people[i], s = { size: 12 }; m.push(box(`o0_${e.id}`, OX, rowY(r), 66, depName(input, e.dep), "found", s), box(`o1_${e.id}`, OX + 68, rowY(r), 60, e.name, "found", s), box(`o2_${e.id}`, OX + 130, rowY(r), 52, e.salary, "found", s)); });
      }
      return [...m, caption(f.cap, 358)];
    },
  };

  // ---------- 2. RANK ----------
  const rank = {
    id: "rang", tab: "2. RANK", name: "RANK po odeljenju", file: "rank", title: "Svako dobija mesto u svom odeljenju, a ostaju prvi", height: HEIGHT,
    technique: ["Subquery", "Window function", "Ranking", "Sorting", "Table join"],
    time: "O(n log n)", space: "O(n)",
    lead: "<code>PARTITION BY</code> podeli zaposlene na odeljenja, <code>ORDER BY</code> ih poređa, a <code>RANK</code> upiše mesto. Red pri tome ostaje ceo, pa se po ime ne mora nazad.",
    pro: "Tabela se pominje jednom, a druga kolona ili drugo mesto se lako dodaju", con: "Uredi i numeriše sve zaposlene, iako je potreban samo vrh",
    why: [["Prednost", "Prelaz na „prva tri“ je promena jednog broja i, po potrebi, imena funkcije."], ["Mana", "Traži MySQL 8 ili noviji."]],
    article: [
      ["Ideja", `
        <p>${concept("prozorska-funkcija", "Prozorska funkcija")} računa nad grupom redova, ali ih ne spaja u jedan. Koliko zaposlenih uđe, toliko i izađe, svaki sa još jednom kolonom: mestom u svom odeljenju. Posle toga je „najbolje plaćen“ isto što i „mesto je 1“.</p>`],
      ["Zašto je tačno", `
        <p><code>RANK</code> je broj redova u istom odeljenju sa strogo većom platom, plus jedan. Mesto 1 zato znači da većih nema, a to je definicija najveće plate. Jednaki imaju isti broj većih, pa svi na vrhu dobijaju 1.</p>
        <p>Odeljenje bez zaposlenih nema nijedan red u <code>Employee</code>, pa nema kome da se dodeli mesto.</p>`],
      ["Koja od tri funkcije", `
        <p>Za prvo mesto <code>RANK</code> i <code>DENSE_RANK</code> daju isto: razlikuju se tek ispod izjednačenih. Za 90, 90, 80 prva daje 1, 1, 3, a druga 1, 1, 2. <code>ROW_NUMBER</code> daje 1, 2, 3, pa bi <code>place = 1</code> ostavilo samo jednu od dve osobe, i to proizvoljnu. Vidi ${concept("rangiranje", "rangiranje")}.</p>
        <p>Kad zadatak traži tri najveće plate, razlika postaje presudna: ${problem("0185_department_top_three_salaries", "zadatak 185")}.</p>`],
      ["Zašto još jedan upit spolja", `
        <p>Uslov <code>WHERE</code> se izvršava pre prozora, pa u istom upitu <code>place</code> još ne postoji. Zato se mesto izračuna unutra, a proverava spolja. Pisanje <code>WHERE RANK() OVER (...) = 1</code> baza odbija.</p>`],
      ["Složenost", `
        <p>Uređivanje po odeljenju i plati je O(n log n), a numerisani redovi zauzimaju O(n). U SQLite-u 3.40, za 100.000 zaposlenih u 100 odeljenja, ovaj upit napravi 5,7 miliona koraka virtuelne mašine, a prvi 2,9 miliona.</p>
        <p>Indeks na <code>(departmentId, salary)</code> ovde nije pomogao, jer se za ime ipak čita svaki red: 6,2 miliona koraka, prema jednom milionu kod prvog.</p>`],
      ["Ista porodica: MAX kao prozor", `
        <p>Umesto mesta može da se uz svaki red napiše najveća plata odeljenja, pa da se uporedi:</p>
        <pre>MAX(salary) OVER (PARTITION BY departmentId) AS top</pre>
        <p>Spolja tada stoji <code>WHERE salary = top</code>. Nema <code>ORDER BY</code>, pa bi bilo dovoljno i grupisanje bez uređivanja unutar odeljenja. Posebnu scenu nema jer je ideja ista: izračunaj uz red, pa filtriraj spolja.</p>`],
    ],
    frames(input) {
      const people = peopleOf(input), ts = teams(input, true), win = winners(input), f = [];
      f.push({ view: "tables", hl: ["FROM Employee"], say: "Unutrašnji upit čita samo zaposlene. Ime odeljenja mu ne treba, dovoljan je <code>departmentId</code>.", cap: "ulaz" });
      if (!people.length) return [...f, finish(input, [], ["WHERE r.place = 1"], NOBODY)];
      f.push({ view: "lanes", hl: ["PARTITION BY departmentId"], say: "<code>PARTITION BY</code> podeli redove na odeljenja. Svaka traka se broji za sebe i druge ne vidi.", cap: "PARTITION BY departmentId" });
      f.push({ view: "lanes", byPay: true, dep: Object.fromEntries(ts.filter((d) => d.staff.length).map((d) => [d.id, "seen"])), hl: ["ORDER BY salary DESC"], say: "<code>ORDER BY salary DESC</code> unutar trake stavlja najveću platu napred. Jednake plate sada stoje jedna do druge.", cap: "ORDER BY salary DESC" });
      const sub = {}, look = {};
      let told = false;
      for (const d of ts) d.staff.forEach((e, j) => {
        const r = d.staff.findIndex((x) => x.salary === e.salary) + 1, tie = j > 0 && d.staff[j - 1].salary === e.salary, gap = !tie && r > 2 && d.staff[j - 1].salary === d.staff[j - 2].salary;
        sub[e.id] = String(r);
        const why = gap && !told ? ` Ispred ${j === 2 ? "su" : "je"} već ${count(j, "red", "reda", "redova")}, pa je mesto ${r}, a ne ${sub[d.staff[j - 1].id]} + 1.` : "";
        if (gap) told = true;
        f.push({ view: "lanes", byPay: true, sub: { ...sub }, look: { ...look, [e.id]: "active" }, dep: { [d.id]: "active" }, hl: [tie ? "RANK() OVER (" : "ORDER BY salary DESC"], say: j === 0 ? `${esc(d.name)}: brojanje kreće iz početka. ${esc(e.name)} ima najveću platu, ${code(e.salary)}, i dobija mesto 1.` : tie ? `${esc(e.name)} ima istu platu kao red ispred, pa deli mesto ${r}.${r === 1 ? " Ovde <code>ROW_NUMBER</code> ne bi bio dobar: dao bi 2." : ""}` : `${esc(e.name)}: ${code(e.salary)} je manje, mesto ${r}.${why}`, cap: `${d.name}: ${e.name} je na mestu ${r}` });
        look[e.id] = "seen";
      });
      f.push({ view: "lanes", byPay: true, sub, look: { ...paintAll(people, "dim"), ...paintAll(win, "found") }, hl: ["WHERE r.place = 1"], say: `Spoljni upit zadržava samo mesto 1. Ostalo: ${count(win.length, "red", "reda", "redova")}, i bar jedan za svako odeljenje u kome neko radi.`, cap: "uslov: place = 1" });
      f.push(finish(input, win, ["ON d.id = r.departmentId"], "Red je celo vreme nosio i ime i platu, pa je iz <code>Department</code> trebalo dodati samo ime odeljenja."));
      return f;
    },
    draw,
  };

  // ---------- 3. niko nema više ----------
  const nobody = {
    id: "niko_nema_vise", tab: "3. Niko nema više", name: "NOT EXISTS", file: "not_exists", title: "Na vrhu je onaj iznad koga nema nikoga", height: HEIGHT,
    technique: ["Subquery", "Self join", "Table join"],
    time: "O(n²)", space: "O(m)",
    lead: "Najveća plata se uopšte ne računa. Za svakog zaposlenog se u njegovom odeljenju traži kolega sa većom platom. Ako ga nema, zaposleni ide u izlaz.",
    pro: "Bez agregata i prozora; pravilo „veći“ može da ima i više kolona", con: "Bez indeksa za svakog zaposlenog čita tabelu iz početka",
    why: [["Prednost", "Pretraga za jedan red staje čim se nađe prvi veći."], ["Mana", "Ko je na vrhu, proverava se do kraja, a u najgorem slučaju su na vrhu svi."]],
    article: [
      ["Ideja", `
        <p>„Najveći“ može da se kaže i bez reči maksimum: <b>ne postoji</b> niko veći. <code>NOT EXISTS</code> je tačno ta rečenica. Unutrašnji upit pominje <code>e</code> iz spoljnog, pa je to korelisan ${concept("podupit", "podupit")}, i računa se za svaki red posebno.</p>`],
      ["Zašto je tačno", `
        <p>Ako je plata zaposlenog najveća u odeljenju, nijedan kolega nije strogo iznad, i red prolazi. Ako nije najveća, onda je bar onaj sa najvećom platom iznad, pa podupit nađe red i zaposleni otpada. Trećeg slučaja nema.</p>
        <p>Izjednačeni se međusobno ne izbacuju, jer se traži <b>strogo</b> veća plata.</p>`],
      ["Ista tabela, dve uloge", `
        <p>Tabela <code>Employee</code> se pojavljuje kao <code>e</code> (o kome se odlučuje) i kao <code>c</code> (kolega sa kojim se poredi). To je ${concept("samospajanje", "samospajanje")} u obliku podupita. Zaposleni se poredi i sam sa sobom, ali to ne smeta: niko nema veću platu od sebe.</p>`],
      ["Složenost", `
        <p>Bez indeksa se za svaki red čita tabela dok se ne nađe veći. Kad su sve plate iste, nikad se ne nađe, pa je to n čitanja cele tabele, O(n²). U SQLite-u 3.40, za 100.000 zaposlenih u 100 odeljenja sa različitim platama, to je 221 milion koraka virtuelne mašine, prema 2,9 miliona kod prvog rešenja.</p>
        <p>Indeks na <code>(departmentId, salary)</code> menja sliku: pitanje „ima li iko iznad“ postaje jedna kratka pretraga, i isti upit padne na 1,8 miliona koraka.</p>`],
      ["Kada je ovo bolji izbor", `
        <p>Kad pravilo o prednosti ima više delova. „Poslednja porudžbina svakog kupca, a za isti dan ona sa većim <code>id</code>-om“ ovde je samo duži uslov. Uz <code>MAX</code> to traži dva grupisanja jedno za drugim, jer se maksimum dva broja ne računa odjednom.</p>`],
      ["Zamke", `
        <ul><li><b><code>&gt;=</code> umesto <code>&gt;</code></b> izbacuje sve: svako je veći ili jednak od samog sebe, pa izlaz ostane prazan.</li>
        <li><b>Zaboravljeno odeljenje.</b> Bez <code>c.departmentId = e.departmentId</code> ostaju samo najbolje plaćeni u celoj firmi.</li>
        <li><b>Nepoznata plata.</b> Kad bi <code>salary</code> smela da bude <code>NULL</code>, poređenje <code>c.salary &gt; NULL</code> ne bi našlo nikoga, pa bi zaposleni bez plate izašao kao najbolje plaćen. Prva dva rešenja tu grešku nemaju, osim <code>RANK</code>-a kad su u odeljenju sve plate nepoznate.</li></ul>`],
    ],
    frames(input) {
      const people = peopleOf(input), ts = teams(input), win = [], f = [], look = {}, sub = {};
      f.push({ view: "tables", hl: ["FROM Employee AS e"], say: "Svaki zaposleni se proverava posebno. Pitanje je uvek isto: ima li u njegovom odeljenju neko sa većom platom?", cap: "ulaz" });
      if (!people.length) return [...f, finish(input, [], ["WHERE NOT EXISTS ("], NOBODY)];
      f.push({ view: "lanes", hl: ["WHERE c.departmentId = e.departmentId"], say: "Porede se samo ljudi iz iste trake, i to traži prvi uslov podupita. Redosled u traci nije važan, pa se ništa ne uređuje.", cap: "kolega je neko iz iste trake" });
      for (const d of ts) for (const e of d.staff) {
        const w = d.staff.findIndex((c) => c.salary > e.salary), hit = d.staff[w], tie = d.staff.some((c) => c !== e && c.salary === e.salary);
        const now = { ...look };
        (hit ? d.staff.slice(0, w) : d.staff).forEach((c) => { if (now[c.id] !== "found") now[c.id] = "seen"; });
        if (hit) now[hit.id] = "compare";
        now[e.id] = "active"; sub[e.id] = hit ? "ispada" : "ostaje";
        f.push({ view: "lanes", look: now, sub: { ...sub }, dep: { [d.id]: "active" }, box: { [d.id]: hit ? { t: hit.salary, sub: "veća", s: "compare" } : { t: "nema", sub: "veće", s: "found" } }, hl: [hit ? "AND c.salary > e.salary" : "WHERE NOT EXISTS ("], say: hit ? `${esc(e.name)} (${code(e.salary)}): ${esc(hit.name)} ima ${code(hit.salary)}, što je više. Dovoljan je jedan takav, pa se dalje ne traži.` : `${esc(e.name)} (${code(e.salary)}): pregledana je cela traka, i niko nema više.${tie ? " Neko ima <b>isto</b> toliko, ali jednako nije veće." : ""} Red ostaje.`, cap: hit ? `${e.name}: ${hit.salary} > ${e.salary}` : `${e.name}: niko iznad ${e.salary}` });
        if (hit) look[e.id] = "dim"; else { look[e.id] = "found"; win.push(e); }
      }
      f.push(finish(input, win, ["ON d.id = e.departmentId"], "Najveća plata nigde nije izračunata kao broj, a ipak su ostali tačno oni koji je primaju."));
      return f;
    },
    draw,
  };

  LC.start({
    number: 184, title: "Department Highest Salary", difficulty: "Srednje", url: "https://leetcode.com/problems/department-highest-salary/", strict: true,
    meta: {
      date: "2026-12-19",
      card: "prvih-k-po-grupi",
      summary: "Svi zaposleni sa najvećom platom u svom odeljenju. GROUP BY daje broj, a za imena se mora nazad u tabelu.",
      topics: ["Databases"],
      techniques: ["GROUP BY and aggregates", "Subquery", "Window function", "Ranking", "Self join", "Sorting", "Table join"],
      structures: ["Relational table"],
      rust: [],
    },
    input: {
      fields: [{ id: "tabele", label: "tabele", size: 70 }],
      presets: [
        { label: "Dvoje na vrhu, i 80 u dva odeljenja", values: { tabele: "Employee: 1 Ana 90 1 | 2 Bob 80 1 | 3 Ceca 80 2 | 4 Dule 60 2 | 5 Eva 90 1 ; Department: 1 IT | 2 HR | 3 Pravo" } },
        { label: "Primer iz zadatka", values: { tabele: "Employee: 1 Joe 70000 1 | 2 Jim 90000 1 | 3 Henry 80000 2 | 4 Sam 60000 2 | 5 Max 90000 1 ; Department: 1 IT | 2 Sales" } },
        { label: "Svi imaju istu platu", values: { tabele: "Employee: 1 Ana 50 1 | 2 Bob 50 1 | 3 Ceca 50 2 ; Department: 1 IT | 2 HR" } },
        { label: "Jedno odeljenje, plate rastu", values: { tabele: "Employee: 1 Ana 10 7 | 2 Bob 20 7 | 3 Ceca 30 7 | 4 Dule 40 7 ; Department: 7 IT" } },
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
      // Nezavisno od scena: izbaci svakog koga neko iz istog odeljenja nadmašuje.
      valid({ tables: { Employee, Department } }, answer) {
        const names = new Map(Department), keep = Employee.filter((e) => Employee.every((c) => c[3] !== e[3] || c[2] <= e[2]));
        return keep.map((e) => JSON.stringify([names.get(e[3]), e[1], e[2]])).sort().join() === answer.map((r) => JSON.stringify([r.Department, r.Employee, r.Salary])).sort().join();
      },
    },
    sql: { tables: schema, ordered: false },
    scenes: [task, join, rank, nobody],
    compare: {
      verdictTitle: "Izabrano: GROUP BY i spoj",
      verdict: () => `<p>Sva tri upita su tačna. Izabran je prvi jer jedini ne mora da uređuje zaposlene, niti da ih poredi međusobno: jednim prolazom nađe brojeve, a drugim ljude.</p>
        <ul><li><b>Prema <code>RANK</code>:</b> O(m + n) umesto O(n log n), i u SQLite-u skoro dva puta manje koraka bez indeksa, a šest puta manje sa njim.</li>
        <li><b>Prema <code>NOT EXISTS</code>:</b> dva prolaza kroz tabelu umesto, u najgorem slučaju, n prolaza.</li>
        <li><b>Gde izabrano gubi:</b> u proširenju. Za „prve tri plate“ ili „drugu po redu“ <code>MAX</code> nije dovoljan, a kod <code>RANK</code>-a se menja samo uslov. I kod pravila sa više kolona <code>NOT EXISTS</code> je jednostavniji.</li>
        <li><b>Vreme nije mereno.</b> Brojke ispod su koraci SQLite-ove virtuelne mašine, dakle količina posla, a ne sekunde.</li></ul>`,
      article: [
        ["Koliko posla, sa indeksom i bez njega", `
          <p>SQLite 3.40, plate raspoređene po odeljenjima, na vrhu svakog po jedna osoba. Indeks je na <code>(departmentId, salary)</code>. Korake broji naredba <code>.stats vmstep</code>.</p>
          <table><thead><tr><th>zaposlenih / odeljenja</th><th>indeks</th><th>GROUP BY i spoj</th><th>RANK</th><th>NOT EXISTS</th></tr></thead><tbody>
          <tr><td>2.000 / 20</td><td>ne</td><td>58.829</td><td>114.595</td><td>1.173.790</td></tr>
          <tr><td>2.000 / 20</td><td>da</td><td>20.928</td><td>124.713</td><td>36.146</td></tr>
          <tr><td>100.000 / 100</td><td>ne</td><td>2.903.865</td><td>5.702.835</td><td>220.840.214</td></tr>
          <tr><td>100.000 / 100</td><td>da</td><td>1.004.528</td><td>6.203.433</td><td>1.800.706</td></tr></tbody></table>
          <p>Indeks najviše vredi trećem rešenju. <code>RANK</code>-u ne pomaže: ime nije u indeksu, pa se za svaki red ipak ide u tabelu. U MySQL-u plan može da bude drugačiji.</p>`],
        ["Šta se menja kad se zahtev promeni", `
          <table><thead><tr><th>novi zahtev</th><th>GROUP BY i spoj</th><th>RANK</th><th>NOT EXISTS</th></tr></thead><tbody>
          <tr><td>najmanja plata</td><td><code>MIN</code></td><td><code>ORDER BY salary</code></td><td><code>&lt;</code></td></tr>
          <tr><td>tačno jedna osoba po odeljenju</td><td>još jedno grupisanje, po <code>id</code></td><td><code>ROW_NUMBER</code>, uz <code>id</code> u <code>ORDER BY</code></td><td>uslov za jednake: manji <code>id</code> pobeđuje</td></tr>
          <tr><td>prve tri različite plate</td><td>ne ide</td><td><code>DENSE_RANK</code> i <code>&lt;= 3</code></td><td>prebroj veće umesto „postoji“</td></tr>
          <tr><td>i odeljenja bez ljudi</td><td>kreni od <code>Department</code>, sa <code>LEFT JOIN</code></td><td>isto</td><td>isto</td></tr></tbody></table>`],
        ["Iz stvarnog sveta", `
          <p>Isti oblik imaju „poslednja porudžbina svakog kupca“, „najnovija verzija svakog paketa“ i „zadnje očitavanje svakog senzora“. Uvek treba <b>ceo red</b> koji pripada najvećoj vrednosti, a ne samo vrednost. Pre pisanja se dogovori šta biva sa jednakima: ovde izlaze svi, a kod „poslednje porudžbine“ se obično želi tačno jedna.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b><code>(departmentId, salary) IN (...)</code>.</b> Prvo rešenje u drugom zapisu; prikazano je u njegovoj sceni.</li>
          <li><b><code>salary = (SELECT MAX(...) ...)</code> za svaki red.</b> Korelisan podupit koji maksimum odeljenja računa iznova za svakog zaposlenog. Slično trećem rešenju, samo što ne može da stane ranije.</li>
          <li><b><code>LEFT JOIN</code> na kolegu sa većom platom, pa <code>WHERE c.id IS NULL</code>.</b> Isto što i <code>NOT EXISTS</code>, napisano spajanjem.</li>
          <li><b><code>MAX(...) OVER</code>.</b> Pomenut uz <code>RANK</code>.</li>
          <li><b><code>ROW_NUMBER</code> i ime dodato uz <code>MAX</code>.</b> Pogrešni su, jer gube izjednačene.</li></ul>`],
      ],
    },
  });
})();
