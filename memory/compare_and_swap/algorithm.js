// Compare-and-swap and ABA: vrh spiska slobodnih mesta, dve niti po zadatom rasporedu, i traka po nitima ispod crteža (shared/lc.js).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const ON = { state: "active" }, BAD = { state: "compare" }, OK = { state: "found" }, FREED = { freed: true };
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const link = (page, t) => `<a href="../${page}">${t}</a>`, rust = (page, t) => `<a href="../../${page}/index.html">${t}</a>`;
  const run = (...vars) => ({ name: "run", vars }), nit = (...vars) => ({ name: "druga", thread: "other", vars });
  const START = "pub fn run(moves: u32) -> String {", _ = null;
  const LAST = "other.join().unwrap()";

  /** Kadrovi nose `who`: [glavna, druga, spisak] za svoju kolonu, a `at` je -1 dok se tek pravi. Visina ne zavisi od toga koji je kadar na redu. */
  const scene = (o, steps) => {
    const mem = Math.max(...[0, 1, 2, 3, 4].flatMap((moves) => steps({ moves })).flatMap((f) => LC.memory({ ...f, count: null }, 0).filter((m) => m.type === "cell").map((m) => m.y + m.h))) + 34;
    return { ...o, height: mem + LC.lifeline.height(3), draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
      frames: (input) => {
        const all = steps(input), told = all.filter((f) => f.who), rows = ["glavna nit", "druga nit", "slobodna"].map((name, i) => ({ name, parts: told.map((f) => f.who[i]) }));
        let at = -1;
        return all.map(({ who, hl, ...f }) => ({ ...f, hl: [hl].flat(), life: { title: "ko šta radi", legend: "slobodna: mesta na spisku, redom od vrha", cols: told.map((_x, i) => String(i + 1)), rows, at: who ? ++at : at } }));
      } };
  };
  /** Ista struktura kao u programima: vrh, i za svako mesto koje je ispod njega. `mod` je koliko različitih verzija ima (0: bez verzije). */
  const model = (mod) => {
    const next = [1, 2, 3, 4, 5]; let top = 0, ver = 0;
    const show = (place, version) => (mod ? `v${version}, mesto ${place}` : String(place)), size = mod > 4 ? 8 : 4;
    return {
      get top() { return top; }, get ver() { return ver; }, below: (p) => next[p], show,
      list() { const l = []; for (let p = top; p < 5; p = next[p]) l.push(p); return l; },
      set(p) { top = p; ver = mod ? (ver + 1) % mod : 0; },
      pop() { const p = top; this.set(next[p]); return p; },
      push(p) { next[p] = top; this.set(p); },
      vars: (a, b) => [v("free.head", show(top, ver), { size, ...a }), v("free.next", next.join(" "), { size: 20, ...b })],
    };
  };
  const words = (l) => l.join(" ") || "ništa", mine = (l) => `[${l.join(", ")}]`;
  const heldVar = (l, o) => v("held", l.length ? `ptr, len ${l.length}, cap 4` : "len 0, cap 0", { size: 24, ...(l.length ? { to: "held" } : {}), ...o });
  const heldBlock = (l, on) => (l.length ? [{ id: "held", title: "mesta druge niti, po 4 bajta", cells: l, cap: 4, on }] : []);
  const LOOK = v("free", "adresa", { to: "run.free.head", borrow: true }), HANDLE = v("other", "ručka niti");
  const TAKE = "held.push(free.pop());", GIVE = "free.push(held.remove(0));";

  /** Zajednički početak, do zamene: napravi spisak, pročitaj vrh, pusti drugu nit da uradi `moves` poteza. `t` su tekstovi scene. */
  const before = (m, moves, t) => {
    const f = [], held = [], seen = () => t.seen(m0), m0 = { top: m.top, ver: m.ver, below: m.below(m.top) }, base = () => ({ count: [held.length ? 1 : 0, 0] });
    const say = (x) => (typeof x === "function" ? x() : x);
    f.push({ stack: [run()], heap: [], count: [0, 0], hl: START, say: t.first });
    f.push({ stack: [run(...m.vars(ON, ON))], heap: [], count: [0, 0], hl: "let free = Stack::full();", say: t.full });
    f.push({ who: ["čita", _, words(m.list())], stack: [run(...m.vars(), ...seen().map((x) => ({ ...x, ...ON })))], heap: [], count: [0, 0], hl: t.read, say: t.readSay });
    f.push({ who: ["pravi nit", "kreće", words(m.list())], stack: [run(...m.vars(), ...seen(), { ...HANDLE, ...ON }), nit({ ...LOOK, ...ON }, heldVar(held))], heap: [], count: [0, 0], hl: t.spawn, say: t.spawnSay });
    for (let k = 0; k < Math.min(moves, t.takes); k++) {
      const p = m.pop(); held.push(p);
      f.push({ who: ["čeka", `uzme ${p}`, words(m.list())], stack: [run(...m.vars(ON), ...seen(), HANDLE), nit(LOOK, heldVar(held, ON))], heap: heldBlock(held, { [k]: "active" }), ...base(), hl: TAKE, say: t.take(p, k, m) });
    }
    if (moves > t.takes) {
      const p = held.shift(); m.push(p);
      f.push({ who: ["čeka", `vrati ${p}`, words(m.list())], stack: [run(...m.vars(ON, ON), ...seen(), HANDLE), nit(LOOK, heldVar(held, ON))], heap: heldBlock(held), ...base(), hl: GIVE, say: say(() => t.give(m, held)) });
    }
    return { f, held, seen: seen(), m0 };
  };

  // ---------- 1. zamena ----------
  const READ = ["let seen = free.head.load(SeqCst);", "let below = free.next[seen as usize].load(SeqCst);"];
  const plainSeen = (s) => [v("seen", s.top, { size: 4 }), v("below", s.below, { size: 4 })];
  const taken = scene({
    id: "zamena", tab: "1. Promena se vidi", name: "compare_exchange", file: "taken", title: "Upiši novo, ali samo ako je staro još tu",
    lead: "Slobodna mesta su spisak: pamti se koje je na vrhu, a uz svako mesto koje je ispod njega. Glavna nit pročita vrh, pa zastane. Druga za to vreme uzme nekoliko mesta. Kako glavna da sazna da je njen broj zastareo?",
    pro: "Provera i upis su jedan potez, pa se između njih niko ne umetne", con: "Poredi samo broj, a ne i ono što se u međuvremenu desilo",
    article: [
      ["Šta radi compare_exchange", `<p>${code("head.compare_exchange(seen, below, …)")} kaže: ako u ${code("head")} još piše ${code("seen")}, upiši ${code("below")}. Vraća ${code("Ok")} kad je upisao i ${code("Err")} kad nije, a u oba slučaja uz to ide broj koji je zatekao. Naziv <i>compare-and-swap</i>, skraćeno CAS, je opšte ime za taj potez.</p>`],
      ["Zašto spisak od brojeva", `<p>Na vrhu je broj mesta, a ne adresa. ${code("next[2]")} kaže koje je mesto ispod mesta 2, a 5 znači da ispod nema ničega. Uzimanje pomeri vrh na sledeće, a vraćanje stavi mesto na vrh. Ceo ${code("Stack")} ima 24 bajta i stoji na stack-u, pa nigde nema ni ${code("unsafe")} ni oslobođene memorije.</p>`],
      ["Raspored je zadat", `<p>U pravom programu niko ne bira gde će nit da zastane. Ovde glavna nit pokrene drugu baš između čitanja i zamene, i sačeka da se ona završi. Zato je ishod isti pri svakom pokretanju, a broj poteza druge niti se bira u unosu. Isto to može da se desi i bez ${code("join")}-a, samo se ne zna kada.</p>`],
      ["Šta posle neuspeha", `<p>Pokušaj se ponavlja od početka: opet pročitaj vrh, opet nađi šta je ispod, opet zameni. To radi petlja u ${code("pop")}. Kad je cilj samo da se broj promeni, tu petlju već ima ${code("fetch_update")}: ${rust("rust_patterns/atomic_updates", "Atomic update instead of load and store")}.</p>`],
      ["Kako izgleda u programu", `<p>Na x86-64 je to jedna naredba, ${code("lock cmpxchg")} (test <code>one_instruction_either_way</code>). Radi i sa 4 i sa 8 bajtova, što će zatrebati u trećem programu.</p>`],
    ],
  }, ({ moves }) => {
    const m = model(0), { f, held, seen, m0 } = before(m, moves, {
      takes: 4, seen: plainSeen, read: READ, spawn: "let other = scope.spawn(|| {",
      first: `Pet mesta, od 0 do 4. Uzimaju ih dve niti, i nijedno ne sme da bude dato dvaput.`,
      full: `Na vrhu je mesto 0. U ${code("free.next")} redom piše šta je ispod svakog: ispod 0 je 1, ispod 1 je 2, i tako do kraja.`,
      readSay: `Glavna nit je pročitala dva broja: na vrhu je 0, a ispod njega 1. Da bi uzela mesto 0, treba još da upiše 1 na vrh. Tu zastaje.`,
      spawnSay: moves ? `Kreće druga nit, i vidi isti spisak.` : `Druga nit kreće, ali u ovom rasporedu ne uradi ništa.`,
      take: (p, k, x) => k ? `Uzela je i ${code(p)}. Na vrhu je sada ${code(x.top)}.` : `Druga nit je uzela mesto ${code(p)}, i na vrhu je ${code(x.top)}. U ${code("seen")} kod glavne i dalje piše 0. Taj broj je upravo zastareo.`,
      give: () => "",
    });
    const same = m.top === m0.top, H = (o) => (held.length || !moves ? heldVar(held, o) : null), blk = () => heldBlock(held), cnt = [held.length ? 1 : 0, 0], CAS = "let swap = free.head.compare_exchange(seen, below, SeqCst, SeqCst);";
    let first = 0;
    if (same) m.set(m0.below);
    f.push({ who: [same ? "zameni" : "ne uspe", _, words(m.list())], stack: [run(...m.vars(same ? ON : BAD), ...seen, H(), v("swap", same ? "Ok(0)" : `Err(${m.top})`, same ? OK : BAD))], heap: blk(), count: cnt, hl: CAS, say: same ? `Na vrhu je još 0, pa se upisuje 1. Provera i upis su jedan potez.` : `Traži se 0, a na vrhu piše ${code(m.top)}. Ništa nije upisano, a ${code("Err")} donosi broj koji je zatečen. Da je ovo bio običan upis, na vrh bi došlo mesto 1${held.includes(1) ? ", koje je druga nit već uzela" : ""}.` });
    if (!same) first = m.pop();
    f.push({ who: [`dobija ${first}`, _, words(m.list())], stack: [run(...m.vars(same ? {} : ON), ...seen, H(), v("swap", same ? "Ok(0)" : `Err(${first})`), v("first", first, OK))], heap: blk(), count: cnt, hl: same ? "Ok(_) => seen," : "Err(_) => free.pop(),", say: same ? `Mesto 0 pripada glavnoj niti.` : `Zato se kreće iz početka, sa svežim brojevima, i glavna nit dobija ${code(first)}.` });
    f.push({ stack: [], heap: blk().map((b) => ({ ...b, ...FREED })), count: [cnt[0], cnt[0]], hl: 'format!("glavna: {first}, druga: {held:?}")', answer: `glavna: ${first}, druga: ${mine(held)}`, say: `Glavna ima ${code(first)}, druga ${code(mine(held))}. Nijedno mesto nije dato dvaput. Ali proverava se samo da li je <b>broj</b> isti, i to je u sledećem programu premalo.` });
    return f;
  });

  // ---------- 2, 3, 4: ista priča, sa verzijom ili bez nje ----------
  /** Kraj svih triju programa. `t.cas(fooled, same)` i ostalo su tekstovi, `newTop` je šta glavna želi da upiše. */
  const finish = (m, b, moves, t) => {
    const { f, held, seen, m0 } = b, same = m.top === m0.top && m.ver === m0.ver, fooled = same && moves > 0, cnt = [held.length ? 1 : 0, 0], H = heldVar(held), blk = (on) => heldBlock(held, on);
    let first = m0.top;
    if (same) m.set(m0.below);
    const both = held.includes(m.top);
    f.push({ who: [same ? "zameni" : "ne uspe", _, words(m.list())], stack: [run(...m.vars(same && !fooled ? ON : BAD), ...seen, H, ...(same ? [v("first", first, ON)] : []))], heap: blk(fooled && both ? { [held.indexOf(m.top)]: "compare" } : undefined), count: cnt, hl: t.casHl, say: t.cas({ same, fooled, m, held }) });
    if (!same) { first = m.pop(); f.push({ who: [`dobija ${first}`, _, words(m.list())], stack: [run(...m.vars(ON), ...seen, H, v("first", first, OK))], heap: blk(), count: cnt, hl: "} else {", say: t.retry(first, m) }); }
    const again = m.pop(), dup = held.includes(again);
    f.push({ who: [`dobija ${again}`, _, words(m.list())], stack: [run(...m.vars(ON), ...seen, H, v("first", first), v("again", again, dup ? BAD : OK))], heap: blk(dup ? { [held.indexOf(again)]: "compare" } : undefined), count: cnt, hl: "let again = free.pop();", say: dup ? t.dup(again) : `Još jedno uzimanje, bez zastajanja: ${code(again)}.` });
    f.push({ stack: [], heap: blk().map((x) => ({ ...x, ...FREED })), count: [cnt[0], cnt[0]], hl: 'format!("glavna: {first} i {again}, druga: {held:?}")', answer: `glavna: ${first} i ${again}, druga: ${mine(held)}`, say: dup ? t.badEnd(again) : t.goodEnd });
    return f;
  };
  const SPAWN = "let other = scope.spawn(|| second(&free, moves));";

  const naked = scene({
    id: "aba", tab: "2. ABA", name: "Samo indeks", file: "naked", title: "Broj je isti kao pre, a spisak nije",
    lead: "Druga nit uzme mesta 0, 1 i 2, pa vrati 0. Na vrhu je opet 0, kao da se ništa nije desilo. Glavna nit nastavi tamo gde je stala, zamena uspe, i na vrh spiska slobodnih dođe mesto koje je zauzeto.",
    pro: "Tačno je dok se mesta samo uzimaju, i dok nijedna nit ne zastane usred poteza", con: "Vrh koji se vratio na isti broj izgleda kao vrh koji se nije menjao",
    article: [
      ["Odakle ime ABA", `<p>Vrednost je bila A, postala B, pa opet A. Ko je pogledao samo na početku i na kraju, video je A oba puta. Dokumentacija uz ${code("compare_exchange")} upozorava baš na to: jednakost ne znači istovetnost („equality does not necessarily imply identity“).</p>`],
      ["Šta je tačno zastarelo", `<p>Ne ${code("seen")}, nego ${code("below")}. Mesto 0 je stvarno na vrhu i stvarno je slobodno. Pogrešan je drugi broj, „ispod 0 je 1“. On je bio tačan kad je pročitan, a sada je ispod 0 mesto 3. Zamena proverava prvi broj, a upisuje drugi.</p>`],
      ["Zašto ne pomaže jači Ordering", `<p>Svuda u ovom programu stoji ${code("SeqCst")}, najjači red koji postoji. Svaka nit vidi sve upise, i to istim redom. Greška nije u tome šta se vidi, nego u tome šta se <b>zaključuje</b>. O redu upisa: ${link("atomics_ordering/index.html", "Atomics and ordering")}.</p>`],
      ["Isti raspored sa manje poteza", `<p>Izaberi jedan, dva ili tri poteza. Vrh je tada drugi broj, zamena ne uspe, i sve je tačno. Test <code>only_the_fourth_move_breaks_it</code> prolazi kroz svih pet rasporeda: greška postoji samo u jednom. Zato se ovakav kvar retko vidi na probi.</p>`],
      ["Sa adresama je još gore", `<p>Kad je na vrhu pokazivač, mesto može u međuvremenu i da se oslobodi, pa da alokator istu adresu da nekom novom čvoru. Tada već i čitanje „šta je ispod“ ide kroz adresu na oslobođeno mesto: ${link("use_after_free/index.html", "Use after free")}. Ovde se mesta nikad ne oslobađaju, pa je najgore što može da se pročita star broj.</p>`],
      ["Kad isti broj ne smeta", `<p>Kad vrednost ne vodi nikuda. Četiri slobodna mesta su četiri slobodna mesta, ma kako nastala, pa je zamena na brojaču tačna i posle ABA. Taj slučaj je nacrtan na strani ${rust("rust_patterns/atomic_updates", "Atomic update instead of load and store")}, tab „Dublje“.</p>`],
    ],
  }, ({ moves }) => {
    const m = model(0);
    return finish(m, before(m, moves, {
      takes: 3, seen: plainSeen, read: READ, spawn: SPAWN,
      first: `Isti spisak od pet mesta. Druga nit sada ume i da <b>vrati</b> mesto.`,
      full: `Na vrhu je 0, a ispod svakog mesta je sledeće.`,
      readSay: `Glavna nit pamti: na vrhu je 0, ispod njega je 1. Ako uzme 0, na vrh treba da dođe 1. Zastaje pre zamene.`,
      spawnSay: moves ? `Druga nit kreće na isti spisak.` : `Druga nit u ovom rasporedu ne uradi ništa.`,
      take: (p, k, x) => [`Druga nit uzima ${code(0)}. Vrh je ${code(x.top)}.`, `Uzima i ${code(1)}, dakle baš mesto koje glavna nit namerava da stavi na vrh.`, `Uzima i ${code(2)}. Slobodna su još ${code("3")} i ${code("4")}.`][k],
      give: () => `Mesto 0 joj ne treba, pa ga vraća. Na vrhu je opet ${code(0)}, <b>isti broj</b> koji je glavna nit pročitala. Ali ispod njega je sada 3, a ne 1.`,
    }), moves, {
      casHl: "let first = if free.swap(seen, below) {",
      cas: ({ same, fooled, m: x }) => fooled ? `Da li je na vrhu 0? Jeste, pa zamena <b>uspeva</b>, i na vrh dolazi zastareli broj 1. Mesto 1 je kod druge niti, a sada je i prvo na spisku slobodnih.` : same ? `Na vrhu je još 0, ništa se nije ni dešavalo, i zamena je ispravna.` : `Na vrhu je ${code(x.top)}, a traži se 0. Zamena ne uspeva, i to je tačno.`,
      retry: (p) => `Novo čitanje, nova zamena: glavna dobija ${code(p)}.`,
      dup: (p) => `Glavna nit traži još jedno mesto, i dobija ${code(p)}. Isto to mesto druga nit <b>već drži</b>.`,
      badEnd: (p) => `Mesto ${code(p)} ima dva vlasnika. Uz to su mesta 3 i 4 i dalje slobodna, ali do njih se dolazi tek preko mesta 2, koje je takođe zauzeto. Nijedna naredba nije prijavila grešku.`,
      goodEnd: `Svako mesto ima jednog vlasnika. Isti program u rasporedu sa četiri poteza da jedno mesto dvaput.`,
    });
  });

  // ---------- 3. verzija ----------
  const packed = (mod) => (s) => [v("seen", `v${s.ver}, mesto ${s.top}`, { size: mod > 4 ? 8 : 4 }), v("version", s.ver, { size: 4 }), v("place", s.top, { size: 4 }), v("below", s.below, { size: 4 })];
  const READV = ["let seen = free.head.load(SeqCst);", "let (version, place) = unpack(seen);", "let below = free.next[place as usize].load(SeqCst);"];
  const CASV = "let first = if free.swap(seen, new) {";
  const versioned = scene({
    id: "verzija", tab: "3. Verzija uz indeks", name: "Indeks i verzija", file: "versioned", title: "Uz broj mesta ide i broj izmena",
    lead: "Vrh je sada jedan broj od 8 bajtova: u jednoj polovini verzija, u drugoj mesto. Svaka izmena verziju poveća za jedan. Mesto može da se vrati na 0, a verzija ne.",
    pro: "Svaka izmena vrha se vidi, i kad se isti broj vrati", con: "Vrh zauzima 8 bajtova umesto 4, a verzija ipak nije beskonačna",
    article: [
      ["Zašto oba moraju u isti broj", `<p>Zamena radi nad jednim atomskim brojem. Da je verzija zasebna promenljiva, između dve provere bi opet mogla da se umetne druga nit. Zato se pakuju zajedno: ${code("pack")} stavi verziju u gornja 32 bita, a mesto u donja. ${code("AtomicU64")} ih onda poredi i menja u jednom potezu.</p>`],
      ["Šta to košta", `<p>Vrh je 8 bajtova umesto 4, a ceo ${code("Stack")} 32 umesto 24, jer 8 bajtova traži i poravnanje na 8 (test <code>sizes_on_the_page</code>). Zamena je i dalje jedna naredba, ${code("lock cmpxchg")}. Brzina nije merena.</p>`],
      ["Zašto je ovde indeks zgodniji od adrese", `<p>Mesto staje u 4 bajta, pa u 8 ostaje prostora i za verziju. Pokazivač sam zauzme svih 8. To je čest razlog da se u ovakvim strukturama umesto adresa čuvaju brojevi mesta.</p>`],
      ["Proba sa pravim nitima", `<p>Test <code>versions_hold_under_real_threads</code> pusti četiri niti da po 20.000 puta uzmu i vrate mesto, i svaki put proveri da ga niko drugi ne drži. Takva proba ne dokazuje da greške nema; raspored iz ove scene je zato poseban, uvek isti test.</p>`],
      ["Ista zamisao na drugom mestu", `<p>U ${rust("data_structures/slab_generations", "Slab with generations")} broj stoji uz svako mesto, i štiti od ključa koji je nadživeo svoj zapis. Ovde stoji uz vrh, i štiti od zamene zasnovane na starom čitanju. U bazi se isto zove verzija reda: ${rust("architecture/optimistic_concurrency", "Optimistic concurrency control")}.</p>`],
    ],
  }, ({ moves }) => {
    const m = model(2 ** 32);
    return finish(m, before(m, moves, {
      takes: 3, seen: packed(2 ** 32), read: READV, spawn: SPAWN,
      first: `Isti potezi, istim redom. Promenjeno je samo šta stoji na vrhu.`,
      full: `U ${code("free.head")} su dva podatka u jednom broju: verzija 0 i mesto 0.`,
      readSay: `Glavna nit pamti ceo broj, zajedno sa verzijom, i zastaje na istom mestu kao malopre.`,
      spawnSay: moves ? `Druga nit kreće.` : `Druga nit u ovom rasporedu ne uradi ništa.`,
      take: (p, k, x) => [`Uzima ${code(0)}. Uz nov vrh ide i nova verzija, ${code(x.ver)}.`, `Uzima ${code(1)}: verzija ${code(x.ver)}.`, `Uzima ${code(2)}: verzija ${code(x.ver)}.`][k],
      give: (x) => `Vraća ${code(0)}. Mesto na vrhu je opet isto kao na početku, ali verzija je ${code(x.ver)}. Vraćanje je i samo izmena, pa se i ono broji.`,
    }), moves, {
      casHl: CASV,
      cas: ({ same, m: x }) => same ? `Ista verzija i isto mesto: stvarno se ništa nije desilo. Upisuje se mesto 1, sa verzijom 1.` : x.top === 0 ? `Mesto je isto, a verzija nije: traži se ${code("v0")}, a piše ${code(`v${x.ver}`)}. Zamena <b>ne uspeva</b>, i zastareli broj 1 ne stiže na vrh.` : `Ne slaže se ni verzija ni mesto, pa zamena ne uspeva.`,
      retry: (p, x) => p === 0 ? `Pokušaj iz početka pročita i nov broj ispod: sada je to 3. Glavna dobija ${code(0)}, a na vrh dolazi ${code(x.top)}.` : `Pokušaj iz početka: glavna dobija ${code(p)}.`,
      dup: () => "", badEnd: () => "",
      goodEnd: moves === 4 ? `Pet mesta, a nijedno nema dva vlasnika. Raspored je isti kao u drugom programu, a jedina cena je jedan pokušaj više.` : `Svako mesto ima jednog vlasnika. U ovom rasporedu bi to važilo i bez verzije; izaberi četiri poteza.`,
    });
  });

  // ---------- 4. kratka verzija ----------
  const shortVersion = scene({
    id: "kratka", tab: "4. Prekratka verzija", name: "Verzija od 2 bita", file: "short_version", title: "I verzija može da se vrati na isti broj",
    lead: "Da bi vrh ostao na 4 bajta, za verziju su odvojena samo dva bita. Ona broji 0, 1, 2, 3, pa opet 0. Druga nit uradi tačno četiri izmene.",
    pro: "Vrh ostaje 4 bajta, i većina rasporeda je tačna", con: "Dovoljno je onoliko izmena koliko ima verzija, i ABA je opet tu",
    article: [
      ["Koliko izmena treba", `<p>Tačno onoliko koliko verzija ima različitih vrednosti, ili umnožak toga, a mesto uz to mora da bude isto. Sa 2 bita su to 4 izmene, sa 8 bita 256, sa 16 bita 65.536. Sa 32 bita, kao u trećem programu, potrebno je 4.294.967.296 izmena dok jedna nit stoji između dva svoja reda.</p>`],
      ["Je li onda i treći program pogrešan", `<p>Strogo gledano, i on ima raspored koji ga obara. Razlika je u tome koliko dugo nit mora da stoji. Kod kratke verzije je dovoljno da sistem na trenutak pusti drugu nit, a to se dešava stalno. Pri izboru broja bitova se zato pita: koliko izmena može da stane u najduže zastajanje?</p>`],
      ["Odakle uzeti bitove", `<p>Od mesta. Trideset bitova za mesto je preko milijardu mesta, a potrebno ih je pet. Sa 8 bitova za mesto i 24 za verziju isti ${code("u32")} bi izdržao preko 16 miliona izmena. Podela treba da prati stvarne potrebe, a ne da se verziji ostavi ono što pretekne.</p>`],
      ["Prelazak preko kraja je nameran", `<p>${code("version % 4")} vrati 3 + 1 na 0. U trećem programu to isto radi ${code("wrapping_add")}. Bez toga bi program u izdanju za probe pao zbog prekoračenja, i to baš onda kad ima najviše posla: ${rust("rust_patterns/explicit_overflow", "Explicit overflow handling")}.</p>`],
    ],
  }, ({ moves }) => {
    const m = model(4);
    return finish(m, before(m, moves, {
      takes: 3, seen: packed(4), read: READV, spawn: SPAWN,
      first: `Treći put isti potezi. Verzija postoji, ali kratka.`,
      full: `U 32 bita su spakovane verzija, 2 bita, i mesto, 30 bitova.`,
      readSay: `Glavna nit pamti verziju 0 i mesto 0, i zastaje.`,
      spawnSay: moves ? `Druga nit kreće.` : `Druga nit u ovom rasporedu ne uradi ništa.`,
      take: (p, k, x) => [`Prva izmena: verzija ${code(x.ver)}.`, `Druga izmena: verzija ${code(x.ver)}.`, `Treća izmena: verzija ${code(x.ver)}. To je i najveća koja staje u dva bita.`][k],
      give: () => `Četvrta izmena. Posle 3 dolazi ${code(0)}, a i mesto je opet ${code(0)}. Ceo broj na vrhu je isti kao na početku, u svakom bitu.`,
    }), moves, {
      casHl: CASV,
      cas: ({ same, fooled }) => fooled ? `Traži se verzija 0 i mesto 0, i baš to piše. Zamena <b>uspeva</b>, a na vrh dolazi mesto 1, koje drži druga nit. Verzija je grešku samo odložila.` : same ? `Ništa se nije desilo, pa je zamena ispravna.` : `Verzija je druga, pa zamena ne uspeva. Za ovoliko izmena su i dva bita dovoljna.`,
      retry: (p) => `Pokušaj iz početka: glavna dobija ${code(p)}.`,
      dup: (p) => `I glavna nit dobija ${code(p)}, kao u programu bez verzije.`,
      badEnd: (p) => `Mesto ${code(p)} opet ima dva vlasnika. Verzija štiti samo dok ima manje izmena nego što ona ima vrednosti.`,
      goodEnd: `Svako mesto ima jednog vlasnika. Uz četiri poteza druge niti više nije tako.`,
    });
  });

  // ---------- 5. brava ----------
  const lock = scene({
    id: "brava", tab: "5. Mutex", name: "Brava i Vec", file: "lock", title: "Nema zastajanja na pola poteza",
    lead: "Isti spisak kao običan <code>Vec</code> iza brave. Glavna nit i ovde zastane usred uzimanja, ali drži bravu. Druga nit zato ne može da uradi ništa dok potez nije gotov.",
    pro: "Čitanje i izmena su jedna celina, bez verzija i bez pokušavanja iznova", con: "Dok jedna nit drži bravu, ostale čekaju, ma koliko ona stajala",
    article: [
      ["Zašto ABA ovde ne postoji", `<p>Za ABA treba da neko promeni spisak između čitanja i upisa. Dok je brava zauzeta, niko drugi ne može ni da ga pogleda. Pročitan broj ne zastari, jer nema ko da ga promeni.</p>`],
      ["Šta se dešava sa zastajanjem", `<p>Ne nestaje, nego se drugačije plaća. Bez brave, nit koja zastane smeta samo sebi: ostale rade, a ona posle pokuša ponovo. Sa bravom, ko zastane dok je drži, zaustavi sve. Zato se brava drži kratko: ${rust("rust_patterns/lock_scope", "Short lock scope")}.</p>`],
      ["Raspored je ovde drugačiji", `<p>Glavna nit uzme bravu pre nego što druga i nastane, pa je uvek prva. U ostalim programima je druga nit sve svoje uradila <b>usred</b> uzimanja glavne. Isti brojevi zato završe kod drugih vlasnika, a važno je samo da nijedan nema dva.</p>`],
      ["Šta se dobija usput", `<p>${code("Vec")} raste po potrebi, prazan spisak je običan ${code("None")}, a uz mesta sme da stoji bilo koji podatak. U programima bez brave svaka od tih stvari je nov posao. Koliko brava košta, izmereno je na strani ${link("mutex_cost/index.html", "What a Mutex costs")}.</p>`],
    ],
  }, ({ moves }) => {
    const list = [4, 3, 2, 1, 0], held = [], MUTEX = (o) => v("free", "Mutex: ptr, len, cap", { to: "list", size: 32, ...o }), guard = (o) => v("list", "čuvar brave", { to: "run.free", borrow: true, ...o }), eye = v("free", "adresa", { to: "run.free", borrow: true });
    const block = (who, on) => ({ id: "list", title: "slobodna mesta", cells: [...list], cap: 5, lock: who, on }), row = () => words([...list].reverse());
    const cnt = () => [held.length ? 2 : 1, 0], f = [
      { stack: [run()], heap: [], count: [0, 0], hl: START, say: `Poslednji put istih pet mesta, ovog puta bez ijednog atomskog broja u našem kodu.` },
      { stack: [run(MUTEX(ON))], heap: [block("slobodna")], count: [1, 0], hl: "let free = Mutex::new(vec![4, 3, 2, 1, 0]);", say: `Slobodna mesta su u ${code("Vec")}-u, a on je iza brave. Uzima se sa kraja, pa je prvo na redu mesto 0.` },
      { who: ["brava", _, row()], stack: [run(MUTEX(), guard(ON))], heap: [block("glavna")], count: [1, 0], hl: "let mut list = free.lock().unwrap();", say: `Glavna nit uzima bravu. Od sada do kraja poteza je jedina koja sme do spiska.` },
      { who: ["pravi nit", moves ? "čeka" : "gotova", row()], stack: [run(MUTEX(), guard(), { ...HANDLE, ...ON }), nit({ ...eye, ...ON }, heldVar(held))], heap: [block("glavna")], count: [1, 0], hl: SPAWN, say: moves ? `Druga nit kreće dok je potez glavne još otvoren, kao i do sada. Ali prvo što joj treba je brava, a ona je zauzeta.` : `Druga nit u ovom rasporedu nema nijedan potez, pa joj brava i ne treba.` },
    ];
    const first = list.pop(), wait = moves ? "čeka" : _, other = () => (moves ? [nit(eye, heldVar(held))] : []);
    f.push({ who: ["uzima 0", wait, row()], stack: [run(MUTEX(), guard(), HANDLE, v("first", first, OK)), ...other()], heap: [block("glavna")], count: [1, 0], hl: "let first = list.pop().unwrap();", say: `Koliko god da je glavna nit stajala, spisak je onakav kakvog ga je ostavila. Uzima ${code(0)}.` });
    f.push({ who: ["pušta", wait, row()], stack: [run(MUTEX(), HANDLE, v("first", first)), ...other()], heap: [block("slobodna")], count: [1, 0], hl: "drop(list);", say: moves ? `Potez je gotov, i brava je slobodna. Tek sada druga nit može da počne.` : `Potez je gotov, i brava je slobodna.` });
    for (let k = 0; k < Math.min(moves, 3); k++) {
      const p = list.pop(); held.push(p);
      f.push({ who: ["čeka", `uzme ${p}`, row()], stack: [run(MUTEX(), HANDLE, v("first", first)), nit(eye, heldVar(held, ON))], heap: [block("druga"), ...heldBlock(held, { [k]: "active" })], count: cnt(), hl: "held.push(free.lock().unwrap().pop().unwrap());", say: [`Druga nit uzima bravu, mesto ${code(p)}, i odmah pušta bravu.`, `Opet sve iz početka: brava, mesto ${code(p)}, kraj.`, `I treći put: ${code(p)}.`][k] });
    }
    if (moves > 3) {
      const p = held.shift(); list.push(p);
      f.push({ who: ["čeka", `vrati ${p}`, row()], stack: [run(MUTEX(), HANDLE, v("first", first)), nit(eye, heldVar(held, ON))], heap: [block("druga", { [list.length - 1]: "active" }), ...heldBlock(held)], count: cnt(), hl: "free.lock().unwrap().push(held.remove(0));", say: `Vraća mesto ${code(p)}. Glavna nit nema nijedan zapamćen broj koji bi ovim zastareo.` });
    }
    const again = list.pop();
    f.push({ who: [`dobija ${again}`, _, row()], stack: [run(MUTEX(), v("first", first), heldVar(held), v("again", again, OK))], heap: [block("glavna"), ...heldBlock(held)], count: cnt(), hl: "let again = free.lock().unwrap().pop().unwrap();", say: `Još jedno uzimanje, opet pod bravom: ${code(again)}.` });
    f.push({ stack: [], heap: [{ ...block(), ...FREED }, ...heldBlock(held).map((x) => ({ ...x, ...FREED }))], count: [cnt()[0], cnt()[0]], hl: 'format!("glavna: {first} i {again}, druga: {held:?}")', answer: `glavna: ${first} i ${again}, druga: ${mine(held)}`, say: `Svako mesto ima jednog vlasnika, u svakom rasporedu. Nema ni verzije ni pokušaja koji propadne.` });
    return f;
  });

  LC.start({
    title: "Compare-and-swap and ABA", group: "Concurrency", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Vrednost je ista kao pre, a u međuvremenu se sve promenilo: zamena uspe, i jedno mesto dobije dva vlasnika. Verzija uz indeks, i kada je prekratka.",
    main: { param: "moves", arg: ({ moves }) => ({ name: "count", kind: "copy", lit: String(moves), shown: String(moves), value: moves }) },
    input: {
      fields: [{ id: "moves", label: "poteza druge niti, 0 do 4", size: 4 }],
      presets: [{ label: "Četiri poteza", values: { moves: "4" } }, { label: "Jedan potez", values: { moves: "1" } }, { label: "Tri poteza", values: { moves: "3" } }, { label: "Nijedan", values: { moves: "0" } }],
      parse({ moves }) {
        if (!/^\s*[0-4]\s*$/.test(moves)) throw new Error("Od 0 do 4 poteza. Raspored: uzme 0, uzme 1, uzme 2, pa vrati 0.");
        return { moves: Number(moves) };
      },
      random: (rnd) => ({ moves: Math.floor(rnd() * 5) }),
      valid({ moves: k }, answer, { id }) {
        const upTo = (from, n) => Array.from({ length: n }, (_x, i) => from + i), two = (a, b, l) => `glavna: ${a} i ${b}, druga: [${l.join(", ")}]`;
        if (id === "zamena") return answer === `glavna: ${k}, druga: [${upTo(0, k).join(", ")}]`;
        if (id === "brava") return answer === (k < 4 ? two(0, k + 1, upTo(1, k)) : two(0, 1, [2, 3]));
        return answer === (k < 4 ? two(k, k + 1, upTo(0, k)) : two(0, id === "verzija" ? 3 : 1, [1, 2]));
      },
    },
    scenes: [taken, naked, versioned, shortVersion, lock],
    compare: {
      tab: "Pravila", verdictTitle: "Zamena poredi vrednost, a ne istoriju",
      verdict: () => `<p>${code("compare_exchange")} odgovara na pitanje „da li ovde piše isti broj“. Ako je odluka doneta na osnovu još nečega što je tada pročitano, to pitanje nije dovoljno.</p>
        <table><thead><tr><th>šta je u atomskom broju</th><th>isti broj posle izmena</th><th>šta uzeti</th></tr></thead><tbody>
        <tr><td>količina ili zbir</td><td>ne smeta, broj je sve što postoji</td><td>${code("fetch_add")}, ${code("fetch_update")}</td></tr>
        <tr><td>indeks koji vodi do drugih podataka</td><td>zastareo zaključak prođe</td><td>verzija u istom broju</td></tr>
        <tr><td>pokazivač</td><td>isto, a mesto je možda i oslobođeno</td><td>gotova, proverena struktura</td></tr>
        <tr><td>više podataka koji moraju da se slažu</td><td>ne postoji, ako su iza brave</td><td>${code("Mutex")}</td></tr></tbody></table>
        <p>Kreni od brave ili kanala. Zamena sa verzijom je za slučaj kad je izmereno da brava smeta, a stanje staje u jedan broj.</p>`,
      article: [
        ["Isti raspored kroz sve programe", `<p>Druga nit uzme 0, 1 i 2, pa vrati 0, dok glavna stoji između čitanja i zamene.</p>
          <table><thead><tr><th>program</th><th>zamena glavne niti</th><th>glavna</th><th>druga</th></tr></thead><tbody>
          <tr><td>samo indeks</td><td>uspe, a ne bi smela</td><td>0 i <b>1</b></td><td><b>1</b> i 2</td></tr>
          <tr><td>indeks i 32 bita verzije</td><td>ne uspe, pa ponovi</td><td>0 i 3</td><td>1 i 2</td></tr>
          <tr><td>indeks i 2 bita verzije</td><td>uspe, a ne bi smela</td><td>0 i <b>1</b></td><td><b>1</b> i 2</td></tr>
          <tr><td>brava</td><td>nema je; druga nit čeka</td><td>0 i 1</td><td>2 i 3</td></tr></tbody></table>
          <p>U prvom programu druga nit ništa ne vraća, pa se ovaj raspored tamo i ne javlja.</p>`],
        ["Kako prepoznati opasno mesto", `<p>Traži tri reda, ovim redom: pročitaj A, na osnovu A pročitaj B, pa zameni A nečim što zavisi od B. Ako između prvog i trećeg reda A može da ode i da se vrati, B može da bude zastarelo. Ako se B ne čita, nego se nova vrednost računa samo iz A, opasnosti nema.</p>`],
        ["Gde stoji red upisa", `<p>Svuda je ${code("SeqCst")}, da bi se videlo da greška nije do njega. ${code("compare_exchange")} prima dva reda: jedan za slučaj kad uspe, drugi kad ne uspe. Slabiji redovi su mogući i ovde, ali se biraju tek kad je sama zamena ispravna.</p>`],
        ["Šta slika ne pokazuje", `<ul><li>Svaki ${code("pop")} druge niti je i sam čitanje i zamena. Ovde uvek uspe iz prve, pa je nacrtan kao jedan potez.</li>
          <li>Pri nastanku niti biblioteka i sama traži memoriju. Brojač ispod slike računa samo ono što program napravi: spisak ${code("held")}, a u petom programu i ${code("Vec")} sa mestima.</li>
          <li>Prazan spisak. Mesta ima pet, a najviše se traži pet, pa ${code("pop")} nikad ne ostane bez odgovora. U pravom programu bi vraćao ${code("Option")}.</li></ul>`],
        ["Šta je izostavljeno", `<ul><li>${code("compare_exchange_weak")}, koji sme da ne uspe i kad je broj isti, pa ide samo u petlju: ${rust("rust_patterns/atomic_updates", "Atomic update instead of load and store")}.</li>
          <li>Odloženo oslobađanje: kad su na spisku pokazivači, čvor sme da se oslobodi tek kad ga nijedna nit više ne gleda. To je zaseban i veći problem od ABA, i traži ${code("unsafe")}.</li></ul>`],
        ["Povezane stranice", `<ul><li>${link("atomics_ordering/index.html", "<b>Atomics and ordering</b>")}: šta druga nit sme da vidi, i kojim redom.</li>
          <li>${link("shared_state/index.html", "<b>Shared state between threads</b>")}: brava i kanal, od početka.</li>
          <li>${link("mutex_cost/index.html", "<b>What a Mutex costs</b>")}: da li ti atomski broj uopšte treba.</li>
          <li>${rust("data_structures/slab_generations", "<b>Slab with generations</b>")}: verzija uz svako mesto, a ne uz vrh.</li>
          <li>${rust("rust_patterns/check_then_act", "<b>Check and act under one lock</b>")}: ista greška sa bravom, kad se otključa između provere i izmene.</li>
          <li>${rust("data_structures/spsc_queue", "<b>SPSC queue</b>")}: red bez brave kome zamena i ne treba, jer svaki broj menja samo jedna nit.</li></ul>`],
        ["Dokumentacija", `<p>${doc("std/sync/atomic/struct.Atomic.html#method.compare_exchange", "compare_exchange")} (odeljak <i>Considerations</i> govori o ABA), ${doc("std/sync/atomic/index.html", "std::sync::atomic")}, ${doc("std/thread/fn.scope.html", "thread::scope")} i ${doc("std/sync/struct.Mutex.html", "Mutex")}.</p>`],
      ],
    },
  });
})();
