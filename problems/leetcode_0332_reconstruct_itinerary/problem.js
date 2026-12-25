// Reconstruct Itinerary: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const MAX_T = 9, MAX_C = 6, START = "JFK";
  const cards = (n) => `${n} ${plural(n, "karta", "karte", "karata")}`;
  const cardsOf = (n) => `${n} ${plural(n, "kartu", "karte", "karata")}`;

  // ---------- karte ----------
  const byName = (p, q) => (p < q ? -1 : p > q ? 1 : 0);
  const citiesOf = (tickets) => [...new Set(tickets.flat())].sort(byName);
  /** Nepotrošene karte sa aerodroma `at`, po odredištu; vraća redne brojeve karata. */
  const from = (tickets, used, at) => range(0, tickets.length).filter((i) => !used.has(i) && tickets[i][0] === at).sort((p, q) => byName(tickets[p][1], tickets[q][1]));
  /** Svi putevi koji troše sve karte, po abecedi; svaki je spisak rednih brojeva karata. */
  function routes(tickets) {
    const out = [], used = new Set(), way = [];
    const go = (at) => { if (way.length === tickets.length) out.push([...way]); for (const i of from(tickets, used, at)) { used.add(i); way.push(i); go(tickets[i][1]); way.pop(); used.delete(i); } };
    go(START);
    return out;
  }
  const names = (tickets, way) => [START, ...way.map((i) => tickets[i][1])];

  // ---------- crtanje ----------
  const HEIGHT = 420, SIZE = 46;
  const placed = new Map();
  /** Aerodromi na elipsi, JFK levo. Ostali se poređaju tako da se strelice što manje ukrštaju. */
  function place(tickets) {
    const id = JSON.stringify(tickets);
    if (placed.has(id)) return placed.get(id);
    const others = citiesOf(tickets).filter((c) => c !== START), n = others.length + 1;
    const spot = (k) => [W / 2 - 250 * Math.cos((2 * Math.PI * k) / n), 140 - 106 * Math.sin((2 * Math.PI * k) / n)];
    const side = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    let best = null, low = Infinity;
    const attempt = (order) => {
      const at = new Map([START, ...order].map((c, k) => [c, spot(k)]));
      let cost = 0;
      tickets.forEach(([a, b], i) => { const p = at.get(a), q = at.get(b); cost += Math.hypot(p[0] - q[0], p[1] - q[1]) / 1000; for (const [c, d] of tickets.slice(i + 1)) if (new Set([a, b, c, d]).size === 4 && side(p, q, at.get(c)) !== side(p, q, at.get(d)) && side(at.get(c), at.get(d), p) !== side(at.get(c), at.get(d), q)) cost += 10; });
      if (cost < low) { low = cost; best = at; }
    };
    const permute = (left, order) => { if (!left.length) attempt(order); left.forEach((c) => permute(left.filter((x) => x !== c), [...order, c])); };
    permute(others, []);
    placed.set(id, best);
    return best;
  }
  /** Graf: `st[aerodrom]` i `es[karta]` su stanja; ostalo je obično. */
  function graph(tickets, st = {}, es = {}) {
    const at = place(tickets), has = new Set(tickets.map(String)), out = [];
    tickets.forEach(([a, b], i) => {
      const [x1, y1] = at.get(a), [x2, y2] = at.get(b), len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      // Karte u oba smera: dve uporedne strelice, a ne jedna preko druge.
      const s = has.has(`${b},${a}`) ? 7 : 0, r = Math.sqrt(27 * 27 - s * s);
      out.push(mark.link("e" + i, x1 + ux * r - uy * s, y1 + uy * r + ux * s, x2 - ux * r - uy * s, y2 - uy * r + ux * s, { arrow: true, state: es[i] ?? "idle" }));
    });
    for (const [c, [x, y]] of at) out.push(mark.cell("c" + c, x - SIZE / 2, y - SIZE / 2, SIZE, SIZE, c, { round: true, size: 14, state: st[c] ?? "idle" }));
    return out;
  }
  const note = (t) => mark.text("note", W / 2, 296, t, { anchor: "middle", cls: "strong", size: 16 });
  /** Red mesta sa natpisom levo; `null` je prazno mesto. */
  const strip = (key, y, label, items, look) => [mark.text("t" + key, 128, y + 21, label, { anchor: "end", cls: "label", size: 14 }),
    ...items.map((c, i) => mark.cell(key + i, 142 + i * 58, y, 52, 32, c ?? "", { size: 14, state: c == null ? "ghost" : look(i) }))];
  const states = (xs, state) => Object.fromEntries([...xs].map((v) => [v, state]));
  const last = (way) => way.at(-1);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaka karta tačno jednom", height: HEIGHT,
    lead: "Karte su izmešane. Sastavi put koji kreće sa JFK i troši svaku kartu tačno jednom. Ako ih ima više, traži se onaj koji je prvi po abecedi.",
    frames({ tickets }) {
      const f = [], n = tickets.length, every = routes(tickets), best = every[0], used = new Set(), greedy = [];
      f.push({ es: {}, way: [START], st: { [START]: "active" }, note: `${cards(n)}, put od ${n + 1} mesta`, say: `Aerodrom je krug, a karta strelica. ${n === 1 ? "Karta je jedna, pa put ima dva mesta." : `Od ${cardsOf(n)} nastaje put od ${n + 1} mesta: polazak, pa po jedno mesto za svaku kartu.`} Kroz isti aerodrom sme da se prođe više puta, ali kartom samo jednom.` });
      for (let at = START; ;) { const i = from(tickets, used, at)[0]; if (i == null) break; used.add(i); greedy.push(i); at = tickets[i][1]; }
      const way = names(tickets, greedy), left = range(0, n).filter((i) => !used.has(i));
      f.push({ es: { ...states(greedy, "active"), ...states(left, "compare") }, st: { [last(way)]: left.length ? "compare" : "active" }, way, note: left.length ? `ostalo je: ${cards(left.length)}` : "sve karte su potrošene", say: left.length ? `<b>Zamka.</b> Prvo mesto po abecedi, svaki put: ${way.join(", ")}. Odatle nema više karata, a ${plural(left.length, "ostala je", "ostale su", "ostalo je")} ${cards(left.length)}. Najmanji sledeći korak nije uvek deo ispravnog puta.` : `Prvo mesto po abecedi, svaki put: ${way.join(", ")}. Ovde se tako potroše sve karte, ali to je sreća. Već jedna karta više može da odvede u deo iz kog nema povratka.` });
      const end = last(names(tickets, best)), out = (c) => tickets.filter((t) => t[0] === c).length, into = (c) => tickets.filter((t) => t[1] === c).length;
      f.push({ es: Object.fromEntries(tickets.map((t, i) => [i, t[1] === end ? "found" : t[0] === end ? "active" : "idle"])), st: { [end]: "found" }, way: [...Array(n).fill(null), end], note: `${end}: dolazaka ${into(end)}, polazaka ${out(end)}`, say: end === START ? `Kraj se zna unapred. Sa svakog aerodroma se odlazi onoliko puta koliko se na njega dolazi, i sa JFK takođe. Zato put mora da se završi tamo gde je i počeo.` : `Kraj se zna unapred. Kroz mesto kroz koje se samo prolazi ima jednako dolazaka i polazaka. U ${end} se dolazi ${into(end)} ${plural(into(end), "put", "puta", "puta")}, a odlazi ${out(end)}. Jedan dolazak je višak, pa put <b>mora tu da se završi</b>, kojim god redom da se ide.` });
      if (every.length > 1) { const w = names(tickets, every[1]), b = names(tickets, best), k = w.findIndex((c, i) => c !== b[i]); f.push({ es: states(every[1], "seen"), st: {}, way: w, mark: k, note: `ispravnih puteva: ${every.length}`, say: `I ovo je ispravan put, jedan od ${every.length}. Na mestu ${k} mu stoji ${w[k]}, a može i ${b[k]}, koje je ranije po abecedi. Poređenje ide sleva, pa odlučuje <b>prvo mesto na kom se razlikuju</b>.` }); }
      f.push({ es: states(best, "found"), st: states(citiesOf(tickets), "found"), way: names(tickets, best), over: true, answer: names(tickets, best), note: "najmanji ispravan put", say: `Odgovor je <b>${names(tickets, best).join(", ")}</b>.${every.length === 1 ? " To je jedini put koji troši sve karte." : ""}` });
      return f;
    },
    draw: (f, { tickets }) => [...graph(tickets, f.st, f.es), note(f.note), ...strip("w", 330, "put", f.way, (i) => (f.over ? "found" : i === f.mark ? "compare" : i === f.way.length - 1 ? "active" : "seen"))],
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>[MUC,LHR] [JFK,MUC] [SFO,SJC] [LHR,SFO]
  -> JFK, MUC, LHR, SFO, SJC

