// Insert Delete GetRandom O(1) - Duplicates allowed: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const easier = (scene, t) => problem("0380", "insert_delete_getrandom_o1", scene, t);
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_CALLS = 14, MAX_SIZE = 8;
  const show = (v) => String(v).replace("-", "−");
  const members = (n) => `${n} ${plural(n, "član", "člana", "članova")}`;
  const copies = (n) => `${n} ${plural(n, "primerak", "primerka", "primeraka")}`;
  const never = (told, key, t) => (told[key] ? "" : ((told[key] = true), t));

  // ---------- generator: isti postupak kao `below` u src/*.rs ----------
  const MASK = (1n << 64n) - 1n;
  function generator(seed) {
    let state = BigInt(seed);
    return (n) => {
      const big = BigInt(n);
      for (;;) {
        state = (state + 0x9E3779B97F4A7C15n) & MASK;
        let z = state;
        z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & MASK;
        z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & MASK;
        z ^= z >> 31n;
        const wide = z * big, low = wide & MASK;
        if (low >= big || low >= (1n << 64n) % big) return Number(wide >> 64n);
      }
    };
  }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 16, ...o });
  const CW = 54, CX = (i, n) => (W - n * CW) / 2 + 2 + i * CW, SHORT = { insert: "ins", remove: "rem" };
  /** Pozivi na vrhu, odgovori ispod njih. */
  const strip = (f, { calls }) => {
    const n = calls.length, at = f.done ? n : f.at ?? -1;
    return [label("cl", 12, 18, "pozivi, a ispod su odgovori"),
      ...calls.map(({ op, x }, i) => mark.cell("c" + i, CX(i, n), 26, CW - 4, 28, op === "random" ? "rnd" : `${SHORT[op]} ${show(x)}`, { size: 11, state: i === at ? "active" : i < at ? "seen" : "ghost" })),
      ...calls.map((_, i) => mark.cell("o" + i, CX(i, n), 58, CW - 4, 24, i < f.out.length ? show(f.out[i]) : "", { size: 12, state: i >= f.out.length ? "ghost" : f.out[i] === false ? "compare" : i === at ? "found" : "idle" }))];
  };
  const NW = 62, X = (i) => 40 + i * NW, mid = (i) => X(i) + (NW - 6) / 2;
  /** Niz članova; svaki primerak ima svoj id kao key, pa se vidi kad se premesti. */
  const array = (y, items, look) => items.map((m, i) => mark.cell("v" + m.id, X(i), y, NW - 6, 38, show(m.v), { size: 16, sub: String(i), state: look[m.id] ?? "idle" }));
  const empty = (key, y, t = "prazan") => label(key, 40, y, t, { size: 13 });
  /** Različiti brojevi redom kojim su se pojavili, i koliko puta je svaki unutra. */
  const tally = (items) => { const m = new Map(); for (const { v } of items) m.set(v, (m.get(v) ?? 0) + 1); return [...m]; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ko je unutra triput, ima trostruku šansu", height: 290,
    lead: "Isto što i zadatak 380, ali sme da se doda i broj koji je već unutra. Izbacivanje sklanja <b>jedan</b> primerak, a šansa pri izvlačenju je srazmerna broju primeraka. Sva tri poziva treba da budu O(1) u proseku.",
    frames({ calls, seed }) {
      const below = generator(seed), all = [], out = [], told = {}; let next = 0;
      const f = [{ out: [], items: [], look: {}, line: "zbirka je prazna", say: `Zbirka je na početku prazna. ${code("insert")} sada <b>uvek</b> doda broj, a odgovara da li ga do tada nije bilo.` }];
      calls.forEach(({ op, x }, i) => {
        const look = {}; let line, say;
        const times = all.filter((m) => m.v === x).length;
        if (op === "insert") {
          all.push({ id: next, v: x }); look[next++] = times ? "active" : "found"; out.push(times === 0);
          line = `${show(x)}: ${copies(times + 1)}`;
          say = times ? `${show(x)} je već unutra, pa je odgovor ${code("false")}. Ipak se dodaje, i sada ga ima ${times + 1} puta.${never(told, "twice", ` U ${easier("zadatak", "zadatku 380")} se ovde ne bi desilo ništa.`)}` : `${show(x)} nije bio unutra, pa je odgovor ${code("true")}. Ukupno: ${members(all.length)}.`;
        } else if (op === "remove") {
          const at = all.findIndex((m) => m.v === x);
          out.push(at >= 0); if (at >= 0) { all[at] = all.at(-1); all.pop(); }
          line = at < 0 ? `${show(x)} nije unutra` : times === 1 ? `${show(x)} više nije unutra` : `${show(x)}: ostaje ${copies(times - 1)}`;
          say = at < 0 ? `${show(x)} nije unutra: ${code("false")}, i ništa se ne menja.` : times > 1 ? `Izlazi <b>samo jedan</b> primerak broja ${show(x)}, a ${times === 2 ? "još jedan ostaje" : `ostaje ih ${times - 1}`}. Šansa mu pada, ali ne na nulu.` : `Izlazi jedini primerak broja ${show(x)}.${all.length ? ` Preostali dele njegovu šansu.` : " Zbirka je opet prazna."}`;
        } else {
          const m = all[below(all.length)], k = all.filter((o) => o.v === m.v).length;
          look[m.id] = "found"; out.push(m.v); line = `izvučen je ${show(m.v)}, šansa ${k}/${all.length}`;
          say = `${all.length === 1 ? "Unutra je samo jedan primerak." : `Izvlači se jedan od ${all.length} ${plural(all.length, "primerka", "primerka", "primeraka")}.`} Ispao je ${show(m.v)}, a njegova šansa je bila ${code(`${k}/${all.length}`)}.${never(told, "draw", " Traka dole pokazuje šanse: širina je broj primeraka. Izvučeni ostaje unutra.")}`;
        }
        f.push({ at: i, out: [...out], items: [...all], look, line, say });
      });
      f.push({ done: true, out, answer: out, items: [...all], look: {}, line: `na kraju: ${members(all.length)}`, say: `Šansa po broju je srazmerna ako svaki <b>primerak</b> ima istu šansu. Za to je dovoljan niz bez rupa. Teškoća je izbacivanje: treba naći jedno mesto datog broja, a mesta sada može da bude više.` });
      return f;
    },
    draw(f, input) {
      const m = [...strip(f, input), center("l", 116, f.line), label("s", 40, 146, "unutra"), ...(f.items.length ? [] : [empty("se", 176)]),
        ...f.items.map((o, i) => mark.cell("v" + o.id, X(i), 156, NW - 6, 38, show(o.v), { size: 16, state: f.look[o.id] ?? "idle" })), label("b", 40, 226, "šansa svakog broja")];
      let x = 40;
      for (const [v, k] of tally(f.items)) { const w = (680 * k) / f.items.length; m.push(mark.cell("b" + v, x, 236, w - 4, 34, `${show(v)}: ${k}/${f.items.length}`, { size: 13, state: "seen" })); x += w; }
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Klasa ${code("RandomizedCollection")} čuva brojeve i dozvoljava ponavljanje. ${code("insert(x)")} dodaje x i vraća ${code("true")} samo ako ga pre toga nije bilo. ${code("remove(x)")} izbacuje jedan primerak i vraća ${code("true")} ako je imao šta da izbaci. ${code("get_random()")} vraća broj, a šansa mu je srazmerna broju primeraka:</p>
        <pre>insert(1)     -> true
insert(1)     -> false     ali je dodat, sada su dve jedinice
insert(2)     -> true
get_random()  -> 1 u dva od tri slučaja, 2 u jednom
remove(1)     -> true      ostaje jedna jedinica
get_random()  -> 1 ili 2, svaki u pola slučajeva</pre>
        <p>Vrednosti su bilo koji ${code("i32")}, poziva je najviše 200.000, a izvlačenje se nikad ne traži iz prazne zbirke.</p>`],
      ["Šta se promenilo u odnosu na 380", `<p>Tamo mapa uz broj čuva njegovo <b>jedno</b> mesto u nizu. Ovde broj može da bude na više mesta, pa mapa mora da čuva sva. Kad poslednji član pređe u rupu, treba ispraviti baš ono od njegovih mesta koje se promenilo, i to bez traženja. Ceo zadatak je u tome.</p>`],
      ["Gde se to sreće", `<p>Tiketi u nagradnoj igri, gde neko ima više tiketa. Raspodela posla po serverima sa celobrojnom težinom: jači server je upisan više puta. Slučajan zapis iz dnevnika u kom se vrste ponavljaju. Kad su težine velike ili razlomljene, primerci se ne upisuju, nego se bira preko zbirova; o tome piše u poređenju.</p>`],
      ["Zašto srazmerno znači isto po primerku", `<p>Ako je ukupno n primeraka i svaki ima šansu ${code("1/n")}, broj sa k primeraka ima šansu ${code("1/n + … + 1/n = k/n")}. Nije potreban nikakav poseban račun sa težinama. Zato je izvlačenje iz niza isto kao u lakšem zadatku.</p>`],
      ["Slučajni brojevi", `<p>Generator je isti kao u zadatku 380: kratak, bez spoljnog paketa, sa zadatim semenom, da bi animacija mogla da se ponovi. Kako radi i zašto je svođenje na opseg pošteno, piše na stranici ${concept("slucajni-brojevi", "Random numbers")}.</p>`],
    ],
  };

  // ---------- 1. samo niz ----------
  const listOnly = {
    id: "niz", tab: "1. Samo niz", name: "Samo niz", file: "list_only", technique: ["Brute force"], title: "Ponavljanje nizu ne smeta, ali se broj traži redom", height: 250,
    time: "O(n)", space: "O(n)",
    lead: "Svaki primerak ima svoje mesto u nizu, pa je slučajno mesto odmah i poštena, srazmerna šansa. Ko je gde, niz ne zna, pa se za dodavanje i izbacivanje <b>traži</b>.",
    pro: "Najmanje koda, i najbrže kad je različitih brojeva malo", con: "Kad su brojevi različiti, svaki poziv osim izvlačenja pregleda ceo niz",
    why: [["Prednost", "Ako se brojevi mnogo ponavljaju, prvi primerak se nađe posle nekoliko poređenja, ma koliko niz bio dug."], ["Mana", "Za broj kog nema mora da se stigne do kraja."]],
    frames({ calls, seed }) {
      const below = generator(seed), a = [], out = [], told = {}; let sum = 0, next = 0;
      const f = [{ out: [], items: [], look: {}, line: "…", hl: ["values: Vec<i32>,"], say: `Svi primerci stoje u nizu jedan do drugog, bez rupa. Isti broj zauzima onoliko mesta koliko ga puta ima.` }];
      calls.forEach(({ op, x }, i) => {
        const look = {}, at = a.findIndex((m) => m.v === x), steps = at < 0 ? a.length : at + 1; let line, say, hl;
        if (op !== "random") { sum += steps; a.forEach((m, j) => { if (j < steps) look[m.id] = "compare"; }); line = `poređenja: ${steps}, ukupno ${sum}`; }
        if (op === "insert") {
          a.push({ id: next, v: x }); look[next++] = "found"; out.push(at < 0); hl = ["let first = !self.values.contains(&val);", "self.values.push(val);"];
          say = at < 0 ? `${steps ? `Pregledano je sve što je unutra (${steps}), i broja ${show(x)} nema.` : "Niz je prazan, nema šta da se pregleda."} Dopisuje se na kraj.${steps ? never(told, "ins", " Prolaz je potreban samo zbog odgovora <code>true</code> ili <code>false</code>.") : ""}` : `${show(x)} je nađen na mestu ${at}, pa je odgovor ${code("false")}. Dopisuje se svejedno.`;
        } else if (op === "remove") {
          out.push(at >= 0); hl = at < 0 ? ["let Some(hole) = self.values.iter().position(|&x| x == val) else {"] : ["self.values.swap_remove(hole);"];
          if (at < 0) say = `${steps ? `Pregledano je ${steps}, i` : "Niz je prazan, pa"} broja ${show(x)} nema: ${code("false")}.`;
          else {
            const last = a.at(-1), end = a.length - 1;
            a[at] = last; a.pop(); if (at !== end) look[last.id] = "found";
            say = `Prvi primerak broja ${show(x)} je na mestu ${at}. ${at === end ? "To je i kraj niza, pa se niz samo skrati." : last.v === x ? `Na njegovo mesto prelazi poslednji, a to je <b>isti taj broj</b>, samo drugi primerak. Ovde to ne menja ništa.` : `Na njegovo mesto prelazi poslednji, ${show(last.v)}.${never(told, "swap", " Redosled se menja, ali on nikome nije obećan.")}`}`;
          }
        } else {
          const k = below(a.length), m = a[k]; out.push(m.v); look[m.id] = "found"; line = `k = ${k}`; hl = ["let k = self.below(self.values.len());", "self.values[k]"];
          say = `Slučajno mesto od 0 do ${a.length - 1} je ${k}, a na njemu je ${show(m.v)}.${never(told, "rnd", " Svako mesto ima istu šansu, pa broj na dva mesta ima dvostruku.")}`;
        }
        f.push({ at: i, out: [...out], items: [...a], look, line, hl, say });
      });
      f.push({ done: true, out, answer: out, items: [...a], look: {}, line: `poređenja ukupno: ${sum}`, hl: ["values: Vec<i32>,"], say: `Izvlačenje je već rešeno kako treba. Svih ${sum} poređenja je otišlo na pitanje <b>gde je neki primerak broja x</b>, i na to odgovaraju poslednja dva rešenja.` });
      return f;
    },
    draw: (f, input) => [...strip(f, input), center("l", 116, f.line), label("s", 40, 146, "values: ispod je mesto"), ...(f.items.length ? [] : [empty("se", 176)]), ...array(158, f.items, f.look)],
    article: [
      ["Ideja", `<p>Niz bez rupa daje srazmernu šansu bez ikakvog dodatnog posla, jer se bira mesto, a ne broj. ${concept("swap-remove", "swap_remove")} održava niz bez rupa i posle izbacivanja.</p>`],
      ["Zašto dodavanje uopšte traži", `<p>Broj se dodaje u svakom slučaju, pa bi samo dodavanje bilo O(1). Traži se zbog odgovora: da li ga je pre toga bilo. Kad taj odgovor nikome ne treba, dodavanje je jedno ${code("push")}.</p>`],
      ["Kad je ovo zaista najbolje", `<p>Kad je različitih brojeva malo. Sa deset različitih, u proseku se nađe posle desetak poređenja i u nizu od sto hiljada članova. Brojevi su u memoriji jedan do drugog, pa je to jeftinije od jednog heša. U merenju „deset različitih“ niz pobeđuje na svim veličinama.</p>`],
      ["Kad se raspadne", `<p>Kad su svi brojevi različiti, kad se traži broj kog nema, ili kad su primerci traženog broja na kraju niza. Tada poziv traje srazmerno dužini niza. Pošto se to ne može isključiti iz ograničenja zadatka, u najgorem slučaju je O(n).</p>`],
      ["Složenost", `<p><b>Vreme:</b> izvlačenje O(1), dodavanje i izbacivanje O(n). Za 200.000 dodavanja različitih brojeva to je dvadeset milijardi poređenja. <b>Memorija, O(n):</b> četiri bajta po primerku, uz rezervu niza.</p>`],
    ],
  };

  // ---------- 2. samo brojači ----------
  const counts = {
    id: "brojaci", tab: "2. Brojači", name: "Broj i koliko ga puta ima", file: "counts", technique: ["Counting"], title: "Umesto primeraka, samo njihov broj", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "Isti primerci se ne razlikuju, pa je dovoljno zapisati <b>koliko ih je</b>. Dodavanje i izbacivanje menjaju jedan brojač. Izvlačenje mora da nađe čijem delu pripada izabrani redni broj.",
    pro: "Memorija zavisi samo od broja različitih, ma koliko se ponavljali", con: "Izvlačenje prolazi kroz različite brojeve jedan po jedan",
    why: [["Prednost", "Milion primeraka deset različitih brojeva staje u deset redova mape."], ["Mana", "Kad se brojevi ne ponavljaju, izvlačenje prolazi kroz celu mapu."]],
    frames({ calls, seed }) {
      const below = generator(seed), map = new Map(), out = [], told = {}; let total = 0, sum = 0, draws = 0;
      const f = [{ out: [], rows: [], look: {}, line: "…", hl: ["count: HashMap<i32, usize>,", "total: usize,"], say: `Mapa uz svaki broj čuva koliko ga puta ima. Na slici su brojevi redom kojim su se pojavili; u pravoj mapi je red proizvoljan, a to izboru ne smeta.` }];
      calls.forEach(({ op, x }, i) => {
        const look = {}; let line, say, hl, k;
        const times = map.get(x) ?? 0;
        if (op === "insert") {
          map.set(x, times + 1); total++; look[x] = times ? "active" : "found"; out.push(times === 0); line = `${show(x)}: ${times} → ${times + 1}, ukupno ${total}`; hl = ["*times += 1;", "*times == 1"];
          say = times ? `Brojač uz ${show(x)} raste na ${times + 1}. Bilo ga je i ranije, pa je odgovor ${code("false")}.` : `${show(x)} dobija nov red u mapi, sa brojačem 1.${never(told, "ins", " Baš jedinica posle povećanja znači da ga do tada nije bilo.")}`;
        } else if (op === "remove") {
          out.push(times > 0);
          if (times > 1) map.set(x, times - 1); else map.delete(x);
          if (times) { total--; look[x] = "compare"; }
          line = times ? `${show(x)}: ${times} → ${times - 1}, ukupno ${total}` : `${show(x)} nije u mapi`; hl = times === 1 ? ["times.remove();"] : times ? ["*times.get_mut() -= 1;"] : ["let Entry::Occupied(mut times) = self.count.entry(val) else {"];
          say = times > 1 ? `Brojač uz ${show(x)} pada na ${times - 1}. Koji je primerak otišao, nema smisla pitati: svi su isti.` : times ? `Brojač uz ${show(x)} bi pao na nulu, pa se ceo red briše.${never(told, "zero", " Da ostane, mapa bi rasla sa svakim brojem koji je ikad bio unutra, a izvlačenje bi obilazilo prazne redove.")}` : `Reda za ${show(x)} nema: ${code("false")}.`;
        } else {
          k = below(total); let left = k, hit, passed = 0;
          for (const [v, t] of map) { if (left < t) { hit = v; break; } left -= t; look[v] = "compare"; passed++; }
          look[hit] = "found"; out.push(hit); sum += passed + 1; draws++; line = `k = ${k} od ${total}`; hl = ["let mut k = self.below(self.total);", "if k < times {"];
          say = `Izabran je primerak broj ${k}, brojeći od nule. ${passed ? `Preskače se ${passed} ${plural(passed, "broj", "broja", "brojeva")} sa svim primercima, i ostane ${left}: to je ${show(hit)}.` : `Već prvi broj, ${show(hit)}, pokriva to mesto.`}${never(told, "rnd", " Broj sa više primeraka zauzima više mesta na traci, pa odatle srazmerna šansa.")}`;
        }
        f.push({ at: i, out: [...out], rows: [...map], look, k, line, hl, say });
      });
      f.push({ done: true, out, answer: out, rows: [...map], look: {}, line: `različitih: ${map.size}, ukupno: ${total}`, hl: ["for (&val, &times) in &self.count {"], say: draws ? `Broj izvlačenja: ${draws}, a pregledanih redova mape: ${sum}. Kad se brojevi mnogo ponavljaju, to je malo. Kad su svi različiti, redova je koliko i članova.` : "Izvlačenja nije bilo, pa se ni mana nije videla." });
      return f;
    },
    draw(f, input) {
      const m = [...strip(f, input), center("l", 116, f.line), label("s", 40, 146, "count: broj, a ispod je koliko ga puta ima"), ...(f.rows.length ? [] : [empty("se", 176, "prazna")]),
        ...f.rows.map(([v, t], i) => mark.cell("m" + v, X(i), 158, NW - 6, 38, show(v), { size: 16, sub: `× ${t}`, state: f.look[v] ?? "idle" })), label("t", 40, 252, "redni brojevi primeraka: kom broju pripada koje k")];
      let at = 0;
      for (const [v, t] of f.rows) for (let j = 0; j < t; j++, at++) m.push(mark.cell("t" + at, X(at), 264, NW - 6, 28, show(v), { size: 13, sub: String(at), state: at === f.k ? "found" : f.k != null && at < f.k ? "compare" : "seen" }));
      return m;
    },
    article: [
      ["Ideja", `<p>Pošto su primerci jednaki, zbirka je u stvari spisak „broj, koliko puta“. To je ${concept("prebrojavanje", "prebrojavanje")} u kome se brojači menjaju dok program radi.</p>`],
      ["Zašto je izbor pošten", `<p>Zamisli primerke poređane u jedan red, grupu po grupu. Redni broj k se bira ravnomerno od svih ${code("total")}. Prolaz kroz mapu oduzima cele grupe dok k ne padne unutar jedne od njih. Broj sa t primeraka pokriva tačno t vrednosti k, pa je njegova šansa ${code("t / total")}. Redosled grupa nije važan.</p>`],
      ["Zamka: nula u mapi", `<p>Kad brojač padne na nulu, red mora da se obriše. Odgovori bi i bez toga mogli da budu tačni, ali bi mapa pamtila svaki broj koji je ikad prošao, i izvlačenje bi postajalo sve sporije.</p>`],
      ["Kako bi izvlačenje bilo brže", `<p>Umesto prolaza kroz grupe, mogu da se čuvaju zbirovi u ${concept("fenvikovo-stablo", "Fenvikovom stablu")}. Tada su i promena brojača i izvlačenje O(log n). To je pravo rešenje kad su težine velike ili razlomljene, jer se tada primerci ne mogu upisati jedan po jedan.</p>`],
      ["Složenost", `<p><b>Vreme:</b> dodavanje i izbacivanje O(1) u proseku, izvlačenje srazmerno broju različitih, a to je u najgorem slučaju O(n). <b>Memorija:</b> srazmerna broju različitih. Za 100.000 članova, po deset istih, mapa drži 0,28 MB, manje i od samog niza (0,52 MB).</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("entry", "Entry::Occupied")} drži nađeni red, pa provera, smanjenje i eventualno brisanje koriste isto heširanje.</li><li>${concept("or-default", "or_default")} pravi brojač nula kad reda nema, pa dodavanje nema poseban slučaj.</li><li>Prolaz ${code("for (&val, &times) in &self.count")} ide i preko praznih mesta u tabeli, pa je sporiji od prolaza kroz niz iste dužine.</li></ul>`],
    ],
  };

  // ---------- zajedničko za poslednja dva: niz i mesta ----------
  const VW = 40, SW = 32, GAP = 14;
  /** Mapa mesta: broj, pa redom njegova mesta. `slots` ispod mesta ispisuje i njihov redni broj u spisku. */
  function places(y, map, f, slots) {
    const m = []; let x = 28;
    for (const [v, spots] of map) {
      m.push(mark.cell("m" + v, x, y, VW, 32, show(v), { size: 14, state: "seen" })); x += VW + 2;
      spots.forEach((s, j) => { m.push(mark.cell("p" + s.id, x, y, SW - 2, 32, String(s.at), { size: 14, ...(slots ? { sub: String(j) } : {}), state: f.look[s.id] ?? "idle" })); x += SW; });
      x += GAP;
    }
    return m;
  }
  /**
   * Isti tok za oba rešenja; `last` kaže da li se uzima poslednje mesto sa spiska (back_links) ili najmanje iz skupa.
   * Član je { id, v }, a mapa je broj -> [{ id, at }] redom kojim stoje.
   */
  function run({ calls, seed }, last, text) {
    const below = generator(seed), a = [], map = new Map(), out = [], told = {}, f = []; let next = 0;
    const snap = (o) => f.push({ out: [...out], items: a.map((m) => ({ ...m, slot: map.get(m.v)?.findIndex((s) => s.id === m.id) })), map: [...map].map(([v, s]) => [v, s.map((o) => ({ ...o }))]), look: {}, ...o });
    snap({ line: "…", hl: text.fields, say: text.start });
    calls.forEach(({ op, x }, i) => {
      const spots = map.get(x);
      if (op === "insert") {
        const id = next++, at = a.length;
        a.push({ id, v: x }); if (spots) spots.push({ id, at }); else map.set(x, [{ id, at }]);
        out.push(!spots);
        snap({ at: i, look: { [id]: "found" }, line: `${show(x)} → mesto ${at}`, hl: text.insert, say: `${show(x)} ide na kraj niza, na mesto ${at}, a to mesto se dopisuje uz ${show(x)}. ${spots ? `Mesta je sada ${spots.length}, dakle broja je bilo i ranije: ${code("false")}.` : `To mu je prvo mesto: ${code("true")}.`}${last && spots ? never(told, "slot", ` Član pamti i da je u spisku pod brojem ${spots.length - 1}.`) : ""}` });
      } else if (op === "remove" && !spots) {
        out.push(false);
        snap({ at: i, line: `${show(x)} nema nijedno mesto`, hl: text.miss, say: `Uz ${show(x)} ne stoji nijedno mesto, pa nema šta da se izbaci: ${code("false")}. Niz se i ne gleda.` });
      } else if (op === "remove") {
        const j = last ? spots.length - 1 : spots.reduce((b, s, k) => (s.at < spots[b].at ? k : b), 0), [{ id, at: hole }] = spots.splice(j, 1), end = a.length - 1, tail = a[end];
        if (!spots.length) map.delete(x);
        snap({ at: i, look: { [id]: "compare", ...(tail.id === id ? {} : { [tail.id]: "active" }) }, jump: hole === end ? null : [end, hole], line: `rupa je na mestu ${hole}`, hl: text.take, say: `${last ? "Sa kraja spiska" : "Iz skupa"} uz ${show(x)} uzima se mesto <b>${hole}</b>.${never(told, "any", last ? " Primerci su jednaki, pa sme bilo koji, a poslednji se skida bez rupe u spisku." : " Primerci su jednaki, pa sme bilo koje; na slici je uvek najmanje.")} ${hole === end ? "To je baš kraj niza." : `Tu će preći poslednji član, ${show(tail.v)}.`}` });
        a[hole] = tail; a.pop(); out.push(true);
        if (hole === end) snap({ at: i, line: "niz je samo skraćen", hl: ["if let Some("], say: never(told, "end", `<b>Zamka: rupa je bila na kraju.</b> Niko se nije premestio, i mesto ${hole} više ne postoji. Zato se u mapu ne upisuje ništa.`) || `Opet je rupa bila na kraju: mesto ${hole} nestaje, a u mapi nema šta da se ispravi.` });
        else {
          const mine = map.get(tail.v), slot = mine.findIndex((s) => s.id === tail.id);
          mine[slot] = { id: tail.id, at: hole };
          snap({ at: i, look: { [tail.id]: "found" }, line: `${show(tail.v)}: mesto ${end} → ${hole}`, hl: text.fix, say: tail.v === x ? never(told, "same", `<b>Zamka: premešten je isti broj.</b> ${show(x)} je i izbačen i premešten, pa se ista grupa mesta menja dvaput: prvo je iz nje izašlo ${hole}, a sada se ${end} menja u ${hole}. Tačno je zato što je prva izmena već završena.`) || `Opet je premešten isti broj: ${show(x)} sa mesta ${end} prelazi na ${hole}, i to se ispravi među njegovim mestima.` : text.fixed(show(tail.v), end, hole, slot, never(told, "fix", "x")) });
        }
      } else {
        const k = below(a.length), m = a[k], n = map.get(m.v).length;
        out.push(m.v);
        snap({ at: i, look: { [m.id]: "found" }, line: `k = ${k}, šansa ${n}/${a.length}`, hl: text.draw, say: `Slučajno mesto od 0 do ${a.length - 1} je ${k}, a tu je ${show(m.v)}.${never(told, "rnd", " Mapa za ovo ne treba.")} ${n > 1 ? `Broj ima ${n} mesta, pa je i šansa toliko puta veća nego za jedno.` : "Broj ima jedno mesto."}` });
      }
    });
    snap({ done: true, answer: out, line: `na kraju: ${members(a.length)}`, hl: text.fields, say: text.end });
    return f;
  }
  const drawPlaces = (slots, title) => (f, input) => {
    const m = [...strip(f, input), center("l", 112, f.line), label("s", 40, 142, slots ? "values: broj, pod njim red u spisku, pa mesto" : "values: ispod je mesto"), ...(f.items.length ? [] : [empty("se", 204)])];
    f.items.forEach((o, i) => {
      m.push(mark.cell("v" + o.id, X(i), 184, NW - 6, 38, show(o.v), { size: 16, ...(slots ? {} : { sub: String(i) }), state: f.look[o.id] ?? "idle" }));
      if (slots) m.push(mark.cell("k" + o.id, X(i), 224, NW - 6, 22, o.slot < 0 || o.slot == null ? "" : String(o.slot), { size: 13, sub: String(i), state: f.look[o.id] ?? "dim" }));
    });
    if (f.jump) m.push(mark.arc("j", mid(f.jump[0]), mid(f.jump[1]), 182, { state: "active", lift: 26 }));
    const y = slots ? 296 : 270;
    return [...m, label("p", 28, y, title), ...(f.map.length ? [] : [label("pe", 28, y + 34, "prazna", { size: 13 })]), ...places(y + 12, f.map, f, slots)];
  };

  // ---------- 3. skupovi mesta ----------
  const sets = {
    id: "skupovi", tab: "3. Skupovi mesta", name: "Niz i skup mesta za svaki broj", file: "sets_of_places", technique: ["Hash table"], title: "Mapa uz broj čuva skup svih njegovih mesta", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "Najkraći put od zadatka 380: umesto jednog mesta, uz broj stoji <b>skup mesta</b>. Skup ume i da doda i da izbaci određeno mesto bez traženja.",
    pro: "Jasno i kratko; svaka izmena je jedan upis ili brisanje u skupu", con: "Mnogo heširanja i memorije, a uzimanje „bilo kog“ mesta iz ispražnjenog skupa ume da postane sporo",
    why: [["Prednost", "Niz ostaje običan niz brojeva, a mapa se sama brine o mestima."], ["Mana", "„Bilo koji član“ heš skupa se traži prolazom kroz tabelu, a tabela se brisanjem ne smanjuje."]],
    frames: (input) => run(input, false, {
      fields: ["values: Vec<i32>,", "places: HashMap<i32, HashSet<usize>>,"], insert: ["spots.insert(self.values.len());", "self.values.push(val);"], miss: ["let Some(spots) = self.places.get_mut(&val) else {"],
      take: ["let hole = *spots.iter().next().expect(", "spots.remove(&hole);"], fix: ["spots.remove(&self.values.len());", "spots.insert(hole);"], draw: ["let k = self.below(self.values.len());", "self.values[k]"],
      start: `Niz odgovara na pitanje „ko je na mestu k“. Mapa odgovara na pitanje „na kojim je mestima x“, i to skupom, jer mesta može da bude više.`,
      fixed: (v, end, hole, slot, first) => `${v} je prešao sa mesta ${end} na ${hole}. Iz njegovog skupa izlazi ${end}, a ulazi ${hole}.${first ? " Oba koraka su O(1), jer skup mesto nalazi heširanjem." : ""}`,
      end: `Nijedan poziv nije pregledao niz. Ali svako izbacivanje dira do tri skupa i mapu, i svaki put hešira. Sledeće rešenje isti posao radi bez skupova.`,
    }),
    draw: drawPlaces(false, "places: broj, pa skup njegovih mesta"),
    article: [
      ["Ideja", `<p>U ${easier("niz_i_mapa", "zadatku 380")} mapa uz broj čuva jedno mesto. Čim se dozvoli ponavljanje, potrebna je zbirka mesta koja ume tri stvari bez traženja: da doda mesto, da izbaci određeno mesto i da da bilo koje. ${concept("hashset", "HashSet")} prve dve radi u O(1).</p>`],
      ["Zašto mora i brisanje određenog mesta", `<p>Kad se poslednji član premesti, iz skupa njegovog broja treba da izađe baš staro mesto, dakle zadata vrednost. Da su mesta u običnom spisku, moralo bi da se traži gde u spisku stoji to mesto. Zato je skup prirodan prvi izbor.</p>`],
      ["Zašto je tačno", `<p>Posle svakog poziva važi: mesto i je u skupu broja x tačno onda kad na mestu i stoji x. Izbacivanje menja dve stvari. Rupa izlazi iz skupa izbačenog broja. Premeštenom broju staro mesto (dužina skraćenog niza) izlazi, a rupa ulazi. Ako su to isti broj, obe izmene pogađaju isti skup, i rezultat je i dalje tačan, jer se rade jedna za drugom.</p>`],
      ["Zamka: „bilo koje mesto“ nije besplatno", `
        <p>${code("iter().next()")} kreće od početka tabele i ide do prvog popunjenog mesta. Kad se skup prazni, uvek se skida baš prvi, pa početak tabele ostaje prazan i put je sve duži. Tabela se pri tome ne smanjuje.</p>
        <p>Zato izbacivanje u najgorem slučaju nije O(1), nego srazmerno najvećoj veličini skupa. U merenju je to raspored „pražnjenje“: vreme po pozivu tu raste sa n, dok kod izabranog rešenja jedva raste. Slučaj je redak: potrebno je da jedan broj ima mnogo primeraka, da se svi redom izbacuju, a da na kraj niza dolazi neki drugi broj.</p>`],
      ["Složenost", `<p><b>Vreme:</b> dodavanje i izvlačenje O(1) u proseku. Izbacivanje je O(1) dok skup nije ispražnjena velika tabela, a inače O(n). <b>Memorija, O(n)</b>, ali sa velikim činiocem: za 100.000 različitih brojeva 13,2 MB, jer svaki ima svoj heš skup sa sopstvenom tabelom.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("spots.remove(&hole)")} mora da bude pre nego što se mapa ponovo dira. Pozajmica ${code("spots")} se tu završava, i ${code("self.places")} je opet slobodan.</li><li>Prazan skup se briše iz mape, inače bi mapa čuvala svaki broj koji je ikad bio unutra.</li><li>${code("expect")} kod premeštenog piše zašto ne može da pukne: broj je još u nizu, pa ima bar jedno mesto.</li></ul>`],
    ],
  };

  // ---------- 4. veze u oba smera ----------
  const links = {
    id: "veze", tab: "4. Veze u oba smera", name: "Niz i spisak mesta, sa vezom nazad", file: "back_links", best: true, technique: ["Hash table"], title: "Član pamti i gde je zapisan u spisku mesta", height: 370,
    time: "O(1)", space: "O(n)",
    lead: "Uz broj stoji <b>običan spisak</b> mesta, a član u nizu pamti pod kojim je rednim brojem u tom spisku. Kad se član premesti, sam kaže koji red treba ispraviti, pa skup nije potreban.",
    pro: "Sva tri poziva su O(1) u proseku, i dok se jedan broj prazni, sa najviše dva heširanja po pozivu", con: "Dve strukture pokazuju jedna na drugu, pa svaka izmena mora da ispravi obe",
    why: [["Zašto ovo", "Jedino od rešenja kome nijedan poziv ne traži prolaz, ni kroz niz, ni kroz mapu, ni kroz tabelu skupa."], ["Ključ", "Uvek se skida poslednje mesto sa spiska, pa u spisku nikad nema rupe i nijedan drugi član ne menja svoj red."]],
    frames: (input) => run(input, true, {
      fields: ["values: Vec<(i32, usize)>,", "places: HashMap<i32, Vec<usize>>,"], insert: ["spots.push(self.values.len());", "self.values.push((val, spots.len() - 1));"], miss: ["let Entry::Occupied(mut spots) = self.places.entry(val) else {"],
      take: ["let hole = spots.get_mut().pop().expect("], fix: ["if let Some(&(moved, slot)) = self.values.get(hole) {", "spots[slot] = hole;"], draw: ["let k = self.below(self.values.len());", "self.values[k].0"],
      start: `Veza ide u oba smera. Iz mape: broj x je na ovim mestima. Iz niza: ovaj član je u spisku svog broja pod ovim rednim brojem. Mali broj pod članom je baš taj red.`,
      fixed: (v, end, hole, slot, first) => `${v} je prešao na mesto ${hole}. Uz njega piše red ${slot}, pa se u njegovom spisku red ${slot} menja iz ${end} u ${hole}.${first ? " <b>Ništa nije traženo.</b>" : ""}`,
      end: `Najskuplji poziv je izbacivanje: jedno skidanje sa kraja spiska, jedno premeštanje u nizu i jedan upis u spisak premeštenog. Nijedan korak ne zavisi od broja članova.`,
    }),
    draw: drawPlaces(true, "places: broj, pa spisak njegovih mesta; ispod je red u spisku"),
    article: [
      ["Ideja", `<p>Skup je u prethodnom rešenju služio samo da se pronađe gde je zapisano staro mesto premeštenog člana. To ne mora da se traži ako član sam zna. Uz svaki broj u nizu stoji ${code("slot")}, redni broj njegovog mesta u spisku ${code("places[broj]")}. Tada je dovoljan običan ${concept("vec", "Vec")}.</p>`],
      ["Pravilo koje uvek važi", `
        <p>Za svako mesto i u nizu, ako je tamo ${code("(x, s)")}, onda je ${code("places[x][s] = i")}. I obrnuto: svako zapisano mesto pokazuje na člana koji pokazuje nazad na njega.</p>
        <ul><li><b>Dodavanje</b> upisuje na kraj niza i na kraj spiska, pa su oba nova broja jednaka starim dužinama.</li>
        <li><b>Izbacivanje</b> skida poslednje mesto sa spiska. Niko drugi u tom spisku ne menja red.</li>
        <li><b>Premeštanje</b> menja mesto jednom članu, a njegov red ostaje isti. Zato se ispravlja tačno jedan zapis.</li></ul>`],
      ["Zašto nema problema kad su isti broj", `
        <p>Neka se izbacuje x, a i poslednji član je x. Sa spiska je skinuto mesto ${code("hole")}, ono sa najvećim redom. Ako poslednji član nije baš taj, njegov red je manji, dakle i dalje postoji u skraćenom spisku. Upis ${code("spots[slot] = hole")} zato uvek pogađa postojeći red.</p>
        <p>Ako poslednji član <b>jeste</b> baš taj, rupa je na kraju niza. Posle skraćivanja na mestu ${code("hole")} nema nikoga, ${code("get")} vraća ${code("None")} i ne upisuje se ništa. Drugih slučajeva nema.</p>`],
      ["Zašto baš poslednje mesto sa spiska", `<p>Primerci su jednaki, pa je dozvoljen bilo koji. Da se uzme mesto iz sredine spiska, ostala bi rupa. Mogla bi i ona da se popuni poslednjim iz spiska, ali bi onda i tom članu trebalo ispraviti ${code("slot")}. Skidanje sa kraja je najjeftinije.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> u proseku za sva tri poziva. Dodavanje povremeno udvostruči niz, spisak ili mapu, a cena se raspodeli na ostale pozive. Izvlačenje je jedno čitanje. <b>Memorija, O(n):</b> za 100.000 različitih brojeva 9,6 MB. Kad se svaki ponavlja deset puta, 3,9 MB, više nego sa skupovima (3,1 MB). Najviše odlazi na posebne spiskove: i za jedno jedino mesto se odvoje četiri.</p>`],
      ["Šta bi smanjilo memoriju", `<p>Mesto i red mogu da budu ${code("u32")}, pa član pada sa 16 na 8 bajtova. Veća ušteda je da se spiskovi ne prave posebno, nego da svaki član pamti prethodni i sledeći primerak istog broja, kao u povezanoj listi unutar niza. Upisa pri izbacivanju je tada više, a kod je duži.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("entry", "Entry::Occupied")} dozvoljava da se sa spiska skine mesto i da se prazan red odmah obriše, uz jedno heširanje.</li><li>${code("spots.push(…)")} ide pre ${code("values.push((val, spots.len() - 1))")}: tako nijedan broj ne mora da se pamti sa strane.</li><li>${concept("if-let", "if let")} sa obrascem ${code("Some(&(moved, slot))")} kopira oba broja iz niza, pa pozajmica niza ne traje dok se menja mapa.</li></ul>`],
    ],
  };

  // ---------- 5. zamka ----------
  const answers = ({ calls, seed }) => listOnly.frames({ calls, seed }).at(-1).answer;
  const trap = {
    id: "zamka", tab: "Zamka", title: "Isti posao, drugi redosled: mesto koje ne postoji", height: 330,
    lead: "Rešenje sa skupovima često se napiše bez provere da li je rupa na kraju. Tada od <b>redosleda</b> dva reda zavisi da li u skupu ostaje mesto kog u nizu više nema.",
    frames(input) {
      const a = input.calls.find((c) => c.op === "insert").x, b = input.calls.find((c) => c.op === "insert" && c.x !== a)?.x ?? (a === 0 ? 1 : 0), A = show(a), f = [];
      const add = (now, wrong, right, say, o = {}) => f.push({ now, wrong, right, say, ...o });
      add([a, b, a], [0, 2], [0, 2], `Unutra su ${A}, ${show(b)}, ${A}, a broj ${A} je na mestima 0 i 2. Poziv je ${code(`remove(${A})`)}, a skup je dao <b>mesto 2</b>. To je i kraj niza.`);
      add([a, b, a], [0], [0], `Oba načina počinju isto: mesto 2 izlazi iz skupa, jer se taj primerak izbacuje.`, { hole: 2 });
      add([a, b], [0], [0, 2], `Niz je skraćen. „Premešteni“ je opet ${A}, sa starim mestom 2 i novim mestom 2. Gore se prvo <b>briše staro</b>: njega više nema, pa se ne desi ništa. Dole se prvo <b>upisuje novo</b>.`, { step: 1 });
      add([a, b], [0, 2], [0], `Sada druga polovina posla. Gore se upisuje novo mesto, i 2 se vraća u skup. Dole se briše staro mesto, i 2 izlazi.`, { step: 2 });
      add([a, b], [0, 2], [0], `Niz ima samo mesta 0 i 1. Gornji skup tvrdi da je ${A} i na mestu 2. Sledeće dodavanje broja ${A} bi dalo pogrešnu dužinu skupa, a izbacivanje bi moglo da posegne za mestom kog nema i da prekine program.`, { step: 3, answer: answers(input) });
      return f;
    },
    draw(f) {
      const m = [label("a", 40, 24, "niz")], row = (key, y, t, spots, bad) => {
        m.push(label(key, 40, y, t));
        spots.forEach((s, i) => m.push(mark.cell(`${key}${s}`, X(i), y + 12, NW - 6, 36, String(s), { size: 16, state: s === 2 && f.step ? (bad ? "compare" : "active") : "idle" })));
      };
      f.now.forEach((v, i) => m.push(mark.cell("n" + i, X(i), 36, NW - 6, 38, show(v), { size: 16, sub: String(i), state: i === 2 ? "active" : "idle" })));
      row("w", 136, "pogrešno: obriši staro mesto, pa upiši novo", f.wrong, true);
      row("r", 226, "ispravno: upiši novo mesto, pa obriši staro", f.right, false);
      if (f.hole != null) m.push(center("h", 312, "mesto 2 je izašlo iz oba skupa", { size: 14 }));
      if (f.step === 3) m.push(center("h", 312, "mesto 2 ne postoji, a gornji skup ga čuva", { size: 14 }));
      return m;
    },
    article: [
      ["Odakle greška", `<p>Bez provere „da li je rupa na kraju“, kod uvek radi iste korake, i kad se niko nije premestio. Staro i novo mesto su tada isti broj. „Obriši pa upiši“ ga ostavi u skupu, a „upiši pa obriši“ ga izbaci. Drugi redosled je tačan u svim slučajevima, ali izgleda kao slučajan, pa ga neko pri sređivanju koda lako okrene.</p>`],
      ["Kad je rupa na drugom mestu", `<p>Da je skup dao mesto 0, oba redosleda bi bila tačna: 0 izađe, pa 2 izađe i 0 uđe, i ostane skup sa jednim mestom, 0. To što su izbačeni i poslednji član isti broj samo po sebi ne smeta. Smeta samo kad su isto <b>mesto</b>.</p>`],
      ["Zašto to testovi lako promaše", `<p>Koje mesto da skup, zavisi od slučajnih ključeva heša. Isti program zato na istim pozivima nekad prođe, a nekad padne. U testovima ovog zadatka se zato prolaze svi nizovi do osam poziva nad dva broja, a sama greška ima i svoj test, sa zadatim mestom.</p>`],
      ["Kako je ovde rešeno", `<p>U oba rešenja sa mapom niz se prvo skrati, pa se pogleda ko je na mestu rupe. Ako nema nikoga, nema ni ispravke. Redosled upisa tada više nije važan, i ne mora da se objašnjava.</p>`],
    ],
  };

  const ex = "insert 15, insert 40, insert 72, insert 40, random, remove 15, random, remove 72, remove 40, remove 15, insert 40, insert 8, random";
  LC.start({
    strict: true,
    number: 381, title: "Insert Delete GetRandom O(1) - Duplicates allowed", difficulty: "Teško", url: "https://leetcode.com/problems/insert-delete-getrandom-o1-duplicates-allowed/",
    meta: {
      date: "2026-12-30",
      card: "slucajan-clan",
      summary: "Zbirka sa ponavljanjem u kojoj su dodavanje, izbacivanje i izvlačenje O(1), a šansa je srazmerna broju primeraka.",
      topics: ["Array", "Hash table", "Random numbers"],
      techniques: ["Brute force", "Counting", "Hash table"],
      structures: ["HashMap", "HashSet", "Vec"],
      rust: ["Default", "entry", "get", "if let", "impl and methods", "let else", "or_default", "position", "push and pop", "swap_remove"],
    },
    input: {
      fields: [{ id: "calls", label: "pozivi", size: 64 }, { id: "seed", label: "seme", size: 6 }],
      presets: [
        { label: "Rupa na kraju, i premešten isti broj", values: { calls: ex, seed: "4" } },
        { label: "LeetCode primer", values: { calls: "insert 1, insert 1, insert 2, random, remove 1, random", seed: "1" } },
        { label: "Svi isti", values: { calls: "insert 7, insert 7, insert 7, random, remove 7, remove 7, random, remove 7, remove 7", seed: "1" } },
        { label: "Pražnjenje jednog broja", values: { calls: "insert 5, insert 5, insert 5, insert 8, insert 8, insert 8, remove 5, remove 5, remove 5, random", seed: "7" } },
        { label: "Negativni i nula", values: { calls: "insert -7, insert 0, insert -7, remove -7, random, insert 7, remove 0, random, remove -7, random", seed: "2" } },
      ],
      parse(q) {
        const parts = q.calls.toLowerCase().split(/[,;]+/).map((t) => t.trim()).filter(Boolean), inside = [];
        if (!parts.length || parts.length > MAX_CALLS) throw new Error(`pozivi: od 1 do ${MAX_CALLS}, razdvojeni zarezom.`);
        const calls = parts.map((t) => {
          const m = /^(insert|remove|random)(?:\s+(-?\d+))?$/.exec(t);
          if (!m || (m[1] === "random") !== (m[2] == null)) throw new Error(`pozivi: „${LC.esc(t)}“ nije insert broj, remove broj ni random.`);
          if (m[1] === "random") { if (!inside.length) throw new Error("pozivi: random iz prazne zbirke nije dozvoljen."); return { op: "random" }; }
          const x = Number(m[2]) || 0;
          if (x < -99 || x > 999) throw new Error("pozivi: za prikaz su brojevi od −99 do 999.");
          if (m[1] === "insert") inside.push(x); else if (inside.includes(x)) inside.splice(inside.indexOf(x), 1);
          if (inside.length > MAX_SIZE) throw new Error(`pozivi: za prikaz unutra može da bude najviše ${MAX_SIZE} brojeva odjednom.`);
          return { op: m[1], x };
        });
        if (calls.every((c) => c.op !== "insert")) throw new Error("pozivi: potreban je bar jedan insert.");
        const seed = Number(q.seed);
        if (!Number.isInteger(seed) || seed < 0 || seed > 999999) throw new Error("seme: ceo broj od 0 do 999999.");
        return { calls, seed };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), kinds = [1, 2, 3, 12][r(4)], values = range(kinds).map((i) => i * 37 - 60), inside = [], calls = [], count = 1 + r(MAX_CALLS);
        while (calls.length < count) {
          const x = values[r(kinds)], op = calls.length === 0 ? "insert" : ["insert", "insert", "remove", "remove", "random"][r(5)];
          if (op === "random") { if (inside.length) calls.push({ op }); continue; }
          if (op === "insert") { if (inside.length === MAX_SIZE) continue; inside.push(x); } else if (inside.includes(x)) inside.splice(inside.indexOf(x), 1);
          calls.push({ op, x });
        }
        return { calls, seed: r(1000) };
      },
      /** Nezavisno od scena: samo brojači, pa se proverava svaki odgovor. */
      valid({ calls }, got) {
        const times = {};
        return got.length === calls.length && calls.every(({ op, x }, i) => {
          if (op === "random") return times[got[i]] > 0;
          const had = (times[x] ?? 0) > 0;
          if (op === "insert") { times[x] = (times[x] ?? 0) + 1; return got[i] === !had; }
          if (had) times[x]--;
          return got[i] === had;
        });
      },
    },
    scenes: [task, listOnly, counts, sets, links, trap],
    compare: {
      nLabel: "članova",
      layouts: [["distinct", "skoro svi različiti"], ["repeated", "deset različitih"], ["drain", "pražnjenje jednog broja"]],
      benchNote: "Vreme je <b>po pozivu</b>. U prva dva rasporeda se u krug izbaci slučajan član, doda jedan i izvuče jedan, pa veličina ostaje ista. U trećem se jedan broj doda n/2 puta, pa drugi n/2 puta, pa se prvi n/2 puta izbaci. Medijana 9 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu.",
      verdictTitle: "Izabrano: niz i spisak mesta, sa vezom nazad",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 20 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { list_only: "samo niz", counts: "brojači", sets_of_places: "skupovi mesta" }, kinds = { distinct: "skoro svi različiti", repeated: "deset različitih", drain: "pražnjenje" };
        const loses = Object.keys(kinds).flatMap((k) => Object.keys(names).flatMap((v) => { const rows = bench[k].filter((r) => r[v] < r.back_links * 0.95); return rows.length ? [`${names[v]}, ${kinds[k]}: ${rows.map((r) => `n = ${num(r.n)} (${t(r[v])} prema ${t(r.back_links)})`).join(", ")}`] : []; }));
        const big = at("distinct", 100000), rep = at("repeated", 100000), d = at("drain", 100000), d3 = at("drain", 1000);
        return `<p>Jedino rešenje kod kog su sva tri poziva O(1) u proseku, bez obzira na to koliko se brojevi ponavljaju. Sa 100.000 skoro različitih članova poziv traje ${t(big.back_links)}.</p>
        <ul><li><b>Zašto ne skupovi mesta:</b> ista zamisao, ali više heširanja. Za 100.000 članova traju ${t(big.sets_of_places)} kad su različiti i ${t(rep.sets_of_places)} kad ih je deset različitih, prema ${t(big.back_links)} i ${t(rep.back_links)}. Pri pražnjenju rastu sa ${t(d3.sets_of_places)} za hiljadu na ${t(d.sets_of_places)} za sto hiljada članova, a izabrano sa ${t(d3.back_links)} na ${t(d.back_links)}.</li>
        <li><b>Zašto ne samo niz:</b> kad su brojevi različiti, traži se redom: ${t(big.list_only)}, ${x(big.list_only, big.back_links)} puta duže.</li>
        <li><b>Zašto ne brojači:</b> izvlačenje prolazi kroz sve različite brojeve: ${t(big.counts)}.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}. Gubi i u memoriji: za 100.000 različitih drži 9,6 MB, a sam niz 0,5 MB. Skupovi tada drže 13,2 MB, ali kad se svaki broj ponavlja deset puta troše manje od izabranog: 3,1 prema 3,9 MB.</li>
        <li><b>Koliko košta heširanje:</b> isto rešenje sa kratkom heš funkcijom, jednim množenjem, traje ${t(rep.quick_hash)} umesto ${t(rep.back_links)} za deset različitih, i ${t(big.quick_hash)} umesto ${t(big.back_links)} za skoro sve različite. Podrazumevana funkcija je ostavljena zato što brojeve bira korisnik, pa kratku može namerno da navede na sudare.</li></ul>
        <p>Kad se unapred zna da je različitih brojeva samo nekoliko, običan niz je i brži i prostiji. Kad ih je malo, a primeraka vrlo mnogo, brojači troše najmanje memorije.</p>`;
      },
      article: [
        ["Ko šta radi brzo", `
          <table><thead><tr><th>rešenje</th><th>dodaj</th><th>izbaci</th><th>izvuci</th></tr></thead><tbody>
          <tr><td>samo niz</td><td>O(n)</td><td>O(n)</td><td>O(1)</td></tr>
          <tr><td>brojači</td><td>O(1)</td><td>O(1)</td><td>O(n)</td></tr>
          <tr><td>skupovi mesta</td><td>O(1)</td><td>O(1), u najgorem O(n)</td><td>O(1)</td></tr>
          <tr><td>veze u oba smera</td><td>O(1)</td><td>O(1)</td><td>O(1)</td></tr></tbody></table>
          <p>Sve sa mapom je u proseku, uz pretpostavku da heš raspoređuje ravnomerno.</p>`],
        ["Opšti postupak: ko se premešta, neka zna ko pokazuje na njega", `<p>Kad se predmet u memoriji ili nizu pomera, svaka veza ka njemu mora da se ispravi. Ako predmet zna gde su te veze, ispravka je stalna. Isto rade ${`<a href="../../data_structures/indexed_heap/index.html">hip sa indeksom</a>`}, gde član hipa zna svoj ključ, i dvostruko povezana lista u zadatku ${problem("0146", "lru_cache", "zadatak", "LRU Cache")}, gde karika zna oba suseda.</p>`],
        ["Kad su težine velike", `<p>Ako jedan član treba da ima šansu milion puta veću od drugog, primerci se ne upisuju. Čuvaju se težine, a izbor ide preko zbirova: bira se broj od 0 do ukupnog zbira, i ${concept("binarna-pretraga", "binarnom pretragom")} se nađe u čiji deo je pao. Kad se težine i menjaju, zbirove drži ${concept("fenvikovo-stablo", "Fenvikovo stablo")}, i sve je O(log n).</p>`],
        ["Kako je proverena raspodela", `<p>Test ubaci i izbaci nekoliko brojeva tako da ostanu 1 jednom, 2 dvaput, 3 triput i 4 četiri puta, pa izvuče 100.000 puta. Očekuje se redom 10, 20, 30 i 40 hiljada, a odstupanje se meri hi-kvadratom. Seme je stalno, pa test uvek daje isti rezultat.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređeno stablo mesta</b> (${code("BTreeSet")}) umesto heš skupa. Uzimanje najmanjeg mesta je tada uvek O(log n), pa nestaje sporost pri pražnjenju, ali nijedan poziv više nije O(1).</li>
          <li><b>Povezani primerci unutar niza.</b> Umesto posebnih spiskova, član pamti prethodni i sledeći isti broj. Ista zamisao kao izabrano rešenje, sa manje memorije i više upisa.</li>
          <li><b>Mapa sa brojačima i niz različitih brojeva.</b> Izvlačenje bi moralo da baca ponovo da bi šansa bila srazmerna, a kad jedan broj ima mnogo više primeraka od ostalih, bacanja bude mnogo.</li></ul>`],
      ],
    },
  });
})();
