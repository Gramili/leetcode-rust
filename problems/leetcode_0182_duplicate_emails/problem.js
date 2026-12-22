// Duplicate Emails: kadrovi i crtanje. Motor je u shared/lc.js, upite proverava scripts/dev/sql_check.mjs.
(() => {
  const { mark, sql, esc } = LC;
  const schema = { Person: [["id", "int"], ["email", "text"]] };
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0]));
  /** Oblik imenice uz broj: 1 red, 2 reda, 5 redova. */
  const noun = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const rowsWord = (n) => `${n} ${noun(n, "red", "reda", "redova")}`;
  const times = (n) => `${n} ${noun(n, "put", "puta", "puta")}`;
  const mail = (e) => `<b>${esc(e)}</b>`;

  // ---------- račun ----------
  const rowsOf = (input) => input.tables.Person.map(([id, email]) => ({ id, email })).sort((a, b) => a.id - b.id);
  /** Grupe po adresi, redom prvog pojavljivanja: { email, ids }. */
  function groupsOf(rows) {
    const g = [];
    for (const r of rows) { const x = g.find((y) => y.email === r.email); if (x) x.ids.push(r.id); else g.push({ email: r.email, ids: [r.id] }); }
    return g;
  }
  const asRows = (emails) => emails.map((e) => ({ Email: e }));
  const repeated = (rows) => groupsOf(rows).filter((g) => g.ids.length > 1).map((g) => g.email);

  // ---------- raspored ----------
  const RH = 30, T = 34, MAIL = 112;
  /** Tabela sa kolonama različite širine; rows je [{ id, v: [...] }]. undefined je još neizračunato polje. */
  const grid = (key, x, title, cols, rows, look = () => "idle") => {
    const left = cols.map((_, k) => x + cols.slice(0, k).reduce((s, c) => s + c[1], 0));
    return [
      mark.text(`${key}t`, x, T, title, { cls: "label", size: 14 }),
      ...cols.map(([name, w], k) => mark.text(`${key}h${k}`, left[k] + (w - 4) / 2, T + 22, name, { anchor: "middle", cls: "label", size: 12 })),
      ...rows.flatMap((r, i) => r.v.map((v, k) => mark.cell(`${key}${r.id}_${k}`, left[k], T + 30 + i * RH, cols[k][1] - 4, RH - 4, v === undefined ? "" : String(v), { size: 13, state: v === undefined ? "ghost" : look(r, k, i) }))),
    ];
  };
  const midY = (i) => T + 43 + i * RH;
  const person = (rows, look) => grid("p", 10, "Person", [["id", 40], ["email", MAIL]], rows.map((r) => ({ id: r.id, r, v: [r.id, r.email] })), look);
  const output = (emails, x) => grid("out", x, "izlaz", [["Email", MAIL]], emails.map((e) => ({ id: e, v: [e] })), () => "found");
  const EMPTY = [
    { blank: true, say: "Tabela je prazna, pa nema šta da se ponovi." },
    { blank: true, out: true, answer: [], say: "Rezultat je tabela bez redova." },
  ];
  const drawEmpty = (f) => [...person([]), ...(f.out ? output([], 300) : [])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Složi iste adrese na gomile, pa pogledaj visinu", height: 264,
    lead: "U tabeli osoba neke adrese se ponavljaju. Treba ispisati <b>svaku adresu koja se javlja više od jednom</b>, i to svaku samo jednom.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Tabela ${code("Person")} ima ${code("id")}, koji je ključ, i ${code("email")}. Traži se jedna kolona, ${code("Email")}, sa adresama koje se nalaze u bar dva reda. Redosled nije zadat. Koliko se sećamo teksta, adrese nemaju velika slova i nisu ${code("NULL")}.</p>`],
      ["Ključno zapažanje", `
        <p>„Duplikat“ nije osobina jednog reda. Kad se pogleda samo red ${code("1, ana@x.rs")}, ne može da se kaže da li se adresa ponavlja. To zna tek cela gomila redova sa istom adresom, i to preko jednog broja: koliko ih je.</p>
        <p>Raspored redova i vrednosti ${code("id")}-a na odgovor ne utiču. Ako se redovi ispremeštaju, gomile ostaju iste. Zato rešenje i ne mora da poredi redove međusobno. Dovoljno je da ih prebroji.</p>`],
      ["DISTINCT odgovara na drugo pitanje", `
        <p>${code("SELECT DISTINCT email")} je česta prva pomisao, jer „radi nešto sa duplikatima“. Ali on kaže koje adrese <i>postoje</i>, i svaku navede jednom, i one koje se nikad ne ponavljaju. Pri tome baš podatak koji treba, koliko ih je bilo, nestane.</p>`],
      ["Dve različite stvari sa istim imenom", `
        <ul><li><b>Koje se adrese ponavljaju?</b> To je ovaj zadatak. Odgovor ima po jedan red za svaku takvu adresu.</li>
        <li><b>Koji redovi su višak?</b> To je drugo pitanje, i vodi ka brisanju, kao u <a href="../leetcode_0196_delete_duplicate_emails/index.html">zadatku 196</a>. Tri iste adrese su ovde jedan red odgovora, a tamo dva reda viška.</li></ul>`],
      ["Kako se ovde proverava", `
        <p>Sva tri upita su puštena u SQLite-u i u MariaDB-u, nad primerima sa stranice i nad slučajnim tabelama, i rezultat je upoređen sa animacijom. Tekst zadatka je napisan po sećanju, a na LeetCode nije poslato ništa. Vreme nije mereno.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input), groups = groupsOf(rows), emails = repeated(rows), single = groups.filter((g) => g.ids.length === 1), big = groups.reduce((a, b) => (b?.ids.length > a?.ids.length ? b : a), groups[0]);
      if (!rows.length) return EMPTY;
      return [
        { rows, step: 0, say: `Pitanje je koje se adrese ponavljaju. Iz jednog reda to ne može da se vidi: i ${mail(rows[0].email)} u prvom redu izgleda isto, bila jedina ili ne.` },
        { rows, step: 1, say: `Prva pomisao: ${code("SELECT DISTINCT email")}. Vraća ${rowsWord(groups.length)}, svaku adresu jednom${single.length ? `, pa i ${mail(single[0].email)}, koja se ne ponavlja` : ""}. Broj ponavljanja je pri tome izgubljen, a baš on je trebalo da odluči.` },
        { rows, step: 2, say: `Umesto toga se redovi slažu na gomile po adresi. ${code("id")} ovde samo pokazuje koji je red gde završio. Koliko god da je razbacana po tabeli, adresa uvek ide na istu gomilu.` },
        { rows, step: 3, say: `Sada je odgovor visina gomile. ${emails.length ? `Najviša je ${mail(big.email)}, sa ${rowsWord(big.ids.length)}.` : "Svaka gomila ima samo jedan red."} ${single.length ? `Gomile od jednog reda nisu duplikati: ${list(single.map((g) => mail(g.email)))}.` : "Gomile od jednog reda ovde nema."}` },
        { rows, step: 4, emails, answer: asRows(emails), say: emails.length ? `Odgovor je po jedan red za svaku gomilu višu od jedan: ${list(emails.map(mail))}. ${big.ids.length > 2 ? `I gomila od ${big.ids.length} daje jedan red, a ne ${big.ids.length} ni ${big.ids.length - 1}.` : ""}` : "Nijedna gomila nema dva reda, pa je rezultat prazan." },
      ];
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const { rows, step } = f, groups = groupsOf(rows), multi = (e) => groups.find((g) => g.email === e).ids.length > 1;
      const m = person(rows, ({ r }, k) => (step === 0 ? (r === rows[0] ? "active" : "idle") : step === 1 ? (k ? "active" : "dim") : step === 2 ? "seen" : multi(r.email) ? "found" : "dim"));
      if (step === 1) m.push(...grid("d", 220, "SELECT DISTINCT email", [["email", MAIL]], groups.map((g) => ({ id: g.email, v: [g.email] })), (r) => (multi(r.id) ? "seen" : "compare")));
      if (step >= 2) {
        m.push(mark.text("gt", 220, T, "gomile (broj u polju je id)", { cls: "label", size: 14 }));
        groups.forEach((g, i) => {
          const state = step === 2 ? "active" : multi(g.email) ? "found" : "dim";
          m.push(mark.cell(`g${g.email}`, 220, T + 30 + i * RH, MAIL, 26, g.email, { size: 13, state: step === 2 ? "idle" : state }));
          g.ids.forEach((id, k) => m.push(mark.cell(`c${id}`, 340 + k * 34, T + 30 + i * RH, 30, 26, String(id), { size: 13, state })));
          if (step >= 3) m.push(mark.text(`n${g.email}`, 552, midY(i) + 5, `${g.ids.length}×`, { size: 14, cls: "strong" }));
        });
      }
      if (f.emails) m.push(...output(f.emails, 620));
      return m;
    },
  };

  // ---------- 1. GROUP BY ----------
  const grouped = {
    id: "grupe", tab: "1. GROUP BY i HAVING", name: "GROUP BY i HAVING", file: "group_by", best: true, technique: ["GROUP BY and aggregates", "Counting"],
    title: "Jedan brojač po adresi", height: 264, time: "O(n)", space: "O(n)",
    lead: "Svaki red poveća brojač svoje adrese. Posle jednog prolaza ostaju samo adrese čiji je brojač veći od jedan.",
    pro: "Jedan prolaz, bez poređenja redova međusobno; ponovljena adresa izlazi sama od sebe jednom", con: "Pojedinačni redovi se u grupi gube: zna se koja adresa, ali ne i koji <code>id</code>-evi",
    why: [["Prednost", "Cena ne zavisi od toga koliko se puta adresa ponavlja."], ["Mana", "Kad zatrebaju i sami redovi, mora da se doda još nešto."]],
    article: [
      ["Ideja", `
        <p>${concept("group-by-i-agregati", "GROUP BY")} skuplja redove sa istom adresom u grupu, a ${code("COUNT(*)")} kaže koliko ih je. To je tačno slaganje na gomile iz prve scene, samo što baza ne čuva redove, nego za svaku adresu jedan broj. U programu bi to bila mapa adresa → broj, dakle ${concept("prebrojavanje", "prebrojavanje")}.</p>`],
      ["Zašto je tačno", `
        <p>Svaki red pripada tačno jednoj grupi, pa je ${code("COUNT(*)")} tačan broj redova sa tom adresom. Uslov ${code("&gt; 1")} je onda doslovno „više od jednom“. Grupa u rezultatu daje jedan red, pa se adresa ne ponavlja i ${code("DISTINCT")} nije potreban.</p>`],
      ["HAVING, a ne WHERE", `
        <p>${code("WHERE")} odlučuje o jednom redu, i to pre grupisanja. Tada broj još ne postoji. ${code("WHERE COUNT(*) &gt; 1")} zato nije spor upit, nego neispravan: MariaDB ga odbija porukom „Invalid use of group function“. ${code("HAVING")} dolazi posle grupisanja i filtrira cele grupe.</p>
        <p>Uslov koji se tiče samog reda i dalje ide u ${code("WHERE")}, na primer „samo adrese unete ove godine“. Tako se manje redova uopšte grupiše.</p>`],
      ["Složenost", `
        <p>Sa heš tabelom brojača je to jedan prolaz: O(n) vremena i najviše O(n) memorije, po jedan brojač za svaku različitu adresu. SQLite umesto toga redove prvo uredi po adresi (${code("USE TEMP B-TREE FOR GROUP BY")}), što je O(n log n). Kad postoji indeks nad ${code("email")}, redovi već stižu uređeni, pa nema ni uređivanja ni dodatne memorije: menja se jedan brojač.</p>`],
      ["Zamke", `
        <ul><li><b>${code("SELECT id, email ... GROUP BY email")}.</b> Grupa ima više ${code("id")}-eva, pa nije jasno koji bi trebalo ispisati. MySQL od verzije 5.7 to podrazumevano odbija (${code("ONLY_FULL_GROUP_BY")}), a SQLite ćutke uzme jedan. Ispravno je ${code("MIN(id)")}, ili ${code("GROUP_CONCAT(id)")} za sve.</li>
        <li><b>${code("COUNT(email)")} umesto ${code("COUNT(*)")}.</b> Prvi ne broji ${code("NULL")}. Ovde je isto, jer adresa uvek postoji.</li>
        <li><b>Velika slova.</b> Šta je „ista“ adresa određuje kolacija kolone. U MariaDB-u je podrazumevano ${code("'a@x' = 'A@X'")} tačno, a u SQLite-u nije.</li></ul>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length;
      if (!n) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "SELECT email" : "FROM Person"] }));
      const f = [{ rows, upTo: 0, groups: [], hl: ["FROM Person", "GROUP BY email"], say: `Tabela se čita jednom. Za svaku adresu se drži samo jedan broj; redovi se ne čuvaju i ne porede međusobno.` }], told = {};
      const once = (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; };
      rows.forEach((r, i) => {
        const groups = groupsOf(rows.slice(0, i + 1)), g = groups.find((x) => x.email === r.email), c = g.ids.length;
        const say = c === 1 ? once("new", `Red ${r.id}: ${mail(r.email)} se vidi prvi put, pa se otvara nova grupa sa brojem 1.`, `Red ${r.id}: nova adresa, nova grupa.`)
          : c === 2 ? once("two", `Red ${r.id}: grupa za ${mail(r.email)} već postoji. Broj raste na 2, i adresa je ovim postala duplikat.`, `Red ${r.id}: i ${mail(r.email)} je sada tu ${times(2)}.`)
            : once("more", `Red ${r.id}: ${mail(r.email)} po ${c}. put. Za odgovor je ${c} isto što i 2: grupa je i dalje jedna.`, `Red ${r.id}: broj za ${mail(r.email)} raste na ${c}.`);
        f.push({ rows, i, upTo: i + 1, groups, cur: r.email, hl: ["GROUP BY email"], say });
      });
      const groups = groupsOf(rows), emails = repeated(rows), out = groups.length - emails.length;
      f.push({ rows, upTo: n, groups, judged: true, hl: ["HAVING COUNT(*) > 1"], say: `Tek kad su svi redovi pročitani, brojevi su konačni. Zato uslov stoji u ${code("HAVING")}, posle grupisanja. ${out ? `Ispada ${out} ${noun(out, "grupa", "grupe", "grupa")} sa brojem 1.` : "Ovde nijedna grupa ne ispada."}` });
      f.push({ rows, upTo: n, groups, judged: true, emails, answer: asRows(emails), hl: ["SELECT email AS Email"], say: emails.length ? `Svaka preostala grupa daje jedan red: ${list(emails.map(mail))}. ${code("DISTINCT")} ne treba, jer dve grupe ne mogu da imaju istu adresu.` : "Nijedna grupa nije ostala, pa je rezultat prazan." });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const m = person(f.rows, (_, k, i) => (f.judged ? "dim" : i === f.i ? "active" : i < f.upTo ? "seen" : "idle"));
      m.push(...grid("g", 240, "grupe", [["email", MAIL], ["COUNT(*)", 76]], f.groups.map((g) => ({ id: g.email, g, v: [g.email, g.ids.length] })), ({ g }) => (f.judged ? (g.ids.length > 1 ? "found" : "dim") : g.email === f.cur ? (g.ids.length > 1 ? "found" : "active") : "seen")));
      if (f.cur) m.push(mark.link("put", 162, midY(f.i), 237, midY(f.groups.findIndex((g) => g.email === f.cur)), { arrow: true, state: "active" }));
      if (f.emails) m.push(...output(f.emails, 500));
      return m;
    },
  };

  // ---------- 2. parovi ----------
  const pairsScene = {
    id: "parovi", tab: "2. Parovi redova", name: "Samospajanje", file: "self_join", technique: ["Self join"],
    title: "Postoji li drugi red sa istom adresom?", height: 270, time: "O(n²)", space: "O(n)",
    lead: "Tabela se spoji sama sa sobom po adresi. Ako red nađe drugog sa istom adresom, adresa je duplikat. Polja u mreži su parovi koje spoj razmatra.",
    pro: "Pri ruci su oba reda iz para, pa mogu da se porede i po drugim kolonama", con: "k istih adresa daje k · (k − 1) / 2 parova, pa jedna česta adresa uspori ceo upit",
    why: [["Prednost", "Ne traži ni grupisanje ni prozorske funkcije, i odmah daje oba <code>id</code>-a."], ["Mana", "Prvo napravi sve parove, pa ih <code>DISTINCT</code> svede na jedan red."]],
    article: [
      ["Ideja", `
        <p>${concept("samospajanje", "Samospajanje")} stavlja dva reda iste tabele jedan pored drugog. Uslov ${code("p2.email = p1.email")} traži istu adresu, a ${code("p1.id &lt; p2.id")} da to bude <i>drugi</i> red. Ako takav par postoji, adresa se javlja bar dvaput.</p>`],
      ["Zašto ne sme bez uslova o id-u", `
        <p>Svaki red ima istu adresu kao on sam. Bez drugog uslova zato i jedinstvena adresa nađe par, samu sebe, i upit vrati sve adrese. U mreži je to dijagonala.</p>
        <p>Ispravna su dva uslova. ${code("p1.id &lt;&gt; p2.id")} izbaci samo dijagonalu, ali svaki par ostavi dvaput: (1, 3) i (3, 1). ${code("p1.id &lt; p2.id")} ostavi samo polovinu iznad dijagonale, pa je svaki par tu jednom. Rezultat posle ${code("DISTINCT")} je isti, a posla je upola manje.</p>`],
      ["Zašto treba DISTINCT", `
        <p>Spoj vraća red po paru, a ne red po adresi. Adresa iz tri reda ima tri para, pa bi bez ${code("DISTINCT")} bila ispisana triput. Greška se ne vidi dok god se svaka adresa ponavlja najviše dvaput, jer je tada par jedan. Zato početni primer ima jednu adresu u tri reda.</p>`],
      ["Složenost", `
        <p>Za k redova sa istom adresom parova je k · (k − 1) / 2. Kad su sve adrese iste, to je skoro n² / 2, i nijedan indeks tu ne pomaže: parovi zaista postoje, i spoj mora da ih napravi. Za 2.000 redova je to 1.999.000 parova, iz kojih izađe jedna adresa.</p>
        <p>Kad se adrese retko ponavljaju i postoji indeks nad ${code("email")}, slika je drugačija: skoro svaka pretraga odmah ne nađe ništa. Tada je ovaj upit u SQLite-u čak najjeftiniji od tri. Brojke su u poređenju.</p>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad „isto“ nije jednakost jedne kolone, nego odnos dva reda: ista adresa, a <i>različito</i> ime; isti iznos u razmaku od najviše pet minuta. Takav uslov ${code("GROUP BY")} ne ume da izrazi, a u ${code("ON")} se samo dopiše.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length;
      if (!n) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "SELECT DISTINCT" : "FROM Person AS p1"] }));
      const told = {}, once = (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; };
      const f = [{ rows, upTo: 0, hl: ["FROM Person AS p1", "JOIN Person AS p2"], say: `Red mreže je ${code("p1")}, a kolona ${code("p2")}: ista tabela dvaput. Svako polje je jedan mogući par, i ima ih ${n} · ${n} = ${n * n}.` }];
      rows.forEach((r, i) => {
        const right = rows.slice(i + 1).filter((x) => x.email === r.email).map((x) => x.id), left = rows.slice(0, i).filter((x) => x.email === r.email).map((x) => x.id);
        const say = (right.length ? once("hit", `Red ${r.id}, ${mail(r.email)}: ista adresa je i u ${right.length > 1 ? "redovima" : "redu"} ${list(right)}, pa spoj daje ${right.length} ${noun(right.length, "par", "para", "parova")}.`, `Red ${r.id}: ${right.length > 1 ? "novi parovi su sa redovima" : "nov par je sa redom"} ${list(right)}.`)
          : left.length ? `Red ${r.id}: desno od dijagonale nema više nijedne ${mail(r.email)}.` : `Red ${r.id}: ${mail(r.email)} nema nigde drugde.`)
          + (left.length ? ` ${once("back", `Adresa se slaže i sa ${left.length > 1 ? "redovima" : "redom"} ${list(left)}, ali je taj par već nađen sa druge strane. ${code("p1.id &lt; p2.id")} ga zato preskače.`, `Par sa ${left.length > 1 ? "redovima" : "redom"} ${list(left)} je već brojan.`)}` : "")
          + (i === 0 ? ` Na dijagonali je red sam sa sobom, i to se ne računa.` : "");
        f.push({ rows, i, upTo: i + 1, hl: right.length || !left.length ? ["ON p2.email = p1.email"] : ["AND p1.id < p2.id"], say });
      });
      const groups = groupsOf(rows), emails = repeated(rows), pairs = groups.reduce((s, g) => s + g.ids.length * (g.ids.length - 1) / 2, 0), all = groups.reduce((s, g) => s + g.ids.length ** 2, 0), big = groups.reduce((a, b) => (b.ids.length > a.ids.length ? b : a));
      f.push({ rows, upTo: n, trap: true, hl: ["AND p1.id < p2.id"], say: `Šta bi bilo bez uslova o ${code("id")}-u? Prošla bi i dijagonala, pa bi svaka adresa našla samu sebe, i rezultat bi bio isti kao ${code("SELECT DISTINCT email")}. Parova bi bilo ${all} umesto ${pairs}.` });
      f.push({ rows, upTo: n, emails, answer: asRows(emails), hl: ["SELECT DISTINCT"], say: emails.length ? `Parova je ${pairs}, a adresa ${emails.length}. ${big.ids.length > 2 ? `${mail(big.email)} ima ${big.ids.length} reda, pa i ${big.ids.length * (big.ids.length - 1) / 2} para` : "Svaka ima po jedan par"}; ${code("DISTINCT")} svaku ispisuje jednom: ${list(emails.map(mail))}.` : "Nijedan par nije nađen, pa je rezultat prazan." });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const { rows } = f, X = 170, W = 44, groups = groupsOf(rows);
      const m = person(rows, (_, k, i) => (i === f.i ? "active" : f.emails ? "dim" : i < f.upTo ? "seen" : "idle")).map((x) => (x.key === "pt" ? { ...x, text: "p1" } : x));
      m.push(mark.text("p2", X, T, "p2 (id); svako polje je jedan par", { cls: "label", size: 14 }), ...rows.map((r, j) => mark.text(`h${r.id}`, X + j * W + 20, T + 22, String(r.id), { anchor: "middle", cls: "label", size: 12 })));
      rows.forEach((a, i) => rows.forEach((b, j) => {
        const same = a.email === b.email, known = i < f.upTo, t = !known || !same ? "" : i === j ? "sam" : i < j ? "par" : "opet";
        const state = !known ? "ghost" : !same ? "dim" : f.trap ? (i < j ? "seen" : "compare") : i < j ? (i === f.i || f.emails ? "found" : "seen") : i === f.i ? "compare" : "dim";
        m.push(mark.cell(`x${a.id}_${b.id}`, X + j * W, T + 30 + i * RH, W - 4, RH - 4, t, { size: 12, state }));
      }));
      const seen = groups.map((g) => ({ id: g.email, n: f.trap ? g.ids.length ** 2 : rows.slice(0, f.upTo).reduce((s, r, i) => s + (r.email === g.email ? rows.slice(i + 1).filter((x) => x.email === g.email).length : 0), 0) })).filter((g) => g.n);
      m.push(...grid("c", 450, f.trap ? "bez uslova" : "iz spoja", [["email", MAIL], ["parova", 56]], seen.map((g) => ({ id: g.id, v: [g.id, g.n] })), () => (f.trap ? "compare" : f.emails ? "dim" : "seen")));
      if (f.emails) m.push(...output(f.emails, 634));
      return m;
    },
  };

  // ---------- 3. drugi primerak ----------
  const numbered = {
    id: "drugi_primerak", tab: "3. Drugi primerak", name: "ROW_NUMBER", file: "second_copy", technique: ["Window function"],
    title: "Numeriši primerke iste adrese i uzmi drugi", height: 264, time: "O(n log n)", space: "O(n)",
    lead: "Unutar svake adrese redovi dobijaju brojeve 1, 2, 3... Broj 2 postoji samo kod ponovljenih, i to tačno jednom. Zato je uslov <code>copy = 2</code> ceo odgovor.",
    pro: "Redovi ostaju, svaki sa svojim brojem, pa isti upit kaže i koji su višak", con: "Uređuje sve redove, a za samo pitanje „koje adrese“ to nije potrebno",
    why: [["Prednost", "Promeni se samo uslov: <code>copy &gt; 1</code> su svi suvišni redovi."], ["Mana", "Traži MySQL 8 i više posla nego brojanje."]],
    article: [
      ["Ideja", `
        <p>${concept("prozorska-funkcija", "Prozorska funkcija")} ${code("ROW_NUMBER()")} broji redove, a ${code("PARTITION BY email")} kaže da brojanje za svaku adresu kreće od 1. Za razliku od ${code("GROUP BY")}, redovi se ne spajaju u jedan: svaki ostaje i dobija svoj broj.</p>`],
      ["Zašto je tačno, i bez DISTINCT", `
        <p>Adresa sa k redova dobija brojeve 1, 2, ..., k. Među njima je 2 tačno jednom ako je k bar 2, a nijednom ako je k = 1. Uslov ${code("copy = 2")} zato daje po jedan red baš za adrese koje se ponavljaju.</p>
        <p>Tako „postoji bar drugi“ zamenjuje „ima ih više od jednog“. Isto radi za „bar pet puta“: ${code("copy = 5")}.</p>`],
      ["Zašto ne copy &gt; 1", `
        <p>${code("copy &gt; 1")} daje sve primerke posle prvog. Adresa iz tri reda bi izašla dvaput. To je pogrešan odgovor ovde, a tačan na pitanje koji su redovi višak: upravo se tako biraju redovi za brisanje, uz dogovor da ostaje najmanji ${code("id")}.</p>`],
      ["Zašto WITH", `
        <p>Brojevi se računaju posle ${code("WHERE")}, pa ${code("WHERE ROW_NUMBER() OVER (...) = 2")} nije dozvoljeno. Zato se prvo napravi međurezultat ${code("numbered")}, a filtrira se spolja. I ${code("WITH")} i prozorske funkcije postoje u MySQL-u tek od verzije 8.</p>`],
      ["Složenost", `
        <p>Redovi moraju da se urede po adresi, pa po ${code("id")}-u: O(n log n) vremena, i O(n) memorije za uređivanje. Sa indeksom nad ${code("email")} SQLite uređivanje izostavi, ali i dalje svaki red dobija broj i prolazi kroz međurezultat. ${code("GROUP BY")} za isti odgovor redove ne numeriše i ne čuva.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length;
      if (!n) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "SELECT email AS Email" : "FROM Person"] }));
      const groups = groupsOf(rows).sort((a, b) => (a.email < b.email ? -1 : 1)), by = groups.flatMap((g) => g.ids.map((id, k) => ({ id, email: g.email, copy: k + 1 })));
      const told = {}, once = (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; };
      const f = [
        { rows, upTo: 0, hl: ["FROM Person"], say: "Redovi su po <code>id</code>-u, pa su iste adrese razbacane po tabeli." },
        { rows: by, sorted: true, upTo: 0, hl: ["PARTITION BY email ORDER BY id"], say: `Baza ih preuredi tako da iste adrese budu zajedno, a unutar adrese po ${code("id")}-u. Na to se odnosi ${code("PARTITION BY")}; sami redovi se ne menjaju, i nijedan ne nestaje.` },
      ];
      by.forEach((r, i) => {
        const say = r.copy === 1 ? (i ? once("again", `Počinje nova adresa, ${mail(r.email)}, i brojanje kreće ispočetka, od 1.`, `${mail(r.email)}: opet od 1.`) : `${mail(r.email)}, red ${r.id}: prvi primerak. Svaka adresa ima prvi primerak, pa broj 1 ne govori ništa.`)
          : r.copy === 2 ? once("two", `Red ${r.id} je drugi primerak. Broj 2 može da se pojavi samo ako se adresa ponavlja.`, `Red ${r.id}: i ${mail(r.email)} ima drugi primerak.`) : `Red ${r.id} je ${r.copy}. primerak iste adrese. Dvojka se pritom ne ponavlja.`;
        f.push({ rows: by, sorted: true, i, upTo: i + 1, hl: ["PARTITION BY email ORDER BY id"], say });
      });
      const emails = by.filter((r) => r.copy === 2).map((r) => r.email), extra = by.filter((r) => r.copy > 1);
      f.push({ rows: by, sorted: true, upTo: n, trap: true, hl: ["WHERE copy = 2"], say: extra.length ? `Sa ${code("copy &gt; 1")} bi prošli svi suvišni primerci, ${rowsWord(extra.length)}: ${code("id")} ${list(extra.map((r) => r.id))}. ${extra.length > emails.length ? "Neka adresa bi se tako ponovila u izlazu." : "Ovde je to slučajno isto, jer se nijedna adresa ne javlja triput."} To je spisak za brisanje, a ne spisak adresa.` : "Suvišnih primeraka nema: svi brojevi su 1." });
      f.push({ rows: by, sorted: true, upTo: n, emails, answer: asRows(emails), hl: ["WHERE copy = 2", "SELECT email AS Email"], say: emails.length ? `${code("copy = 2")} ostavlja tačno jedan red po ponovljenoj adresi: ${list(emails.map(mail))}. Nema ni grupisanja ni ${code("DISTINCT")}-a.` : "Nijedan red nema broj 2, pa je rezultat prazan." });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const look = (r, k, i) => (f.trap ? (r.r.copy > 1 ? "compare" : "dim") : f.emails ? (r.r.copy === 2 ? "found" : "dim") : i === f.i ? (k === 2 && r.r.copy === 2 ? "found" : "active") : i < f.upTo ? "seen" : "idle");
      const cols = [["id", 40], ["email", MAIL], ...(f.sorted ? [["copy", 56]] : [])];
      const m = grid("p", 10, f.sorted ? "numbered" : "Person", cols, f.rows.map((r, i) => ({ id: r.id, r, v: [r.id, r.email, ...(f.sorted ? [i < f.upTo ? r.copy : undefined] : [])] })), look);
      if (f.trap) m.push(...grid("w", 300, "WHERE copy > 1", [["id", 40], ["email", MAIL]], f.rows.filter((r) => r.copy > 1).map((r) => ({ id: r.id, v: [r.id, r.email] })), () => "compare"));
      if (f.emails) m.push(...output(f.emails, 300));
      return m;
    },
  };

  LC.start({
    number: 182, title: "Duplicate Emails", difficulty: "Lako", url: "https://leetcode.com/problems/duplicate-emails/", strict: true,
    meta: {
      date: "2026-12-19",
      card: "bez-duplikata",
      summary: "Koje se adrese javljaju više od jednom. Duplikat nije osobina reda, nego cele grupe.",
      topics: ["Databases"],
      techniques: ["GROUP BY and aggregates", "Counting", "Window function", "Self join"],
      structures: ["Relational table"],
      rust: [],
    },
    input: {
      fields: [{ id: "tabele", label: "tabele", size: 70 }],
      presets: [
        { label: "Triput, dvaput i jednom", values: { tabele: "Person: 1 ana@x.rs | 2 bob@x.rs | 3 ana@x.rs | 4 eva@x.rs | 5 bob@x.rs | 6 ana@x.rs" } },
        { label: "Primer iz zadatka", values: { tabele: "Person: 1 a@b.com | 2 c@d.com | 3 a@b.com" } },
        { label: "Sve su iste", values: { tabele: "Person: 1 a@b.rs | 2 a@b.rs | 3 a@b.rs | 4 a@b.rs | 5 a@b.rs | 6 a@b.rs" } },
        { label: "Sve su različite", values: { tabele: "Person: 1 a@b.rs | 2 c@d.rs | 3 e@f.rs" } },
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
      // Nezavisno od scena: posle uređivanja su iste adrese jedna do druge.
      valid({ tables }, answer) {
        const s = tables.Person.map((r) => r[1]).sort(), want = [...new Set(s.filter((e, i) => i && s[i - 1] === e))];
        return want.join() === answer.map((r) => r.Email).sort().join();
      },
    },
    sql: { tables: schema, ordered: false },
    scenes: [task, grouped, pairsScene, numbered],
    compare: {
      verdictTitle: "Izabrano: GROUP BY i HAVING",
      verdict: () => `<p>Sva tri upita daju isti rezultat. ${code("GROUP BY")} je izabran jer odgovara baš na postavljeno pitanje, a cena mu ne zavisi od toga koliko se adresa ponavlja.</p>
        <ul><li><b>Prema parovima redova:</b> kad je svih 2.000 adresa isto, SQLite izvrši 24.034 koraka virtuelne mašine, a za parove 24.022.014. Koraci su količina posla, a ne vreme.</li>
        <li><b>Prema drugom primerku:</b> redovi se ne numerišu i nema međurezultata; na istim podacima 24.034 prema 74.042.</li>
        <li><b>Gde izabrano gubi:</b> sa indeksom nad ${code("email")} i adresama koje se javljaju najviše dvaput, parovi traže manje koraka: 18.006 prema 28.018.</li>
        <li><b>I gde još:</b> kad treba i <i>koji</i> redovi su duplikati. Grupa ih je već spojila, pa je tada pravi izbor ${code("ROW_NUMBER")}.</li>
        <li><b>Vreme nije mereno.</b></li></ul>`,
      article: [
        ["Razlike na jednom mestu", `
          <table><thead><tr><th></th><th>GROUP BY</th><th>parovi</th><th>drugi primerak</th></tr></thead><tbody>
          <tr><td>šta se poredi</td><td>broj u grupi sa 1</td><td>red sa redom</td><td>redni broj sa 2</td></tr>
          <tr><td>k istih adresa</td><td>jedan brojač</td><td>k · (k − 1) / 2 parova</td><td>k rednih brojeva</td></tr>
          <tr><td>potreban ${code("DISTINCT")}</td><td>ne</td><td>da</td><td>ne</td></tr>
          <tr><td>„bar pet puta“</td><td>${code("&gt;= 5")}</td><td>pet kopija tabele</td><td>${code("copy = 5")}</td></tr>
          <tr><td>koji redovi su višak</td><td>ne vidi se</td><td>${code("DISTINCT p2.id")}</td><td>${code("copy &gt; 1")}</td></tr>
          <tr><td>dva ${code("NULL")}-a u koloni</td><td>jedna grupa, prijavi ih</td><td>nikad nisu par</td><td>zajedno, prijavi ih</td></tr></tbody></table>
          <p>Poslednji red zadatak isključuje, ali u stvarnoj tabeli je to česta razlika: ${concept("null-u-sql", "NULL nije jednak NULL-u")}, a grupisanje ih ipak stavlja zajedno.</p>`],
        ["Koliko posla u SQLite-u", `
          <p>SQLite 3.40, 2.000 redova. Broje se koraci virtuelne mašine (${code(".stats vmstep")}), a ne vreme.</p>
          <table><thead><tr><th>podaci</th><th>indeks nad ${code("email")}</th><th>GROUP BY</th><th>parovi</th><th>drugi primerak</th></tr></thead><tbody>
          <tr><td>svaka adresa dvaput</td><td>ne</td><td>38.020</td><td>51.009</td><td>86.030</td></tr>
          <tr><td>svaka adresa dvaput</td><td>da</td><td>28.018</td><td>18.006</td><td>72.028</td></tr>
          <tr><td>sve adrese iste</td><td>ne</td><td>24.034</td><td>24.022.014</td><td>74.042</td></tr>
          <tr><td>sve adrese iste</td><td>da</td><td>14.032</td><td>8.006.010</td><td>60.040</td></tr></tbody></table>
          <p>Parovi bez indeksa ne čitaju celu tabelu za svaki red, jer SQLite sam napravi privremeni indeks. Ali kad su adrese iste, indeks samo brže nalazi parove kojih je zaista dva miliona.</p>`],
        ["Iz stvarnog sveta", `
          <p>Ovaj upit se obično pusti pre nego što se doda jedinstven indeks: ako vrati ijednu adresu, indeks ne može da se napravi (grupa sa ${code("NULL")} je izuzetak, jer jedinstven indeks u MySQL-u i SQLite-u dozvoljava više takvih redova). Tek posle toga na red dolazi pitanje koji primerak ostaje. A kad indeks postoji, upit više nije potreban, jer baza novi duplikat neće ni primiti. To je jedina zaštita i od dva upisa u istom trenutku.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>${code("EXISTS")} po redu:</b> ${code("WHERE EXISTS (SELECT 1 FROM Person AS q WHERE q.email = p.email AND q.id &lt;&gt; p.id)")}. Ista pitanja kao kod parova, samo što staje na prvom pogotku, pa se parovi ne gomilaju. ${code("DISTINCT")} i dalje treba.</li>
          <li><b>Podupit sa ${code("COUNT(*)")} po redu.</b> Za svaki red iznova broji celu njegovu grupu. To je grupisanje bez pamćenja.</li>
          <li><b>Grupe u izvedenoj tabeli, pa ${code("WHERE")} spolja.</b> Ono što ${code("HAVING")} kaže jednom rečju.</li></ul>`],
      ],
    },
  });
})();
