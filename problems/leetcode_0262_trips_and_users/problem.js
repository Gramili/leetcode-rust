// Trips and Users: kadrovi i crtanje. Motor je u shared/lc.js, upite proverava scripts/dev/sql_check.mjs.
(() => {
  const { mark, sql, esc } = LC;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0] ?? ""));
  /** Oblik imenice uz broj: 1 vožnja, 2 vožnje, 5 vožnji. */
  const noun = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const rides = (n) => `${n} ${noun(n, "vožnja", "vožnje", "vožnji")}`;
  const onceOf = () => { const told = {}; return (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; }; };
  const schema = { Trips: [["id", "int"], ["client_id", "int"], ["driver_id", "int"], ["city_id", "int"], ["status", "text"], ["request_at", "text"]], Users: [["users_id", "int"], ["banned", "text"], ["role", "text"]] };
  const FROM = "2013-10-01", TO = "2013-10-03";

  // ---------- račun ----------
  const tripsOf = (input) => input.tables.Trips.map(([id, client, driver, , status, day]) => ({ id, client, driver, status, day, bad: status !== "completed" }));
  const usersOf = (input) => input.tables.Users.map(([id, banned, role]) => ({ id, banned: banned === "Yes", role }));
  const bannedOf = (input) => new Set(usersOf(input).filter((u) => u.banned).map((u) => u.id));
  const inRange = (t) => t.day >= FROM && t.day <= TO;
  const round2 = (bad, all) => Math.round((100 * bad) / all) / 100;
  /** Brojači po danu, za date vožnje: [{ day, bad, all }], po datumu. */
  const perDay = (trips) => [...new Set(trips.map((t) => t.day))].sort().map((day) => { const own = trips.filter((t) => t.day === day); return { day, bad: own.filter((t) => t.bad).length, all: own.length }; });
  const goodTrips = (input) => { const no = bannedOf(input); return tripsOf(input).filter((t) => inRange(t) && !no.has(t.client) && !no.has(t.driver)); };
  const answerOf = (days) => days.map((d) => ({ Day: d.day, "Cancellation Rate": round2(d.bad, d.all) }));
  const md = (day) => day.slice(5);

  // ---------- crtanje ----------
  const RH = 26, TOP = 48, HEIGHT = 356;
  /** Tabela sa kolonama različite širine; red je { id, v: [...], s: stanje ili spisak stanja po koloni }. */
  const grid = (key, x, y, title, cols, rows) => {
    const left = cols.map((_, k) => x + cols.slice(0, k).reduce((s, c) => s + c[1], 0));
    return [mark.text(`${key}t`, x, y, title, { cls: "label", size: 14 }),
      ...cols.map(([name, w], k) => mark.text(`${key}h${k}`, left[k] + (w - 2) / 2, y + 21, name, { anchor: "middle", cls: "label", size: 11 })),
      ...rows.flatMap((r, i) => r.v.map((v, k) => mark.cell(`${key}${r.id}_${k}`, left[k], y + 28 + i * RH, cols[k][1] - 2, RH - 3, String(v), { size: 11.5, state: (Array.isArray(r.s) ? r.s[k] : r.s) ?? "idle" })))];
  };
  const TRIP = [["id", 28], ["client_id", 62], ["driver_id", 62], ["status", 142], ["request_at", 84]];
  const USER = [["users_id", 58], ["banned", 46], ["role", 56]];
  const trips = (f, input) => grid("t", 12, 20, "Trips", TRIP, tripsOf(input).map((t) => ({ id: t.id, v: [t.id, t.client, t.driver, t.status, t.day], s: f.trip?.[t.id] })));
  const users = (f, input) => grid("u", 402, 20, "Users", USER, usersOf(input).map((u) => ({ id: u.id, v: [u.id, u.banned ? "Yes" : "No", u.role], s: f.user?.[u.id] })));
  const groups = (f) => (f.days ? grid("g", 572, 20, f.title ?? "po danu", [["dan", 48], ["otkaz.", 44], ["sve", 34], ["stopa", 48]].slice(0, f.rate ? 4 : 3), f.days.map((d) => ({ id: d.day, v: [md(d.day), d.bad, d.all, ...(f.rate ? [round2(d.bad, d.all).toFixed(2)] : [])], s: f.day?.[d.day] ?? f.dayAll }))) : []);
  const output = (days) => grid("o", 402, 20, "izlaz", [["Day", 100], ["Cancellation Rate", 130]], days.map((d) => ({ id: d.day, v: [d.day, round2(d.bad, d.all).toFixed(2)], s: "found" })));
  const draw = (f, input) => [...trips(f, input), ...(f.out ? output(f.out) : users(f, input)), ...groups(f), ...(f.extra ?? []), mark.text("cap", 380, HEIGHT - 14, f.cap, { anchor: "middle", cls: "strong", size: 16 })];

  const paint = (all, on, off = "dim") => Object.fromEntries(all.map((t) => [t.id, on.includes(t) ? "seen" : off]));
  /** Zajednički poslednji kadar: preostale vožnje levo, izlaz desno. */
  const finish = (input, hl, say) => {
    const good = goodTrips(input), days = perDay(good), all = tripsOf(input);
    return { trip: paint(all, good), out: days, answer: answerOf(days), hl, cap: days.length ? `izlaz: ${days.length} ${noun(days.length, "dan", "dana", "dana")}` : "izlaz je prazan", say: days.length ? say : "Nijedna vožnja nije prošla uslove, pa nema nijedne grupe, a ni reda u izlazu." };
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Udeo otkazanih, ali ne od svih vožnji", height: HEIGHT,
    lead: "Za svaki dan od 1. do 3. oktobra 2013. treba izračunati <b>udeo otkazanih vožnji</b>. Računaju se samo vožnje u kojima ni klijent ni vozač nisu blokirani.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Tabela <code>Trips</code> ima <code>id</code>, <code>client_id</code>, <code>driver_id</code>, <code>city_id</code>, <code>status</code> i <code>request_at</code>. Status je <code>completed</code>, <code>cancelled_by_driver</code> ili <code>cancelled_by_client</code>. Tabela <code>Users</code> ima <code>users_id</code>, <code>banned</code> (<code>Yes</code> ili <code>No</code>) i <code>role</code> (<code>client</code>, <code>driver</code> ili <code>partner</code>). I klijent i vozač su redovi iste tabele <code>Users</code>.</p>
        <p>Izlaz ima kolone <code>Day</code> i <code>Cancellation Rate</code>, zaokruženu na dve decimale. Redosled redova nije propisan. Grad se u računu ne koristi, pa ga na slici nema.</p>`],
      ["Ključno zapažanje", `
        <p>Udeo je razlomak, i uslovi se ne odnose isto na njegova dva dela:</p>
        <ul><li><b>imenilac:</b> sve vožnje tog dana u kojima niko nije blokiran;</li>
        <li><b>brojilac:</b> one od njih koje su otkazane.</li></ul>
        <p>Blokiranost zato ide u izbor redova, jer menja oba broja. Status ne sme tamo: <code>WHERE status &lt;&gt; 'completed'</code> bi izbacio i završene vožnje iz imenioca, pa bi svaki udeo bio 1. Status odlučuje tek unutar grupe, koliko red vredi.</p>`],
      ["Oba učesnika", `
        <p>Vožnja ima dvoje ljudi, a svaki može da bude blokiran. Ako se proveri samo klijent, ostaju vožnje blokiranih vozača. U početnom primeru vožnja 5 ima ispravnog klijenta i blokiranog vozača, vožnja 2 obrnuto, a u vožnji 7 su blokirana oba.</p>`],
      ["Dan bez ijedne vožnje", `
        <p>Drugog oktobra je u primeru bila jedna vožnja, i ona otpada. Udeo bi bio 0 / 0, dakle ne postoji, i taj dan se ne ispisuje. Nije isto kao 3. oktobar: tada vožnji ima, samo nijedna nije otkazana, pa je udeo 0.00 i <b>mora</b> da bude u izlazu.</p>
        <p>Tekst zadatka traži dane „sa bar jednom vožnjom“. Za dan u kome postoje samo vožnje blokiranih to može da se čita na dva načina. Ovde se računa da takav dan nema šta da pokaže, a isto rade i uobičajena rešenja.</p>`],
      ["Kako se ovde proverava", `
        <p>Sva tri upita su puštena u SQLite-u 3.40 i u MariaDB-u 10.11, nad primerima i slučajnim tabelama, i upoređena sa animacijom. Pravi MySQL nije bio dostupan. Tekst zadatka je napisan po sećanju, a na LeetCode nije poslato ništa. Vreme nije mereno.</p>`],
    ],
    frames(input) {
      const all = tripsOf(input), no = bannedOf(input), near = all.filter(inRange), good = goodTrips(input), out = all.filter((t) => !near.includes(t)), f = [];
      const ban = Object.fromEntries([...no].map((id) => [id, "compare"]));
      f.push({ cap: "dve tabele", say: `Svaki red u ${code("Trips")} je jedna vožnja, sa brojem klijenta i brojem vozača. Oba broja vode u istu tabelu, ${code("Users")}.` });
      f.push({ user: ban, cap: no.size ? `blokirani: ${list([...no])}` : "niko nije blokiran", say: no.size ? `Blokirani su korisnici sa brojem ${list([...no])}. Njihove vožnje se ne računaju, bez obzira na to da li su završene.` : "U ovom primeru niko nije blokiran, pa broj vožnji zavisi samo od datuma." });
      f.push({ user: ban, trip: Object.fromEntries(out.map((t) => [t.id, "ghost"])), cap: out.length ? `van opsega: ${rides(out.length)}` : "sve vožnje su u opsegu datuma", say: `Računaju se samo dani od ${md(FROM)} do ${md(TO)}, i oba kraja se broje. ${out.length ? `Van toga: ${list(out.map((t) => `vožnja ${t.id}`))}.` : "Ovde su sve vožnje u opsegu."}` });
      const cells = (t) => { const c = no.has(t.client), d = no.has(t.driver); return !inRange(t) ? "ghost" : c || d ? ["dim", c ? "compare" : "dim", d ? "compare" : "dim", "dim", "dim"] : "idle"; };
      const only = near.filter((t) => !no.has(t.client) && no.has(t.driver)), gone = near.length - good.length;
      f.push({ user: ban, trip: Object.fromEntries(all.map((t) => [t.id, cells(t)])), cap: `ostaje: ${rides(good.length)}`, say: gone ? `Zbog blokiranog učesnika ${noun(gone, "otpada", "otpadaju", "otpada")} ${rides(gone)}. ${only.length ? `Kod ${only.length > 1 ? "vožnji" : "vožnje"} ${list(only.map((t) => t.id))} je klijent u redu, ali vozač nije. Provera samo klijenta bi to propustila.` : "Proveravaju se i klijent i vozač, svaki posebno."}` : "Nijedna vožnja iz opsega nema blokiranog učesnika." });
      if (near.length) {
        const naive = perDay(near), right = new Map(perDay(good).map((d) => [d.day, d])), wrong = naive.filter((d) => { const r = right.get(d.day); return !r || round2(r.bad, r.all) !== round2(d.bad, d.all); });
        f.push({ user: ban, trip: paint(all, near, "ghost"), days: naive, rate: true, title: "bez provere", day: Object.fromEntries(wrong.map((d) => [d.day, "compare"])), cap: wrong.length ? "bez provere blokiranih: pogrešno" : "bez provere blokiranih", say: wrong.length ? `Ovako bi izgledalo kad se blokirani ne bi izbacili. ${wrong.length > 1 ? "Pogrešni su dani" : "Pogrešan je dan"} ${list(wrong.map((d) => md(d.day)))}. Menja se i broj otkazanih i broj svih vožnji.` : "Kad se blokirani ne bi izbacili, udeli bi ovde slučajno bili isti." });
      }
      const days = perDay(good), lost = perDay(near).filter((d) => !days.some((x) => x.day === d.day)), zero = days.filter((d) => !d.bad);
      f.push({ user: ban, trip: paint(all, good), days, rate: true, title: "ispravno", dayAll: "found", cap: "otkazane / sve, po danu", say: `${days.length ? "Od preostalih vožnji se za svaki dan podeli broj otkazanih sa brojem svih." : "Nije ostala nijedna vožnja."}${zero.length ? ` Dan ${list(zero.map((d) => md(d.day)))} nema otkazanih, i udeo mu je 0.00.` : ""}${lost.length ? ` Dan ${list(lost.map((d) => md(d.day)))} nema nijednu preostalu vožnju, pa se ne pojavljuje.` : ""}` });
      f.push(finish(input, undefined, "Izlaz ima po jedan red za svaki dan sa bar jednom vožnjom koja se računa."));
      return f;
    },
    draw,
  };

  // ---------- 1. dva spajanja ----------
  const joins = {
    id: "dva_spajanja", tab: "1. Dva spajanja", name: "Dva spajanja i uslovni prosek", file: "two_joins", best: true, title: "Jedan prolaz kroz vožnje, jedan prosek", height: HEIGHT,
    technique: ["Table join", "GROUP BY and aggregates", "Conditional aggregation"],
    time: "O(n log n)", space: "O(n)",
    lead: "Svaka vožnja potraži svog klijenta i svog vozača. Ako je neko od njih blokiran, para nema i vožnja ispada. Od ostalih se po danu uzme prosek nula i jedinica.",
    pro: "Oba broja nastaju u istom prolazu, i ne deli se ručno; najmanje koraka u SQLite-u", con: "Za svaku vožnju dva traženja, pa mu treba ključ nad <code>users_id</code>",
    why: [["Zašto je izabrano", "Najmanje posla kad je <code>users_id</code> ključ, a zadatak to garantuje."], ["Zašto prosek", "Prosek nula i jedinica je upravo udeo jedinica, pa ne može da se podeli pogrešnim brojem."]],
    article: [
      ["Ideja", `
        <p>${concept("spajanje-tabela", "Spajanje")} svaku vožnju dopuni redom klijenta i redom vozača. Uslov <code>banned = 'No'</code> stoji uz spajanje, pa blokiran korisnik prosto nije par. Ono što ostane se grupiše po danu.</p>
        <p>Tabela <code>Users</code> je navedena dvaput, sa dva imena, <code>c</code> i <code>d</code>. To nije ${concept("samospajanje", "samospajanje")}: ne poredi se korisnik sa korisnikom, nego jedna vožnja ima dve veze ka istoj tabeli.</p>`],
      ["Udeo kao prosek", `
        <p><code>CASE WHEN ... THEN 0 ELSE 1 END</code> od svakog reda pravi broj: 1 za otkazanu, 0 za završenu. Zbir tih brojeva je broj otkazanih, a njihov prosek je zbir podeljen brojem redova, dakle baš traženi udeo. To je ${concept("uslovni-agregat", "uslovni agregat")}: uslov ne bira redove, nego kaže koliko koji vredi.</p>
        <p>U MySQL-u i SQLite-u može i kraće, <code>AVG(status &lt;&gt; 'completed')</code>, jer je tamo poređenje broj 0 ili 1. PostgreSQL to odbija, a <code>CASE</code> prima svaka baza.</p>`],
      ["Zašto je tačno", `
        <p><code>users_id</code> je ključ, pa vožnja ima najviše jednog para po ulozi. Zato se nijedna ne umnoži, i svaka se broji tačno jednom. Red preživi oba spajanja samo ako su oba učesnika neblokirana. Kad bi <code>Users</code> imao dva reda za istog korisnika, vožnja bi se udvostručila i udeo bi bio pogrešan.</p>`],
      ["Zamka: ELSE 0 ili ništa", `
        <p>Čest oblik je <code>AVG(CASE WHEN status &lt;&gt; 'completed' THEN 1 END)</code>, bez <code>ELSE</code>. Završene vožnje tada daju <code>NULL</code>, a ${concept("group-by-i-agregati", "agregat")} takve preskače. Prosek se računa samo od jedinica: izlazi 1.00 za svaki dan sa otkazanom vožnjom, a <code>NULL</code> za ostale. Provereno u MariaDB-u.</p>`],
      ["Zaokruživanje", `
        <p><code>ROUND(x, 2)</code> ide spolja, oko gotovog udela. Kad se prvo zaokruži, pa računa dalje, greška raste. MariaDB prosek celih brojeva ispisuje sa četiri decimale: za jednu otkazanu od 201 piše 0.0050, pa bi se očekivalo da <code>ROUND</code> da 0.01. Ipak daje 0.00, što je tačno, jer iznutra računa sa više decimala nego što ispiše.</p>
        <p>Dan bez otkazanih daje 0.00 bez posebnog slučaja: prosek samih nula je nula.</p>`],
      ["Složenost", `
        <p>Neka je n ukupan broj redova u obe tabele. Svaka vožnja su dva traženja po ključu, O(log n), a grupisanje preko uređivanja je O(n log n). SQLite radi baš tako. Baza sa heš tabelama to u proseku završi u O(n). Memorija je O(n), za redove koji čekaju grupisanje.</p>
        <p>Indeks na <code>request_at</code> pomaže kad je opseg datuma mali deo tabele. Za 100.000 vožnji u 30 dana, od kojih se traže tri, broj koraka u SQLite-u padne sa 633 na 205 hiljada.</p>`],
    ],
    frames(input) {
      const all = tripsOf(input), no = bannedOf(input), f = [], look = {}, kept = [], once = onceOf();
      const C = "ON c.users_id = t.client_id AND c.banned = 'No'", D = "ON d.users_id = t.driver_id AND d.banned = 'No'", W = "WHERE t.request_at BETWEEN '2013-10-01' AND '2013-10-03'", A = "ROUND(AVG(CASE WHEN t.status = 'completed' THEN 0 ELSE 1 END), 2)", G = "GROUP BY t.request_at;";
      f.push({ hl: ["FROM Trips AS t", "JOIN Users AS c", "JOIN Users AS d"], cap: "jedna vožnja, dve veze ka Users", say: `Kreće se od vožnji. ${code("Users")} se spaja dvaput: ime ${code("c")} je za klijenta, a ${code("d")} za vozača.` });
      for (const t of all) {
        const c = no.has(t.client), d = no.has(t.driver), days = () => perDay(kept);
        if (!inRange(t)) {
          look[t.id] = "ghost";
          f.push({ trip: { ...look, [t.id]: ["compare", "ghost", "ghost", "ghost", "compare"] }, days: days(), hl: [W], cap: `vožnja ${t.id}: datum van opsega`, say: `Vožnja ${t.id} je od ${md(t.day)}. ${once("range", `Uslov ${code("BETWEEN")} uključuje oba kraja, ali ovaj dan nije u opsegu, pa red ispada.`, "Van opsega, ispada.")}` });
          continue;
        }
        const ok = !c && !d, user = { [t.client]: c ? "compare" : "active", [t.driver]: d ? "compare" : "active" };
        if (ok) kept.push(t);
        f.push({ user, trip: { ...look, [t.id]: ["active", c ? "compare" : "active", d ? "compare" : "active", "active", "active"] }, days: days(), day: ok ? { [t.day]: "active" } : {}, hl: ok ? [A, G] : [c ? C : null, d ? D : null].filter(Boolean),
          cap: ok ? `vožnja ${t.id}: vredi ${t.bad ? 1 : 0}` : `vožnja ${t.id}: ${c && d ? "blokirana su oba učesnika" : c ? "klijent je blokiran" : "vozač je blokiran"}`,
          say: ok ? `Vožnja ${t.id}: klijent ${t.client} i vozač ${t.driver} imaju ${code("banned = 'No'")}, pa oba para postoje. ${t.bad ? once("bad", "Vožnja je otkazana, pa u prosek za taj dan ulazi 1. Ko je otkazao, nije važno.", "Otkazana je, dakle 1.") : once("fine", "Završena je, pa u prosek ulazi 0. I ta nula je važna: povećava broj svih vožnji.", "Završena je, dakle 0.")}`
            : `Vožnja ${t.id}: ${c && d ? once("both", `ni ${t.client} ni ${t.driver} nemaju ${code("banned = 'No'")}. Red ispada već kod klijenta, i vozač se ne mora ni tražiti.`, "blokirana su oba, red ispada.") : c ? once("client", `klijent ${t.client} je blokiran, pa kod prvog spajanja nema para. Red ispada iz oba broja, i iz otkazanih i iz svih.`, `klijent ${t.client} je blokiran, red ispada.`) : once("driver", `klijent ${t.client} je u redu, ali vozač ${t.driver} je blokiran. Drugo spajanje ne nađe par, pa red ispada.`, `vozač ${t.driver} je blokiran, red ispada.`)}` });
        look[t.id] = ok ? "seen" : "dim";
      }
      const days = perDay(kept), lost = perDay(all.filter(inRange)).filter((d) => !days.some((x) => x.day === d.day));
      if (days.length) f.push({ trip: { ...look }, days, rate: true, dayAll: "active", hl: [A], cap: "AVG, pa ROUND na dve decimale", say: `Prosek nula i jedinica po danu: ${list(days.map((d) => `${md(d.day)} je ${d.bad} / ${d.all}`))}. ${code("AVG")} deli sam, i uvek brojem redova iz iste grupe.${lost.length ? ` Dan ${list(lost.map((d) => md(d.day)))} nema nijedan red, pa nema ni grupu.` : ""}` });
      f.push(finish(input, [G], "Jedan red po grupi. Isti dan nije mogao da se pojavi dvaput, a dan bez preostalih vožnji nije ni nastao."));
      return f;
    },
    draw,
  };

  // ---------- 2. spisak blokiranih ----------
  const listed = {
    id: "spisak", tab: "2. Spisak blokiranih", name: "NOT IN nad spiskom blokiranih", file: "not_in", title: "Umesto dva para, dva pitanja „je li na spisku“", height: HEIGHT,
    technique: ["Subquery", "GROUP BY and aggregates", "Conditional aggregation", "NULL in SQL"],
    time: "O(n log n)", space: "O(n)",
    lead: "Prvo se iz tabele korisnika izdvoje brojevi blokiranih. Vožnja ostaje ako na tom spisku nema ni njenog klijenta ni njenog vozača.",
    pro: "Čita se kao tekst zadatka; vožnja ne može da se umnoži, ma kakva tabela korisnika bila", con: "Pravi spisak od cele tabele korisnika, i kad vožnji ima malo",
    why: [["Prednost", "Bez ključa nad <code>users_id</code> uradi malo manje koraka od spajanja."], ["Mana", "<code>NOT IN</code> je pogrešan čim u spisku ima <code>NULL</code>; ovde je bezbedan samo zato što je kolona ključ."]],
    article: [
      ["Ideja", `
        <p>Blokiranih je obično malo, a pitanje je samo da li je neko među njima. ${concept("podupit", "Podupit")} iza <code>NOT IN</code> ne zavisi od vožnje, pa ga baza ne računa iznova za svaki red: napravi spisak, pa u njemu traži. Isti podupit je napisan dvaput, jer se pita za dve kolone. SQLite tada pravi i dva jednaka spiska.</p>`],
      ["Zašto je tačno", `
        <p>Strani ključ garantuje da svaki <code>client_id</code> i <code>driver_id</code> postoji u <code>Users</code>. Zato je „nije na spisku blokiranih“ isto što i „neblokiran je“. Bez te garancije se dva rešenja razlikuju: vožnju nepoznatog korisnika spajanje izbaci, a <code>NOT IN</code> je zadrži.</p>`],
      ["AND, a ne jedan spisak parova", `
        <p>Uslov <code>(client_id, driver_id) NOT IN (...)</code> ili <code>OR</code> između dva dela ne valja. <code>OR</code> bi zadržao vožnju čim je bar jedan učesnik u redu, a treba da budu oba.</p>`],
      ["Zamka: NULL na spisku", `
        <p><code>3 NOT IN (1, NULL)</code> nije tačno, nego nepoznato, pa takav uslov ne propusti nijedan red. Dovoljan je jedan blokiran korisnik bez broja, i izlaz je prazan bez ikakve poruke. Ovde je <code>users_id</code> ključ i ne sme da bude <code>NULL</code>. Kad je kolona obična, bezbedniji je <code>NOT EXISTS</code>. Više: ${concept("null-u-sql", "NULL u SQL-u")} i ${problem("0183_customers_who_never_order", "zadatak 183")}.</p>`],
      ["Zamka: deljenje celih brojeva", `
        <p>Ovde se deli ručno, i zato stoji <code>1.0 *</code>. SQLite za <code>1 / 3</code> daje 0, jer su oba cela broja. Isto rade PostgreSQL i SQL Server. MySQL i MariaDB daju 0.3333, a celobrojno deljenje je kod njih <code>DIV</code>. Upit bez <code>1.0</code> bi zato na LeetCode-u prošao, a u drugoj bazi ćutke vratio same nule.</p>
        <p><code>1.0</code> mora da bude ispred deljenja. U <code>1.0 * (a / b)</code> su decimale već izgubljene.</p>`],
      ["Složenost", `
        <p>Spisak se pravi čitanjem cele tabele korisnika, a uz uređenu tabelu je svako traženje O(log n), gde je n ukupan broj redova. Sa grupisanjem to je O(n log n), kao i kod spajanja. Razlika je u tome šta se čita: za 1.000 vožnji i 100.000 korisnika SQLite ovde uradi 652 hiljade koraka, a spajanje 27 hiljada, jer ono potraži samo ljude koji se u vožnjama pominju.</p>`],
    ],
    frames(input) {
      const all = tripsOf(input), no = bannedOf(input), f = [], look = {}, once = onceOf(), ids = [...no].sort((a, b) => a - b), kept = [];
      const NC = "AND client_id NOT IN (", ND = "AND driver_id NOT IN (", W = "WHERE request_at BETWEEN '2013-10-01' AND '2013-10-03'", S = "1.0 * SUM(CASE WHEN status = 'completed' THEN 0 ELSE 1 END)", N = "/ COUNT(*), 2)", G = "GROUP BY request_at;";
      const ban = Object.fromEntries(ids.map((id) => [id, "compare"])), Y = 296;
      const chips = (on = []) => [mark.text("bl", 402, Y - 8, ids.length ? "spisak blokiranih" : "spisak blokiranih je prazan", { cls: "label", size: 14 }), ...ids.map((id, i) => mark.cell(`b${id}`, 402 + i * 42, Y, 38, 24, String(id), { size: 13, state: on.includes(id) ? "compare" : "seen" }))];
      f.push({ hl: ["FROM Trips"], cap: "ulaz", say: "Pitanje je samo da li je neko blokiran. Za to nije potreban ceo red korisnika, dovoljan je spisak brojeva." });
      f.push({ user: ban, extra: chips(), hl: [NC, ND], cap: ids.length ? `na spisku: ${list(ids)}` : "spisak je prazan", say: `Podupit ne zavisi od vožnje, pa je dovoljno izračunati ga pre prolaza. ${ids.length ? `Na spisku ${noun(ids.length, "je", "su", "je")} ${list(ids)}.` : `Nikoga nema, pa je ${code("NOT IN")} tačno za svaku vožnju.`} Upit ga navodi dvaput, za klijenta i za vozača, a sadržaj je isti.` });
      for (const t of all) {
        const c = no.has(t.client), d = no.has(t.driver), near = inRange(t), ok = near && !c && !d, before = perDay(kept);
        if (ok) kept.push(t);
        const s = ok ? "active" : "dim", on = near ? [t.client, t.driver].filter((x) => no.has(x)) : [];
        f.push({ trip: { ...look, [t.id]: near ? [s, c ? "compare" : s, d ? "compare" : s, s, s] : ["compare", "ghost", "ghost", "ghost", "compare"] }, extra: chips(on), days: ok ? perDay(kept) : before, day: ok ? { [t.day]: "active" } : {}, hl: !near ? [W] : ok ? [G] : [c ? NC : null, d ? ND : null].filter(Boolean),
          cap: !near ? `vožnja ${t.id}: van opsega` : ok ? `vožnja ${t.id}: nijedan nije na spisku` : `vožnja ${t.id}: na spisku je ${list(on)}`,
          say: !near ? `Vožnja ${t.id}, ${md(t.day)}: van opsega datuma, pa se spisak i ne gleda.` : ok ? `Vožnja ${t.id}: ${once("ok", `ni ${t.client} ni ${t.driver} nisu na spisku, pa red ostaje i ulazi u svoj dan.`, `${t.client} i ${t.driver} nisu na spisku, ostaje.`)}${t.bad ? " Otkazana je, pa raste i zbir." : ""}` : `Vožnja ${t.id}: ${c && d ? `na spisku su i klijent ${t.client} i vozač ${t.driver}` : c ? `klijent ${t.client} je na spisku` : `klijenta ${t.client} na spisku nema, ali vozač ${t.driver} jeste tamo`}. ${once("no", `Uslovi su spojeni sa ${code("AND")}, pa je jedan neispunjen dovoljan da red ispadne.`, "Ispada.")}` });
        look[t.id] = !near ? "ghost" : ok ? "seen" : "dim";
      }
      const days = perDay(kept), frac = days.find((d) => d.bad && d.bad < d.all);
      if (days.length) f.push({ trip: { ...look }, extra: chips(), days, rate: true, dayAll: "active", hl: [S, N], cap: "1.0 * otkazane / sve", say: frac ? `Dan ${md(frac.day)}: 1.0 · ${frac.bad} / ${frac.all} = ${round2(frac.bad, frac.all).toFixed(2)}. Bez ${code("1.0")} bi SQLite podelio cele brojeve i dobio 0, a MySQL bi i tada dao decimale.` : `Svi udeli su ovde 0 ili 1, pa se deljenje celih brojeva ne bi ni primetilo. ${code("1.0")} je tu za dane kad nije tako.` });
      f.push(finish(input, [G], "Odgovor je isti kao kod spajanja. Drugačije je samo pitanje: tamo „postoji li neblokiran par“, a ovde „nije li na spisku“."));
      return f;
    },
    draw,
  };

  // ---------- 3. dva brojanja ----------
  const counts = {
    id: "dva_brojanja", tab: "3. Dva brojanja", name: "Dva brojanja i LEFT JOIN", file: "two_counts", title: "Prvo sve, pa otkazane, pa spoji po danu", height: HEIGHT,
    technique: ["GROUP BY and aggregates", "Table join", "NULL in SQL"],
    time: "O(n log n)", space: "O(n)",
    lead: "Imenilac i brojilac se izračunaju u dva odvojena upita. Zatim se spoje po danu, i tu se mora misliti na dan u kome otkazanih nema.",
    pro: "Svaki broj ima svoj upit, pa se lako proverava posebno; radi i kad dolaze iz različitih tabela", con: "Dva brojanja i jedno spajanje više, i jedan slučaj koji se lako zaboravi",
    why: [["Prednost", "Jedini oblik koji ostaje isti kad su „sve“ i „otkazane“ u dve tabele."], ["Mana", "Bez <code>LEFT JOIN</code> i <code>COALESCE</code> najbolji dani nestanu iz izveštaja."]],
    article: [
      ["Ideja", `
        <p>Razlomak ima dva broja, pa se svaki izračuna kako se i izgovara: „koliko je vožnji bilo“ i „koliko ih je otkazano“. Izraz <code>WITH valid AS (...)</code> daje ime zajedničkom delu, da se uslov o blokiranima ne piše dvaput. MySQL to ima od verzije 8.</p>`],
      ["Zašto LEFT JOIN", `
        <p><code>WHERE status &lt;&gt; 'completed'</code> izbaci sve redove dana bez otkazanih, pa taj dan u <code>cancelled</code> nema grupu. Običan <code>JOIN</code> bi zato izgubio baš dane sa udelom 0.00. <code>LEFT JOIN</code> polazi od <code>totals</code>, gde su svi dani, i za takav dan upiše <code>NULL</code>.</p>`],
      ["Zašto COALESCE", `
        <p>Broj otkazanih je tada <code>NULL</code>, a <code>NULL / 2</code> je opet <code>NULL</code>. ${concept("null-u-sql", "NULL")} znači „nepoznato“, a ovde se zna: otkazanih je nula. <code>COALESCE(x.n, 0)</code> to i kaže.</p>`],
      ["Zašto je tačno", `
        <p>Oba brojanja čitaju isti skup <code>valid</code>, pa su i brojilac i imenilac iz istih vožnji. Obe tabele imaju najviše jedan red po danu, zato se pri spajanju ništa ne umnoži. Svaki dan sa bar jednom ispravnom vožnjom je u <code>totals</code>, i odatle stiže u izlaz.</p>`],
      ["Zamka: uslov samo na jednom mestu", `
        <p>Bez <code>valid</code> bi se izbacivanje blokiranih pisalo u oba upita. Kad se u jednom zaboravi, ili se kasnije promeni samo na jednom mestu, dobije se udeo koji izgleda razumno, a pogrešan je. Kod uslovnog proseka to ne može da se desi, jer postoji samo jedan skup redova.</p>`],
      ["Složenost", `
        <p>O(n log n) kao i ostala, jer je najveći deo posla isti: vožnje i traženje korisnika. SQLite <code>valid</code> izračuna jednom i sačuva, pa ga pročita dvaput. Za 100.000 vožnji to je 3,3 miliona koraka, prema 2,7 kod prvog rešenja.</p>`],
    ],
    frames(input) {
      const all = tripsOf(input), good = goodTrips(input), days = perDay(good), some = days.filter((d) => d.bad), zero = days.filter((d) => !d.bad), f = [], trip = paint(all, good);
      const ban = Object.fromEntries([...bannedOf(input)].map((id) => [id, "compare"]));
      const X = 580, C2 = [["dan", 60], ["n", 50]], totals = (s) => grid("a", X, 20, "totals: sve", C2, days.map((d) => ({ id: d.day, v: [md(d.day), d.all], s }))), part = (s) => grid("x", X, 176, "cancelled: otkazane", C2, some.map((d) => ({ id: d.day, v: [md(d.day), d.bad], s })));
      const joined = (cols, row, s) => grid("j", 572, 20, "totals i cancelled", cols, days.map((d) => ({ id: d.day, v: row(d), s: s(d) })));
      const VALID = ["WITH valid AS (", "WHERE c.banned = 'No' AND d.banned = 'No'"], LJ = "LEFT JOIN cancelled AS x ON x.request_at = a.request_at";
      f.push({ user: ban, hl: ["WITH valid AS ("], cap: "ulaz", say: "Prvo se odredi koje se vožnje uopšte računaju. Taj skup dobija ime, da bi oba brojanja sigurno čitala isto." });
      f.push({ trip, user: ban, hl: VALID, cap: `valid: ${rides(good.length)}`, say: `Spojeni su klijent i vozač, izbačeni blokirani i dani van opsega. Od ${all.length} ${noun(all.length, "vožnje ostaje", "vožnje ostaje", "vožnji ostaje")} ${good.length}.` });
      if (!good.length) return [...f, finish(input, [LJ], "")];
      f.push({ trip, user: ban, extra: totals("active"), hl: ["SELECT request_at, COUNT(*) AS n FROM valid GROUP BY request_at"], cap: "prvo brojanje: sve", say: `Prvo brojanje je imenilac: ${list(days.map((d) => `${md(d.day)} ima ${d.all}`))}.` });
      f.push({ trip: { ...trip, ...Object.fromEntries(good.filter((t) => t.bad).map((t) => [t.id, "active"])) }, user: ban, extra: [...totals("seen"), ...part("active")], hl: ["WHERE status <> 'completed'"], cap: "drugo brojanje: samo otkazane", say: `Drugo brojanje je brojilac. ${zero.length ? `Dana ${list(zero.map((d) => md(d.day)))} ovde <b>nema</b>: uslov je izbacio sve njegove redove, pa grupa nije ni nastala. Nije upisana nula, nego ništa.` : "Ovde svaki dan ima bar jednu otkazanu vožnju, pa su dani isti u obe tabele."}` });
      f.push({ trip, user: ban, extra: joined([["dan", 48], ["a.n", 40], ["x.n", 44]], (d) => [md(d.day), d.all, d.bad || "NULL"], (d) => (d.bad ? "seen" : ["seen", "seen", "compare"])), hl: [LJ], cap: zero.length ? "LEFT JOIN: dan ostaje, broj je NULL" : "LEFT JOIN: svaki dan ima par", say: zero.length ? `${code("LEFT JOIN")} polazi od svih dana, pa ${list(zero.map((d) => md(d.day)))} ostaje, sa ${code("NULL")} na mestu broja. Običan ${code("JOIN")} bi ga izbacio, a to je dan bez ijednog otkazivanja.` : `Svaki dan je našao par. Tu bi i običan ${code("JOIN")} dao isto, ali čim jedan dan prođe bez otkazivanja, više ne bi.` });
      f.push({ trip, user: ban, extra: joined([["dan", 48], ["a.n", 40], ["x.n", 44], ["stopa", 48]], (d) => [md(d.day), d.all, d.bad, round2(d.bad, d.all).toFixed(2)], () => "active"), hl: ["COALESCE(x.n, 0)"], cap: "COALESCE, pa deljenje", say: `${zero.length ? `${code("COALESCE")} umesto ${code("NULL")} stavi 0, jer se broj otkazanih zna. ` : ""}Zatim se podeli: ${list(days.map((d) => `${d.bad} / ${d.all}`))}. I ovde ${code("1.0")} čuva decimale.` });
      f.push(finish(input, [LJ], "Isti odgovor kao iz jednog prolaza, samo su brojevi putovali odvojeno i sreli se na kraju."));
      return f;
    },
    draw,
  };

  const STATUS = ["completed", "cancelled_by_driver", "cancelled_by_client"];
  LC.start({
    number: 262, title: "Trips and Users", difficulty: "Teško", url: "https://leetcode.com/problems/trips-and-users/", strict: true,
    meta: {
      date: "2026-12-22",
      card: "grupisanje",
      summary: "Udeo otkazanih vožnji po danu, samo među vožnjama u kojima ni klijent ni vozač nisu blokirani.",
      topics: ["Databases"],
      techniques: ["Conditional aggregation", "GROUP BY and aggregates", "NULL in SQL", "Subquery", "Table join"],
      structures: ["Relational table"],
      rust: [],
    },
    input: {
      fields: [{ id: "tabele", label: "tabele", size: 90 }],
      presets: [
        { label: "Blokiran vozač, dan koji nestaje i dan sa nulom", values: { tabele: "Trips: 1 1 10 1 completed 2013-10-01 | 2 2 10 1 cancelled_by_client 2013-10-01 | 3 3 12 6 cancelled_by_driver 2013-10-01 | 4 1 12 6 completed 2013-10-01 | 5 3 11 6 cancelled_by_driver 2013-10-02 | 6 1 10 1 completed 2013-10-03 | 7 2 11 6 cancelled_by_client 2013-10-03 | 8 3 12 12 completed 2013-10-03 | 9 1 10 1 cancelled_by_client 2013-10-04 ; Users: 1 No client | 2 Yes client | 3 No client | 10 No driver | 11 Yes driver | 12 No driver" } },
        { label: "Primer iz zadatka", values: { tabele: "Trips: 1 1 10 1 completed 2013-10-01 | 2 2 11 1 cancelled_by_driver 2013-10-01 | 3 3 12 6 completed 2013-10-01 | 4 4 13 6 cancelled_by_client 2013-10-01 | 5 1 10 1 completed 2013-10-02 | 6 2 11 6 completed 2013-10-02 | 7 3 12 6 completed 2013-10-02 | 8 2 12 12 completed 2013-10-03 | 9 3 10 12 completed 2013-10-03 | 10 4 13 12 cancelled_by_driver 2013-10-03 ; Users: 1 No client | 2 Yes client | 3 No client | 4 No client | 10 No driver | 11 No driver | 12 No driver | 13 No driver" } },
        { label: "Niko nije blokiran", values: { tabele: "Trips: 1 1 10 1 cancelled_by_client 2013-10-01 | 2 1 10 1 completed 2013-10-01 | 3 2 10 1 cancelled_by_driver 2013-10-02 ; Users: 1 No client | 2 No client | 10 No driver" } },
        { label: "Svi vozači blokirani", values: { tabele: "Trips: 1 1 10 1 completed 2013-10-01 | 2 2 10 1 cancelled_by_driver 2013-10-02 ; Users: 1 No client | 2 No client | 10 Yes driver" } },
        { label: "Zaokruživanje: jedna od osam", values: { tabele: "Trips: 1 1 10 1 completed 2013-10-02 | 2 1 10 1 completed 2013-10-02 | 3 1 10 1 completed 2013-10-02 | 4 1 10 1 cancelled_by_driver 2013-10-02 | 5 1 10 1 completed 2013-10-02 | 6 1 10 1 completed 2013-10-02 | 7 1 10 1 completed 2013-10-02 | 8 1 10 1 completed 2013-10-02 ; Users: 1 No client | 10 No driver" } },
        { label: "Bez vožnji", values: { tabele: "Trips: ; Users: 1 No client | 10 Yes driver" } },
      ],
      parse({ tabele }) {
        const tables = sql.parse(tabele, schema), { Trips, Users } = tables;
        if (Trips.length > 10 || Users.length > 8) throw new Error("Za prikaz najviše 10 vožnji i 8 korisnika.");
        if ([...Trips, ...Users].flat().some((v) => v === null)) throw new Error("Ulazne tabele ovde nemaju NULL.");
        for (const [id, , , city, status, day] of Trips) {
          if (id < 0 || id > 99 || city < 0) throw new Error("id vožnje je od 0 do 99, a city_id nije negativan.");
          if (!STATUS.includes(status)) throw new Error(`„${status}“: status je ${STATUS.join(", ")}.`);
          if (!/^\d{4}-\d\d-\d\d$/.test(day)) throw new Error(`„${day}“ nije datum oblika 2013-10-01.`);
        }
        for (const [id, banned, role] of Users) if (id < 0 || id > 999 || !["Yes", "No"].includes(banned) || !["client", "driver", "partner"].includes(role)) throw new Error("Korisnik ima users_id od 0 do 999, zatim Yes ili No, pa client, driver ili partner.");
        for (const t of [Trips, Users]) if (new Set(t.map((r) => r[0])).size < t.length) throw new Error("Prva kolona je ključ tabele, pa ne sme da se ponovi.");
        if (Trips.some((t) => [t[1], t[2]].some((id) => !Users.some((u) => u[0] === id)))) throw new Error("Klijent i vozač moraju da postoje u tabeli Users.");
        return { tables };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), ban = rnd() * 0.6, cancel = rnd();
        const Users = [1, 2, 3, 10, 11, 12].map((id) => [id, rnd() < ban ? "Yes" : "No", id < 10 ? "client" : "driver"]);
        const Trips = Array.from({ length: int(11) }, (_, i) => [i + 1, 1 + int(3), 10 + int(3), 1 + int(5), rnd() < cancel ? STATUS[1 + int(2)] : STATUS[0], ["2013-09-30", "2013-10-01", "2013-10-02", "2013-10-03", "2013-10-04"][int(5)]]);
        return { tables: { Trips, Users } };
      },
      // Nezavisno od scena: jedan prolaz sa mapom, a zaokruživanje celobrojno, u stotim delovima.
      valid({ tables: { Trips, Users } }, answer) {
        const ok = Object.fromEntries(Users.map(([id, banned]) => [id, banned === "No"])), seen = {};
        for (const [, client, driver, , status, day] of Trips) {
          if (!ok[client] || !ok[driver] || !["2013-10-01", "2013-10-02", "2013-10-03"].includes(day)) continue;
          seen[day] ??= [0, 0];
          seen[day][0] += Number(status.startsWith("cancelled")); seen[day][1]++;
        }
        const want = Object.entries(seen).map(([day, [bad, all]]) => `${day} ${Math.floor((200 * bad + all) / (2 * all))}`);
        return want.sort().join() === answer.map((r) => `${r.Day} ${Math.round(r["Cancellation Rate"] * 100)}`).sort().join();
      },
    },
    sql: { tables: schema, ordered: false },
    scenes: [task, joins, listed, counts],
    compare: {
      verdictTitle: "Izabrano: dva spajanja i uslovni prosek",
      verdict: () => `<p>Sva tri upita su tačna i imaju istu složenost. Izabran je onaj sa dva spajanja, jer sve izračuna u jednom prolazu, nema ručnog deljenja ni posebnog slučaja za dan bez otkazanih, i jer u SQLite-u uradi najmanje koraka kad je <code>users_id</code> ključ, kako zadatak i kaže.</p>
        <ul><li><b>Prema spisku blokiranih:</b> 2,7 miliona koraka prema 4,1 za 100.000 vožnji i 10.000 korisnika. Kad je vožnji malo, a korisnika mnogo, razlika je 24 puta, jer spisak traži čitanje svih korisnika.</li>
        <li><b>Prema dva brojanja:</b> 2,7 prema 3,3 miliona, i dve zamke manje.</li>
        <li><b>Gde izabrano gubi:</b> kad nad <code>users_id</code> nema ključa ni indeksa. SQLite tada mora sam da napravi privremeni indeks od cele tabele, a <code>NOT IN</code> samo spisak blokiranih: 4,36 prema 4,25 miliona koraka.</li>
        <li><b>I gde još:</b> ako u <code>Users</code> isti korisnik može da se pojavi dvaput, spajanje umnoži vožnju, a <code>NOT IN</code> ne.</li>
        <li><b>Vreme nije mereno.</b> Brojke su koraci SQLite-ove virtuelne mašine, dakle količina posla, a ne sekunde.</li></ul>`,
      article: [
        ["Koliko posla", `
          <p>SQLite 3.40, naredba <code>.stats vmstep</code>. Dani su ravnomerno raspoređeni, a petina vožnji je otkazana.</p>
          <table><thead><tr><th>vožnji / korisnika</th><th>blokirano</th><th>dana u tabeli</th><th>dva spajanja</th><th>spisak</th><th>dva brojanja</th></tr></thead><tbody>
          <tr><td>100.000 / 10.000</td><td>2 %</td><td>3</td><td>2.724.196</td><td>4.066.173</td><td>3.342.574</td></tr>
          <tr><td>100.000 / 10.000</td><td>50 %</td><td>3</td><td>1.415.523</td><td>2.286.707</td><td>1.583.317</td></tr>
          <tr><td>100.000 / 10.000</td><td>2 %</td><td>30</td><td>632.722</td><td>822.335</td><td>694.988</td></tr>
          <tr><td>isto, indeks na <code>request_at</code></td><td>2 %</td><td>30</td><td>204.709</td><td>394.112</td><td>324.517</td></tr>
          <tr><td>1.000 / 100.000</td><td>2 %</td><td>3</td><td>27.162</td><td>651.809</td><td>33.628</td></tr>
          <tr><td>100.000 / 10.000, bez ključa</td><td>2 %</td><td>3</td><td>4.364.569</td><td>4.252.368</td><td>4.979.399</td></tr></tbody></table>
          <p>Kad je blokirana polovina, posla je manje kod svih, jer manje vožnji stigne do grupisanja.</p>`],
        ["Gde koji upit može da pogreši", `
          <table><thead><tr><th></th><th>dva spajanja</th><th>spisak</th><th>dva brojanja</th></tr></thead><tbody>
          <tr><td>zaboravljen vozač</td><td>da</td><td>da</td><td>da</td></tr>
          <tr><td>deljenje celih brojeva</td><td>ne, deli <code>AVG</code></td><td>da, bez <code>1.0</code></td><td>da, bez <code>1.0</code></td></tr>
          <tr><td>dan bez otkazanih</td><td>sam daje 0.00</td><td>sam daje 0.00</td><td>nestane bez <code>LEFT JOIN</code></td></tr>
          <tr><td><code>NULL</code> među blokiranima</td><td>ne smeta</td><td>prazan izlaz</td><td>ne smeta</td></tr>
          <tr><td>korisnik upisan dvaput</td><td>vožnja se umnoži</td><td>ne smeta</td><td>vožnja se umnoži</td></tr></tbody></table>
          <p>I <code>AVG</code> ima izuzetak: SQL Server prosek celih brojeva vraća kao ceo broj, prema svojoj dokumentaciji. Tamo u <code>CASE</code> treba 1.0 i 0.0.</p>`],
        ["Iz stvarnog sveta", `
          <p>Isti oblik imaju stopa grešaka po satu, udeo vraćenih porudžbina po kategoriji i udeo korisnika koji su završili registraciju. Pre upita treba odlučiti tri stvari: ko se uopšte računa (ovde: bez blokiranih), da li se prikazuje dan bez podataka, i da li je „0 %“ isto što i „nema podataka“. Nije. Uz udeo vredi ispisati i imenilac, jer 1 od 2 i 500 od 1.000 daju istih 0.50.</p>
          <p>Ako na izveštaju moraju da budu <b>svi</b> dani, polazi se od tabele kalendara i na nju se levo spajaju vožnje. Dan bez vožnji tada dobije <code>NULL</code>, a ne nulu.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b><code>NOT EXISTS</code></b> umesto <code>NOT IN</code>. Isto pitanje, bez zamke sa <code>NULL</code>. Pokazano je u ${problem("0183_customers_who_never_order", "zadatku 183")}.</li>
          <li><b><code>IN</code> nad spiskom neblokiranih.</b> Isti upit okrenut naopako, samo je spisak obično mnogo duži.</li>
          <li><b>Podupit po danu</b>, koji za svaki dan posebno broji otkazane. Treće rešenje, samo što se tabela čita ponovo za svaki dan.</li>
          <li><b>Prozorska funkcija</b> <code>AVG(...) OVER (PARTITION BY request_at)</code>. Daje isti udeo uz svaku vožnju, pa bi trebao još i <code>DISTINCT</code>. Ima smisla kad vožnje moraju da ostanu u izlazu.</li></ul>`],
      ],
    },
  });
})();
