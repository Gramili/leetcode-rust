// Local results, then merge: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 330, answerOf = ([name, n]) => `najprodavaniji: ${name}, komada: ${n}`;

  // ---------- račun, isti kao u src/ ----------
  const chunks = ({ sales, parts }) => { const size = Math.ceil(sales.length / parts), out = []; for (let i = 0; i < sales.length; i += size) out.push({ from: i, items: sales.slice(i, i + size) }); return out; };
  const tally = (items) => { const m = new Map(); items.forEach((s) => m.set(s, (m.get(s) ?? 0) + 1)); return m; };
  /** Najviše komada; kod istog broja prvi po imenu, kao `(n, Reverse(name))`. */
  const top = (entries) => [...entries].reduce((a, b) => (b[1] > a[1] || (b[1] === a[1] && b[0] < a[0]) ? b : a));
  const longest = (list) => Math.max(...list.map((p) => p.items.length));
  const keysOf = (sales) => [...new Set(sales)];

  // ---------- zajednički crtež ----------
  // Gore prodaje podeljene na niti, ispod po jedan red za svaku mapu. Isti proizvod je uvek u istoj koloni.
  const KX = 100, KW = 102, GAP = 14;
  const salesRow = (input, look) => {
    const list = chunks(input), n = input.sales.length, w = Math.min(66, (728 - (list.length - 1) * GAP) / n), m = [];
    let x = 16;
    list.forEach((p, t) => {
      m.push(label(`t${t}`, x, 22, `nit ${t + 1}`));
      p.items.forEach((s, i) => { m.push(mark.cell(`s${p.from + i}`, x, 32, w - 4, 32, s, { size: 12, state: look(t, i) })); x += w; });
      x += GAP;
    });
    return m;
  };
  const mapRow = (key, y, title, map, keys, look = () => "idle") => [label(`${key}l`, 16, y + 21, title), ...keys.flatMap((k, i) => (map.has(k) ? [mark.cell(`${key}${i}`, KX + i * (KW + 4), y, KW, 32, `${k}: ${map.get(k)}`, { size: 13, state: look(k) })] : []))];
  const board = (f, input) => {
    const keys = keysOf(input.sales), m = salesRow(input, f.look ?? (() => "idle"));
    (f.rows ?? []).forEach((r, i) => { if (r.text) m.push(label(`r${i}l`, 16, 109 + i * 38, `nit ${i + 1}`), mark.cell(`w${i}`, KX, 88 + i * 38, 314, 32, r.text, { size: 13, state: r.state })); else m.push(...mapRow(`r${i}`, 88 + i * 38, `nit ${i + 1}`, r.map, keys, r.look)); });
    if (f.all) m.push(...mapRow("a", 210, "zajedno", f.all, keys, f.allLook));
    if (f.steps != null) m.push(mark.text("st", 16, 270, `koraka: ${f.steps}`, { size: 14, cls: "strong" }));
    if (f.locks != null) m.push(mark.text("lk", 206, 270, `zaključavanja: ${f.locks}`, { size: 14, cls: "strong" }));
    if (f.out) m.push(mark.cell("out", 16, 284, 728, 34, f.out[0], { size: 14, state: f.out[1] }));
    return m;
  };
  const upTo = (c) => (t, i) => (i < c - 1 ? "seen" : i === c - 1 ? "active" : "idle");
  const isTop = (map) => (k) => (k === top(map)[0] ? "active" : "idle");
  /** Prvi deo je isti kod oba oblika sa mapom po niti: svaka broji svoje, sve istovremeno. */
  const counting = (input, start, hl) => {
    const list = chunks(input), size = longest(list), f = [start];
    for (let c = 1; c <= size; c++) f.push({
      look: upTo(c), rows: list.map((p) => ({ map: tally(p.items.slice(0, c)), look: (k) => (p.items[c - 1] === k ? "active" : "idle") })), steps: c, locks: 0, hl,
      say: c === 1 ? `Prvi korak: svaka nit upisuje svoju prvu prodaju u svoju mapu. Niti koje rade istovremeno: ${code(list.length)}, a nijedna ne čeka.` : c === size ? `Korak ${code(c)}: ${list.length > 1 ? "delovi su prebrojani. Trajalo je koliko i najduži deo." : "sve je prebrojano. Deo je bio samo jedan."}` : `Korak ${code(c)}: opet po jedna prodaja ${list.length > 1 ? "u svakoj niti" : "u jedinoj niti"}.`,
    });
    return { f, list, size, maps: list.map((p) => tally(p.items)) };
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koji proizvod se najviše prodaje", height: H,
    lead: "Prodaje su redom upisane, po jedan proizvod u svakoj. Traži se koji se pojavljuje najviše puta. Posao treba podeliti na više niti, a odgovor mora da bude isti kao kad broji jedna.",
    article: [
      ["Šta se tačno traži", `
        <p>Funkcija dobija isečak sa imenima i broj delova, a vraća ime i broj komada. Kad dva proizvoda imaju isti broj, uzima se onaj čije je ime prvo po redu znakova. Prazan spisak daje <code>None</code>.</p>`],
      ["Zašto to nije samo zbir", `
        <p>Kod običnog zbira podela je laka: svaka nit sabere svoj deo, pa se sabiraju zbirovi. Ovde se traži <b>najveći</b> od brojeva koje niko još nema cele. Deo prodaja kaže samo koliko je puta proizvod viđen <b>u tom delu</b>. Zato treba odlučiti šta nit predaje kad završi.</p>`],
      ["Kako čitati crtež", `
        <p>Svaki proizvod ima svoju kolonu, istu u svim redovima, pa se delovi sabiraju odozgo nadole. Korak je jedan upis u mapu. Pokretanje niti, zaključavanje i izbor najvećeg na kraju se ne broje; koliko stvarno traju, pokazuje merenje u poređenju.</p>`],
    ],
    frames(input) {
      const { sales } = input, list = chunks(input), all = tally(sales), best = top(all), maps = list.map((p) => tally(p.items)), rows = (n) => maps.slice(0, n).map((map) => ({ map, look: isTop(map) }));
      const f = [{ say: `Prodaja: ${code(sales.length)}, a različitih proizvoda: ${code(all.size)}. Delova na koje je spisak podeljen: ${code(list.length)}.` }];
      f.push({ look: () => "seen", all, steps: sales.length, say: `Kad broji jedna nit, ima jednu mapu i upisuje u nju redom. Koraka je koliko i prodaja: ${code(sales.length)}.` });
      list.forEach((p, t) => f.push({ look: (u) => (u === t ? "active" : u < t ? "seen" : "idle"), rows: rows(t + 1), say: `Nit ${code(t + 1)} vidi samo svoj deo, i u njemu je prvi proizvod ${code(top(maps[t])[0])}, komada: ${code(top(maps[t])[1])}.` }));
      const hidden = maps.every((m) => top(m)[0] !== best[0]);
      f.push({ look: () => "seen", rows: rows(list.length), all, allLook: (k) => (k === best[0] ? "found" : "idle"), answer: answerOf(best), out: [answerOf(best), "found"], say: hidden ? `Zajedno je prvi ${code(best[0])}, komada: ${code(best[1])}. <b>Nijedna nit to nije mogla da zna</b>, jer u njenom delu nije bio prvi. Pitanje je gde se brojevi sastaju, i kada.` : `Zajedno je prvi ${code(best[0])}, komada: ${code(best[1])}. ${list.length > 1 ? `${maps.some((m) => m.get(best[0]) === best[1]) ? "Ovde su svi njegovi komadi u jednom delu, ali ta nit ne može da zna da ih drugde nema." : "Ceo broj ne zna nijedna nit posebno."} Pitanje je gde se brojevi sastaju, i kada.` : "Deo je jedan, pa ovde nema šta da se spaja."}` });
      return f;
    },
    draw: board,
  };

  // ---------- 1. zajednička mapa ----------
  const LOCK = "*counts.lock().unwrap().entry(*name).or_insert(0) += 1;";
  const shared = {
    id: "brava", tab: "1. Zajednička mapa", name: "Jedna mapa iza brave", file: "shared", title: "Niti ima više, a upisuje uvek jedna", height: H,
    time: "O(n)", space: "O(različitih)",
    lead: "Najkraći put od jedne niti do više: mapa ostane jedna, a oko nje dođe <code>Mutex</code>. Rezultat je tačan. Ali ceo posao ove petlje je baš ono što brava ne da dvema nitima odjednom.",
    pro: "Tačno, kratko, i trenutno stanje se u svakom trenutku može pročitati", con: "Zaključavanja ima koliko i prodaja, i niti čekaju jedna drugu",
    article: [
      ["Zašto brava mora", `
        <p>Dve niti ne mogu da dobiju istu mapu za izmenu. Bez brave se ovo ne prevodi: E0499, <i>cannot borrow counts as mutable more than once at a time</i>. Primer je u <code>lib.rs</code>. Greška zato nikad nije pogrešan rezultat, nego samo pitanje brzine.</p>`],
      ["Gde nestane ubrzanje", `
        <p>Podela pomaže onom delu posla koji može da teče istovremeno. Ovde nit uzme ime iz svog dela, i sve ostalo radi pod bravom: heš, traženje mesta u mapi, sabiranje. Zato na crtežu jedna nit upisuje, a ostale stoje, i broj koraka je isti kao za jednu nit.</p>`],
      ["Šta crtež ne pokazuje", `
        <p>Zaključavanje na crtežu ne traje ništa. U stvarnosti se uz svaki upis plaća i brava, i seljenje podataka iz keša jednog jezgra u keš drugog. Zašto to seljenje košta i kad brave nema, na stranici je <a href="../../memory/false_sharing/index.html">False sharing</a>.</p>`],
      ["Ne pomaže kraće držanje", `
        <p>Obično pravilo je da se brava drži što kraće, i o tome je <a href="../lock_scope/index.html">Short lock scope</a>. Ovde se već drži najkraće moguće: jedan izraz. Nevolja nije koliko dugo, nego <b>koliko puta</b>. Jedna brava za ceo deo bi broj zaključavanja smanjila, ali bi niti tada radile jedna posle druge.</p>`],
      ["Kada je dovoljno", `
        <p>Kad je posao pre upisa mnogo duži od samog upisa: preuzimanje stranice, čitanje fajla, obrada slike. Tada je brava slobodna skoro uvek. Merenje sa poslom ispred brave je u poređenju.</p>`],
    ],
    frames(input) {
      const list = chunks(input), n = input.sales.length, done = list.map(() => 0), all = new Map();
      const f = [{ rows: list.map(() => ({ text: "tek počinje", state: "idle" })), steps: 0, locks: 0, hl: ["let counts = Mutex::new(HashMap::new());", "scope.spawn(move || {"], say: `Jedna prazna mapa i jedna brava. Niti koje će tražiti tu bravu: ${code(list.length)}.` }];
      // Raspored na slici: brava ide redom, od niti do niti, dok svaka ima posla.
      let t = -1;
      for (let s = 1; s <= n; s++) {
        do t = (t + 1) % list.length; while (done[t] >= list[t].items.length);
        const name = list[t].items[done[t]++], waits = list.map((p, u) => u !== t && done[u] < p.items.length), now = t;
        all.set(name, (all.get(name) ?? 0) + 1);
        const held = [...done], w = waits.filter(Boolean).length;
        f.push({
          look: (u, i) => (u === now && i === held[u] - 1 ? "active" : i < held[u] ? "seen" : "idle"),
          rows: list.map((p, u) => (u === now ? { text: `drži bravu, dodaje ${name}`, state: "active" } : waits[u] ? { text: "čeka bravu", state: "compare" } : { text: "gotova", state: "seen" })),
          all: new Map(all), allLook: (k) => (k === name ? "active" : "idle"), steps: s, locks: s, hl: [LOCK],
          say: s === 1 ? `Nit ${code(now + 1)} zaključa mapu i doda ${code(name)}. ${w ? `Niti koje za to vreme stoje: ${code(w)}. I one imaju prodaju spremnu za upis.` : "Drugih niti nema, pa niko ne čeka."}` : `Nit ${code(now + 1)} dodaje ${code(name)}.${w ? ` Čeka: ${code(w)}.` : ""}`,
        });
      }
      const best = top(all);
      f.push({ look: () => "seen", all, allLook: (k) => (k === best[0] ? "found" : "idle"), steps: n, locks: n, answer: answerOf(best), out: [answerOf(best), "found"], hl: [".max_by_key(|&(name, n)| (n, Reverse(name)))"], say: `Tačno. Koraka je bilo ${code(n)}, isto kao kad broji jedna nit, a uz to i zaključavanja: ${code(n)}.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. samo pobednici ----------
  const M_TOP = ".max_by_key(|&(name, n)| (n, Reverse(name)))", M_ADD = "*mine.entry(*name).or_insert(0) += 1;";
  const winners = {
    id: "pobednici", tab: "2. Spajanje pobednika", name: "Svaka nit svog pobednika", file: "winners", title: "Prvi u svakom delu nije prvi ukupno", height: H,
    time: "O(n / niti)", space: "O(različitih · niti)",
    lead: "Svaka nit broji u svojoj mapi, pa bravi više nema mesta. Na kraju iz niti izađe samo njen odgovor, a od odgovora se uzme najbolji. Zvuči ispravno, i za zbir ili maksimum bi bilo.",
    pro: "Nema brave, a iz niti izlazi samo jedan par", con: "Pogrešan odgovor kad je proizvod svuda čest, a nigde prvi",
    article: [
      ["Gde je greška", `
        <p>U poslednjem redu niti. Mapa ima sve brojeve iz tog dela, a napolje ide samo najveći. Ostali se bace, iako tek zajedno sa brojevima iz drugih delova dobijaju pravu vrednost. Na početnom primeru je sok u oba dela drugi, pa ga na kraju niko i ne pomene.</p>`],
      ["Zašto se ne primeti", `
        <p>Tip je isti, prevodi se bez upozorenja, i odgovor je proizvod koji zaista jeste čest. Na jednoj niti je uvek tačan, pa test koji ne deli posao prolazi. A kad jedan proizvod ubedljivo vodi svuda, i ime je tačno, samo je broj manji: drugi primer u meniju, i test <code>right_name_wrong_number</code>.</p>`],
      ["Najveći broj sme, najčešći ne", `
        <p>Najveći od najvećih jeste najveći, jer je svaki broj već ceo u svom delu. „Najčešći“ je drugačije: poredi brojeve koji su <b>raspoređeni po delovima</b>. Isto važi za prosek, medijanu i broj različitih. O tome je prva slika u tabu „Dublje“.</p>`],
      ["Ne pomaže ni prvih deset", `
        <p>Ako svaka nit preda svojih deset najboljih umesto jednog, greška je ređa, ali ostaje: proizvod koji je svuda jedanaesti može zbirno da bude prvi. Za tačan odgovor moraju svi brojevi. Kad ih je previše, postoje strukture koje svesno daju procenu i umeju da se spoje, kao <a href="../../data_structures/count_min_sketch/index.html">Count-Min Sketch</a>.</p>`],
    ],
    frames(input) {
      const { f, size, maps } = counting(input, { rows: [], steps: 0, locks: 0, hl: ["let mut mine = HashMap::new();"], say: "Svaka nit pravi svoju praznu mapu. Zajedničkog nema ničega, pa nema ni brave." }, [M_ADD]);
      const firsts = maps.map((m) => top(m)), got = top(firsts), all = tally(input.sales), want = top(all), ok = got[0] === want[0] && got[1] === want[1];
      const only = (final) => firsts.map(([name, n]) => ({ map: new Map([[name, n]]), look: () => (final && name === got[0] && n === got[1] ? "found" : "active") }));
      const base = { look: () => "seen", steps: size, locks: 0 };
      f.push({ ...base, rows: only(false), hl: [M_TOP], say: `Iz svake niti izlazi samo prvi: ${firsts.map(([name, n]) => code(`${name}: ${n}`)).join(", ")}. Mape nestaju zajedno sa ostalim brojevima.` });
      f.push({ ...base, rows: maps.map((map) => ({ map, look: (k) => (k === want[0] && !ok ? "compare" : "dim") })), all, allLook: (k) => (k === want[0] ? (ok ? "found" : "compare") : "dim"), answer: answerOf(got), out: [ok ? answerOf(got) : `vraćeno: ${got[0]}, ${got[1]}, a tačno je: ${want[0]}, ${want[1]}`, ok ? "found" : "compare"], hl: ["firsts.max_by_key(|&(name, n): &(&str, u32)| (n, Reverse(name)))"], say: ok ? `Ovaj put je odgovor tačan: ${code(answerOf(got))}. Svi komadi tog proizvoda su bili u jednom delu, pa bačeni brojevi nisu bili potrebni.` : got[0] === want[0] ? `Ime je tačno, ali broj nije: vraćeno je ${code(got[1])}, a prodato je ${code(want[1])}. Komadi iz ostalih delova su bačeni.` : `Vraćeno je ${code(answerOf(got))}. A kad se bačeni brojevi saberu, prvi je ${code(want[0])}, komada: ${code(want[1])}. Taj broj nije video niko, jer je bio podeljen na delove.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. mape, pa spajanje ----------
  const local = {
    id: "spoji", tab: "3. Mapa po niti", name: "Mapa po niti, spajanje na kraju", file: "local", title: "Svako broji svoje, a brojevi se saberu jednom", height: H, best: true,
    time: "O(n / niti + različitih · niti)", space: "O(različitih · niti)",
    lead: "Iz niti izlazi cela mapa. Funkcija je dobije iz <code>join</code>, i spoji mape sabirajući iste proizvode. Tek onda se bira najveći.",
    pro: "Dok se broji, niko nikoga ne čeka, i brave nema ni u jednom redu", con: "Onoliko mapa koliko i niti, spajanje radi jedna nit, a do kraja nema nikakvog rezultata",
    article: [
      ["Ideja", `
        <p>Umesto da niti dele mapu, dele <b>posao</b>. Svaka ima vlasništvo nad svojom mapom, i kad završi, preda je kao povratnu vrednost. <code>join</code> je jedino mesto na kom se niti sretnu, a za to brava nije potrebna.</p>`],
      ["Zašto je tačno", `
        <p>Svaka prodaja je u tačno jednom delu, pa je broj za proizvod zbir njegovih brojeva po delovima. Sabiranje ne zavisi od reda, pa je svejedno koja mapa prva stigne: test <code>order_of_merging_does_not_matter</code>. Najveći se bira posle spajanja, kad su brojevi celi.</p>`],
      ["Šta spajanje košta", `
        <p>Po jedan korak za svaki red u svim mapama posle prve, koja služi kao osnova. Broj prodaja tu više ne učestvuje: za osam proizvoda i četiri niti to su najviše 24 upisa, bilo prodaja hiljadu ili milion. Ali ako je <b>svaka prodaja drugi proizvod</b>, mape su velike koliko i delovi, i spajanje ponovi skoro ceo posao. To je treći primer u meniju: koraka je isto kao za jednu nit.</p>`],
      ["Nit koja pukne", `
        <p><code>h.join().unwrap()</code> prosledi paniku dalje, pa nepotpun zbir ne može da izađe kao ispravan. Sa zajedničkom mapom je drugačije: brava ostane „otrovana“, i <code>lock().unwrap()</code> obara i ostale niti. Test <code>a_panic_reaches_the_others_only_through_the_lock</code> pokazuje tu razliku.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>reduce(merge)</code> uzme prvu mapu kao početnu, pa se ona ne prepisuje. Sa praznim spiskom nema nijednog dela, i <code>reduce</code> daje <code>None</code>. Zato <code>counts?</code>.</li>
        <li>Ručke su prvo skupljene u <code>Vec</code>. Kad bi se <code>spawn</code> i <code>join</code> našli u istom lenjom lancu, svaka nit bi se čekala pre nego što sledeća počne. To pokazuje <a href="../scoped_threads/index.html">Scoped threads instead of Arc</a>.</li>
        <li><code>merge</code> je obična funkcija nad dve mape. Može da se proveri bez ijedne niti.</li></ul>`],
      ["Zamka: polja jedno do drugog", `
        <p>Pokušaj da se uštedi <code>join</code> obično izgleda ovako: niz brojača, po jedan za svaku nit, i svaka piše u svoj. Prevodi se i tačno je, ali su brojači u istoj keš liniji, pa se niti opet čekaju, samo se to u kodu ne vidi. Lokalna promenljiva u niti nema tu nevolju. Slika i brojke: <a href="../../memory/false_sharing/index.html">False sharing</a>.</p>`],
    ],
    frames(input) {
      const { f, list, size, maps } = counting(input, { rows: [], steps: 0, locks: 0, hl: ["let mut mine = Counts::new();"], say: `Svaka nit pravi svoju praznu mapu. Brave nema, jer nema ničega zajedničkog.` }, [M_ADD]);
      const all = new Map(maps[0]), rows = (from) => maps.map((map, t) => ({ map, look: () => (t < from ? "dim" : t === from ? "active" : "idle") }));
      let steps = size;
      f.push({ look: () => "seen", rows: rows(0), all: new Map(all), allLook: () => "active", steps, locks: 0, hl: ["handles.into_iter().map(|h| h.join().unwrap()).reduce(merge)"], say: `Prva mapa stiže iz ${code("join")}, i postaje zajednička takva kakva je. Ništa se ne sabira${list.length > 1 ? "" : ", a drugih mapa i nema"}.` });
      maps.slice(1).forEach((map, i) => {
        map.forEach((n, k) => all.set(k, (all.get(k) ?? 0) + n));
        steps += map.size;
        f.push({ look: () => "seen", rows: rows(i + 1), all: new Map(all), allLook: (k) => (map.has(k) ? "active" : "idle"), steps, locks: 0, hl: ["*all.entry(name).or_insert(0) += n;"], say: `Mapa niti ${code(i + 2)} se presipa u zajedničku. Redova u njoj: ${code(map.size)}, pa je toliko i koraka. Dodaje se ${[...map].map(([k, n]) => code(`${k} +${n}`)).join(", ")}, a ko već postoji, sabere se.` });
      });
      const best = top(all), n = input.sales.length;
      f.push({ look: () => "seen", rows: maps.map((map) => ({ map, look: () => "dim" })), all, allLook: (k) => (k === best[0] ? "found" : "idle"), steps, locks: 0, answer: answerOf(best), out: [answerOf(best), "found"], hl: [".max_by_key(|&(name, n)| (n, Reverse(name)))"], say: `Tek sada se bira najveći, i odgovor je tačan. Koraka: ${code(steps)}, a jednoj niti treba ${code(n)}. ${list.length === 1 ? "Sa jednim delom je to isti posao." : steps < n ? "Zaključavanja nije bilo." : "Ovde podela ne štedi ništa: mape su velike skoro koliko i delovi, pa spajanje potroši sve što je dobijeno."}` });
      return f;
    },
    draw: board,
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "broj prodaja", layouts: [["malo", "osam proizvoda"], ["razlicito", "svaka prodaja drugi proizvod"]],
    benchNote: "Četiri niti, medijana 15 krugova od po najmanje 10 ms, <code>cargo run --release</code>. Mereno je sve, i pokretanje niti. Spajanje pobednika ume da vrati pogrešan odgovor; mereno je da se vidi koliko bi se time uštedelo.",
    verdictTitle: "Izabrano: mapa po niti, pa jedno spajanje",
    verdict(bench, num) {
      const r = (x) => num(Math.round(x * 10) / 10), ms = (x) => (x < 1e6 ? `${num(Math.round(x / 1000))} µs` : `${num(Math.round(x / 1e5) / 10)} ms`), last = (rows) => rows.at(-1);
      const side = (a, b, slow, fast, same) => (a > b * 1.05 ? `${r(a / b)} puta ${slow}` : b > a * 1.05 ? `${r(b / a)} puta ${fast}` : same);
      const few = last(bench.malo), many = last(bench.razlicito), small = bench.malo[0], win = bench.malo.find((x) => x.local < x.one), heavy = last(bench.posao), light = bench.posao[0];
      return `<p>Za ${num(few.n)} prodaja i osam proizvoda ovo traje ${ms(few.local)}. Zajednička mapa traje ${ms(few.shared)}, dakle ${side(few.shared, few.local, "duže", "kraće", "isto toliko")}. Jedna nit, bez ikakve podele, završi za ${ms(few.one)}. Zajednička mapa sa četiri niti je od nje ${side(few.shared, few.one, "sporija", "brža", "jedva nešto drugačija")}.</p>
        <ul><li><b>Gde izabrano gubi, malo posla:</b> za ${num(small.n)} prodaja jednoj niti treba ${ms(small.one)}, a ovom obliku ${ms(small.local)}, jer pokretanje niti traje duže od brojanja. ${win ? `U ovom merenju prvi put pobeđuje jednu nit kod ${num(win.n)} prodaja.` : "U ovom merenju jednu nit nije pobedilo ni za najveći broj prodaja."}</li>
        <li><b>Gde gubi, mnogo različitih:</b> kad je svaka prodaja drugi proizvod, za ${num(many.n)} prodaja treba ${ms(many.local)}, a jednoj niti ${ms(many.one)}. Spajanje radi jedna nit, i tada je veliko koliko i brojanje.</li>
        <li><b>Kad je svejedno:</b> ako pre upisa stoji duži posao. Za 10.000 prodaja, uz posao od ${r(heavy.work / 1000)} µs po svakoj, brava daje ${ms(heavy.shared)}, a mape ${ms(heavy.local)}. Uz posao od ${r(light.work / 1000)} µs je ${ms(light.shared)} prema ${ms(light.local)}.</li>
        <li><b>Gde ne može:</b> kad neko mora da vidi stanje dok posao traje. Tada spajaj povremeno; slika je u tabu „Dublje“.</li></ul>`;
    },
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>zajednička mapa</th><th>pobednici</th><th>mapa po niti</th></tr></thead><tbody>
        <tr><td>uz broj i zbir u dinarima</td><td>duže pod bravom</td><td>opet pogrešno</td><td>još jedno polje, i <code>merge</code> ga sabira</td></tr>
        <tr><td>prva tri umesto jednog</td><td>samo poslednji red</td><td>pogrešno i dalje</td><td>samo poslednji red</td></tr>
        <tr><td>trenutno stanje na ekranu</td><td>već postoji, pročitaj pod bravom</td><td>nema ga</td><td>povremeno spajanje</td></tr>
        <tr><td>milioni različitih imena</td><td>jedna mapa</td><td>mapa po niti</td><td>mapa po niti, pa i spajanje poskupi</td></tr>
        <tr><td>test bez niti</td><td>treba i brava</td><td>nema šta da se spoji</td><td><code>merge</code> nad dve mape</td></tr></tbody></table>`],
      ["Isto to u poznatom paketu", `
        <p>U paketu <a href="https://docs.rs/rayon/latest/rayon/iter/trait.ParallelIterator.html#method.fold" target="_blank" rel="noopener">rayon</a> je ovo par <code>fold</code> i <code>reduce</code>. Dokumentacija za <code>fold</code> kaže da se spisak prvo podeli, pa da se umesto jednog zbira dobije više njih, i da njihov broj nije unapred poznat. Zato iza njega ide <code>reduce</code>, sa istim pravilom kao ovde <code>merge</code>. Paket nije proban ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Atomični brojači.</b> Kad se proizvodi znaju unapred, umesto mape stoji niz <code>AtomicU32</code>, i brave nema. Tačno je, ali se i dalje pri svakoj prodaji piše u zajedničku memoriju. Kako se to radi, a da se izmena ne izgubi: <a href="../atomic_updates/index.html">Atomic update instead of load and store</a>.</li>
        <li><b>Mapa podeljena na više brava.</b> Svaka pokriva deo imena, pa se niti ređe sretnu. Vredi kad mapa mora da živi i menja se stalno, a ne kad posao ima kraj.</li>
        <li><b>Slanje kroz kanal.</b> Svaka nit šalje svoju mapu, a jedna prima i spaja. Isto je kao <code>join</code>, ali radi i kad se niti ne završavaju. Vidi <a href="../channels/index.html">Channels instead of shared state</a>.</li>
        <li><b>Spajanje u parovima.</b> Dve po dve mape, pa opet dve po dve, svaki par u svojoj niti. Ima smisla kad su mape velike, a niti mnogo.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const P1 = { x: 16, y: 34, w: 330, h: 56 }, P2 = { x: 414, y: 34, w: 330, h: 56 }, R = { x: 215, y: 186, w: 330, h: 56 };
  const mergeable = {
    label: "Prosek dva dela različite dužine", height: 290,
    frames: () => [
      { k: 0, say: "Četiri računa podeljena na dva dela: u prvom ih je tri, u drugom jedan. Traži se prosek svih." },
      { k: 1, say: "Svaka nit preda svoj prosek: 20 i 100. Prosek ta dva broja je 60." },
      { k: 2, say: "A tačno je 40. Drugi deo ima jedan račun, a u računanju je vredeo koliko i tri iz prvog. Koliko ih je bilo, iz proseka se više ne vidi." },
      { k: 3, say: "Popravka: neka nit preda <b>zbir i broj</b>. To dvoje se sabira bez gubitka, a deli se tek na kraju: 160 / 4 = 40. Isto kao sa mapama: predaj ono od čega se odgovor pravi, a ne odgovor." },
    ],
    draw({ k }) {
      const ok = k === 3, st = k === 0 ? "idle" : ok ? "active" : k === 2 ? "compare" : "active";
      const m = [...box("p1", P1, "nit 1: 10, 20, 30", { lines: [["još ništa", "prosek: 20", "prosek: 20", "zbir: 60, broj: 3"][k]], state: st }), ...box("p2", P2, "nit 2: 100", { lines: [["još ništa", "prosek: 100", "prosek: 100", "zbir: 100, broj: 1"][k]], state: st })];
      if (k) m.push(...wire("w1", P1, R, { state: st }), ...wire("w2", P2, R, { state: st }), ...box("r", R, ["", "prosek: 60", "prosek: 60", "prosek: 40"][k], { lines: [["", "(20 + 100) / 2", "treba 40", "(60 + 100) / (3 + 1)"][k]], state: ok ? "found" : k === 2 ? "compare" : "active" }));
      m.push(mark.text("n", 16, 274, ["računi: 10, 20, 30, 100", "spojeni su odgovori", "spojeni su odgovori, i to je pogrešno", "spojeni su delovi odgovora"][k], { size: 14, cls: "strong" }));
      return m;
    },
  };
  const batches = {
    label: "Dve niti, spajanje posle svake četvrte prodaje", height: 270,
    frames: () => [
      { mine: 0, all: 0, locks: 0, say: "Dve niti broje po osam prodaja, a ekran prikazuje zajednički broj. Svaka nit ima i svoj, koji ekran ne vidi." },
      { mine: 3, all: 0, locks: 0, say: "Tri koraka: svaka ima 3 kod sebe. Zajednički je i dalje 0, pa ekran kasni za šest prodaja." },
      { mine: 0, all: 8, locks: 2, flush: true, say: "Četvrti korak: svaka jednom zaključa, doda svoja 4 i svoj broj vrati na nulu. Zajednički je 8." },
      { mine: 3, all: 8, locks: 2, say: "Opet tri koraka bez brave. Ekran kasni, ali nikad za više od tri prodaje po niti." },
      { mine: 0, all: 16, locks: 4, flush: true, done: true, say: "Kraj: tačno 16, uz 4 zaključavanja umesto 16. Kad broj prodaja nije deljiv sa četiri, posle petlje mora još jedno spajanje, inače ostatak nestane." },
    ],
    draw(f) {
      const T1 = { x: 16, y: 30, w: 220, h: 60 }, T2 = { x: 16, y: 130, w: 220, h: 60 }, A = { x: 500, y: 80, w: 244, h: 60 }, st = f.flush ? "active" : "idle";
      return [...box("t1", T1, "nit 1", { lines: [`kod sebe: ${f.mine}`], state: f.mine ? "active" : "idle" }), ...box("t2", T2, "nit 2", { lines: [`kod sebe: ${f.mine}`], state: f.mine ? "active" : "idle" }),
        ...box("a", A, `zajednički broj: ${f.all}`, { lines: [`na ekranu kasni za ${2 * f.mine}`], state: f.done ? "found" : st }),
        ...wire("w1", T1, A, { state: f.flush ? "active" : "ghost" }), ...wire("w2", T2, A, { state: f.flush ? "active" : "ghost" }),
        mark.text("n", 16, 244, `zaključavanja: ${f.locks}`, { size: 14, cls: "strong" })];
    },
  };

  LC.start({
    title: "Local results, then merge", group: "Concurrency", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Svaka nit broji u svojoj mapi, a mape se spoje jednom, posle join. Brave nema, ali se spajaju brojevi, a ne gotovi odgovori.",
    input: {
      fields: [{ id: "sales", label: "prodaje", size: 44 }, { id: "parts", label: "niti", size: 3 }],
      presets: [
        { label: "Svuda drugi, ukupno prvi", values: { sales: "kafa kafa kafa sok sok čaj čaj čaj sok sok", parts: "2" } },
        { label: "Prvi u svakom delu", values: { sales: "sok sok čaj sok sok čaj", parts: "2" } },
        { label: "Sve različito", values: { sales: "kafa sok čaj voda mleko pivo", parts: "2" } },
        { label: "Tri niti", values: { sales: "čaj čaj sok kafa kafa sok voda voda sok čaj", parts: "3" } },
        { label: "Jedna nit", values: { sales: "sok čaj sok kafa", parts: "1" } },
      ],
      parse({ sales, parts }) {
        const list = sales.toLowerCase().split(/[\s,]+/).filter(Boolean), bad = list.find((s) => !/^\p{Ll}{1,5}$/u.test(s));
        if (bad) throw new Error(`„${bad}“: ime proizvoda ima od 1 do 5 slova.`);
        if (!list.length || list.length > 12) throw new Error("Za prikaz: od 1 do 12 prodaja.");
        if (new Set(list).size > 6) throw new Error("Za prikaz: najviše 6 različitih proizvoda.");
        if (!/^\s*[1-3]\s*$/.test(parts)) throw new Error("Niti: 1, 2 ili 3.");
        return { sales: list, parts: Number(parts) };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), kinds = 1 + int(6), names = ["kafa", "sok", "čaj", "voda", "mleko", "pivo"];
        return { sales: Array.from({ length: 1 + int(12) }, () => names[int(kinds)]), parts: 1 + int(3) };
      },
      // Spajanje pobednika stvarno greši: od njega se traži najveći među najboljima iz delova.
      valid({ sales, parts }, got, scene) {
        const best = (items) => [...new Set(items)].map((name) => ({ name, n: items.filter((s) => s === name).length })).sort((a, b) => b.n - a.n || (a.name < b.name ? -1 : 1))[0];
        const size = Math.ceil(sales.length / parts), pieces = Array.from({ length: Math.ceil(sales.length / size) }, (_, i) => sales.filter((__, j) => Math.floor(j / size) === i));
        const want = scene.id === "pobednici" ? pieces.map(best).sort((a, b) => b.n - a.n || (a.name < b.name ? -1 : 1))[0] : best(sales);
        return got === `najprodavaniji: ${want.name}, komada: ${want.n}`;
      },
    },
    scenes: [task, shared, winners, local],
    compare,
    deep: {
      title: "Local results, then merge, dublje",
      figures: { "Šta sme da se spoji": mergeable, "Kad rezultat treba i usput": batches },
      article: [
        ["Problem", `
          <p>Petlja puni nešto zajedničko: broj, mapu, spisak grešaka. Kad se podeli na niti, to zajedničko postane mesto na kom se sve niti sretnu u <b>svakom krugu</b>. Procesora ima više, a upis je i dalje jedan po jedan.</p>`],
        ["Rešenje", `
          <p>Neka se niti sretnu jednom, na kraju. Svaka dobije deo ulaza i svoj prazan rezultat, puni ga bez ičije dozvole, i vrati ga. Onaj ko je podelio posao spaja rezultate. Broj susreta tada zavisi od broja niti, a ne od broja podataka.</p>`],
        ["Analogija", `
          <p>Brojanje glasova. Mogu svi brojači da pišu na istu tablu, i onda stoje u redu pred njom. Ili svaka komisija izbroji svoju kutiju i preda <b>zapisnik</b>, pa se zapisnici saberu. A zapisnik mora da ima sve kandidate: kad bi komisija javila samo ko je kod nje pobedio, kandidat koji je svuda drugi bi nestao, i sa najviše glasova.</p>`],
        ["Struktura", `
          <ul><li><b>Deo ulaza</b>: isečak iz <code>chunks</code>. Svaki podatak je u tačno jednom.</li>
          <li><b>Lokalni rezultat</b>: počinje prazan, i vlasnik mu je nit.</li>
          <li><b>Povratna vrednost niti</b>: ceo lokalni rezultat, ne odgovor izveden iz njega.</li>
          <li><b><code>merge</code></b>: od dva rezultata pravi jedan. Ne zna za niti.</li>
          <li><b>Završni korak</b>: najveći, prosek ili sortiranje, tek nad spojenim.</li></ul>`],
        ["Šta sme da se spoji", `
          <p>Pravilo za proveru: rezultat spajanja dva dela mora da bude isti kao da je jedna nit prošla kroz oba. Zbir, broj, najmanji, najveći i mapa brojeva to ispunjavaju. Prosek ne, dok se uz njega ne pošalje i broj. Medijana ne, osim ako se predaju sve vrednosti. Test <code>average_of_averages</code> ima brojeve sa slike.</p>
          <p>Kad je važan <b>redosled</b>, na primer spajanje tekstova, delovi se spajaju redom kojim su odsečeni. <code>join</code> nad ručkama u <code>Vec</code> to daje sam, jer čeka prvu, pa drugu, ma koja se pre završila.</p>`],
        ["Kad rezultat treba i usput", `
          <p>Između brave za svaki podatak i jednog spajanja na kraju ima mesta: lokalni broj koji se povremeno preda. Koliko retko, toliko i ekran kasni. Brojeve sa slike proverava test <code>merging_every_fourth</code>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Brojanje, sabiranje i grupisanje velikog spiska koji je već u memoriji.</li>
          <li>Provera mnogo stavki, gde se skupljaju greške: svaka nit svoj <code>Vec</code>, pa <code>extend</code>.</li>
          <li>Statistika koju niti vode uz glavni posao, a čita se tek na kraju.</li></ul>
          <p>Ne primenjuje se kad je podataka malo, kad jedna nit mora odmah da vidi šta je druga našla (na primer da ne bi isto radila dvaput), i kad je lokalni rezultat ogroman, pa ih nekoliko ne staje u memoriju.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Prvo izmeri jednu nit. Za kratak spisak je ona najbrža.</li>
          <li>Napiši tip lokalnog rezultata, sa praznom početnom vrednošću.</li>
          <li>Napiši <code>merge</code> i test za njega: podeli isti ulaz na razne načine, i ishod mora da bude isti.</li>
          <li>Podeli ulaz sa <code>chunks</code>, pokreni niti u <code>thread::scope</code>, i neka svaka <b>vrati</b> rezultat.</li>
          <li>Spoji ih posle <code>join</code>, pa tek onda izračunaj odgovor.</li>
          <li>Izmeri opet, i sa mnogo različitih ključeva, jer se tamo spajanje najviše oseti.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> u petlji nema ni brave ni atomika, pa ni čekanja.</li>
          <li><b>Za:</b> <code>merge</code> se proverava kao obična funkcija, bez niti i rasporeda.</li>
          <li><b>Za:</b> nema šta da ostane otrovano kad jedna nit pukne.</li>
          <li><b>Protiv:</b> isti ključ stoji u mapi svake niti koja ga je videla.</li>
          <li><b>Protiv:</b> spajanje radi jedna nit, i raste sa brojem različitih ključeva i brojem niti.</li>
          <li><b>Protiv:</b> lako se preda previše malo. Prevodilac ne razlikuje spojiv rezultat od gotovog odgovora.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../scoped_threads/index.html"><b>Scoped threads instead of Arc</b></a>: kako niti dobiju isečke bez kopije, i zašto se ručke prvo skupe.</li>
          <li><a href="../atomic_updates/index.html"><b>Atomic update instead of load and store</b></a>: kad zajednički broj ipak mora da postoji.</li>
          <li><a href="../../memory/false_sharing/index.html"><b>False sharing</b></a>: šta procesor radi kad dve niti pišu jedna pored druge.</li>
          <li><a href="../lock_scope/index.html"><b>Short lock scope</b></a>: koliko dugo se brava drži. Ovde je pitanje koliko puta.</li>
          <li><a href="../entry_api/index.html"><b>Entry API</b></a>: red kojim se i broji i spaja.</li>
          <li><a href="../cancellation/index.html"><b>Cooperative cancellation</b></a>: kad podeljen posao treba prekinuti pre kraja.</li><li><a href="../../memory/mutex_cost/index.html"><b>What a Mutex costs</b></a>: cena jednog uzimanja brave, slobodne i zauzete.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/thread/fn.scope.html" target="_blank" rel="noopener">std::thread::scope</a>, <a href="https://doc.rust-lang.org/std/thread/struct.ScopedJoinHandle.html#method.join" target="_blank" rel="noopener">ScopedJoinHandle::join</a>, <a href="https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.reduce" target="_blank" rel="noopener">Iterator::reduce</a> i <a href="https://doc.rust-lang.org/std/collections/hash_map/enum.Entry.html" target="_blank" rel="noopener">hash_map::Entry</a>.</p>`],
      ],
    },
  });
})();
