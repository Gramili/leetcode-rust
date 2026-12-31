// Lock ordering: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const NAMES = ["ana", "boban", "vera", "goran"], START = 100;
  const nit = (t) => `nit ${t + 1}`, Nit = (t) => `Nit ${t + 1}`;

  // ---------- raspored ----------
  const calledLocks = ({ from, to }) => [from, to];
  const orderedLocks = ({ from, to }) => (from === to ? [] : [Math.min(from, to), Math.max(from, to)]);
  const oneLock = () => ["sve"];
  /**
   * Potez: nit uzme sledeću bravu, stane pred zauzetom, ili (kad ih ima sve) prenese i pusti. Nit koja stoji
   * ne dobija potez dok joj se brava ne oslobodi. Posle zadatog rasporeda ide redom ko može.
   */
  const play = ({ transfers, order }, locksOf) => {
    const need = transfers.map(locksOf), threads = transfers.map(() => ({ held: [], want: null, done: null })), bal = NAMES.map(() => START);
    const events = [], queue = [...order];
    const holder = (l) => threads.findIndex((t) => t.held.includes(l));
    const can = (t) => threads[t] && !threads[t].done && (threads[t].want == null || holder(threads[t].want) < 0);
    let waits = 0;
    const snap = (e) => events.push({ ...e, threads: threads.map((t) => ({ ...t, held: [...t.held] })), bal: [...bal], turns: [...(events.at(-1)?.turns ?? []), { t: e.t, stop: e.kind === "stop" }] });
    for (;;) {
      while (queue.length && !can(queue[0])) queue.shift();
      const t = queue.length ? queue.shift() : threads.findIndex((_, i) => can(i));
      if (t < 0) break;
      const me = threads[t], next = need[t][me.held.length], p = transfers[t];
      if (next != null) {
        const by = holder(next);
        if (by >= 0) { me.want = next; waits++; snap({ kind: "stop", t, lock: next, by }); continue; }
        me.want = null; me.held.push(next);
        snap({ kind: "lock", t, lock: next, nth: me.held.length, all: me.held.length === need[t].length });
        continue;
      }
      const freed = me.held, short = freed.length > 0 && bal[p.from] < p.amount;
      if (freed.length && !short) { bal[p.from] -= p.amount; bal[p.to] += p.amount; }
      me.held = []; me.done = short ? "nema dovoljno" : "gotovo";
      snap({ kind: "write", t, short, none: !freed.length, wake: threads.flatMap((q, i) => (q.want != null && freed.includes(q.want) ? [i] : [])) });
    }
    const stuck = threads.flatMap((t, i) => (t.done ? [] : [i])), ring = [];
    // Krug: od prve niti koja stoji, ko drži ono što ona čeka, dok se neka ne ponovi.
    if (stuck.length) { const path = []; let t = stuck[0]; while (!path.includes(t)) { path.push(t); t = holder(threads[t].want); } ring.push(...path.slice(path.indexOf(t))); }
    return { events, waits, stuck, ring, threads, bal, answer: `završeno: ${transfers.length - stuck.length}, stoji zauvek: ${stuck.length}, čekanja: ${waits}` };
  };
  /** Da li smerovi prenosa prave krug. Test every_schedule_of_three_transfers: tada, i samo tada, postoji raspored koji stane. */
  const circle = (list) => {
    const reach = (a, b, seen) => list.some((p) => p.from === a && (p.to === b || (!seen.includes(p.to) && reach(p.to, b, [...seen, p.to]))));
    return list.some((p) => p.from === p.to || reach(p.to, p.from, [p.to]));
  };

  // ---------- zajednički crtež ----------
  // Levo niti, desno računi. Strelica od računa ka niti: nit drži bravu. Od niti ka računu: nit čeka.
  const TH = (t) => ({ x: 16, y: 26 + t * 72, w: 236, h: 58 }), AC = (i) => ({ x: 500, y: 26 + i * 56, w: 244, h: 44 });
  const board = (f, { transfers }, single) => {
    const m = [label("hl", 16, 18, "niti"), label("hr", 500, 18, single ? "banka" : "računi"), label("lg", 376, 18, "← drži    čeka →", { anchor: "middle", size: 13 })];
    const holder = (l) => f.threads.findIndex((t) => t.held.includes(l)), name = (l) => (l === "sve" ? "banku" : NAMES[l]), ring = f.ring ?? [];
    if (single) {
      const by = holder("sve");
      m.push(mark.cell("bank", 500, 26, 244, 212, "", { state: by >= 0 ? "active" : "idle" }), mark.text("bankt", 622, 46, by >= 0 ? `jedna brava: ${nit(by)}` : "jedna brava: slobodna", { anchor: "middle", size: 14, cls: "strong" }));
      NAMES.forEach((n, i) => m.push(mark.cell(`a${i}`, 512, 56 + i * 44, 220, 36, `${i} ${n}: ${f.bal[i]}`, { size: 13, state: f.hot?.includes(i) ? "found" : "idle" })));
    } else NAMES.forEach((n, i) => {
      const by = holder(i), wanted = f.threads.some((t) => t.want === i);
      m.push(...box(`a${i}`, AC(i), `${i} ${n}`, { lines: [`${f.bal[i]}, ${by >= 0 ? `drži ${nit(by)}` : "slobodno"}`], state: f.hot?.includes(i) ? "found" : by < 0 ? "idle" : wanted ? "compare" : "active" }));
    });
    transfers.forEach((p, t) => {
      const s = f.threads[t], b = TH(t), hold = s.held.map(name).join(" i "), wait = s.want != null ? `čeka ${name(s.want)}` : "";
      const status = s.done ?? ([hold && `drži ${hold}`, wait].filter(Boolean).join(", ") || "tek počinje");
      m.push(...box(`t${t}`, b, nit(t), { lines: [`${NAMES[p.from]} → ${NAMES[p.to]}, ${p.amount}`, status], state: ring.includes(t) || (f.on === t && s.want != null) ? "compare" : f.on === t ? "active" : s.done ? "seen" : "idle" }));
      const y = (l) => (l === "sve" ? b.y + 29 : AC(l).y + 22);
      s.held.forEach((l) => m.push(mark.link(`h${t}_${l}`, 498, y(l) - 7, 256, b.y + 20, { arrow: true, state: ring.includes(t) ? "compare" : "active" })));
      if (s.want != null) m.push(mark.link(`w${t}`, 254, b.y + 40, 496, y(s.want) + 9, { arrow: true, state: "compare" }));
    });
    const n = f.turns.length, w = Math.min(44, Math.floor(650 / Math.max(n, 1)));
    m.push(label("tl", 16, 271, "potezi"), ...f.turns.map((q, i) => mark.cell(`q${i}`, 90 + i * w, 252, w - 6, 28, `${q.t + 1}`, { size: 14, state: q.stop ? "compare" : i === n - 1 && !f.out ? "active" : "seen" })));
    if (f.out) m.push(mark.cell("out", 16, 294, 728, 36, f.out[0], { size: 15, state: f.out[1] }));
    return m;
  };
  /** Kadrovi iz odigranog rasporeda; `words` daje rečenicu i istaknute redove za svaku vrstu poteza. */
  const film = (input, locksOf, words) => {
    const r = play(input, locksOf), idle = { threads: input.transfers.map(() => ({ held: [], want: null, done: null })), bal: NAMES.map(() => START), turns: [] };
    const f = [{ ...idle, on: null, ...words.intro }], seen = {};
    for (const e of r.events) {
      const p = input.transfers[e.t], first = !seen[e.kind + (e.nth ?? "")];
      seen[e.kind + (e.nth ?? "")] = true;
      const woke = e.wake?.length ? ` ${e.wake.map((q, i) => (i ? nit : Nit)(q)).join(" i ")} ${e.wake.length > 1 ? "mogu" : "može"} dalje.` : "";
      f.push({ threads: e.threads, bal: e.bal, turns: e.turns, on: e.t, hot: e.kind === "write" && !e.short && !e.none ? [p.from, p.to] : null, ...words[e.kind](e, p, first, woke) });
    }
    const last = f.at(-1);
    f.push({ threads: last.threads, bal: last.bal, turns: last.turns, on: null, ring: r.ring, answer: r.answer, out: [r.answer, r.stuck.length ? "compare" : "found"], ...words.end(r) });
    return f;
  };
  const written = (e, p, woke) => (e.short ? `${Nit(e.t)}: na računu ${code(NAMES[p.from])} nema ${code(p.amount)}, pa se ništa ne menja. Brave se puštaju na kraju funkcije, kao i uvek.${woke}` : p.from === p.to ? `${Nit(e.t)}: isti račun daje i prima ${code(p.amount)}, pa stanje ostaje isto. Brava se pušta.${woke}` : `${Nit(e.t)} prenosi ${code(p.amount)} i pušta sve što drži: ${code(`${NAMES[p.from]} ${e.bal[p.from]}`)}, ${code(`${NAMES[p.to]} ${e.bal[p.to]}`)}.${woke}`);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Prenos dira dva računa odjednom", height: 320,
    lead: "Svaki račun ima svoju bravu, jer većina posla dira samo jedan. Prenos dira dva, pa mora da drži obe. Prenosi stižu istovremeno, svaki u svojoj niti.",
    article: [
      ["Šta se tačno traži", `
        <p>Četiri računa imaju brojeve od 0 do 3, i na svakom je na početku 100. Prenos skine iznos sa jednog i doda ga drugom, a ako para nema dovoljno, ne menja ništa. Tri su uslova:</p>
        <ul><li><b>Niko ne vidi pola prenosa.</b> Između skidanja i dodavanja zbir svih računa nije tačan.</li>
        <li><b>Svaki prenos se završi</b>, ma kojim redom niti radile.</li>
        <li><b>Prenosi bez zajedničkog računa ne čekaju jedan drugog.</b></li></ul>`],
      ["Kako se čita raspored", `
        <p>Polje „raspored“ kaže koja nit radi u kom potezu. U jednom potezu nit uzme jednu bravu, ili, kad ih ima sve, prenese novac i pusti ih. Nit koja čeka zauzetu bravu ne dobija potez dok se ona ne oslobodi. Kad zadati potezi prođu, nastavlja prva nit koja može.</p>
        <p>U pravom programu raspored bira operativni sistem. Zato isti program sto puta prođe, a sto prvi put stane. Ovde je raspored deo ulaza, pa se nezgodan slučaj može ponoviti.</p>`],
      ["Zašto jedna brava po računu", `
        <p>Uplata, isplata i pregled stanja diraju jedan račun, i sa posebnim bravama ne smetaju jedni drugima. Prenos je jedini posao kome trebaju dva. O tome koliko dugo se brava drži govori strana <a href="../lock_scope/index.html">Short lock scope</a>. Ovde se gleda samo <b>redosled</b>.</p>`],
    ],
    frames({ transfers }) {
      const f = [], bal = NAMES.map(() => START), show = transfers.findIndex((p) => p.from !== p.to && p.amount <= START), sum = START * NAMES.length;
      f.push({ bal: [...bal], on: null, say: `Na četiri računa je ukupno ${code(sum)}. Prenos ne sme da promeni taj zbir, ni na trenutak.` });
      if (show >= 0) {
        const p = transfers[show];
        bal[p.from] -= p.amount;
        f.push({ bal: [...bal], on: show, hot: [p.from], say: `Prenos ${code(p.amount)} ide u dva koraka. Posle prvog je novac skinut sa računa ${code(NAMES[p.from])}, a nije stigao na ${code(NAMES[p.to])}: zbir je ${code(sum - p.amount)}. Ko sada pročita oba računa, vidi manjak.` });
        bal[p.to] += p.amount;
        f.push({ bal: [...bal], on: show, hot: [p.to], say: `Posle drugog koraka zbir je opet ${code(sum)}. Da međustanje niko ne vidi, <b>obe</b> brave moraju da budu zaključane od početka do kraja.` });
      }
      const base = NAMES.map(() => START);
      transfers.forEach((p, t) => f.push({ bal: base, on: t, hot: [p.from, p.to], ask: true, say: p.from === p.to ? `${Nit(t)} prenosi sa računa ${code(NAMES[p.from])} na isti taj račun. Neobično, ali niko ne sprečava pozivaoca da to zatraži.` : `${Nit(t)} traži ${code(NAMES[p.from])} i ${code(NAMES[p.to])}.${transfers.some((q, k) => k !== t && [q.from, q.to].some((a) => a === p.from || a === p.to)) ? " Bar jedan od njih treba i nekom drugom." : " Niko drugi ih ne traži."}` }));
      const free = transfers.filter((p, t) => !transfers.some((q, k) => k !== t && [q.from, q.to].some((a) => a === p.from || a === p.to))).length;
      f.push({ bal: base, on: null, end: true, answer: `prenosa bez zajedničkog računa: ${free}`, say: `Prenosa koji ni sa kim ne dele račun: ${code(free)}. Takvi ne treba nikoga da čekaju. Ostali smeju da čekaju, ali ne zauvek.` });
      return f;
    },
    draw(f, { transfers }) {
      const sum = f.bal.reduce((a, b) => a + b, 0), m = [label("ha", 16, 22, "računi")];
      NAMES.forEach((n, i) => m.push(...box(`a${i}`, { x: 16 + i * 186, y: 32, w: 170, h: 52 }, `${i} ${n}`, { lines: [`stanje: ${f.bal[i]}`], state: f.hot?.includes(i) ? (sum < START * 4 ? "compare" : f.ask ? "active" : "found") : "idle" })));
      m.push(mark.cell("sum", 16, 98, 728, 34, `zbir: ${sum}`, { size: 15, state: sum < START * 4 ? "compare" : "idle" }), label("ht", 16, 162, "prenosi"), label("hu", 330, 162, "uslovi"));
      transfers.forEach((p, t) => m.push(mark.cell(`t${t}`, 16, 174 + t * 44, 290, 36, `${nit(t)}: ${NAMES[p.from]} → ${NAMES[p.to]}, ${p.amount}`, { size: 14, state: f.on === t ? "active" : "idle" })));
      ["niko ne vidi pola prenosa", "svaki prenos se završi", "prenosi bez istog računa ne čekaju"].forEach((t, i) => m.push(mark.cell(`r${i}`, 330, 174 + i * 44, 414, 36, t, { size: 14, state: f.end ? "found" : "idle" })));
      return m;
    },
  };

  // ---------- 1. redom iz poziva ----------
  const called = {
    id: "redom", tab: "1. Redom iz poziva", name: "Brave redom kojim stižu", file: "as_called", title: "Prvo ko daje, pa ko prima", height: 340,
    lead: "Prva pomisao: zaključaj račun sa kog se skida, pa račun na koji se dodaje. Svaki prenos za sebe je ispravan. Dva suprotna prenosa mogu da stanu zauvek.",
    pro: "Kod prati rečenicu „sa ovog na onaj“; radi dok god svi prenosi idu u istom smeru", con: "Dva suprotna prenosa mogu da čekaju jedan drugog zauvek, i to samo ponekad",
    article: [
      ["Šta se desi", `
        <p>Prva nit drži račun <code>ana</code> i čeka <code>boban</code>. Druga drži <code>boban</code> i čeka <code>ana</code>. Nijedna neće pustiti ono što drži dok ne dobije ono što čeka. Na crtežu se to vidi kao krug: prati strelice i vratićeš se na početak. Zove se <b>uzajamno čekanje</b> (engleski <i>deadlock</i>).</p>`],
      ["Zašto prođe probu", `
        <p>Obe niti moraju da uzmu prvu bravu pre nego što ijedna uzme drugu. Taj razmak je kratak, pa se retko pogodi. Izaberi primer „Isti prenosi, srećan raspored“: isti kod i isti prenosi, a sve se završi.</p>`],
      ["Zašto Rust ovo ne sprečava", `
        <p>Prevodilac jemči da dve niti neće istovremeno menjati isti podatak. Ovde to niko i ne radi. <a href="https://doc.rust-lang.org/nomicon/races.html" target="_blank" rel="noopener">Rustonomicon</a> izričito kaže da je uzajamno čekanje u Rustu „bezbedno“: memorija je ispravna, a program samo više ništa ne radi. Nema ni panike, ni poruke, ni potrošnje procesora.</p>`],
      ["Kada tačno može da stane", `
        <p>Nacrtaj strelicu od računa koji daje ka računu koji prima. Ako strelice istovremenih prenosa prave krug, postoji raspored koji stane. Ako ne prave, ne postoji. Test <code>every_schedule_of_three_transfers</code> to proverava za svaka tri prenosa među četiri računa, u svim rasporedima.</p>
        <p>Krug ne mora da bude od dva. Primer „Krug od tri računa“ nema nijedan suprotan par.</p>`],
      ["Zamka: isti račun", `
        <p>Prenos sa računa na isti taj račun zaključava jednu bravu dvaput iz iste niti. <a href="https://doc.rust-lang.org/std/sync/struct.Mutex.html" target="_blank" rel="noopener">Dokumentacija</a> kaže samo da se drugi <code>lock</code> neće vratiti: ili stoji ili izazove paniku. Tu ne treba ni druga nit, ni nesrećan raspored.</p>`],
      ["Kako je provereno bez zastoja", `
        <p>Test <code>as_called_holds_what_the_other_needs</code> drži jedan račun, pusti prenos u drugoj niti i sačeka da ona zaključa svoj prvi. Vidi se ko šta drži dok čeka, za oba smera. Onda test pusti bravu, i prenos se uredno završi.</p>`],
    ],
    frames(input) {
      const n = input.transfers.length;
      return film(input, calledLocks, {
        intro: { hl: ["pub fn transfer(bank: &Bank, from: usize, to: usize, amount: i64) -> Reply {"], say: `Prenosa: ${code(n)}, svaki u svojoj niti. Svi računi su slobodni. Prati strelice: ka niti znači da je drži, od niti da je čeka.` },
        lock: (e, p, first) => ({ hl: [e.nth === 1 ? "let mut source = bank[from].lock().unwrap();" : "let mut target = bank[to].lock().unwrap();"], say: e.nth === 1 ? `${Nit(e.t)} zaključava ${code(NAMES[e.lock])}, jer se odatle skida.${first ? " Do kraja funkcije je više ne pušta." : ""}` : `${Nit(e.t)} dobija i ${code(NAMES[e.lock])}. Sada ima obe.` }),
        stop: (e, p) => ({ hl: [e.by !== e.t && p.from === e.lock ? "let mut source = bank[from].lock().unwrap();" : "let mut target = bank[to].lock().unwrap();"], say: e.by === e.t ? `${Nit(e.t)} traži ${code(NAMES[e.lock])} još jednom, a drži je ona sama. Čeka sebe.` : p.from === e.lock ? `${Nit(e.t)} traži ${code(NAMES[e.lock])}, a drži je ${nit(e.by)}. Staje, ali još ne drži ništa, pa nikome ne smeta.` : `${Nit(e.t)} traži ${code(NAMES[e.lock])}, a drži je ${nit(e.by)}. Staje, i pri tome <b>ne pušta</b> ${code(NAMES[p.from])}.` }),
        write: (e, p, first, woke) => ({ hl: [e.short ? "return Reply::Short;" : "*source -= amount;"], say: written(e, p, woke) }),
        end: (r) => ({ hl: ["let mut target = bank[to].lock().unwrap();"], say: r.stuck.length ? `${r.ring.length === 1 ? `${Nit(r.ring[0])} čeka bravu koju sama drži.` : `Krug: ${r.ring.map((t, i) => `${nit(t)} čeka ${code(NAMES[r.threads[t].want])}`).join(", ")}, i vraćamo se na početak.`} ${r.ring.length === 1 ? "Ta nit" : "Niko od njih"} više nikad neće dobiti potez${r.stuck.length > r.ring.length ? ", a sa njima stoje i oni koji čekaju njihove račune" : ""}. Poruke o grešci nema.` : circle(input.transfers) ? "Ovaj put je sve prošlo. Ali smerovi prenosa prave krug, pa isti ovi prenosi u drugom rasporedu stanu zauvek." : "Sve je prošlo, i to nije slučajno: smerovi ovih prenosa ne prave krug. Dovoljan je jedan nov prenos u suprotnom smeru da to prestane da važi." }),
      });
    },
    draw: (f, input) => board(f, input),
  };

  // ---------- 2. uvek isti red ----------
  const ordered = {
    id: "red", tab: "2. Uvek isti red", name: "Manji broj računa prvo", file: "ordered", title: "Redosled ne zavisi od smera", height: 340, best: true,
    lead: "Iste dve brave, ali se uvek prvo zaključava račun sa manjim brojem. Smer prenosa odlučuje ko daje, a ne ko se prvi zaključava. Krug tada ne može da nastane.",
    pro: "Ne može da stane ni u jednom rasporedu, a prenosi bez zajedničkog računa idu uporedo", con: "Pravilo važi samo ako ga poštuje svako mesto koje uzima dve brave, a prevodilac ga ne proverava",
    article: [
      ["Ideja", `
        <p>Umesto <code>from</code> pa <code>to</code>, uzima se <code>from.min(to)</code> pa <code>from.max(to)</code>. Dva suprotna prenosa sada hoće istu bravu prvu. Jedan je dobije, a drugi stane <b>pre</b> nego što je išta uzeo, pa nema šta da zadrži.</p>`],
      ["Zašto je tačno", `
        <p>Nit uvek čeka broj koji je veći od svih koje drži. Pođi od bilo koje niti koja čeka i pređi na onu koja drži traženu bravu. Ako i ona čeka, čeka još veći broj. Brojevi duž takvog lanca samo rastu, pa ne mogu da se vrate na početak. Lanac se završava kod niti koja ne čeka nikoga, i ona će pustiti svoje brave. Slika je u tabu „Dublje“.</p>
        <p>Test <code>every_schedule_of_three_transfers</code> prolazi kroz sve rasporede za svaka tri prenosa među četiri računa, i nijedan ne stane.</p>`],
      ["Zašto postoji provera za isti račun", `
        <p>Kad je <code>from == to</code>, manji i veći broj su isti, i funkcija bi dvaput tražila istu bravu. Uređen red od toga ne štiti. Zato se izlazi odmah. Usput se preskoči i provera stanja, jer prenos na isti račun ne menja ništa.</p>`],
      ["Detalji u Rustu", `
        <p>Posle zaključavanja imena <code>low</code> i <code>high</code> ne kažu ko daje. Zato se pravi par <code>(source, target)</code> od pozajmica. <code>&amp;mut *low</code> znači: pozajmi vrednost iz čuvara, a čuvar ostavi gde je. Moglo bi i da se zamene sami čuvari. Ovako se vidi da se u zaključavanje više ne dira.</p>
        <p>Dve izmenljive pozajmice iz istog niza inače nisu dozvoljene (E0499), ni kad su indeksi različiti. Ovde to prolazi jer <code>lock</code> traži samo <code>&amp;self</code>, a ko sme da menja odlučuje se dok program radi.</p>`],
      ["Zamke", `
        <ul><li><b>Pozivalac već nešto drži.</b> Funkcija poštuje red, ali ako je pre poziva već zaključan račun 1, a ona zatraži 0, red je prekršen. Test <code>a_lock_held_by_the_caller_breaks_the_order</code>.</li>
        <li><b>Jedno mesto koje ne zna za pravilo.</b> Dovoljno je da jedna funkcija uzima brave obrnuto. Zato zaključavanje para treba da bude na jednom mestu, a ne da se ponavlja.</li>
        <li><b>Red po nečemu što se menja.</b> Po stanju na računu ne može da se uređuje: dok se poredi, stanje se promeni. Broj računa se ne menja nikad.</li></ul>`],
    ],
    frames(input) {
      return film(input, orderedLocks, {
        intro: { hl: ["let mut low = bank[from.min(to)].lock().unwrap();"], say: `Isti prenosi i isti raspored. Pravilo je jedno: prvo se zaključava račun sa <b>manjim</b> brojem, ma ko davao.` },
        lock: (e, p, first) => ({ hl: [e.nth === 1 ? "let mut low = bank[from.min(to)].lock().unwrap();" : "let mut high = bank[from.max(to)].lock().unwrap();"], say: e.nth === 1 ? `${Nit(e.t)} uzima prvo ${code(`${e.lock} ${NAMES[e.lock]}`)}${p.from === e.lock ? "." : `, iako se skida sa računa ${code(NAMES[p.from])}.`}` : `${Nit(e.t)} dobija i ${code(`${e.lock} ${NAMES[e.lock]}`)}, sa većim brojem. Ima obe.` }),
        stop: (e, p) => ({ hl: [e.lock === Math.min(p.from, p.to) ? "let mut low = bank[from.min(to)].lock().unwrap();" : "let mut high = bank[from.max(to)].lock().unwrap();"], say: e.lock === Math.min(p.from, p.to) ? `${Nit(e.t)} takođe hoće prvo ${code(`${e.lock} ${NAMES[e.lock]}`)}, a drži je ${nit(e.by)}. Staje, ali <b>praznih ruku</b>: nikome ne drži ništa.` : `${Nit(e.t)} drži manji broj i čeka veći, ${code(`${e.lock} ${NAMES[e.lock]}`)}. ${Nit(e.by)} ga drži, a ona može da čeka samo još veći, pa kruga nema.` }),
        write: (e, p, first, woke) => ({ hl: [e.none ? "if from == to {" : e.short ? "return Reply::Short;" : "*source -= amount;"], say: e.none ? `${Nit(e.t)}: isti račun, pa se ne zaključava ništa. Bez ove provere bi čekala samu sebe.` : written(e, p, woke) }),
        end: (r) => ({ hl: ["let mut high = bank[from.max(to)].lock().unwrap();"], say: `Svi su završili. ${r.waits ? `Čekanja je bilo ${code(r.waits)}, ali se uvek čekao neko ko ide dalje.` : "Niko nije ni čekao."} Tako je u svakom rasporedu, a ne samo u ovom.` }),
      });
    },
    draw: (f, input) => board(f, input),
  };

  // ---------- 3. jedna brava ----------
  const single = {
    id: "jedna", tab: "3. Jedna brava", name: "Svi računi iza jedne brave", file: "one_lock", title: "Nema druge brave, nema ni redosleda", height: 340,
    lead: "Ceo niz računa ide iza jednog <code>Mutex</code>-a. Prenos uzima jednu bravu, pa uzajamnog čekanja ne može da bude. Cena je što se čekaju i prenosi koji nemaju ništa zajedničko.",
    pro: "Najkraći kod, i nema pravila koje bi neko mogao da prekrši", con: "Svaki prenos zaključa sve račune, i one koje ne dira",
    article: [
      ["Zašto ne može da stane", `
        <p>Za krug je potrebno da neko drži jednu bravu dok čeka drugu. Ovde druge nema. Nit ili ne drži ništa, ili drži sve što joj treba.</p>`],
      ["Šta košta", `
        <p>Prenos između računa 2 i 3 čeka prenos između 0 i 1. Na crtežu se vidi kao više crvenih poteza. Koliko to znači zavisi od toga <b>koliko dugo</b> se brava drži: ovde su pod njom jedno poređenje i dva sabiranja, i nit čeka samo toliko.</p>`],
      ["Isti račun ne smeta", `
        <p>Prenos na isti račun oduzme pa doda isti iznos istom broju. Posebna provera ne treba, jer se brava uzima jednom.</p>`],
      ["Detalji u Rustu", `
        <p><code>Mutex&lt;Vec&lt;i64&gt;&gt;</code> umesto <code>Vec&lt;Mutex&lt;i64&gt;&gt;</code>. Dva indeksiranja idu jedno za drugim, u posebnim naredbama, pa pozajmice nikad ne postoje istovremeno. Da trebaju u istom trenutku, pomogao bi <code>split_at_mut</code> ili <code>get_disjoint_mut</code>, kao na strani <a href="../split_borrows/index.html">Split borrows</a>.</p>`],
      ["Kada početi odavde", `
        <p>Skoro uvek. Jedna brava se posle može podeliti, kad se vidi da se zaista čeka. Obrnuto, program sa mnogo brava i zastojem jednom mesečno teško je popraviti, jer se kvar ne ponavlja.</p>`],
    ],
    frames(input) {
      const other = play(input, orderedLocks).waits;
      return film(input, oneLock, {
        intro: { hl: ["pub type Bank = Mutex<Vec<i64>>;"], say: "Isti prenosi i isti raspored, a brava je jedna, oko cele banke." },
        lock: (e, p, first) => ({ hl: ["let mut accounts = bank.lock().unwrap();"], say: `${Nit(e.t)} zaključava banku.${first ? ` Trebaju joj ${p.from === p.to ? "jedan račun" : "dva računa"}, a dobija sva četiri.`.replace("Trebaju joj jedan", "Treba joj jedan") : ""}` }),
        stop: (e, p) => { const q = input.transfers[e.by], share = [q.from, q.to].some((a) => a === p.from || a === p.to); return { hl: ["let mut accounts = bank.lock().unwrap();"], say: `${Nit(e.t)} čeka, jer banku drži ${nit(e.by)}. ${share ? "Dele račun, pa bi ovo čekanje moglo da nastane i sa posebnim bravama." : "Zajedničkog računa nemaju, pa je ovo čekanje suvišno."}` }; },
        write: (e, p, first, woke) => ({ hl: [e.short ? "return Reply::Short;" : "accounts[from] -= amount;"], say: written(e, p, woke) }),
        end: (r) => ({ hl: ["let mut accounts = bank.lock().unwrap();"], say: `Svi su završili. Čekanja je bilo ${code(r.waits)}, a sa uređenim redom u istom rasporedu ${code(other)}. ${r.waits > other ? "Razlika su prenosi koji su stajali bez razloga." : "Ovde posebne brave nisu donele ništa."}` }),
      });
    },
    draw: (f, input) => board(f, input, true),
  };

  const compare = {
    verdictTitle: "Izabrano: uvek isti red",
    verdict: () => `<p>Od tri uslova prvo rešenje krši drugi: prenos može da stane zauvek. Jedna brava krši treći: čekaju i oni koji ništa ne dele. Uređen red ispunjava sva tri, a od prvog se razlikuje u par redova.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je posao pod bravom kratak, kao što je sam prenos ovde. Tada je jedna brava oko svega kraća, i nema pravila koje neko može da zaboravi. Od nje treba početi, a deliti je tek kad se vidi da niti zaista čekaju.</li>
      <li><b>I gde još:</b> kad se druga brava sazna tek pošto je prva zaključana, na primer kad u računu piše ko mu je vlasnik. Tada se ne zna šta treba uzeti prvo. Mora se pustiti prva, uzeti obe redom, i ponovo proveriti ono što je pročitano.</li>
      <li><b>Pravilo niko ne čuva.</b> Prevodilac ne zna za redosled brava. Čuva ga samo to što se par zaključava na jednom mestu u kodu.</li>
      <li><b>Brzina nije merena.</b> Potezi na crtežu su zadati, i broje čekanja, a ne vreme.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>redom iz poziva</th><th>uvek isti red</th><th>jedna brava</th></tr></thead><tbody>
        <tr><td>prenos u suprotnom smeru</td><td>može da stane</td><td>bez izmene</td><td>bez izmene</td></tr>
        <tr><td>zbir svih računa</td><td>još jedan red brava, i nova prilika za krug</td><td>sve brave od 0 naviše, pa sabiranje</td><td>jedna brava, i zbir</td></tr>
        <tr><td>prenos sa jednog na više računa</td><td>još više krugova</td><td>spisak brojeva, <code>sort</code> i <code>dedup</code>, pa zaključavanje redom</td><td>bez izmene oblika</td></tr>
        <tr><td>dodavanje računa u radu</td><td colspan="2">niz mora i sam iza brave, na primer <code>RwLock&lt;Vec&lt;Arc&lt;Mutex&lt;i64&gt;&gt;&gt;&gt;</code>; ta brava je u redu prva</td><td><code>push</code></td></tr>
        <tr><td>uz prenos se piše i izveštaj, 10 ms</td><td>razmak za krug je širi</td><td>čekaju samo oni sa istim računom</td><td>čekaju svi</td></tr></tbody></table>
        <p>Zbir uzet istim redom proverava test <code>many_threads_and_a_total</code>: osam niti prenosi novac, a zbir je svaki put 400.</p>`],
      ["Isto pravilo u bazi podataka", `
        <p>PostgreSQL zaključava redove koje transakcija menja, pa dve transakcije mogu da se zaglave na isti način. <a href="https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-DEADLOCKS" target="_blank" rel="noopener">Njegova dokumentacija</a> kao najbolju odbranu navodi baš ovo: da svi programi uzimaju brave istim redom. Razlika je u tome što baza krug i otkrije, pa prekine jednu od transakcija. <code>Mutex</code> to ne radi.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Pokušaj, pa odustani.</b> Druga brava se traži sa <code>try_lock</code>, i kad ne uspe, pušta se i prva, pa ispočetka. Kruga nema, ali niti mogu dugo da se sudaraju i odustaju, a petlja troši procesor. Vredi kad red ne može da se zna unapred. Oblik je u testu <code>try_the_second_or_let_go</code>.</li>
        <li><b>Jedna nit kao vlasnik.</b> Računi pripadaju jednoj niti, a prenosi joj stižu kao poruke: <a href="../../architecture/actor_model/index.html">Actor model</a>. Brave nema, ali se prenosi obrađuju jedan po jedan, kao sa jednom bravom.</li>
        <li><b>Atomik po računu.</b> Dva atomika su dva odvojena koraka, pa bi se pola prenosa videlo. Za jedan broj je dovoljan; vidi <a href="../atomic_updates/index.html">Atomic update</a>.</li>
        <li><b>Otkrivanje zastoja.</b> Paket <code>parking_lot</code> ima modul <code>deadlock</code>, označen kao probni, koji traži krugove dok program radi. Pomaže da se nađe kvar, a ne da se spreči. Nije proban ovde.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const RX = (i) => ({ x: 24 + i * 194, y: 90, w: 130, h: 56 });
  const chain = {
    label: "Lanac čekanja po rastućim brojevima", height: 250,
    frames: () => [
      { at: 0, say: "Nit A drži bravu 0 i čeka 1. Strelica ide udesno, ka većem broju." },
      { at: 1, say: "Bravu 1 drži nit B. Ako i ona čeka, čeka nešto veće od 1, jer manje mora da je uzela pre toga." },
      { at: 2, say: "Isto važi za nit C, koja drži 2 i čeka 3. Svaki korak lanca vodi udesno." },
      { at: 3, say: "Desno se jednom stiže do kraja. Ko drži najveći broj u lancu, ne čeka nikoga. Završiće i pustiti, pa se lanac odmotava s desna na levo." },
      { at: 4, say: "Za krug bi neko morao da drži veći broj i čeka manji. To je baš ono što pravilo zabranjuje, pa krug nema čime da se zatvori." },
    ],
    draw(f) {
      const m = [], who = ["nit A", "nit B", "nit C", "nit D"], bad = f.at === 4;
      for (let i = 0; i < 4; i++) {
        const taken = i <= f.at;
        m.push(...box(`b${i}`, RX(i), `brava ${i}`, { lines: [taken ? `drži ${who[i]}` : "ko je drži?"], state: bad && (i === 0 || i === 3) ? "compare" : f.at === 3 && i === 3 ? "found" : taken ? "active" : "idle" }));
        if (i < 3) m.push(mark.link(`w${i}`, RX(i).x + 133, 118, RX(i + 1).x - 4, 118, { arrow: true, state: taken ? "active" : "ghost" }));
      }
      m.push(label("t", 24, 50, f.at === 3 ? "nit D ne čeka nikoga" : bad ? "svaka strelica vodi ka većem broju" : `${who[f.at]} drži ${f.at}, čeka ${f.at + 1}`, { size: 15 }));
      if (bad) m.push(mark.link("r1", 671, 149, 671, 200, { state: "compare" }), mark.link("r2", 671, 200, 89, 200, { state: "compare" }), mark.link("r3", 89, 200, 89, 150, { arrow: true, state: "compare" }), mark.text("rt", 380, 228, "zabranjeno: drži 3, čeka 0", { anchor: "middle", size: 14 }));
      return m;
    },
  };
  const F1 = { x: 20, y: 36, w: 220, h: 64 }, F2 = { x: 20, y: 176, w: 220, h: 64 }, L1 = { x: 540, y: 36, w: 200, h: 64 }, L2 = { x: 540, y: 176, w: 200, h: 64 };
  const hidden = {
    label: "Dve brave koje niko ne vidi zajedno", height: 270,
    frames: () => [
      { at: 0, say: "<code>transfer</code> drži račune i zapisuje šta je uradila. Da i <code>log()</code> ima svoju bravu, u tom redu se ne vidi. Red je: računi, pa dnevnik." },
      { at: 1, say: "<code>report</code> drži dnevnik dok ga ispisuje, i uz svaki red pita za stanje računa. Red je: dnevnik, pa računi." },
      { at: 2, say: "Isti krug kao sa dva računa. Nijedna funkcija nema dva <code>lock()</code> u svom telu, pa se pregledom jedne ne nalazi." },
      { at: 3, say: "Popravka: <code>transfer</code> pod bravom samo sastavi tekst, pusti račune, pa tek onda zove <code>log()</code>. Nikad ne drži obe, i kruga nema." },
    ],
    draw(f) {
      const bad = f.at === 2, fixed = f.at === 3, a = f.at === 0 || bad, b = f.at === 1 || bad;
      const m = [...box("f1", F1, "transfer", { lines: [fixed ? "pusti račune, pa log()" : "zove log() pod bravom"], state: bad ? "compare" : fixed ? "found" : a ? "active" : "idle" }), ...box("f2", F2, "report", { lines: ["zove balance() pod bravom"], state: bad ? "compare" : b ? "active" : "idle" }),
        ...box("l1", L1, "računi", { lines: [fixed ? "pušteni pre dnevnika" : a ? "drži transfer" : "slobodni"], state: bad ? "compare" : a ? "active" : "idle" }), ...box("l2", L2, "dnevnik", { lines: [b || fixed ? "drži report" : "slobodan"], state: bad ? "compare" : b ? "active" : "idle" })];
      if (a || fixed) m.push(...wire("h1", L1, F1, { state: fixed ? "ghost" : bad ? "compare" : "active", label: fixed ? "više ne drži" : "drži" }));
      if (a || fixed) m.push(mark.link("w1", 243, 80, 537, 192, { arrow: true, state: bad ? "compare" : fixed ? "found" : "active" }));
      if (b || fixed) m.push(...wire("h2", L2, F2, { state: bad ? "compare" : "active", label: "drži", labelDy: 18 }));
      if (b || fixed) m.push(mark.link("w2", 243, 196, 537, 84, { arrow: true, state: bad ? "compare" : "active" }));
      return m;
    },
  };

  LC.start({
    title: "Lock ordering", group: "Concurrency", home: "rust_patterns/index.html", strict: true,
    summary: "Kad posao traži dve brave, uvek ih uzimaj istim redom: tada nijedan raspored niti ne može da napravi krug čekanja.",
    input: {
      fields: [{ id: "transfers", label: "prenosi", size: 48 }, { id: "order", label: "raspored", size: 16 }],
      presets: [
        { label: "Dva suprotna prenosa", values: { transfers: "ana boban 30, boban ana 20, vera goran 10", order: "1 2 3 1 2 3" } },
        { label: "Isti prenosi, srećan raspored", values: { transfers: "ana boban 30, boban ana 20, vera goran 10", order: "1 1 1 3 2 2" } },
        { label: "Krug od tri računa", values: { transfers: "ana boban 30, boban vera 20, vera ana 10", order: "1 2 3 1 2 3" } },
        { label: "Sve u istom smeru", values: { transfers: "ana boban 30, ana vera 20, boban vera 120", order: "1 2 3 1 2 3" } },
        { label: "Na isti račun", values: { transfers: "ana ana 10, boban vera 30", order: "1 2 1 2" } },
      ],
      parse({ transfers, order }) {
        const list = transfers.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^(ana|boban|vera|goran) (ana|boban|vera|goran) (\d{1,3})$/.exec(t.toLowerCase().replace(/\s+/g, " "));
          if (!hit || Number(hit[3]) < 1) throw new Error(`„${t}“: treba ko daje, ko prima (ana, boban, vera ili goran) i iznos od 1 do 999, na primer „ana boban 30“.`);
          return { from: NAMES.indexOf(hit[1]), to: NAMES.indexOf(hit[2]), amount: Number(hit[3]) };
        });
        if (!list.length || list.length > 3) throw new Error("Za prikaz od jednog do tri prenosa, odvojena zarezom.");
        const turns = order.trim().split(/[\s,]+/).filter(Boolean).map((t) => {
          if (!/^\d$/.test(t) || Number(t) < 1 || Number(t) > list.length) throw new Error(`Raspored: „${t}“ nije broj niti. Niti imaju brojeve od 1 do ${list.length}.`);
          return Number(t) - 1;
        });
        if (turns.length > 12) throw new Error("Raspored: najviše 12 poteza. Ostatak se nastavlja sam.");
        return { transfers: list, order: turns };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), n = 1 + int(3);
        return { transfers: Array.from({ length: n }, () => ({ from: int(4), to: int(4), amount: 1 + int(130) })), order: Array.from({ length: int(10) }, () => int(n)) };
      },
      // Redom iz poziva sme da stane samo kad smerovi prave krug; ostala dva ne smeju nikad.
      valid({ transfers }, answer, scene) {
        if (scene.id === "zadatak") return /^prenosa bez zajedničkog računa: \d$/.test(answer);
        const hit = /^završeno: (\d), stoji zauvek: (\d), čekanja: (\d+)$/.exec(answer);
        if (!hit) return false;
        const [done, stuck, waits] = hit.slice(1).map(Number), n = transfers.length, self = transfers.some((p) => p.from === p.to);
        if (done + stuck !== n || (stuck && (scene.id !== "redom" || !circle(transfers) || !waits))) return false;
        return n > 1 || (scene.id === "redom" && self ? stuck === 1 : waits === 0);
      },
    },
    scenes: [task, called, ordered, single],
    compare,
    deep: {
      title: "Lock ordering, dublje",
      figures: { "Zašto krug ne može da se zatvori": chain, "Skriven redosled": hidden },
      article: [
        ["Problem", `
          <p>Jedna brava je jednostavna: neko je drži, ostali čekaju, i jednom dođu na red. Sa dve se pojavljuje nešto novo. Nit može da drži jednu <b>dok čeka</b> drugu. Ako druga nit radi isto to obrnutim redom, svaka drži baš ono što onoj drugoj treba.</p>
          <p>Kvar se ne vidi kao greška. Program je živ, ne troši procesor i ne piše ništa. Samo dva zahteva više nikad ne odgovore, a vremenom i svi koji traže iste račune.</p>`],
        ["Rešenje", `
          <p>Dodeli svakoj bravi mesto u jednom redosledu, i uzimaj ih samo unapred. Redosled ne mora ništa da znači. Bitno je da je za sve isti i da se ne menja: broj računa, ključ u bazi, mesto u nizu.</p>`],
        ["Analogija", `
          <p>Dva kuvara, jedan nož i jedna daska. Jedan zgrabi nož i čeka dasku, drugi zgrabi dasku i čeka nož, i večere nema. U kuhinji u kojoj važi „prvo nož, pa daska“ onaj ko je zakasnio čeka praznih ruku. Daska za to vreme stoji slobodna za onoga ko već ima nož.</p>`],
        ["Struktura", `
          <ul><li><b>Brave</b>: po jedna za svaki deo stanja, ovde <code>[Mutex&lt;i64&gt;]</code>.</li>
          <li><b>Redosled</b>: broj koji brava ima i dok je niko ne drži, ovde indeks.</li>
          <li><b>Mesto na kome se uzimaju</b>: jedna funkcija koja zaključava par. Ostatak programa ne poziva <code>lock</code> za dve brave sam.</li>
          <li><b>Povratak značenja</b>: pošto su zaključane po broju, treba reći koja je izvor, a koja cilj.</li></ul>`],
        ["Zašto krug ne može da se zatvori", `
          <p>Za uzajamno čekanje moraju da važe četiri stvari zajedno: bravu drži samo jedna nit, nit drži jednu dok čeka drugu, niko joj je ne može oduzeti, i čekanja prave krug. Dovoljno je ukloniti jednu. Uređen red uklanja poslednju. Jedna brava uklanja drugu, a tako radi i <code>try_lock</code> sa odustajanjem.</p>`],
        ["Skriven redosled", `
          <p>Dva računa se lako vide, jer su u istoj funkciji. Češće je druga brava skrivena iza poziva: dnevnik, keš, merač, ili zatvorenje koje je neko drugi prosledio. Pravilo zato ima i drugi deo: <b>dok držiš bravu, ne zovi kod za koji ne znaš šta zaključava</b>.</p>
          <p>Isto važi za čuvara koji živi duže nego što izgleda, na primer u <code>match</code>. Spisak takvih zapisa je na strani <a href="../lock_scope/index.html">Short lock scope</a>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Jedan korak mora da menja dva ili više delova stanja, a svaki ima svoju bravu.</li>
          <li>Brave su iste vrste i ima ih mnogo: računi, redovi u tabeli, delovi keša.</li>
          <li>Redosled može da se zna pre nego što se išta zaključa.</li></ul>
          <p>Ne primenjuje se kad svi poslovi ionako diraju iste dve brave. Tada su one zapravo jedna, i treba ih spojiti.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi svako mesto na kome se <code>lock</code> zove dok je druga brava živa. Računaj i pozive funkcija.</li>
          <li>Proveri može li se bez druge: iznesi vrednost iz prve, pusti je, pa zaključaj drugu.</li>
          <li>Ako ne može, izaberi redosled i zapiši ga uz tip koji drži brave.</li>
          <li>Zaključavanje para stavi u jednu funkciju, i u njoj reši slučaj kad su obe ista brava.</li>
          <li>Kad brave nemaju broj, posluži adresa: <code>std::ptr::from_ref(a) &lt; std::ptr::from_ref(b)</code>. Dok su pozajmljene, ne mogu da se pomere. Test <code>order_by_address</code>.</li>
          <li>U testu ne pravi pravi zastoj. Drži jednu bravu, pusti posao u drugoj niti, pogledaj šta je uzela, pa pusti.</li></ol>`],
        ["Kod čitanja je isto", `
          <p><code>RwLock</code> dozvoljava više čitalaca, pa izgleda da dva čitanja ne mogu da smetaju. Mogu. Ako nit drži bravu za čitanje i zatraži je još jednom, a između njih je stao pisac koji čeka, drugo čitanje može da stane iza pisca, a pisac čeka prvo. <a href="https://doc.rust-lang.org/std/sync/struct.RwLock.html" target="_blank" rel="noopener">Dokumentacija</a> baš taj raspored navodi kao mogući zastoj.</p>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> tačnost ne zavisi od rasporeda, pa nema šta da se „retko desi“.</li>
          <li><b>Za:</b> bez dodatnog stanja, bez ponavljanja i bez čekanja na istek vremena.</li>
          <li><b>Za:</b> prenosi između različitih računa idu uporedo.</li>
          <li><b>Protiv:</b> pravilo je dogovor. Jedno mesto koje ga ne poštuje vraća zastoj svima.</li>
          <li><b>Protiv:</b> sve brave moraju da se znaju unapred.</li>
          <li><b>Protiv:</b> kod više ne prati rečenicu „sa ovog na onaj“, pa mu treba komentar.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../lock_scope/index.html"><b>Short lock scope</b></a>: koliko dugo se brava drži. Što kraće, to manje prilika i za drugu.</li>
          <li><a href="../../memory/shared_state/index.html"><b>Shared state</b></a>: gde su brava i podatak u memoriji.</li>
          <li><a href="../../memory/rwlock_poison/index.html"><b>RwLock and lock poisoning</b></a>: čitaoci i pisac, i brava posle panike.</li>
          <li><a href="../channels/index.html"><b>Channels instead of shared state</b></a>: kad podatak putuje, brave ne trebaju. I kanal sa granicom ume da napravi krug.</li>
          <li><a href="../split_borrows/index.html"><b>Split borrows instead of borrowing all of self</b></a>: dva dela istog niza u jednoj niti, bez brava.</li>
          <li><a href="../../architecture/optimistic_concurrency/index.html"><b>Optimistic concurrency control</b></a>: bez zaključavanja, uz proveru da se u međuvremenu ništa nije promenilo.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/sync/struct.Mutex.html" target="_blank" rel="noopener">std::sync::Mutex</a>, <a href="https://doc.rust-lang.org/std/sync/struct.RwLock.html" target="_blank" rel="noopener">std::sync::RwLock</a>, <a href="https://doc.rust-lang.org/nomicon/races.html" target="_blank" rel="noopener">Data Races and Race Conditions</a> u Rustonomiconu, i poglavlje knjige <a href="https://doc.rust-lang.org/book/ch16-03-shared-state.html" target="_blank" rel="noopener">Shared-State Concurrency</a>, koje na kraju predlaže vežbu: napravi program koji stane, pa ga popravi.</p>`],
      ],
    },
  });
})();
