// LinkedList in memory: po jedan blok za svaki član. Blokovi nose broj po redu traženja, da se vidi kad raspored i lista krenu različitim putem.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars: vars.flat() });
  const ON = { state: "active" }, FREED = { freed: true }, add = (xs) => xs.reduce((a, b) => a + b, 0), upto = (n) => Array.from({ length: n }, (_, i) => i);
  const shown = (xs) => `[${xs.join(", ")}]`;

  /** Lista na stack-u: dve adrese i broj članova. `order` su brojevi blokova, redom kojim su povezani. */
  const list = (name, order, o = {}) => [
    v(`${name}.head`, order.length ? "Some(adresa)" : "None", order.length ? { to: `n${order[0]}`, ...o } : o),
    v(`${name}.tail`, order.length ? "Some(adresa)" : "None", order.length ? { to: `n${order.at(-1)}`, borrow: true, ...o } : o),
    v(`${name}.len`, order.length, { size: 8, ...o }),
  ];
  /** Svi čvorovi, redom kojim su traženi; `orders` su liste u kojima su sada. `on` je stanje po broju bloka. */
  const nodes = (vals, orders, on = {}) => vals.map((x, i) => {
    const order = orders.find((q) => q.includes(i)), at = order.indexOf(i), prev = order[at - 1], next = order[at + 1], who = (k) => (k === undefined ? "nema" : `blok ${k + 1}`);
    return { id: `n${i}`, title: `blok ${i + 1}, 24 bajta`, text: `prev: ${who(prev)}, broj ${x}, next: ${who(next)}`,
      to: [next, prev].filter((k) => k !== undefined).map((k) => `n${k}`), weak: prev === undefined ? [] : [`n${prev}`], ...(on[i] ? { state: on[i] } : {}) };
  });
  const gone = (vals) => nodes(vals, [upto(vals.length)]).map((b) => ({ ...b, to: undefined, ...FREED }));
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const NUM = "pub fn run(values: &[i32]) -> i32 {", TEXT = "pub fn run(values: &[i32]) -> String {";
  const st = (stack, heap, count, hl, say, o) => ({ stack, heap, count, hl: [hl].flat(), say, ...o });

  const inOrder = {
    id: "redom", tab: "1. Blok po članu", name: "LinkedList, punjena redom", file: "in_order", title: "Gde je sledeći, piše tek u ovom", ...pic(290),
    lead: "Na stack-u je lista od tri reči, a svaki član ima svoj blok na heap-u. U bloku je broj, i uz njega dve adrese: prethodni i sledeći.",
    pro: "<code>push_back</code> nikad ne pomera stare članove", con: "24 bajta i jedno traženje memorije za svaki broj od 4 bajta",
    article: [
      ["Šta je u jednom bloku", `<p>Čvor iz standardne biblioteke ima tri polja: <code>next</code>, <code>prev</code> i <code>element</code>. Dve adrese su 16 bajtova, <code>i32</code> je 4, a još 4 su prazna zbog poravnanja. Ukupno 24, od čega je podatak šestina. Za <code>u64</code> je čvor isto 24 bajta, samo bez praznine. Test <code>one_block_per_member</code> broji i zahteve i bajtove.</p><p>Alokator uz svaki blok obično vodi i svoje podatke, pa je stvarni trošak veći. To ovde nije brojano.</p>`],
      ["Zašto se hodanje ne može preskočiti", `<p>Mesto trećeg člana ne može da se izračuna: piše u drugom, a mesto drugog piše u prvom. Zato <code>LinkedList</code> nema uglaste zagrade, i <code>list[1]</code> je greška E0608. Isto ograničenje važi i za procesor: dok čvor ne stigne iz memorije, adresa sledećeg se ne zna. Dok blokovi stoje jedan za drugim, keš to ublaži, jer uz jedan čvor stigne i komad sledećeg. Kad su razbacani, čeka se na svaki.</p>`],
      ["Ko je vlasnik čvorova", `<p>U lancu od <code>Box</code>-ova svaki čvor je vlasnik sledećeg. Ovde to ne može, jer na isti čvor pokazuju dvojica, prethodni i sledeći. Zato je vlasnik svih čvorova sama lista, a adrese u njima su obične adrese koje biblioteka održava unutar <code>unsafe</code> koda.</p><p>Iz toga sledi i jedna lepa posledica: lista čvorove oslobađa petljom, jedan po jedan, pa ni milion članova ne prepuni stack (test <code>long_list_drops_on_a_small_stack</code>). Kako to izgleda kad se lanac pravi ručno: <a href="../box_list/index.html">Box and linked nodes</a>.</p>`],
      ["Kako čitati sliku", `<p>Puna strelica ide unapred: od <code>head</code>, pa preko <code>next</code>. Isprekidana ide unazad: <code>tail</code> i <code>prev</code>. Blokovi su označeni redom kojim su traženi, a crtež ne kaže da u memoriji zaista stoje jedan do drugog. O tome odlučuje alokator.</p>`],
    ],
    frames({ values: a }) {
      const n = a.length, all = upto(n), f = [
        st([run()], [], [0, 0], NUM, `Brojeva je ${code(n)}, po 4 bajta. Koliko će memorije zauzeti kad su u listi?`),
        st([run(list("list", [], ON))], [], [0, 0], "LinkedList::new();", `Prazna lista su dva ${code("None")} i nula. Na heap-u nema ničega.`)];
      a.forEach((x, i) => f.push(st([run(list("list", all.slice(0, i + 1), ON))], nodes(a.slice(0, i + 1), [all.slice(0, i + 1)], { [i]: "active", ...(i ? { [i - 1]: "compare" } : {}) }), [i + 1, 0], "list.push_back(x);",
        i === 0 ? `Za ${code(x)} se traži blok od 24 bajta. I ${code("head")} i ${code("tail")} pokazuju na njega, jer je jedini.` : i === 1 ? `Nov broj, nov blok. Preko ${code("tail")} se odmah nalazi poslednji član i u njega se upiše ko je sledeći. Prethodni blok <b>nije pomeren</b>, samo mu je promenjena jedna adresa.` : `Opet nov blok, i opet se menja samo dosadašnji poslednji.`)));
      let sum = 0;
      a.forEach((x, i) => {
        sum += x;
        f.push(st([run(list("list", all), v("sum", sum, ON), v("x", "adresa", { to: `n${i}`, borrow: true, ...ON }))], nodes(a, [all], { [i]: "found" }), [n, 0], "sum += x;",
          i === 0 ? `Obilazak kreće od ${code("head")}. Tek kad se blok 1 pročita, zna se gde je blok ${code(2)}.` : i === n - 1 ? `Poslednji: ${code("next")} je prazan, i tu se staje. Skokova iz bloka u blok: ${code(n - 1)}.` : `Adresa iz prethodnog bloka vodi ovamo. Zbir je ${code(sum)}, a za dalje opet treba ${code("next")}.`));
      });
      f.push(st([], gone(a), [n, n], NUM, `Brojevi zauzimaju ${code(4 * n)} bajtova, a blokovi za njih ${code(24 * n)}. Memorija je tražena po jednom za svaki broj, i isto toliko puta se vraća.`, { answer: String(sum) }));
      return f;
    },
  };

  const contiguous = {
    id: "vec", tab: "2. Isto u Vec-u", name: "Vec", file: "contiguous", title: "Gde je sledeći, izračuna se", ...pic(240),
    lead: "Isti brojevi i isti zbir. Adresa sledećeg ne piše nigde, jer nema potrebe: uvek je četiri bajta dalje.",
    pro: "Jedan blok, bez ijedne adrese u njemu", con: "Umetanje u sredinu pomera sve iza, a rast ponekad seli ceo blok",
    article: [
      ["Šta tačno nedostaje", `<p>Nema <code>prev</code> i <code>next</code>. Redosled članova je isti kao redosled u memoriji, pa ga ne treba zapisivati. Zato za isti posao treba jedan zahtev za memoriju, a ne po jedan za svaki broj.</p>`],
      ["Dve stvari pomažu procesoru", `<ul><li>Iz memorije stiže cela keš linija. Na ovom računaru je 64 bajta, i u nju staje 16 brojeva tipa <code>i32</code>. Kako to izgleda, pokazuje <a href="../cache_lines/index.html">Cache lines</a>.</li><li>Sabiranje ne čeka adresu. Prevodilac zato sme da sabira po nekoliko brojeva odjednom, što kod liste ne može.</li></ul><p>Razlika u tabu „Pravila“ dolazi od oba zajedno, i ovde nisu razdvojena.</p>`],
      ["Šta Vec ne obećava", `<p>Da će član ostati na istoj adresi. Kad se niz napuni, seli se ceo: <a href="../vec_growth/index.html">Vec growth and reallocation</a>. Kod liste preseljenja nema. To je stvarna razlika, ali ređe važna nego što deluje, jer je obično dovoljno da se zapamti redni broj.</p>`],
    ],
    frames({ values: a }) {
      const n = a.length, vec = (o) => v("v", `ptr, len ${n}, cap ${n}`, { to: "h", ...o }), block = (on, o) => [{ id: "h", title: `jedan blok, ${4 * n} bajtova`, cells: a, on, ...o }], f = [
        st([run()], [], [0, 0], NUM, `Isto pitanje, isti brojevi. Koliko memorije treba kad stoje jedan do drugog?`),
        st([run(vec(ON))], block({}), [1, 0], "let v = values.to_vec();", `Jedan zahtev, tačno ${code(4 * n)} bajtova. U bloku su samo brojevi.`)];
      let sum = 0;
      a.forEach((x, i) => { sum += x; f.push(st([run(vec(), v("sum", sum, ON), v("x", "adresa", { to: "h", off: 4 * i, borrow: true, ...ON }))], block({ [i]: "active" }), [1, 0], "sum += x;",
        i === 0 ? `Prvi broj je na početku bloka. Mesto <b>svakog</b> sledećeg se već zna, i pre nego što je ovaj pročitan.` : i === n - 1 ? `Poslednji. Iz bloka se nijednom nije izašlo.` : `Četiri bajta dalje. Zbir je ${code(sum)}.`)); });
      f.push(st([], block(undefined, FREED), [1, 1], NUM, `Isti zbir. Tražen je jedan blok od ${code(4 * n)} bajtova, a lista je tražila blokova: ${code(n)}, ukupno ${code(24 * n)} bajtova.`, { answer: String(sum) }));
      return f;
    },
  };

  const middle = {
    id: "sredina", tab: "3. Umetanje u sredinu", name: "Lista posle mnogo umetanja", file: "middle", number: false, title: "Prevezivanje je jeftino, a do mesta treba doći", ...pic(350),
    lead: "Lista je poznata po tome da umetanje ne pomera nikoga. To je tačno. Ali do sredine se stiže samo hodanjem, a nov blok ne stoji između suseda.",
    pro: "Jedan nov blok, i nijedan stari član se ne pomera", con: "Do mesta se hoda, a posle mnogo umetanja obilazak skače po memoriji",
    article: [
      ["Pola istine o umetanju", `<p>Rečenica „u listu se umeće u O(1)“ važi samo kad se već stoji na pravom mestu. Kad je poznat samo redni broj, put do njega raste sa dužinom liste. <code>split_off</code> bar kreće od bližeg kraja, pa u najgorem slučaju pređe polovinu.</p>`],
      ["Zašto ovako zaobilazno", `<p>Za rad usred liste postoje kursori, <code>cursor_front_mut</code> i slični, ali u izdanju 1.91 još nisu stabilni: prevodilac javlja E0658. Do tada se umeće ovako: preseci, dodaj na kraj prvog dela, spoji. Presecanje i spajanje ne traže memoriju, pa ceo postupak traži samo jedan blok (test <code>middle_moves_nobody</code>).</p>`],
      ["Šta bi radio Vec", `<p><code>v.insert(i, 0)</code> pomeri sve iza mesta <code>i</code> za jedno polje: <a href="../vec_insert_remove/index.html">Vec insert and remove</a>. I to raste sa dužinom. Pitanje je zato koja od dva puta duža radnja ide brže, hodanje kroz čvorove ili pomeranje celog komada. Odgovor je izmeren, u tabu „Pravila“.</p>`],
      ["Šta umetanje ostavi za sobom", `<p>Na slici je najnoviji blok poslednji tražen, a u listi stoji u sredini. Obilazak zato ode do njega, pa se vrati. Posle mnogo takvih umetanja redosled u listi i redosled u memoriji nemaju više veze jedan sa drugim, i tada svaki korak može da znači čekanje na RAM.</p>`],
    ],
    frames({ values: a }) {
      const n = a.length, m = Math.floor(n / 2), all = upto(n), left = all.slice(0, m), right = all.slice(m), more = [...a, 0], after = [...left, n, ...right], out = [...a.slice(0, m), 0, ...a.slice(m)], CUT = "let mut rest = list.split_off(values.len() / 2);";
      return [
        st([run()], [], [0, 0], TEXT, `Treba ubaciti nulu tačno u sredinu, ispred člana sa rednim brojem ${code(m)}.`),
        st([run(list("list", all, ON))], nodes(a, [all]), [n, 0], "list.extend(values);", `Lista je napravljena kao u prvom programu, po jedan blok za svaki broj.`),
        st([run(list("list", all))], nodes(a, [all], { [m - 1]: "found" }), [n, 0], CUT, `Prvo mora da se nađe mesto reza. Biblioteka ne može da ga izračuna, nego ide od bližeg kraja, ovde od ${code("head")}. Koraka do poslednjeg člana prvog dela: ${code(m - 1)}. Ovde je to sitnica, a za milion članova ih je oko pola miliona.`),
        st([run(list("list", left, ON), list("rest", right, ON))], nodes(a, [left, right], { [m - 1]: "compare", [m]: "compare" }), [n, 0], CUT, `Rez: u dva susedna bloka se obriše po jedna adresa. Sada su to dve liste, a nijedan broj nije prepisan i nijedan blok nije tražen.`),
        st([run(list("list", [...left, n], ON), list("rest", right))], nodes(more, [[...left, n], right], { [n]: "active", [m - 1]: "compare" }), [n + 1, 0], "list.push_back(0);", `Nula dobija svoj blok i dolazi na kraj prvog dela. To je jedino traženje memorije u celom umetanju.`),
        st([run(list("list", after, ON), list("rest", [], ON))], nodes(more, [after], { [n]: "compare", [m]: "compare" }), [n + 1, 0], "list.append(&mut rest);", `Delovi se prevežu, a ${code("rest")} ostaje prazna. Prati ${code("next")}: posle bloka ${code(m)} ide se na ${code(n + 1)}, pa nazad na ${code(m + 1)}. <b>Red u listi više nije red u memoriji.</b>`),
        st([], gone(more), [n + 1, n + 1], TEXT, `Rezultat je ${code(shown(out))}. Nijedan stari član nije promenio mesto. Tekst rezultata pravi ${code("format!")}, i on nije nacrtan.`, { answer: shown(out) }),
      ];
    },
  };

  const joined = {
    id: "spajanje", tab: "4. Spajanje", name: "Spojena iz dve", file: "joined", number: false, title: "Dve liste postanu jedna, a niko se ne pomeri", ...pic(370),
    lead: "Brojevi se razvrstaju u dve liste, pa se spoje. Spajanje dira samo mesto gde se dodiruju, bilo da je u njima po dva člana ili po milion.",
    pro: "<code>append</code> ne prepisuje članove i ne traži memoriju", con: "Red u memoriji ostaje kakav je bio pre spajanja",
    article: [
      ["Šta se tačno promeni", `<p>Poslednji član prve liste dobije sledećeg, a prvi član druge dobije prethodnog. Uz to se promene <code>tail</code> i <code>len</code> prve liste, a druga postane prazna. Dokumentacija za <code>append</code> obećava O(1). Kad je prva lista prazna, dve liste samo zamene sadržaj.</p><p>Test <code>append_moves_nobody</code> proverava da spajanje ne traži memoriju i da je svaki od 900 članova na istoj adresi kao pre.</p>`],
      ["Zašto Vec ovo ne može", `<p>Njegovi članovi moraju da budu u jednom bloku, pa <code>a.append(&amp;mut b)</code> prepiše sve iz <code>b</code>, a ako u <code>a</code> nema mesta, preseli i ono što je već bilo u <code>a</code>.</p>`],
      ["Šta spajanje ne popravlja", `<p>Liste su rasle naizmenično, pa su i njihovi blokovi izmešani. Posle spajanja obilazak prve grupe preskače blokove druge, i obrnuto. U merenju je to kolona „Spojena iz dve“.</p>`],
      ["Kad ti treba samo ovakav raspored", `<p>Ako se podaci samo jednom razvrstaju, dva <code>Vec</code>-a spojena na kraju daju isti rezultat, a obilazak posle toga ide kroz jedan blok. Koliko to vredi, izračunato je u tabu „Pravila“.</p>`],
    ],
    frames({ values: a }) {
      const n = a.length, even = [], odd = [], EMPTY = ["let mut even = LinkedList::new();", "let mut odd = LinkedList::new();"];
      const f = [st([run()], [], [0, 0], TEXT, `Prvo treba da dođu parni, pa neparni. Koliko brojeva mora da se premesti?`), st([run(list("even", [], ON), list("odd", [], ON))], [], [0, 0], EMPTY, `Dve prazne liste. Obe su cele na stack-u.`)];
      a.forEach((x, i) => {
        const isEven = x % 2 === 0, mine = isEven ? even : odd;
        mine.push(i);
        f.push(st([run(list("even", even, isEven ? ON : {}), list("odd", odd, isEven ? {} : ON), v("list", isEven ? "&mut even" : "&mut odd", { size: 8 }))], nodes(a.slice(0, i + 1), [[...even], [...odd]], { [i]: "active" }), [i + 1, 0], "list.push_back(x);",
          `${code(x)} je ${isEven ? "paran" : "neparan"}, pa ide u ${code(isEven ? "even" : "odd")}. ${mine.length === 1 ? "Tamo je prvi." : mine.at(-1) - mine.at(-2) > 1 ? `Prethodni iz iste liste je u bloku ${code(mine.at(-2) + 1)}, a između su blokovi druge liste.` : `Prethodni iz iste liste je u bloku ${code(mine.at(-2) + 1)}.`}`));
      });
      const after = [...even, ...odd], both = even.length && odd.length, out = `${shown(after.map((i) => a[i]))}, odd: 0`;
      f.push(st([run(list("even", after, ON), list("odd", [], ON))], nodes(a, [after], both ? { [even.at(-1)]: "compare", [odd[0]]: "compare" } : {}), [n, 0], "even.append(&mut odd);",
        both ? `Promenjena je po jedna adresa u dva bloka: u ${code(even.at(-1) + 1)} i u ${code(odd[0] + 1)}. Nijedan broj nije prepisan i ništa nije traženo. Lista ${code("odd")} je ostala prazna.` : `Jedna od lista je prazna, pa nema šta da se prevezuje. Sve što postoji sada pripada listi ${code("even")}.`));
      f.push(st([], gone(a), [n, n], TEXT, `Rezultat je ${code(out)}. Premeštenih brojeva: ${code(0)}.`, { answer: out }));
      return f;
    },
  };

  LC.start({
    title: "LinkedList in memory", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Po jedan blok na heap-u za svaki član: obilazak, umetanje i spajanje na slici, uporedo sa Vec-om, i izmereno kada lista ipak vredi.",
    main: { param: "values", number: true, arg: ({ values }) => ({ name: "values", kind: "slice", length: values.length, lit: shown(values), shown: shown(values), value: shown(values) }) },
    input: {
      fields: [{ id: "values", label: "vrednosti", size: 12 }],
      presets: [{ label: "Četiri člana", values: { values: "3, 8, 5, 6" } }, { label: "Dva člana", values: { values: "7, 2" } }, { label: "Svi neparni", values: { values: "9, 1, 5" } }],
      parse({ values }) {
        const a = values.split(",").map((t) => t.trim()).filter(Boolean);
        if (a.length < 2 || a.length > 4 || !a.every((t) => /^\d{1,2}$/.test(t))) throw new Error("Od 2 do 4 broja, od 0 do 99, odvojena zarezom.");
        return { values: a.map(Number) };
      },
      random: (rnd) => ({ values: Array.from({ length: 2 + Math.floor(rnd() * 3) }, () => Math.floor(rnd() * 100)) }),
      valid: ({ values: a }, answer, { id }) => {
        const zero = [...a];
        zero.splice(Math.floor(a.length / 2), 0, 0);
        return answer === { redom: String(add(a)), vec: String(add(a)), sredina: shown(zero), spajanje: `${shown([...a.filter((x) => x % 2 === 0), ...a.filter((x) => x % 2)])}, odd: 0` }[id];
      },
    },
    scenes: [inOrder, contiguous, middle, joined],
    compare: {
      tab: "Pravila", nLabel: "broj članova", layouts: [["obilazak", "zbir svih članova"]], race: [100, 10000, 1000000],
      benchNote: "Trka i grafikon mere samo obilazak gotove strukture: isti zbir, četiri rasporeda. „Lista posle mnogo umetanja“ ima čvorove povezane nasumičnim redom, a „Spojena iz dve“ je punjena naizmenično. Medijana 15 krugova, <code>cargo run --release</code>, svako merenje u novom procesu, da raspored čvorova ne zavisi od prethodnog. Nanosekunde važe za ovaj računar; bitni su odnosi.",
      verdictTitle: "Vec, osim kad se veliki delovi spajaju a retko čitaju",
      verdict(bench, num) {
        const T = bench.obilazak, big = T.at(-1), r = (x) => num(Math.round(x * 10) / 10), t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`), size = (x) => `<td>${num(x.n)}</td>`;
        const parts = 100, joinVec = parts * big.append_vec, joinList = parts * big.append_list, vecAll = joinVec + big.contiguous, listAll = joinList + big.in_order, small = T.filter((x) => x.append_vec < x.append_list);
        return `<table><thead><tr><th>članova</th><th>obilazak: lista prema Vec-u</th><th>posle mnogo umetanja prema Vec-u</th></tr></thead><tbody>${T.map((x) => `<tr>${size(x)}<td>${r(x.in_order / x.contiguous)} ×</td><td>${r(x.middle / x.contiguous)} ×</td></tr>`).join("")}</tbody></table>
          <p><b>Umetanje u sredinu</b>, za koje se lista obično hvali: jedan broj u sredinu, pa isti napolje. Lista je punjena redom, što je za nju najbolji slučaj.</p>
          <table><thead><tr><th>članova</th><th>lista</th><th>Vec</th><th>lista prema Vec-u</th></tr></thead><tbody>${T.map((x) => `<tr>${size(x)}<td>${t(x.middle_list)}</td><td>${t(x.middle_vec)}</td><td>${r(x.middle_list / x.middle_vec)} ×</td></tr>`).join("")}</tbody></table>
          <p><b>Spajanje</b>: ukupno toliko članova, podeljeno na 100 jednakih delova. Vreme je za jedno spajanje.</p>
          <table><thead><tr><th>članova ukupno</th><th>lista</th><th>Vec</th></tr></thead><tbody>${T.map((x) => `<tr>${size(x)}<td>${t(x.append_list)}</td><td>${t(x.append_vec)}</td></tr>`).join("")}</tbody></table>
          <ul><li><b>Ovde lista dobija:</b> za ${num(big.n)} članova svih 100 spajanja traje ${t(joinList)}, a kod Vec-a ${t(joinVec)}.</li>
          ${small.length ? `<li><b>Mali delovi:</b> kad je ukupno članova ${small.map((x) => num(x.n)).join(" ili ")}, dakle po ${small.map((x) => num(x.n / parts)).join(" ili ")} u svakom delu, Vec spaja brže od liste. Prepisati nekoliko brojeva je jeftinije nego otići do dva čvora.</li>` : ""}
          <li><b>Ali računaj i čitanje:</b> spajanje i <i>jedan</i> obilazak posle njega su kod liste ${t(listAll)}, a kod Vec-a ${t(vecAll)}. ${listAll > vecAll ? "Već prvi obilazak pojede dobitak." : "Dobitak ostaje i posle jednog obilaska."} Pri tome je uzeta lista u najboljem rasporedu.</li></ul>`;
      },
      article: [
        ["Kada lista ipak vredi", `<ul><li>Veliki delovi se često presecaju i spajaju, a retko čitaju celi.</li><li>Nijedno dodavanje ne sme da povuče prepisivanje svih ranijih članova. Kod <code>Vec</code>-a se to povremeno desi, iako je u proseku jeftino.</li><li>Član ne sme da promeni adresu. To bezbedan kod retko može da iskoristi: pogled na član ne sme da dočeka <code>push_back</code> (E0502), iako bi adresa i dalje važila. Prevodilac gleda da <code>push_back</code> traži <code>&amp;mut</code>, a ne kako radi iznutra.</li></ul><p>Prva dva razloga navodi i dokumentacija modula <code>std::collections</code>, uz opomenu da listu uzme samo ko je sasvim siguran da mu baš ona treba.</p>`],
        ["Šta umesto nje", `<table><thead><tr><th>treba ti</th><th>uzmi</th></tr></thead><tbody><tr><td>niz koji raste na kraju</td><td><code>Vec</code></td></tr><tr><td>red, sa oba kraja</td><td><code>VecDeque</code></td></tr><tr><td>brisanje iz sredine kad se mesto već zna</td><td>čvorovi u <code>Vec</code>-u, povezani rednim brojevima</td></tr></tbody></table><p>Za poslednji red <code>std::collections::LinkedList</code> ni ne pomaže: ne ume da zapamti mesto na kome stoji član, pa ga obriše kasnije. Tako povezani čvorovi su osnova za <a href="../../data_structures/lru_cache/index.html">LRU cache</a>.</p>`],
        ["Šta merenje ne pokriva", `<p>Članovi su <code>i32</code>. Kad je član velik, čvor nosi srazmerno manje viška, a <code>Vec</code> pri umetanju pomera više bajtova, pa se odnos menja. To ovde nije mereno.</p>`],
        ["Povezane stranice", `<ul><li><a href="../box_list/index.html"><b>Box and linked nodes</b></a>: jednostruka lista napravljena ručno, i ko u njoj koga oslobađa.</li><li><a href="../cache_lines/index.html"><b>Cache lines</b></a>: zašto je važno šta stoji pored podatka koji se čita.</li><li><a href="../vec_insert_remove/index.html"><b>Vec insert and remove</b></a>: isto umetanje kad se članovi pomeraju.</li><li><a href="../vec_deque_ring/index.html"><b>VecDeque in memory</b></a>: oba kraja, a jedan blok.</li><li><a href="../allocator/index.html"><b>What the allocator does</b></a>: odakle stižu blokovi za čvorove.</li><li><a href="../../rust_patterns/arena_indices/index.html"><b>Arena indices</b></a>: redni broj umesto adrese.</li><li><a href="../../concepts/povezana-lista.html"><b>Linked list</b></a> i <a href="../../concepts/dvostruko-povezana-lista.html"><b>Doubly linked list</b></a>: kao pojmovi, sa zadacima.</li><li><a href="../cache_levels/index.html"><b>Cache levels</b></a>: koliko traje jedan skok kroz izmešane veze, za podatke od 8 KiB do 64 MiB.</li><li><a href="../index_links/index.html"><b>Indices instead of pointers</b></a>: šta donosi manji čvor, a šta to što su svi u jednom bloku.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/collections/struct.LinkedList.html" target="_blank" rel="noopener">LinkedList</a>, <a href="https://doc.rust-lang.org/std/collections/struct.LinkedList.html#method.append" target="_blank" rel="noopener">append</a>, <a href="https://doc.rust-lang.org/std/collections/struct.LinkedList.html#method.split_off" target="_blank" rel="noopener">split_off</a>, <a href="https://doc.rust-lang.org/std/collections/index.html#when-should-you-use-which-collection" target="_blank" rel="noopener">When Should You Use Which Collection?</a> i <a href="https://doc.rust-lang.org/error_codes/E0608.html" target="_blank" rel="noopener">E0608</a>.</p>`],
      ],
    },
  });
})();
