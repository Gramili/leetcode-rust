// Customers Who Never Order: kadrovi i crtanje. Motor je u shared/lc.js, upite proverava scripts/dev/sql_check.mjs.
(() => {
  const { mark, sql, diagram, esc } = LC;
  const schema = { Customers: [["id", "int"], ["name", "text"]], Orders: [["id", "int"], ["customerId", "int"]] };
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0]));
  /** Oblik imenice uz broj: 1 red, 2 reda, 5 redova. */
  const noun = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const rowsWord = (n) => `${n} ${noun(n, "red", "reda", "redova")}`;
  const ordersWord = (n) => `${n} ${noun(n, "narudžbina", "narudžbine", "narudžbina")}`;
  const who = (c) => `<b>${esc(c.name)}</b>`;
  const names = (cs) => list(cs.map(who));

  // ---------- račun ----------
  function dataOf(input) {
    const C = input.tables.Customers.map(([id, name]) => ({ id, name })), O = input.tables.Orders.map(([id, customer]) => ({ id, customer }));
    const ordersOf = (c) => O.filter((o) => o.customer === c.id);
    return { C, O, ordersOf, idle: C.filter((c) => !ordersOf(c).length), guests: O.filter((o) => o.customer === null), known: [...new Set(O.map((o) => o.customer))].filter((v) => v !== null) };
  }
  const asRows = (cs) => cs.map((c) => ({ Customers: c.name }));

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
  const customers = (C, look, x = LEFT) => grid("c", x, "Customers", [["id", 36], ["name", 70]], C.map((c) => ({ id: c.id, c, v: [c.id, c.name] })), look);
  const orders = (O, x, look) => grid("o", x, "Orders", [["id", 36], ["customerId", 84]], O.map((o) => ({ id: o.id, o, v: [o.id, o.customer] })), look);
  const output = (cs, x = 648) => grid("out", x, "izlaz", [["Customers", 90]], cs.map((c) => ({ id: c.id, v: [c.name] })), () => "found");
  const EMPTY = [
    { blank: true, say: "Kupaca nema, pa nema ni onih bez narudžbine." },
    { blank: true, out: true, answer: [], say: "Rezultat je prazan, bez obzira na to šta piše u <code>Orders</code>. Pitanje polazi od kupaca." },
  ];
  const drawEmpty = (f, input) => [...customers([]), ...orders(dataOf(input).O, 240), ...(f.out ? output([]) : [])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Traži se ono čega u Orders nema", height: 264,
    lead: "Kupci su u jednoj tabeli, narudžbine u drugoj. Treba ispisati imena kupaca koji <b>nikad ništa nisu naručili</b>.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Tabela ${code("Customers")} ima ${code("id")} i ${code("name")}, a ${code("Orders")} ima ${code("id")} i ${code("customerId")}, broj kupca koji je naručio. Traži se jedna kolona, ${code("Customers")}, sa imenima kupaca čiji se broj ne javlja ni u jednoj narudžbini. Redosled nije zadat.</p>`],
      ["Ključno zapažanje", `
        <p>Nijedan red u ${code("Orders")} ne kaže „ovaj kupac nije naručio“. Odsustvo se nigde ne zapisuje. Zato odgovor ne može da se nađe <i>čitanjem</i> tabele narudžbina, nego samo <b>oduzimanjem</b>: svi kupci, minus oni koji se u njoj pominju.</p>
        <p>Iz toga slede dve stvari. Polazi se od ${code("Customers")}, jer samo ona zna da kupac postoji. I o kupcu se odlučuje tek kad je isključena svaka narudžbina, a ne na osnovu jedne.</p>`],
      ["Zašto ne „različito“ u uslovu spoja", `
        <p>Pokušaj koji liči na pravo rešenje je ${code("JOIN Orders AS o ON c.id &lt;&gt; o.customerId")}. On pravi par kad god postoji <i>neka tuđa</i> narudžbina, a nju ima skoro svaki kupac. Pitanje „postoji li narudžbina koja nije moja“ nije isto što i „nijedna narudžbina nije moja“. U prvom se traži jedan red, a u drugom tvrdi nešto o svima.</p>`],
      ["Narudžbina bez kupca", `
        <p>Da li ${code("customerId")} sme da bude ${concept("null-u-sql", "NULL")}, tekst zadatka, koliko ga se sećamo, ne kaže. U stvarnim tabelama sme često: gost naruči bez naloga, ili je nalog obrisan. Takva narudžbina nije ničija, pa odgovor ne menja. Ali jednom od uobičajenih upita potpuno isprazni rezultat. Početni primer zato ima jednu.</p>`],
      ["Kako se ovde proverava", `
        <p>Sva tri upita su puštena u SQLite-u i u MariaDB-u, nad primerima sa stranice i nad slučajnim tabelama, sa ${code("NULL")}-om i bez njega. Rezultat je upoređen sa animacijom. Tekst zadatka je napisan po sećanju, a na LeetCode nije poslato ništa. Vreme nije mereno.</p>`],
    ],
    frames(input) {
      const { C, O, idle, guests, known } = dataOf(input);
      if (!C.length) return EMPTY;
      const busy = C.filter((c) => !idle.includes(c)), foreign = C.map((c) => O.filter((o) => o.customer !== null && o.customer !== c.id).length), wrong = C.filter((_, i) => foreign[i]);
      const innocent = wrong.find((c) => busy.includes(c)), f = [
        { step: 0, say: `${code("Orders")} pamti ko je naručio. Ko <i>nije</i> naručio, ne piše nigde: za to ne postoji red koji bi se pročitao.` },
        { step: 1, say: busy.length ? `Iz narudžbina se vidi samo suprotno. Naručili su: ${names(busy)}. Običan ${code("JOIN")} bi vratio upravo njih, dakle tačno one koji se ne traže.` : "Nijedna narudžbina ne pripada kupcu sa spiska, pa običan <code>JOIN</code> ne bi vratio ništa." },
      ];
      if (guests.length) f.push({ step: 2, say: `Narudžbina ${list(guests.map((o) => o.id))} nema kupca: ${code("customerId")} je ${code("NULL")}. Ona ne sme da utiče ni na koga. Upamti je, jer će u trećem rešenju napraviti nevolju.` });
      f.push({ step: 3, foreign, say: innocent ? `Čest pokušaj: ${code("ON c.id &lt;&gt; o.customerId")}. Za svakog kupca broji <i>tuđe</i> narudžbine. Ima ih i ${who(innocent)}, kupac sa sopstvenom narudžbinom, pa bi pogrešno ušao u rezultat. Jedna tuđa narudžbina ne dokazuje ništa.` : `Čest pokušaj: ${code("ON c.id &lt;&gt; o.customerId")}. Za svakog kupca broji <i>tuđe</i> narudžbine, a to nije ono što se pita. ${wrong.length < C.length ? "Kupac bez ijedne tuđe narudžbine ne bi ušao u rezultat, čak ni ako nema ni svoju." : "Ovde rezultat slučajno ispadne dobar."}` });
      f.push({ step: 4, say: `Ispravno je oduzimanje. Od ${C.length} ${noun(C.length, "kupca", "kupca", "kupaca")} se skidaju oni čiji je broj u ${code("Orders")}${known.length ? "" : ", a takvih nema"}. Nije važno koliko su puta naručili, samo da li su.` });
      f.push({ step: 5, answer: asRows(idle), say: idle.length ? `Ostaju: ${names(idle)}. Nijedna narudžbina nema njihov broj.` : "Ne ostaje niko: svaki kupac je nešto naručio." });
      return f;
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f, input);
      const { C, O, idle } = dataOf(input), { step } = f, off = (c) => !idle.includes(c);
      const m = customers(C, ({ c }) => (step >= 4 ? (off(c) ? "dim" : "found") : step === 1 ? (off(c) ? "active" : "dim") : step === 3 ? "active" : "idle"));
      m.push(...orders(O, 240, ({ o }) => (step === 2 ? (o.customer === null ? "compare" : "dim") : step === 0 ? "active" : C.some((c) => c.id === o.customer) ? (step === 1 ? "active" : "seen") : "idle")));
      if (step === 1 || step >= 4) O.forEach((o, j) => { const i = C.findIndex((c) => c.id === o.customer); if (i >= 0) m.push(mark.link(`l${o.id}`, 238, midY(j), 116, midY(i), { arrow: true, state: step === 1 ? "active" : "dim" })); });
      if (step === 3) m.push(...grid("w", 420, "ON c.id <> o.customerId", [["c.name", 70], ["tuđih narudžbina", 130]], C.map((c, i) => ({ id: c.id, i, c, v: [c.name, f.foreign[i]] })), ({ c, i }) => (f.foreign[i] && off(c) ? "compare" : "seen")));
      if (step === 5) m.push(...output(idle, 420));
      return m;
    },
  };

  // ---------- 1. LEFT JOIN ----------
  const join = {
    id: "spoj", tab: "1. LEFT JOIN i IS NULL", name: "LEFT JOIN i IS NULL", file: "left_join", technique: ["Table join", "NULL in SQL"],
    title: "Zadrži sve kupce, pa uzmi one kojima je desno prazno", height: 374, time: "O(m + n)", space: "O(m)",
    lead: "<code>LEFT JOIN</code> kupcu bez narudžbine dopiše red sa <code>NULL</code>. Upravo ti dopisani redovi su odgovor, pa ih <code>WHERE</code> zadrži, a sve ostale izbaci.",
    pro: "Radi u svakoj bazi i svakoj verziji, a narudžbina bez kupca mu ne smeta", con: "Prvo spoji svakog kupca sa svim njegovim narudžbinama, pa ih sve baci",
    why: [["Prednost", "Isti spoj kao za „kupac i njegove narudžbine“, sa jednim uslovom više."], ["Mana", "Namera je skrivena: <code>IS NULL</code> ne liči na „nikad nije naručio“."]],
    article: [
      ["Ideja", `
        <p>${concept("spajanje-tabela", "LEFT JOIN")} obećava da nijedan levi red neće nestati. Kad kupac nema narudžbinu, baza napravi red u kom su sve kolone iz ${code("Orders")} jednake ${code("NULL")}. To je obično smetnja, a ovde je oznaka koja se traži.</p>
        <p>Takvo spajanje, u kom se zadrže samo levi redovi bez para, zove se <b>antispoj</b>.</p>`],
      ["Zašto je tačno", `
        <p>${code("o.id")} je ključ narudžbine, pa u stvarnom redu nikad nije ${code("NULL")}. Ako je posle spoja ipak ${code("NULL")}, red je dopisan, a dopisuje se samo kad par ne postoji. Kupac bez narudžbine ima tačno jedan takav red, pa izlazi jednom.</p>
        <p>Zato se proverava baš ključ. Kolona koja sme da bude prazna, na primer napomena uz narudžbinu, dala bi ${code("NULL")} i za kupca koji jeste naručio.</p>`],
      ["Zamka: uslov na pogrešnom mestu", `
        <p>U <a href="../leetcode_0175_combine_two_tables/index.html">zadatku 175</a> je greška bila staviti uslov o desnoj tabeli u ${code("WHERE")}. Ovde je obrnuto: ${code("IS NULL")} <i>mora</i> u ${code("WHERE")}.</p>
        <p>${code("ON o.customerId = c.id AND o.id IS NULL")} traži par koji ne može da postoji, jer ${code("o.id")} nikad nije ${code("NULL")}. Niko ne nalazi par, svako dobije dopisan red, i rezultat su svi kupci. Pretposlednji kadar to pokazuje.</p>`],
      ["Složenost", `
        <p>Sa heš tabelom nad ${code("Orders")} svaka tabela se čita jednom, O(m + n), uz O(m) memorije. Izlaz spoja ima onoliko redova koliko je narudžbina sa poznatim kupcem, i još po jedan za svakog bez njih.</p>
        <p>Da li je tako, zavisi od baze. SQLite bez indeksa sam napravi privremeni. MariaDB 10.11 je ovde, bez indeksa, izabrala petlju (${code("BNL join")}), što je u najgorem slučaju O(m · n). Sa indeksom nad ${code("customerId")} obe ga koriste, a MariaDB uz to piše ${code("Not exists")}: staje na prvoj narudžbini kupca, jer je posle nje jasno da ${code("IS NULL")} ne može da važi.</p>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad u istom izveštaju trebaju i oni sa narudžbinama i oni bez njih. Tada spoj već postoji, pa se ${code("IS NULL")} koristi kao oznaka „neaktivan“, umesto kao filter.</p>`],
    ],
    frames(input) {
      const { C, ordersOf, idle, guests } = dataOf(input);
      if (!C.length) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "SELECT c.name" : "FROM Customers AS c"] }));
      const told = {}, once = (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; };
      const f = [{ joined: [], hl: ["FROM Customers AS c", "LEFT JOIN Orders AS o"], say: `Levo je ${code("Customers")}: svaki njegov red će se pojaviti bar jednom. Spoj se puni kupac po kupac.` }], joined = [];
      C.forEach((c) => {
        const own = ordersOf(c);
        joined.push(...(own.length ? own.map((o) => ({ id: `${c.id}_${o.id}`, c, o })) : [{ id: `${c.id}_x`, c, o: null }]));
        const say = !own.length ? once("none", `${who(c)} nema nijednu narudžbinu. Običan ${code("JOIN")} bi ovaj red izostavio, a ${code("LEFT")} ga zadržava i upisuje ${code("NULL")}. To je trag koji tražimo.`, `I ${who(c)} dobija dopisan red sa ${code("NULL")}.`)
          : own.length > 1 ? once("many", `${who(c)} ima ${ordersWord(own.length)}, pa se pojavljuje u ${own.length} ${noun(own.length, "redu", "reda", "redova")}. Svi ti redovi se prave, iako je za odgovor bio dovoljan prvi.`, `${who(c)}: ${ordersWord(own.length)}, pa i toliko redova.`)
            : `${who(c)} ima jednu narudžbinu, ${own[0].id}, i jedan spojen red.`;
        f.push({ cur: c, joined: [...joined], hl: [own.length ? "ON o.customerId = c.id" : "LEFT JOIN Orders AS o"], say });
      });
      if (guests.length) f[1].say += ` Narudžbina sa ${code("NULL")} ne može da bude ničiji par.`;
      const all = C.map((c) => ({ id: `${c.id}_x`, c, o: null }));
      f.push({ joined, judged: true, hl: ["WHERE o.id IS NULL"], say: `${code("WHERE")} gleda gotove redove i zadržava samo dopisane. Od ${rowsWord(joined.length)} ${idle.length === 1 ? "ostaje" : "ostaju"} ${idle.length}. Proverava se ${code("o.id")}, jer ključ u stvarnoj narudžbini nikad nije prazan.` });
      f.push({ joined: all, trap: true, hl: ["ON o.customerId = c.id"], say: `Zamka: kad bi ${code("o.id IS NULL")} stajalo u ${code("ON")}, bilo bi to deo uslova za <i>par</i>. Takvog para nema, pa bi svaki kupac dobio dopisan red, i rezultat bi bili svi: ${names(C)}.` });
      f.push({ joined, judged: true, done: true, answer: asRows(idle), hl: ["SELECT c.name"], say: idle.length ? `Sa uslovom u ${code("WHERE")} rezultat je ispravan: ${names(idle)}.` : "Dopisanih redova nema, pa je rezultat prazan: svako je nešto naručio." });
      return f;
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f, input);
      const { C, O, idle, ordersOf } = dataOf(input), own = f.cur ? ordersOf(f.cur) : [], at = C.indexOf(f.cur);
      const m = customers(C, ({ c }, k, i) => (f.cur ? (c === f.cur ? "active" : i < at ? "seen" : "idle") : f.joined.length ? "dim" : "idle"));
      m.push(...orders(O, 200, ({ o }) => (own.includes(o) ? "found" : f.joined.length ? "dim" : "idle")));
      own.forEach((o) => m.push(mark.link(`l${o.id}`, 116, midY(at), 197, midY(O.indexOf(o)), { arrow: true, state: "found" })));
      if (f.cur && !own.length) m.push(mark.text("none", 120, midY(at) + 5, "nema para", { size: 13 }));
      m.push(...grid("j", 350, f.trap ? "kad je uslov u ON" : "posle LEFT JOIN", [["c.id", 44], ["c.name", 70], ["o.id", 60], ["o.customerId", 96]], f.joined.map((r) => ({ id: r.id, r, v: [r.c.id, r.c.name, r.o?.id ?? null, r.o?.customer ?? null] })),
        ({ r }, k) => (f.trap ? "compare" : f.judged ? (r.o ? "dim" : "found") : r.c === f.cur ? (r.o || k < 2 ? "active" : "compare") : "seen")));
      if (f.done) m.push(...output(idle));
      return m;
    },
  };

  // ---------- 2. NOT EXISTS ----------
  const exists = {
    id: "ne_postoji", tab: "2. NOT EXISTS", name: "NOT EXISTS", file: "not_exists", technique: ["Subquery", "NULL in SQL"],
    title: "Za svakog kupca potraži jednu narudžbinu", height: 264, time: "O(m · n)", space: "O(1)",
    lead: "Uslov glasi kao i samo pitanje: ne postoji narudžbina ovog kupca. Traženje staje čim se nađe prva, a ako se nijedna ne nađe, kupac prolazi.",
    pro: "Kaže tačno šta se traži, ne umnožava redove i <code>NULL</code> mu ne smeta", con: "Bez indeksa nad <code>customerId</code> neke baze čitaju Orders iznova za svakog kupca",
    why: [["Prednost", "Sa indeksom je po kupcu dovoljna jedna kratka pretraga."], ["Mana", "Najskuplji je baš kupac koji se traži: za njega mora da se pročita sve."]],
    article: [
      ["Ideja", `
        <p>${code("EXISTS (...)")} je pitanje da li ${concept("podupit", "podupit")} vraća bar jedan red. Šta je u tom redu, nije važno, pa se piše ${code("SELECT 1")}. ${code("NOT EXISTS")} je tačno kad podupit ne vrati ništa. Podupit pominje ${code("c.id")}, pa za svakog kupca ima drugi odgovor.</p>`],
      ["Zašto je tačno", `
        <p>${code("EXISTS")} je uvek ili tačno ili netačno, nikad nepoznato. Narudžbina sa ${concept("null-u-sql", "NULL")} u ${code("customerId")} ne zadovoljava ${code("o.customerId = c.id")} ni za jednog kupca, pa je podupit ne vraća. Ona prosto ne postoji za ovo pitanje, što je baš ono što treba.</p>
        <p>Kupac se javlja najviše jednom, jer se čita samo ${code("Customers")}. Podupit može samo da ga propusti ili odbije.</p>`],
      ["Ko je skup", `
        <p>Kod kupca koji jeste naručivao čitanje staje na prvom pogotku. Da bi se tvrdilo da narudžbine <i>nema</i>, mora da se pogleda svaka. Najviše se, dakle, radi za kupce koji ulaze u odgovor. Kad su gotovo svi neaktivni, bez indeksa je to skoro m · n čitanja.</p>`],
      ["Složenost", `
        <p><b>Sa indeksom</b> nad ${code("Orders.customerId")}: O(n log m), bez dodatne memorije. U SQLite-u je tada ovaj upit najjeftiniji od tri.</p>
        <p><b>Bez indeksa</b> odlučuje baza. SQLite za svakog kupca čita ${code("Orders")} redom, dakle O(m · n), kao u animaciji. MariaDB podupit sama pretvori u spisak koji se pravi jednom (${code("MATERIALIZED")}), pa je to isto što i treće rešenje. Novije verzije MySQL-a ga, koliko znamo, prevode u antispoj; to ovde nije provereno.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljena veza.</b> Bez ${code("WHERE o.customerId = c.id")} podupit pita „postoji li ikakva narudžbina“. Čim postoji jedna, niko ne prolazi.</li>
        <li><b>Pogrešna skraćenica.</b> ${code("WHERE o.customerId = o.id")} je ispravan SQL i poredi narudžbinu samu sa sobom. Kupac se i ne pominje, pa ili prođu svi ili niko.</li></ul>`],
      ["Kada je ovo dobar izbor", `
        <p>Skoro uvek kad indeks postoji. Uslov se lako i dopunjava: „nije naručio u poslednjih godinu dana“ je još jedan red u podupitu, a ostatak ostaje isti. Spaja se i po više kolona, što spisak iza ${code("IN")} ne može u svakoj bazi.</p>`],
    ],
    frames(input) {
      const { C, O, idle } = dataOf(input), m = O.length;
      if (!C.length) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "SELECT c.name" : "FROM Customers AS c"] }));
      const told = {}, once = (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; };
      const f = [{ read: 0, passed: [], upTo: 0, hl: ["FROM Customers AS c"], say: `Čita se samo ${code("Customers")}. Za svakog kupca se postavi jedno pitanje sa odgovorom da ili ne. Pretpostavka je da indeksa nema, pa se ${code("Orders")} čita redom.` }], passed = [];
      let read = 0;
      C.forEach((c, i) => {
        const hit = O.findIndex((o) => o.customer === c.id), seen = hit < 0 ? m : hit + 1, skipped = O.slice(0, seen).some((o) => o.customer === null);
        read += seen;
        if (hit < 0) passed.push(c);
        // Napomena o NULL-u ide jednom, pre ishoda, jer se na taj red naiđe pre pogotka.
        const gap = skipped ? once("null", ` poređenje ${code(`NULL = ${c.id}`)} je nepoznato, dakle nije pogodak, i čita se dalje. Zatim:`, "") : "";
        const say = hit >= 0 ? (seen < m ? once("stop", `${who(c)}:${gap} narudžbina ${O[hit].id} pripada baš ovom kupcu, i tu se staje. Ostale se ne čitaju, jer za „postoji“ je dovoljna jedna. Red ne prolazi.`, `${who(c)}: pogodak na ${seen}. mestu, red ne prolazi.`) : `${who(c)}: pogodak je tek u poslednjoj narudžbini, ${O[hit].id}. Red ne prolazi.`)
          : m ? once("all", `${who(c)}:${gap} pročitano je svih ${m}, i nijedna ne pripada ovom kupcu. Tek sada sme da se kaže da ne postoji, i red prolazi.`, `${who(c)}: opet svih ${m}, bez pogotka. Red prolazi.`) : `${who(c)}: ${code("Orders")} je prazna, pa odmah prolazi.`;
        f.push({ cur: c, i, hit, seen, read, passed: [...passed], upTo: i + 1, hl: [hit < 0 ? "WHERE NOT EXISTS (" : "WHERE o.customerId = c.id"], say });
      });
      f.push({ read, passed: [...passed], upTo: C.length, done: true, answer: asRows(idle), hl: ["SELECT c.name"], say: `${idle.length ? `Prošli su: ${names(idle)}.` : "Niko nije prošao, pa je rezultat prazan."} Bez indeksa je iz ${code("Orders")} pročitano ${rowsWord(read)}, a tabela ih ima ${m}. Sa indeksom bi to bilo ${C.length} ${noun(C.length, "kratka pretraga", "kratke pretrage", "kratkih pretraga")}.` });
      return f;
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f, input);
      const { C, O, idle } = dataOf(input);
      const m = customers(C, ({ c }, k, i) => (f.done ? (idle.includes(c) ? "found" : "dim") : c === f.cur ? "active" : i < f.upTo ? "seen" : "idle"));
      m.push(...orders(O, 230, (_, k, j) => (f.cur ? (j === f.hit ? "found" : j < f.seen ? "compare" : "dim") : "idle")));
      if (f.cur) for (let j = 0; j < f.seen; j++) m.push(mark.link(`s${j}`, 116, midY(f.i), 227, midY(j), { state: j === f.hit ? "found" : "compare" }));
      m.push(...diagram.box("n", { x: 400, y: 64, w: 210, h: 56 }, String(f.read), { lines: ["pročitano redova iz Orders"], size: 18, state: f.done ? "compare" : "idle" }));
      if (f.cur) m.push(...diagram.box("a", { x: 400, y: 136, w: 210, h: 56 }, f.hit < 0 ? "ne postoji" : "postoji", { lines: [f.hit < 0 ? "kupac prolazi" : "kupac ne prolazi"], size: 16, state: f.hit < 0 ? "found" : "compare" }));
      m.push(...output(f.passed).map((x) => (f.done || x.type !== "cell" ? x : { ...x, state: "seen" })));
      return m;
    },
  };

  // ---------- 3. NOT IN ----------
  const notIn = {
    id: "ne_u_listi", tab: "3. NOT IN", name: "NOT IN bez NULL-a", file: "not_in", best: true, technique: ["Subquery", "NULL in SQL"],
    title: "Jednom napravi spisak onih koji su naručili", height: 264, time: "O(m + n)", space: "O(m)",
    lead: "Podupit ne zavisi od kupca, pa se spisak pravi samo jednom. Zatim se za svakog kupca proveri da li je na njemu. Uslov u podupitu je obavezan: jedan <code>NULL</code> bi ispraznio rezultat.",
    pro: "Orders se čita jednom, i bez indeksa; ponovljeni kupci se u spisku stope u jednog", con: "Ko izostavi <code>IS NOT NULL</code> dobije prazan rezultat čim se pojavi narudžbina bez kupca",
    why: [["Prednost", "Jedini od tri koji ni u jednoj od dve proverene baze, i bez indeksa, ne poredi svakog kupca sa svakom narudžbinom."], ["Mana", "Ispravnost zavisi od reda koji lako izgleda suvišno."]],
    article: [
      ["Ideja", `
        <p>Oduzimanje iz prve scene, doslovno: spisak brojeva koji su naručivali, pa svi kupci čiji broj nije na njemu. Pošto podupit ne pominje kupca, ima samo jednu vrednost i računa se jednom. U programu bi to bio skup, i provera pripadnosti za svakog kupca.</p>`],
      ["Zašto jedan NULL isprazni sve", `
        <p>${code("2 NOT IN (3, 1, NULL)")} se čita kao ${code("2 &lt;&gt; 3 AND 2 &lt;&gt; 1 AND 2 &lt;&gt; NULL")}. Prva dva su tačna, a treći je ${concept("null-u-sql", "nepoznat")}, jer ne znamo koja je to vrednost. Možda je baš 2. Tačno i nepoznato daje nepoznato, pa red ne prolazi.</p>
        <p>Kupac koji <i>jeste</i> na spisku takođe ne prolazi, jer je za njega jedan deo netačan. Tako ne prolazi niko. Nema greške ni upozorenja, samo prazna tabela, a ona ume da izgleda kao lepa vest: svi kupci su naručivali.</p>`],
      ["Zašto je sa uslovom tačno", `
        <p>${code("WHERE customerId IS NOT NULL")} izbacuje samo narudžbine koje nisu ničije, pa se time ne gubi nijedan kupac. Na spisku ostaju poznate vrednosti, i svako poređenje ima odgovor. Sa leve strane je ${code("Customers.id")}, ključ, pa ni ona ne može da bude ${code("NULL")}.</p>
        <p>Prazan spisak nije problem: ${code("NOT IN")} nad praznim spiskom je tačno za svakoga, pa prolaze svi kupci. To je i tačan odgovor.</p>`],
      ["Složenost", `
        <p>Jedan prolaz kroz ${code("Orders")} napravi skup, a jedan kroz ${code("Customers")} ga pita. Sa heš tabelom je to O(m + n), uz memoriju za različite kupce koji su naručivali, najviše O(m).</p>
        <p>Provereno: SQLite spisak pravi jednom (${code("LIST SUBQUERY")}, u uređenom stablu, pa uz dodatni log m), a MariaDB isto (${code("MATERIALIZED")}). Nijednoj za to ne treba indeks nad ${code("customerId")}.</p>`],
      ["Zamke", `
        <ul><li><b>„Kod nas ta kolona nema NULL.“</b> Dok neko ne uvede naručivanje bez naloga. Upit se tada ne pokvari glasno, nego ćutke vrati nulu redova. Uslov ostavi i kad izgleda suvišan, osim ako je kolona proglašena za ${code("NOT NULL")}.</li>
        <li><b>${code("IN")} nema istu zamku.</b> ${code("3 IN (3, NULL)")} je tačno, a ${code("2 IN (3, NULL)")} nepoznato, pa red ne prolazi, kao što i treba. Nezgodna je samo negacija.</li>
        <li><b>Pogrešna kolona.</b> ${code("SELECT id FROM Orders")} vraća brojeve narudžbina. Upit radi i daje besmislicu, jer su i to mali celi brojevi.</li></ul>`],
      ["Kada radije NOT EXISTS", `
        <p>Kad indeks nad ${code("customerId")} postoji, a u stvarnoj bazi obično postoji, ${code("NOT EXISTS")} je u SQLite-u jeftiniji, a nema ni zamku sa ${code("NULL")}. Takođe kad se poredi po više kolona. Ovde je ${code("NOT IN")} izabran zato što indeks zadatak ne obećava.</p>`],
    ],
    frames(input) {
      const { C, O, idle, guests, known } = dataOf(input);
      if (!C.length) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "SELECT name" : "FROM Customers"] }));
      const raw = [...new Set(O.map((o) => o.customer))], told = {}, once = (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; };
      const text = (v) => (v === null ? "NULL" : String(v)), victim = idle[0], inside = C.find((c) => !idle.includes(c));
      const f = [
        { list: [], upTo: 0, hl: ["FROM Orders"], say: `Prvo se izvrši podupit. U njemu se kupac nigde ne pominje, pa je dovoljan jedan prolaz kroz ${code("Orders")}, ma koliko kupaca bilo.` },
        { list: raw, upTo: 0, hl: ["SELECT customerId"], say: O.length ? `Na spisku ${noun(raw.length, "je", "su", "je")} ${raw.length === 1 ? "jedna vrednost" : `${raw.length} ${noun(raw.length, "vrednost", "različite vrednosti", "različitih vrednosti")}`}, od ${ordersWord(O.length)}. Ko je naručio više puta, na njemu je jednom, jer se pita samo „jeste ili nije“.${guests.length ? ` A tu je i ${code("NULL")}.` : ""}` : "Narudžbina nema, pa je spisak prazan. To je u redu: <code>NOT IN</code> nad praznim spiskom je tačno za svakoga." },
      ];
      if (!O.length) f[1].note = true;
      if (guests.length) f.push({ list: raw, trap: true, upTo: C.length, hl: ["WHERE id NOT IN ("], say: `Šta bi bilo sa ${code("NULL")}-om na spisku? ${victim ? `Za kupca ${who(victim)}: ${raw.map((v) => code(`${victim.id} &lt;&gt; ${text(v)}`)).join(" i ")}. Deo sa ${code("NULL")}-om nije ni tačan ni netačan, pa nije ni ceo uslov. ` : ""}${inside ? `${who(inside)} ionako jeste na spisku. ` : ""}Ne prolazi <b>niko</b>, i rezultat je prazan bez ikakve poruke.` });
      f.push({ list: known, guard: true, upTo: 0, hl: ["WHERE customerId IS NOT NULL"], say: guests.length ? `Zato podupit izostavlja narudžbine bez kupca. One ionako ne govore ni o kome, pa se ništa ne gubi. ${known.length ? "Sada je na spisku sve poznato." : "Spisak je sada prazan."}` : `Uslov ${code("IS NOT NULL")} ovde ništa ne izbacuje. Ipak stoji, jer bi jedna jedina narudžbina bez kupca ispraznila rezultat.` });
      const passed = [];
      C.forEach((c, i) => {
        const on = known.includes(c.id);
        if (!on) passed.push(c);
        const say = on ? once("on", `${who(c)}, broj ${c.id}: na spisku je, pa ${code("NOT IN")} nije tačno. Dovoljan je jedan pogled u skup, bez čitanja narudžbina.`, `${who(c)}: broj ${c.id} je na spisku, ne prolazi.`) : once("off", `${who(c)}, broj ${c.id}: nije na spisku. Sve vrednosti su poznate, pa je „nije“ siguran odgovor, i red prolazi.`, `${who(c)}: ni broja ${c.id} nema na spisku, prolazi.`);
        f.push({ list: known, i, cur: c, on, upTo: i + 1, passed: [...passed], hl: ["WHERE id NOT IN ("], say });
      });
      f.push({ list: known, upTo: C.length, passed, done: true, answer: asRows(idle), hl: ["SELECT name"], say: `${idle.length ? `Rezultat: ${names(idle)}.` : "Svi su na spisku, pa je rezultat prazan, i ovog puta s pravom."} ${code("Orders")} je pročitana jednom, ${rowsWord(O.length)}, i bez indeksa.` });
      return f;
    },
    draw(f, input) {
      if (f.blank) return drawEmpty(f, input);
      const { C, O, idle, known } = dataOf(input), fresh = !f.cur && !f.done && !f.trap;
      const m = orders(O, LEFT, ({ o }) => (f.guard ? (o.customer === null ? "compare" : "seen") : fresh ? "active" : "dim"));
      m.push(...grid("l", 172, "spisak", [["customerId", 90]], f.list.map((v) => ({ id: v ?? "null", raw: v, v: [v] })), ({ raw }) => (raw === null ? "compare" : f.cur ? (raw === f.cur.id ? "found" : "seen") : fresh ? "active" : "seen")));
      if (f.note) m.push(mark.text("note", 172, midY(0) + 5, "(prazan)", { size: 13 }));
      m.push(...customers(C, ({ c }, k, i) => (f.done ? (idle.includes(c) ? "found" : "dim") : c === f.cur ? "active" : f.cur && i < f.upTo ? "seen" : "idle"), 320));
      const verdict = (c) => (known.includes(c.id) ? "netačno" : f.trap ? "nepoznato" : "tačno");
      if (f.trap || f.cur || f.done) m.push(...grid("v", 444, "id NOT IN (spisak)", [["ishod", 100]], C.map((c, i) => ({ id: c.id, c, v: [i < f.upTo ? verdict(c) : undefined] })), ({ c }) => (f.trap ? (known.includes(c.id) ? "dim" : "compare") : f.done ? (idle.includes(c) ? "found" : "dim") : c === f.cur ? (f.on ? "compare" : "found") : "seen")));
      if (f.cur && f.on) m.push(mark.link("look", 317, midY(f.i), 261, midY(f.list.indexOf(f.cur.id)), { arrow: true, state: "found" }));
      if (f.trap) m.push(...output([]));
      if (f.passed) m.push(...output(f.passed).map((x) => (f.done || x.type !== "cell" ? x : { ...x, state: "seen" })));
      return m;
    },
  };

  LC.start({
    number: 183, title: "Customers Who Never Order", difficulty: "Lako", url: "https://leetcode.com/problems/customers-who-never-order/", strict: true,
    meta: {
      date: "2026-12-19",
      card: "uparivanje-po-kljucu",
      summary: "Kupci bez ijedne narudžbine. Odsustvo se nigde ne zapisuje, pa se do njega dolazi oduzimanjem.",
      topics: ["Databases"],
      techniques: ["NULL in SQL", "Subquery", "Table join"],
      structures: ["Relational table"],
      rust: [],
    },
    input: {
      fields: [{ id: "tabele", label: "tabele", size: 70 }],
      presets: [
        { label: "Narudžbina bez kupca (NULL)", values: { tabele: "Customers: 1 Ana | 2 Bob | 3 Vera | 4 Mila ; Orders: 1 3 | 2 null | 3 1 | 4 3" } },
        { label: "Primer iz zadatka", values: { tabele: "Customers: 1 Joe | 2 Henry | 3 Sam | 4 Max ; Orders: 1 3 | 2 1" } },
        { label: "Svi su naručili", values: { tabele: "Customers: 1 Ana | 2 Bob ; Orders: 1 2 | 2 1 | 3 2" } },
        { label: "Dve Ane, jedna naručila", values: { tabele: "Customers: 1 Ana | 2 Ana | 3 Bob ; Orders: 1 1 | 2 3" } },
        { label: "Nema narudžbina", values: { tabele: "Customers: 1 Ana | 2 Bob ; Orders:" } },
        { label: "Samo narudžbine bez kupca", values: { tabele: "Customers: 1 Ana | 2 Bob ; Orders: 1 null | 2 null" } },
        { label: "Nema kupaca", values: { tabele: "Customers: ; Orders: 1 3" } },
      ],
      parse({ tabele }) {
        const tables = sql.parse(tabele, schema), { Customers, Orders } = tables;
        if (Customers.length > 5 || Orders.length > 6) throw new Error("Za prikaz najviše 5 kupaca i 6 narudžbina.");
        if (Customers.flat().includes(null) || Orders.some((o) => o[0] === null)) throw new Error("Samo customerId u tabeli Orders sme da bude null.");
        if ([...Customers.map((c) => c[0]), ...Orders.flat()].some((v) => v !== null && (v < 1 || v > 999))) throw new Error("Brojevi su od 1 do 999.");
        if (Customers.some((c) => c[1].length > 7)) throw new Error("Ime može da ima najviše 7 znakova.");
        for (const t of [Customers, Orders]) if (new Set(t.map((r) => r[0])).size < t.length) throw new Error("id je ključ tabele, pa ne sme da se ponovi.");
        return { tables };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)], holes = rnd() < 0.5;
        const Customers = [1, 2, 3, 4, 5].slice(0, Math.floor(rnd() * 6)).map((id) => [id, pick(["Ana", "Bob", "Mila", "Vera"])]).sort(() => rnd() - 0.5);
        // Broj 9 namerno nije ničiji: narudžbina kupca kog u tabeli nema.
        return { tables: { Customers, Orders: Array.from({ length: Math.floor(rnd() * 7) }, (_, i) => [i + 1, holes && rnd() < 0.3 ? null : pick([1, 2, 3, 4, 5, 9])]) } };
      },
      // Nezavisno od scena: skup brojeva koji se pominju. Redosled nije propisan, pa se porede uređeni spiskovi.
      valid({ tables }, answer) {
        const used = new Set(tables.Orders.map((o) => o[1]));
        const want = tables.Customers.filter(([id]) => !used.has(id)).map(([, name]) => name);
        return want.sort().join() === answer.map((r) => r.Customers).sort().join();
      },
    },
    sql: { tables: schema, ordered: false },
    scenes: [task, join, exists, notIn],
    compare: {
      verdictTitle: "Izabrano: NOT IN, uz IS NOT NULL",
      verdict: () => `<p>Sva tri upita su tačna, i sa narudžbinama bez kupca. Zadatak ne obećava indeks nad ${code("customerId")}, pa odlučuje šta se dešava bez njega. Spisak iza ${code("NOT IN")} se tada pravi jednom i u SQLite-u i u MariaDB-u. Svaki od ostala dva u po jednoj od te dve baze poredi, u najgorem slučaju, svakog kupca sa svakom narudžbinom.</p>
        <ul><li><b>Prema NOT EXISTS:</b> 2.000 kupaca i 2.000 narudžbina bez indeksa su u SQLite-u 36.010 prema 10.021.006 koraka virtuelne mašine. To je količina posla, a ne vreme.</li>
        <li><b>Prema LEFT JOIN:</b> 36.010 prema 45.009 koraka u SQLite-u; u MariaDB-u bez indeksa spoj je petlja u petlji.</li>
        <li><b>Gde izabrano gubi:</b> sa indeksom je ${code("NOT EXISTS")} jeftiniji, 22.006 prema 32.012 koraka. U bazi gde je ${code("customerId")} indeksiran, uzmi njega.</li>
        <li><b>I gde još:</b> ako neko obriše ${code("IS NOT NULL")}, rezultat ćutke postane prazan. Ostala dva takvu tačku nemaju.</li>
        <li><b>Vreme nije mereno.</b></li></ul>`,
      article: [
        ["Razlike na jednom mestu", `
          <table><thead><tr><th></th><th>LEFT JOIN i IS NULL</th><th>NOT EXISTS</th><th>NOT IN</th></tr></thead><tbody>
          <tr><td>narudžbina bez kupca</td><td>ne smeta</td><td>ne smeta</td><td>bez ${code("IS NOT NULL")} isprazni rezultat</td></tr>
          <tr><td>kupac sa 1.000 narudžbina</td><td>1.000 redova, pa svi odbačeni</td><td>staje na prvoj</td><td>jedan broj na spisku</td></tr>
          <tr><td>nema nijedne narudžbine</td><td>svi kupci</td><td>svi kupci</td><td>svi kupci</td></tr>
          <tr><td>poređenje po dve kolone</td><td>da</td><td>da</td><td>ne u svakoj bazi</td></tr>
          <tr><td>koliko se puta računa podupit</td><td>nema ga</td><td>po jednom za kupca</td><td>jednom</td></tr></tbody></table>
          <p>U drugom redu je reč o značenju spoja. MariaDB to ume da skrati i stane na prvom paru, što u planu piše kao ${code("Not exists")}.</p>`],
        ["Koliko posla u SQLite-u", `
          <p>SQLite 3.40, 2.000 kupaca i 2.000 narudžbina. Broje se koraci virtuelne mašine (${code(".stats vmstep")}), a ne vreme.</p>
          <table><thead><tr><th>podaci</th><th>indeks nad ${code("customerId")}</th><th>LEFT JOIN</th><th>NOT EXISTS</th><th>NOT IN</th></tr></thead><tbody>
          <tr><td>1.000 kupaca po dve narudžbine</td><td>ne</td><td>45.009</td><td>10.021.006</td><td>36.010</td></tr>
          <tr><td>1.000 kupaca po dve narudžbine</td><td>da</td><td>29.006</td><td>22.006</td><td>32.012</td></tr>
          <tr><td>sve narudžbine od jednog kupca</td><td>ne</td><td>52.002</td><td>16.012.009</td><td>38.008</td></tr>
          <tr><td>sve narudžbine od jednog kupca</td><td>da</td><td>37.997</td><td>22.006</td><td>34.010</td></tr></tbody></table>`],
        ["Šta bira baza, bez indeksa", `
          <table><thead><tr><th></th><th>SQLite 3.40</th><th>MariaDB 10.11</th></tr></thead><tbody>
          <tr><td>LEFT JOIN i IS NULL</td><td>privremeni indeks</td><td>petlja u petlji (BNL)</td></tr>
          <tr><td>NOT EXISTS</td><td>čitanje Orders za svakog kupca</td><td>spisak, jednom</td></tr>
          <tr><td>NOT IN, uz IS NOT NULL</td><td>spisak, jednom</td><td>spisak, jednom</td></tr></tbody></table>
          <p>Ovo su podrazumevana podešavanja i 2.000 redova. LeetCode koristi MySQL, a on ovde nije pušten; plan tamo može da bude drugačiji.</p>`],
        ["Iz stvarnog sveta", `
          <p>Isti oblik imaju: proizvodi koji nikad nisu prodati, korisnici koji nisu potvrdili adresu, fajlovi na disku za koje u bazi nema zapisa, fakture bez uplate. Svuda važi isto: polazi se od tabele koja zna za sve, a ne od one koja beleži događaje.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>${code("EXCEPT")}.</b> ${code("SELECT id FROM Customers EXCEPT SELECT customerId FROM Orders")} je pravo oduzimanje skupova, i ${code("NULL")} mu ne smeta. Ali daje brojeve, a ne imena, pa treba još jedan spoj. U MySQL-u postoji tek od 8.0.31.</li>
          <li><b>${code("COUNT")} i ${code("HAVING COUNT(o.id) = 0")}</b> posle ${code("LEFT JOIN")}. Prebroji sve narudžbine svakog kupca da bi saznao je li broj nula.</li>
          <li><b>${code("NOT IN")} bez ${code("IS NOT NULL")}.</b> Najkraći oblik, i najčešće viđen. Na početnom primeru u SQLite-u i u MariaDB-u vraća nula redova umesto dva.</li></ul>`],
      ],
    },
  });
})();