[JFK,SFO] [JFK,ATL] [SFO,ATL] [ATL,JFK] [ATL,SFO]
  -> JFK, ATL, JFK, SFO, ATL, SFO</pre>
        <p>U drugom postoji i put JFK, SFO, ATL, JFK, ATL, SFO, ali je kasniji po abecedi.</p>`],
      ["Poznat zadatak o grafu", `
        <p>Put kroz ${concept("graf", "graf")} koji svaku vezu prelazi tačno jednom zove se ${concept("ojlerov-put", "Ojlerov put")}. Liči na put koji svaki <i>čvor</i> obilazi jednom, ali se od njega veoma razlikuje: za čvorove se ne zna brz postupak, a za veze ga ima, i to skoro linearan.</p>`],
      ["Šta se zna o kraju", `
        <p>Svaki prolazak kroz aerodrom troši jednu kartu za dolazak i jednu za odlazak. Zato je na svim usputnim mestima jednako dolazaka i polazaka. Samo polazak ima jednu kartu za odlazak više, a kraj jednu za dolazak više. Ako takvih nema, put se vraća na JFK.</p>
        <p>To znači da se put može zaglaviti <b>samo na kraju</b>. Kad se na bilo koje drugo mesto stigne, za odlazak mora da postoji još bar jedna karta.</p>`],
      ["Zamke", `
        <ul><li><b>Uvek najmanje odredište</b> može da potroši kartu za kraj prerano. Preostale karte se tada više ne mogu iskoristiti.</li>
        <li><b>Ista karta više puta.</b> Dve karte JFK → ATL su dve karte, i obe moraju da se potroše. Skup umesto spiska bi jednu izgubio. Na slici se svaka karta pojavljuje samo jednom, a testovi proveravaju i ponovljene.</li>
        <li><b>Aerodrom bez polazaka.</b> Kraj ne mora da ima nijednu kartu za odlazak, pa ga u mapi polazaka nema.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Karata je od 1 do 300, i nijedna ne vodi na mesto polaska.</li>
        <li>Oznake imaju tačno tri velika slova.</li>
        <li>Bar jedan ispravan put postoji. Kad to ne bi važilo, na kraju bi trebalo proveriti da li put ima n + 1 mesto.</li></ul>`],
    ],
  };

  // ---------- 1. isprobavanje ----------
  const tryAll = {
    id: "isprobavanje", tab: "1. Isprobavanje", name: "Isprobavanje", file: "backtracking", technique: ["Backtracking"], title: "Leti po abecedi, a kad se zaglavi, vrati kartu", height: HEIGHT,
    time: "O(kⁿ)", space: "O(n)",
    lead: "Sa svakog aerodroma se prvo proba najmanje odredište. Ako odatle ne može do kraja, karta se vraća i proba se sledeće.",
    pro: "Prvi pronađen put je odmah i najmanji, i kod je direktan prevod zadatka", con: "Jedna pogrešna karta na početku može da znači faktorijel pokušaja",
    why: [["Prednost", "Kad najmanja karta nikad ne greši, radi isto što i izabrano rešenje."], ["Mana", "Greška se primeti tek na kraju puta, a uzrok je na početku."]],
    frames({ tickets }) {
      const f = [], n = tickets.length, used = new Set(), way = []; let flights = 0, stuck = 0;
      const snap = (o) => f.push({ es: states(way, "active"), way: names(tickets, way), flights, ...o });
      const visit = () => {
        const at = last(names(tickets, way));
        if (way.length === n) return true;
        const options = from(tickets, used, at);
        if (!options.length) {
          const left = range(0, n).filter((i) => !used.has(i));
          stuck++;
          snap({ es: { ...states(way, "active"), ...states(left, "compare") }, st: { [at]: "compare" }, hl: ["if from != at {"], say: stuck === 1 ? `Sa ${at} nema više karata, a ${plural(left.length, "ostala je", "ostale su", "ostalo je")} ${cards(left.length)}. Neka ranija odluka je pogrešna, ali se <b>ne zna koja</b>. Zato se vraća jedna po jedna.` : `Opet ćorsokak u ${at}. Neiskorišćeno: ${cards(left.length)}.` });
        }
        for (const [k, i] of options.entries()) {
          if (k) snap({ st: { [at]: "compare" }, hl: ["route.pop();", "used[i] = false;"], say: `Nazad na ${at}, mesto ${way.length} u putu. Karta za ${tickets[options[k - 1]][1]} nije vodila do kraja, pa je sledeća po abecedi ${tickets[i][1]}.` });
          used.add(i); way.push(i); flights++;
          snap({ st: { [tickets[i][1]]: "active" }, hl: ["used[i] = true;", "route.push(to);"], say: flights === 1 ? `Sa ${at} ${options.length === 1 ? `vodi samo karta za ${tickets[i][1]}` : `može na ${options.map((x) => tickets[x][1]).join(", ")}`}. ${options.length === 1 ? "Uzima se ona." : `Prvo po abecedi je ${tickets[i][1]}.`} Karta je potrošena.` : `${at} → ${tickets[i][1]}${options.length - k > 1 ? `, najmanje od ${options.length - k} mogućih` : ""}.` });
          if (visit()) return true;
          way.pop(); used.delete(i);
        }
        return false;
      };
      f.push({ es: {}, st: { [START]: "active" }, way: [START], flights, hl: ['route.push("JFK");'], say: `Karte su uređene po polasku, pa po odredištu. Put kreće sa JFK.` });
      visit();
      const route = names(tickets, way);
      f.push({ es: states(way, "found"), st: { [last(route)]: "found" }, way: route, flights, over: true, answer: route, hl: ["if route.len() > tickets.len() {"], say: `Put ima ${n + 1} mesta, dakle sve karte su potrošene. Letova je bilo ${flights}, a karata ${n}${flights > n ? `: ${flights - n} ${plural(flights - n, "je vraćen", "su vraćena", "je vraćeno")}` : ". Ovde najmanja karta nijednom nije pogrešila"}. Pošto se išlo po abecedi, prvi pronađen put je i najmanji.` });
      return f;
    },
    draw: (f, { tickets }) => [...graph(tickets, f.st, f.es), note(`letova do sada: ${f.flights}`), ...strip("w", 330, "route", [...f.way, ...Array(tickets.length + 1 - f.way.length).fill(null)], (i) => (f.over ? "found" : i === f.way.length - 1 ? "active" : "seen"))],
    article: [
      ["Ideja", `
        <p>Obično ${concept("vracanje-unazad", "vraćanje unazad")}: izaberi, idi dalje, pa ako ne uspe, poništi izbor. Izbori se probaju po abecedi, i zato prvi uspeh ne mora ni sa čim da se poredi.</p>`],
      ["Zašto je prvi pronađen i najmanji", `
        <p>Put koji je ranije po abecedi razlikuje se od nađenog prvi put na nekom mestu, i tu ima manje odredište. Ali to odredište je na tom mestu već bilo isprobano, i nijedan nastavak nije uspeo. Takvog puta dakle nema.</p>`],
      ["Zašto može da traje beskrajno", `
        <p>Neka prva karta po abecedi vodi u deo grafa iz kog nema povratka, a sa JFK ima još jedna. Greška je napravljena u prvom koraku. Program to ne zna, nego u tom delu isproba <b>sve redoslede</b>. Ako je u njemu m povratnih karata iz istog mesta, redosleda je m!.</p>
        <p>Za 10 karata je to 6 redosleda i ne primeti se. Za 30 karata je 13!, preko šest milijardi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(kⁿ)</b> kao gruba gornja granica, gde je n broj karata, a k najveći broj karata sa jednog aerodroma. <b>Memorija, O(n)</b>: put, oznake i dubina rekurzije, najviše 300 poziva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Uređen spisak zamenjuje mapu: ${concept("partition-point", "partition_point")} nađe prvu kartu sa datog aerodroma, a ostale su odmah iza nje.</li>
        <li>Promenljiva ${code("failed")} preskače drugu kartu za isto mesto. Bez toga bi se isti neuspeh ponavljao za svaku kopiju. Vidi ${concept("preskakanje-duplikata", "preskakanje duplikata")}.</li>
        <li>${concept("zivotni-vek", "Životni vek")} ${code("'a")} kaže da put pokazuje na slova iz karata, i da se ništa ne kopira do samog kraja.</li></ul>`],
    ],
  };

  // ---------- 2. pogled unapred ----------
  const ahead = {
    id: "pogled_unapred", tab: "2. Pogled unapred", name: "Pogled unapred", file: "look_ahead", technique: ["Greedy", "Depth-first search", "Eulerian path"], title: "Pre leta proveri da se ostatku može prići", height: HEIGHT,
    time: "O(n² log n)", space: "O(n)",
    lead: "Najmanja karta se uzima samo ako se posle nje može stići do svih preostalih. Inače se uzima sledeća. Nijedan let se ne poništava.",
    pro: "Nema vraćanja, i u svakom trenutku se zna zašto je karta izabrana", con: "Za skoro svaki let se graf obilazi iznova",
    why: [["Prednost", "Odluka je konačna čim je doneta, pa put može da se ispisuje usput."], ["Mana", "Za 300 karata oko 300 obilazaka grafa, a dovoljan je jedan."]],
    frames({ tickets }) {
      const f = [], n = tickets.length, used = new Set(), way = []; let checks = 0, told = false;
      const snap = (o) => f.push({ way: names(tickets, way), checks, ...o });
      const reach = (at) => { const seen = new Set([at]), todo = [at], got = []; while (todo.length) for (const i of from(tickets, used, todo.pop())) { got.push(i); if (!seen.has(tickets[i][1])) { seen.add(tickets[i][1]); todo.push(tickets[i][1]); } } return got; };
      snap({ es: {}, st: { [START]: "active" }, hl: ['let mut route = vec!["JFK"];'], say: "Put kreće sa JFK. Pre svakog leta se bira karta, ali tek posle provere." });
      while (way.length < n) {
        const at = last(names(tickets, way)), [first, other] = from(tickets, used, at); let pick = first;
        if (other != null) {
          checks++; used.add(first);
          const got = reach(tickets[first][1]), left = range(0, n).filter((i) => !used.has(i)), lost = left.filter((i) => !got.includes(i));
          used.delete(first);
          if (lost.length) pick = other;
          snap({ es: { ...states(way, "ghost"), ...states(got, "seen"), ...states(lost, "compare"), [first]: "active" }, st: { [at]: "active", [tickets[first][1]]: "compare" }, try: tickets[first][1], hl: ["Some(other) if reachable("], say: `${told ? "Proba" : "Najmanje odredište je"} ${tickets[first][1]}. ${told ? "Od" : `Kad bi se ta karta potrošila, da li bi se odatle stiglo do svih ostalih? Od`} ${left.length} ${plural(left.length, "preostale", "preostale", "preostalih")} ${plural(left.length, "dostupna je", "dostupne su", "dostupno je")} ${got.length}. ${lost.length ? `<b>Karta za ${tickets[first][1]} ne valja sada</b>: odatle nema povratka, pa mora da bude poslednja sa ovog aerodroma.` : "Sve su dostupne, pa je izbor siguran."}` });
          told = true;
        }
        used.add(pick); way.push(pick);
        snap({ es: states(way, "ghost"), st: { [tickets[pick][1]]: "active" }, hl: ["used[chosen] = true;", "route.push(sorted[chosen].1);"], say: other == null ? `${at} → ${tickets[pick][1]}. Druge karte sa ${at} nema, pa nema šta ni da se proverava.` : pick === first ? `${at} → ${tickets[pick][1]}.` : `${at} → ${tickets[pick][1]}, sledeće po abecedi. Ono se ne proverava: pogrešna može da bude <b>najviše jedna</b> karta.` });
      }
      const route = names(tickets, way);
      snap({ es: states(way, "found"), st: { [last(route)]: "found" }, over: true, answer: route, hl: ["for left in (0..n).rev() {"], say: `Sve karte su potrošene: ${route.join(", ")}. ${checks ? `Provera je bilo ${checks}, i svaka je novi obilazak grafa.` : "Izbora nije bilo nijednom, pa ni provera."}` });
      return f;
    },
    draw: (f, { tickets }) => [...graph(tickets, f.st, f.es), note(`provera do sada: ${f.checks}`), ...strip("w", 330, "route", [...f.way, ...Array(tickets.length + 1 - f.way.length).fill(null)].map((c, i) => (f.try && i === f.way.length ? f.try : c)), (i) => (f.over ? "found" : f.try && i === f.way.length ? "compare" : i === f.way.length - 1 ? "active" : "seen"))],
    article: [
      ["Ideja", `
        <p>Isprobavanje grešku otkrije tek kad se zaglavi. Ovaj postupak, poznat po Fleriju (Fleury), otkrije je <b>pre</b> nego što je napravi. Pogrešan je samo let posle kog neka od preostalih karata ostane nedostižna.</p>`],
      ["Zašto je dostupnost dovoljna", `
        <p>Broj dolazaka i polazaka posle svakog leta sam ostaje u redu, jer let potroši po jedan od svakog. Ojlerov put tada postoji tačno kad se od mesta na kom se stoji može stići do svake preostale karte. To je teorema sa stranice ${concept("ojlerov-put", "Eulerian path")}. Zato je „sve je dostupno“ isto što i „odavde može do kraja“.</p>`],
      ["Zašto je pogrešna najviše jedna karta", `
        <p>Karta je pogrešna kad je ona jedini most ka delu iz kog nema povratka. Da postoje dva takva dela, put bi morao da se završi u oba, a završava se samo u jednom. Zato je, kad prva padne na proveri, druga sigurno dobra.</p>`],
      ["Zašto je put najmanji", `
        <p>Na svakom mestu se uzima najmanje odredište sa kojim se put još može završiti. Manje od toga ne vodi nigde, a veće bi dalo kasniji put po abecedi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n² log n)</b>: za svaki let najviše jedan obilazak preostalog grafa, a u njemu se prva karta svakog aerodroma traži binarnom pretragom. <b>Memorija, O(n).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("options")} je lenj iterator. Drugi ${code("next()")} pogleda samo onoliko karata koliko treba da se nađe sledeća nepotrošena.</li>
        <li>Grana ${code("Some(other) if reachable(…) < left")} je ${concept("match-sa-uslovom", "match sa uslovom")}. Kad druge karte nema, obilazak se i ne pokreće.</li>
        <li>${code("expect")} je na mestu gde zadatak garantuje da karta postoji. U programu bez te garancije bi funkcija vraćala ${code("Option")}.</li></ul>`],
    ],
  };

  // ---------- 3. Hirholcer ----------
  const hier = {
    id: "hirholcer", tab: "3. Zapis pri povratku", name: "Zapis pri povratku", file: "hierholzer", best: true, technique: ["Eulerian path"], title: "Leti dok može, a put zapisuj od kraja", height: HEIGHT,
    time: "O(n log n)", space: "O(n)",
    lead: "Uvek se uzima najmanja karta, bez ikakve provere. Kad sa nekog mesta više nema karata, ono se upiše u zapis i vraća se korak nazad. Zapis se na kraju okrene.",
    pro: "Svaka karta se uzme jednom, i nijedna odluka se ne poništava", con: "Put se dobija od kraja, pa se ne može ispisivati dok traje",
    why: [["Zašto je izabrano", "Jedino je brzo na svakom rasporedu karata, i kad najmanja karta vodi u ćorsokak."], ["Ključ", "Ćorsokak nije greška, nego kraj puta."]],
    frames({ tickets }) {
      const f = [], n = tickets.length, used = new Set(), way = [], rec = [], done = []; let told = 0, loops = 0;
      const snap = (o) => f.push({ es: { ...states(done, "found"), ...states(way, "active") }, way: over ? [] : names(tickets, way), rec: [...rec], ...o });
      let over = false;
      snap({ st: { [START]: "active" }, hl: ["sorted.sort_unstable();", "let mut path = vec![(jfk, first_from(jfk))];"], say: "Dva reda: gore je putanja kojom se leti, dole konačan put. On se popunjava <b>od poslednjeg mesta ka prvom</b>." });
      let back = false;
      for (;;) {
        const at = last(names(tickets, way)), options = from(tickets, used, at);
        if (options.length) {
          const i = options[0]; used.add(i); way.push(i);
          if (back) loops++;
          snap({ st: { [tickets[i][1]]: "active" }, hl: ["next[first] += 1;", "path.push((to, first_from(to)));"], say: back ? `Sa ${at} ima još karata, i leti se dalje na ${tickets[i][1]}. ${loops === 1 ? `Ono što je već u zapisu ostaje gde jeste: <b>novi krug se umeće ispred</b>.` : "I ovaj krug dolazi ispred zapisanog."}` : way.length === 1 ? `Najmanje odredište sa ${at} je ${tickets[i][1]}. Karta je potrošena, i nema provere da li je izbor dobar.` : `${at} → ${tickets[i][1]}${options.length > 1 ? ", najmanje od mogućih" : ""}.` });
          back = false;
          continue;
        }
        const i = way.pop();
        rec.push(at);
        if (i == null) over = true; else done.push(i);
        const left = n - used.size;
        told++;
        snap({ st: { [at]: "found", ...(i != null ? { [tickets[i][0]]: "active" } : {}) }, hl: ["path.pop();", "route.push(name(at));"], say: told === 1 ? `Sa ${at} nema više karata${left ? `, iako ${plural(left, "je ostala", "su ostale", "je ostalo")} još ${cards(left)}` : ""}. Zaglaviti se može samo na kraju puta, pa je ${at} sigurno <b>poslednje mesto</b>. Upisuje se na kraj.${i != null ? " Zatim korak nazad." : ""}` : i == null ? `Ni sa polaznog JFK nema više karata. To je prvo mesto puta, i zapis je potpun.` : told === 2 ? `Ni sa ${at} nema više karata, pa i ono ide u zapis, ispred onoga što je već tamo.` : `${at}: nema više karata, upisuje se.` });
        back = true;
        if (i == null) break;
      }
      const route = [...rec].reverse();
      f.push({ es: states(done, "found"), st: states(citiesOf(tickets), "found"), way: [], rec: [...rec], over: true, answer: route, hl: ["route.reverse();"], say: `U kodu se dopisuje na kraj niza, pa se niz jednom okrene. Odgovor je <b>${route.join(", ")}</b>. ${loops ? `Pogrešan početak nije ništa pokvario: ${plural(loops, "krug je umetnut", "krugovi su umetnuti", "krugovi su umetnuti")} tamo gde ${plural(loops, "mu je", "im je", "im je")} mesto.` : "Umetanja nije bilo: najmanja karta je svaki put bila i dobra."}` });
      return f;
    },
    draw(f, { tickets }) {
      const n = tickets.length + 1, slots = range(0, n).map((i) => f.rec[n - 1 - i] ?? null), fresh = n - f.rec.length;
      return [...graph(tickets, f.st, f.es), note(f.over ? "zapis okrenut: gotov put" : `putanja: ${f.way.length}, zapisano: ${f.rec.length}`),
        ...strip("p", 316, "path", f.way.length ? f.way : [null], (i) => (i === f.way.length - 1 ? "active" : "seen")), ...strip("r", 370, "route, od kraja", slots, (i) => (f.over || i === fresh ? "found" : "seen"))];
    },
    article: [
      ["Ideja", `
        <p>Kad se putuje bez razmišljanja, putnik se zaglavi. To može da se desi samo na jednom mestu, na kraju puta. Zato zaglavljivanje nije neuspeh nego podatak: poslednje mesto je nađeno. Od njega se ide unazad, i na svakom mestu gde je ostalo karata napravi se još jedan krug. Postupak je Hirholcerov (Carl Hierholzer, 1873), a opisan je na stranici ${concept("ojlerov-put", "Eulerian path")}.</p>`],
      ["Zašto se zapisuje pri povratku", `
        <p>Mesto se upiše tek kad sa njega nema više nijedne karte. Sve što je trebalo da dođe posle njega je tada već upisano. Da se upisivalo pri dolasku, kasnije nađen krug bi morao da se umeće u sredinu niza.</p>
        <p>Isti trik koristi obrnut završni red kod <a href="../leetcode_0210_course_schedule_2/index.html#zavrsni-red">redosleda predmeta</a>. Tamo se upisuje završen predmet, a ovde završen prolazak.</p>`],
      ["Zašto je put najmanji", `
        <p>Uzmi mesto sa kog vodi više karata. Prva po abecedi ima dve mogućnosti:</p>
        <ul><li><b>Vrati se na isto mesto.</b> Tada ostaje prva i u konačnom putu.</li>
        <li><b>Ne vrati se</b>, nego se zaglavi. Ona tada vodi ka kraju, i mora da bude poslednja sa ovog mesta. Pošto se pri povratku njen deo zapiše prvi, u okrenutom zapisu se nađe iza svih ostalih, baš gde treba.</li></ul>
        <p>To je ista odluka koju prethodno rešenje donosi posle provere, samo što se ovde dobije besplatno, iz redosleda zapisivanja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: uređivanje karata, i jedna binarna pretraga po letu. Svaka karta uđe u putanju jednom i izađe jednom. <b>Memorija, O(n)</b>: uređen spisak, putanja i zapis.</p>`],
      ["Oznake kao brojevi", `
        <p>Tri slova staju u jedan ${code("u32")}, po bajt za svako. Prvo slovo je u najvišem bajtu, pa je poredak brojeva isti kao poredak po abecedi. Poređenje i uređivanje tada ne prate pokazivače do slova na heap-u. U merenju je to bilo osetno brže od mape sa tekstualnim ključevima; brojke su u poređenju.</p>
        <p>Za oznake duže od četiri slova ovo ne bi radilo. Tada je mapa od mesta ka spisku odredišta prirodniji izbor.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("next[first]")} važi samo za mesta na kojima počinju karte nekog aerodroma. Ostala se ne čitaju, ali niz ostaje jednostavan.</li>
        <li>Grana ${code("Some(&(from, to)) if from == at")} pokriva i kraj spiska i prelazak na karte sledećeg aerodroma. Aerodrom bez polazaka tako ne traži poseban slučaj.</li>
        <li>${concept("while-let", "while let")} radi dok putanja nije prazna. Rekurzija bi bila kraća, ali bi njena dubina zavisila od broja karata.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 332, title: "Reconstruct Itinerary", difficulty: "Teško", url: "https://leetcode.com/problems/reconstruct-itinerary/",
    meta: {
      date: "2026-12-25",
      card: "spajanje-deonica",
      summary: "Od izmešanih avionskih karata sastavi put sa JFK koji svaku kartu troši tačno jednom, prvi po abecedi.",
      topics: ["Depth-first search", "Graph", "Lexicographic order"],
      techniques: ["Backtracking", "Depth-first search", "Eulerian path", "Greedy", "Sorting"],
      structures: ["Graph", "Stack", "Vec"],
      rust: ["fold", "from_be_bytes and to_be_bytes", "Lifetimes", "match guards", "partition_point", "push and pop", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "karte, polazak-dolazak", size: 60 }],
      presets: [
        { label: "Najmanja karta vodi u ćorsokak", values: { t: "ATL-BEG JFK-SFO CDG-ATL JFK-ATL SFO-JFK BEG-ATL ATL-CDG" } },
        { label: "LeetCode 1", values: { t: "MUC-LHR JFK-MUC SFO-SJC LHR-SFO" } },
        { label: "LeetCode 2", values: { t: "JFK-SFO JFK-ATL SFO-ATL ATL-JFK ATL-SFO" } },
        { label: "Najmanji primer zamke", values: { t: "JFK-KUL JFK-NRT NRT-JFK" } },
        { label: "Krug: kraj je opet JFK", values: { t: "JFK-ATL ATL-CDG CDG-JFK JFK-BEG BEG-JFK" } },
        { label: "Jedna karta", values: { t: "JFK-ANU" } },
      ],
      parse(q) {
        const items = q.t.trim().toUpperCase().split(/[\s,;]+/).filter(Boolean);
        if (!items.length || items.length > MAX_T) throw new Error(`karte: za prikaz ih treba od 1 do ${MAX_T}.`);
        if (items.some((s) => !/^[A-Z]{3}-[A-Z]{3}$/.test(s))) throw new Error("karte: piši ih kao JFK-ATL ATL-SFO, sa oznakama od tri slova.");
        const tickets = items.map((s) => s.split("-"));
        if (tickets.some(([a, b]) => a === b)) throw new Error("karte: polazak i dolazak moraju da budu različiti.");
        if (new Set(items).size < items.length) throw new Error("karte: rešenja primaju i ponovljenu kartu, ali za prikaz svaka mora da bude različita.");
        if (citiesOf(tickets).length > MAX_C) throw new Error(`karte: za prikaz treba najviše ${MAX_C} aerodroma.`);
        if (!routes(tickets).length) throw new Error("karte: ne postoji put sa JFK koji troši svaku tačno jednom, a zadatak garantuje da postoji.");
        return { tickets };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), all = [START, ...["ATL", "BEG", "CDG", "KUL", "LHR", "SFO", "ZRH"].sort(() => rnd() - 0.5)].slice(0, 2 + pick(MAX_C - 1)), n = 1 + pick(MAX_T), tickets = [];
        for (let at = START; tickets.length < n;) {
          const next = all.filter((c) => c !== at && !tickets.some((t) => t[0] === at && t[1] === c));
          if (!next.length) break;
          const to = next[pick(next.length)];
          tickets.push([at, to]); at = to;
        }
        for (let i = tickets.length - 1; i > 0; i--) { const j = pick(i + 1); [tickets[i], tickets[j]] = [tickets[j], tickets[i]]; }
        return { tickets };
      },
      /** Nezavisno od scena: troši svaku kartu jednom, i nijedan drugi put nije manji. */
      valid({ tickets }, ans) {
        const flown = ans.slice(1).map((c, i) => `${ans[i]}-${c}`).sort(), given = tickets.map((t) => t.join("-")).sort();
        return ans[0] === START && String(flown) === String(given) && routes(tickets).every((w) => names(tickets, w).join() >= ans.join());
      },
    },
    scenes: [task, tryAll, ahead, hier],
    compare: {
      nLabel: "broj karata",
      layouts: [["hub", "svaki let se odmah vraća"], ["random", "slučajan put"], ["trap", "najmanja karta je pogrešna"]],
      race: [10, 20, 30, 100, 300],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge, izmešane karte. Slučajan put ide preko n / 5 aerodroma. Isprobavanje je mereno samo dokle stiže: na slučajnom putu do 20 karata, i kad je prva karta pogrešna takođe do 20. U vreme ulazi i oslobađanje ulaza.",
      verdictTitle: "Izabrano: zapis pri povratku",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const h = at("hub", 300), r = at("random", 300), p = at("trap", 10), q20 = at("trap", 20), s = at("hub", 10), names = { backtracking: "isprobavanje", look_ahead: "pogled unapred" }, kinds = { hub: "svaki let se vraća", random: "slučajan put", trap: "pogrešna prva karta" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((k) => q[k] != null && q[k] < q.hierholzer * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(q.n)}: ${t(q[k])} prema ${t(q.hierholzer)}`)));
        const coded = bench.hub.filter((q) => q.coded_backtracking < q.hierholzer * 0.97).map((q) => `${t(q.coded_backtracking)} prema ${t(q.hierholzer)} za n = ${num(q.n)}`);
        return `<p>Jedino od tri je skoro linearno na svakom rasporedu. Za najviše dozvoljenih 300 karata mu treba ${t(r.hierholzer)}.</p>
        <ul><li><b>Zašto ne isprobavanje:</b> kad je prva karta pogrešna, broj pokušaja raste kao faktorijel. Za 10 karata je ${x(p.backtracking, p.hierholzer)} puta sporije, a za 20 već ${x(q20.backtracking, q20.hierholzer)} puta: ${t(q20.backtracking)} prema ${t(q20.hierholzer)}. Za 30 karata ima još oko 150.000 puta više redosleda, a zadatak dozvoljava 300.</li>
        <li><b>Zašto ne pogled unapred:</b> tačan je i nikad ne eksplodira, ali za svaki let obilazi graf. Za 300 karata na slučajnom putu traje ${t(r.look_ahead)}, dakle ${x(r.look_ahead, r.hierholzer)} puta duže.</li>
        <li><b>Oznake kao brojevi:</b> isti postupak sa mapom i tekstualnim ključevima traje ${t(r.hash_map)} umesto ${t(r.hierholzer)}.</li>
        <li><b>Gde izabrano gubi</b> od rešenja sa stranice, za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini."} Deo te prednosti su brojevi umesto slova. Kad ih dobije i isprobavanje, a karte su takve da nikad ne pogreši, ${coded.length ? `ono je brže: ${coded.join(", ")}.` : `ni tada nije brže; za n = 10 je ${t(s.coded_backtracking)} prema ${t(s.hierholzer)}.`}</li></ul>`;
      },
      article: [
        ["Tri odgovora na isti ćorsokak", `
          <table><thead><tr><th>rešenje</th><th>šta radi sa kartom koja vodi u ćorsokak</th><th>koliko puta uzme kartu</th></tr></thead><tbody>
          <tr><td>isprobavanje</td><td>uzme je, zaglavi se, vrati je</td><td>do faktorijela</td></tr>
          <tr><td>pogled unapred</td><td>proveri i odloži je za kraj</td><td>jednom, uz obilazak grafa</td></tr>
          <tr><td>zapis pri povratku</td><td>uzme je odmah, a u zapisu završi na kraju</td><td>jednom</td></tr></tbody></table>`],
        ["Kada koje", `
          <ul><li><b>Treba jedan put kroz sve veze:</b> zapis pri povratku.</li>
          <li><b>Postoje i dodatna pravila</b>, na primer karte sa datumom ili najduže čekanje: isprobavanje, jer brzi postupci računaju da je svaki redosled dozvoljen.</li>
          <li><b>Put se objavljuje deo po deo</b>, pre nego što je ceo poznat: pogled unapred, jer se kod njega nijedna odluka ne menja.</li></ul>`],
        ["Gde se ovo sreće van zadatka", `
          <p>Spajanje komada u neprekidan niz: deonice puta bez rednih brojeva, linije koje ploter treba da iscrta bez dizanja olovke, delovi obrisa iz programa za crtanje. U bioinformatici se ovako od kratkih očitanih delova sastavlja duži niz.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzivan oblik istog postupka.</b> Kraći je za nekoliko redova, a u merenju jednako brz kao isti kod sa petljom. Dubina mu je do broja karata, što je za 300 u redu, a za milion nije.</li>
          <li><b>Mapa od aerodroma ka uređenom spisku.</b> Uobičajen zapis, i jedini zgodan kad su oznake dugačke. Izmeren je uz ostala rešenja.</li>
          <li><b>${concept("binaryheap", "BinaryHeap")} po aerodromu.</b> Ista složenost. Pošto se posle čitanja ništa ne dodaje, jedno uređivanje je dovoljno.</li>
          <li><b>Umetanje krugova u gotov put.</b> Prvobitni oblik postupka: nađi put, pa na mestima sa preostalim kartama umeći nove krugove. U nizu svako umetanje pomera ostatak, a zapis pri povratku to izbegne.</li></ul>`],
      ],
    },
  });
})();
