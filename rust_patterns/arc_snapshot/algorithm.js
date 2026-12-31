// Snapshot behind Arc: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });

  // Cenovnici redom kojim se objavljuju: osnovna cena i cena po kilogramu.
  const T = [[200, 50], [0, 90], [100, 70]];
  const price = (a, b, kg) => T[a][0] + kg * T[b][1];
  const CX = (i) => 16 + i * 248, CW = 232, H = 368;
  const text = (r) => `${r.name}: ${r.total} (${r.a === r.b ? `v${r.a + 1}` : `v${r.a + 1} i v${r.b + 1}`})`;
  const publications = (order) => order.filter((t) => t === "N").length;

  // ---------- zajednički crtež ----------
  // Gore je brava, u sredini cenovnici, a dole zahtevi, svaki sa brojevima koje je do sada uzeo.
  // `r` je po zahtevu { a, b, total, wait }: iz koje verzije su base i per_kg; `to` je verzija na koju zahtev pokazuje.
  const board = (f, input, many) => {
    const m = [mark.cell("step", CX(0), 16, CW, 34, f.step ? `potez ${f.step}: ${f.who}` : "početak", { size: 13 }), mark.cell("lock", CX(1), 16, CW, 34, `brava: ${f.lock ?? "slobodna"}`, { size: 13, state: f.lock ? "active" : "idle" }),
      mark.cell("pub", CX(2), 16, CW, 34, f.queue ? `objava čeka: v${f.queue.join(", v")}` : `važi: v${f.live + 1}`, { size: 13, state: f.queue ? "compare" : "idle" })];
    const vers = many ? T.slice(0, publications(input.order) + 1).map((_, j) => j) : [f.live];
    for (const j of vers) {
      const n = f.owners?.[j], state = !many ? (f.changed ? "found" : "idle") : n == null || n === 0 ? "ghost" : j === f.live ? "active" : "seen";
      m.push(...box(many ? `v${j}` : "v", { x: CX(many ? j : 1), y: 88, w: CW, h: 72 }, many && n == null ? `v${j + 1}: još ne postoji` : many && n === 0 ? `v${j + 1}: oslobođen` : `cenovnik v${j + 1}`, { lines: many && !n ? [] : [`base ${T[j][0]}, per_kg ${T[j][1]}`, ...(many ? [`vlasnika: ${n}`] : [])], state }));
      if (many && j === f.live) m.push(mark.link("cur", CX(1) + CW / 2, 53, CX(j) + CW / 2, 85, { arrow: true, state: "active" }));
    }
    f.r.forEach((r, i) => {
      const lines = r.wait ? ["čeka bravu"] : [`base ${r.a == null ? "?" : `${T[r.a][0]} iz v${r.a + 1}`}`, `per_kg ${r.b == null ? "?" : `${T[r.b][1]} iz v${r.b + 1}`}`, r.total == null ? "cena ?" : `cena ${r.total}`];
      const mixed = r.b != null && r.a !== r.b;
      m.push(...box(`r${i}`, { x: CX(i), y: 228, w: CW, h: 86 }, `${r.name}, ${r.kg} kg`, { lines, state: r.wait || mixed ? "compare" : r.total != null ? "found" : f.on === i ? "active" : r.a != null ? "seen" : "idle" }));
      if (r.to != null) m.push(mark.link(`w${i}`, CX(i) + CW / 2, 225, CX(many ? r.to : 1) + CW / 2 + (many ? 0 : (i - 1) * 30), 163, { arrow: true, state: f.on === i ? "active" : "seen" }));
    });
    if (f.out) m.push(mark.cell("out", 16, 326, 728, 32, f.out[0], { size: 14, state: f.out[1] }));
    return m;
  };
  /** Prati poteze; `snap` pravi kadar sa kopijom svega što se vidi. */
  const start = (input) => {
    const s = { f: [], live: 0, step: 0, who: "", r: input.people.map((p) => ({ ...p })) };
    s.snap = (o) => s.f.push({ live: s.live, step: s.step, who: s.who, r: s.r.map((r) => ({ ...r })), ...o });
    s.move = (t) => { s.step++; s.who = t === "N" ? "objava" : `zahtev ${t}`; };
    return s;
  };

  // ---------- 0. zadatak ----------
  const overlap = ({ people, order }) => people.filter((p) => order.slice(order.indexOf(p.name), order.lastIndexOf(p.name)).includes("N"));
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Cenovnik se promeni dok pošiljka stoji na vagi", height: 330,
    lead: "Cena dostave je <code>base + kg · per_kg</code>. Zahtev pročita osnovnu cenu, sačeka vagu, pa uzme cenu po kilogramu. Za to vreme druga nit može da objavi nov cenovnik.",
    article: [
      ["Šta se tačno traži", `
        <p>Cenovnik ima dva broja koja važe <b>zajedno</b>. Prvi, v1, naplaćuje 200 za dolazak i 50 po kilogramu. Drugi, v2, ne naplaćuje dolazak, pa je kilogram skuplji, 90. Dva su uslova:</p>
        <ul><li><b>Jedan zahtev, jedan cenovnik.</b> Cena sme da bude po starom ili po novom, ali ne pola po jednom, a pola po drugom.</li>
        <li><b>Objava ne čeka spore zahteve.</b> Nov cenovnik treba da važi za svakog ko stigne posle njega.</li></ul>`],
      ["Kako se čita raspored", `
        <p>Svako slovo je jedan potez. Prvo pojavljivanje slova <code>A</code> je početak zahteva A, a drugo je trenutak kad mu je vaga odgovorila. <code>N</code> je objava sledećeg cenovnika. Raspored je ulaz, pa se isti kvar vidi svaki put, a ne samo ponekad.</p>`],
      ["Zašto tip podatka ne upozorava", `
        <p>Pogrešna cena je običan broj. Nije ni nula, ni negativna, i nalazi se blizu ispravnih. Nijedna provera je ne hvata, a kupcu ne može da se objasni po kom cenovniku je izračunata.</p>`],
      ["Gde se ovo sreće", `
        <p>Svuda gde se podešavanja učitavaju ponovo dok program radi: cenovnik, pravila usmeravanja, spisak dozvola, uključene mogućnosti. Čita ih svaki zahtev, a menja ih neko jednom dnevno.</p>`],
    ],
    frames(input) {
      const { people, order } = input, V = publications(order) + 1, f = [], hit = overlap(input), first = people[0];
      f.push({ upto: 0, say: `Zahteva: ${code(people.length)}, objava novog cenovnika: ${code(V - 1)}. Za svaki zahtev pogledajmo prvo koje su cene uopšte ispravne.` });
      for (let v = 0; v < V; v++) f.push({ upto: v + 1, say: v ? `Po cenovniku v${v + 1} cene su drugačije. I one su ispravne, za zahtev koji <b>ceo</b> radi po njemu.` : `Po cenovniku v1 zahtev ${first.name} plaća ${code(`200 + ${first.kg} · 50 = ${price(0, 0, first.kg)}`)}.` });
      f.push({ upto: V, hit: true, say: hit.length ? `Prema rasporedu ${code(order.join(" "))}, objava zatekne ove zahteve na pola posla: ${code(hit.map((p) => p.name).join(", "))}. Osnovnu cenu su već pročitali, a cenu po kilogramu još nisu.` : `Prema rasporedu ${code(order.join(" "))}, objava ne zatekne nijedan zahtev na pola posla. Tada je lako: svako čitanje daje isti cenovnik.` });
      if (V > 1) f.push({ upto: V, hit: true, mix: true, say: `Dolazak iz v1 i kilogram iz v2 daju treću kolonu. Za zahtev ${first.name} to je ${code(price(0, 1, first.kg))}, a po objavljenim cenovnicima bi platio ${code(price(0, 0, first.kg))} ili ${code(price(1, 1, first.kg))}. Takav cenovnik <b>niko nije objavio</b>.` });
      f.push({ upto: V, hit: true, mix: V > 1, answer: `zahteva koje objava zatekne: ${hit.length}`, say: `Traži se oboje: da cena uvek bude iz jedne od ispravnih kolona, i da objava prođe odmah, iako neko još čeka vagu.` });
      return f;
    },
    draw(f, input) {
      const { people, order } = input, V = publications(order) + 1, hit = overlap(input).map((p) => p.name), m = [label("l", 16, 34, "zahtev")], X = (v) => 170 + v * 146;
      for (let v = 0; v < V; v++) m.push(...box(`h${v}`, { x: X(v), y: 14, w: 136, h: 66 }, `v${v + 1}`, { lines: [`base ${T[v][0]}`, `per_kg ${T[v][1]}`], state: f.upto === v + 1 && !f.hit ? "active" : "idle" }));
      if (f.mix) m.push(...box("hm", { x: X(3), y: 14, w: 136, h: 66 }, "mešano", { lines: ["base iz v1", "per_kg iz v2"], state: "compare" }));
      people.forEach((p, i) => {
        const y = 92 + i * 46, on = f.hit && hit.includes(p.name);
        m.push(mark.cell(`p${i}`, 16, y, 140, 38, `${p.name}, ${p.kg} kg`, { size: 14, state: on ? "active" : "idle" }));
        for (let v = 0; v < V; v++) m.push(mark.cell(`c${i}_${v}`, X(v), y, 136, 38, v < f.upto ? price(v, v, p.kg) : "", { size: 15, state: v < f.upto ? "found" : "idle" }));
        if (f.mix) m.push(mark.cell(`m${i}`, X(3), y, 136, 38, price(0, 1, p.kg), { size: 15, state: "compare" }));
      });
      order.forEach((t, k) => m.push(mark.cell(`o${k}`, 170 + k * 60, 244, 52, 34, t, { size: 15, state: !f.hit ? "idle" : t === "N" ? "compare" : hit.includes(t) ? "active" : "idle" })));
      m.push(label("lo", 16, 266, "raspored"));
      if (f.answer) m.push(mark.cell("need", 16, 288, 728, 32, "cena iz jedne kolone, a objava bez čekanja", { size: 14, state: "found" }));
      return m;
    },
  };

  // ---------- 1. brava po polju ----------
  const byField = {
    id: "polje", tab: "1. Brava po polju", name: "Čitanje polja po polja", file: "by_field", title: "Svako čitanje je tačno, a cena nije", height: H,
    lead: "Brava je kratka, kako i treba: zaključa, pročita jedan broj, otključa. Ali zahtev čita dva puta, a između dva čitanja cenovnik može da bude zamenjen.",
    pro: "Niko nikoga ne zadržava: ni čitaoci objavu, ni objava čitaoce", con: "Zahtev može da spoji polja iz dva cenovnika, i ništa to ne prijavi",
    article: [
      ["Zašto brava nije pomogla", `
        <p><code>RwLock</code> garantuje da se cenovnik ne menja <b>dok se čita</b>. Ovde se nijednom nije promenio dok se čita. Promenio se između dva čitanja, kad brava nije bila zaključana. Svaki red je ispravan, a pogrešno je što dva reda pretpostavljaju isti cenovnik.</p>`],
      ["Zašto se do ovoga dođe", `
        <p>Savet „drži bravu što kraće“ ovde je primenjen bukvalno. Na strani <a href="../lock_scope/index.html">Short lock scope</a> isti savet ima drugu polovinu: brava traje koliko i odluka. Ovde je odluka cena, a ona traži oba broja.</p>`],
      ["Kako se krije u većem programu", `
        <p>Retko stoji ovako zbijeno. Obično prva funkcija pročita jedno podešavanje, pozove drugu, a ona pročita drugo. Svaka za sebe izgleda uredno. Znak za uzbunu je <code>config.read()</code> na više mesta kroz koja prolazi isti zahtev.</p>`],
      ["Kada je ovo ispravno", `
        <p>Kad su podešavanja nezavisna. Nivo ispisa i veličina keša ne moraju da budu iz iste verzije, pa čitanje jednog po jednog nije greška.</p>`],
    ],
    frames(input) {
      const s = start(input);
      s.snap({ hl: ["pub fn quote<W>(tariff: &RwLock<Tariff>, weigh: W) -> u32"], say: `Cenovnik je jedan, i menja se na istom mestu. Zahtevi još ništa nisu pročitali.` });
      for (const t of input.order) {
        s.move(t);
        if (t === "N") {
          const open = s.r.filter((r) => r.a != null && r.total == null).map((r) => r.name);
          s.live++;
          s.snap({ lock: "piše objava", changed: true, hl: ["*tariff.write().unwrap() = new;"], say: `Objavljen je v${s.live + 1}, preko starog. Brava je bila slobodna, pa nije bilo čekanja.${open.length ? ` Na vagi je: ${code(open.join(", "))}, sa osnovnom cenom iz ranijeg cenovnika.` : ""}` });
          continue;
        }
        const i = s.r.findIndex((r) => r.name === t), r = s.r[i];
        if (r.a == null) {
          r.a = s.live; r.to = s.live;
          s.snap({ on: i, lock: `čita ${t}`, hl: ["let base = tariff.read().unwrap().base;"], say: `Zahtev ${t} pročita ${code(`base = ${T[r.a][0]}`)} i odmah otključa. Sada čeka vagu, bez brave.` });
          delete r.to;
        } else {
          r.b = s.live; r.total = price(r.a, r.b, r.kg); r.to = s.live;
          s.snap({ on: i, lock: `čita ${t}`, hl: ["let per_kg = tariff.read().unwrap().per_kg;"], say: r.a === r.b ? `Vaga je odgovorila. ${code(`per_kg = ${T[r.b][1]}`)} je iz istog cenovnika kao i osnovna cena, pa je ${code(r.total)} ispravno.` : `Vaga je odgovorila, i zahtev ${t} čita ${code(`per_kg = ${T[r.b][1]}`)}. To je v${r.b + 1}, a osnovna cena je iz v${r.a + 1}. Ispada ${code(`${T[r.a][0]} + ${r.kg} · ${T[r.b][1]} = ${r.total}`)}.` });
          delete r.to;
        }
      }
      const bad = s.r.filter((r) => r.a !== r.b), answer = s.r.map(text).join(", ");
      s.snap({ answer, out: [answer, bad.length ? "compare" : "found"], hl: ["base + kg * per_kg"], say: bad.length ? `Mešane cene: ${code(bad.map((r) => r.name).join(", "))}. Nijedna brava nije zakazala i nijedan red nije pukao.` : `Sve cene su ispravne, ali samo zato što objava nije pala usred nijednog zahteva. Iz koda se to ne vidi.` });
      return s.f;
    },
    draw: (f, input) => board(f, input, false),
  };

  // ---------- 2. brava preko celog zahteva ----------
  const longRead = {
    id: "zahtev", tab: "2. Brava ceo zahtev", name: "Čuvar do kraja zahteva", file: "long_read", title: "Cena je ispravna, a objava stoji", height: H,
    lead: "Čuvar dobija ime i živi do kraja funkcije. Dok ga zahtev drži, cenovnik ne može da se promeni, pa su oba broja sigurno iz istog. Ali zahtev za to vreme čeka vagu.",
    pro: "Oba broja su uvek iz istog cenovnika, bez ijedne kopije", con: "Objava čeka najsporiji zahtev, a iza nje mogu da stanu i svi novi",
    article: [
      ["Zašto je tačno", `
        <p>Brava za pisanje se dobija tek kad nema nijednog čitaoca. Zahtev je čitalac od prvog do poslednjeg reda, pa između njegova dva čitanja objava ne može da prođe. Test <code>page_example</code> iz <code>weigh</code> pokuša <code>try_write</code>, i ne uspe.</p>`],
      ["Koga sve zadrži", `
        <p>Čitaoci ne smetaju jedni drugima, i to navede na pomisao da duga brava za čitanje ništa ne košta. Košta kad se pojavi pisac. On čeka sve koji čitaju, a oni koji stignu posle njega mogu da čekaju njega. Tako jedna spora vaga zaustavi i zahteve koji sa njom nemaju ništa.</p>`],
      ["Šta je na crtežu pretpostavka", `
        <p>Brava ovde pušta redom kojim su stizali. Dokumentacija za <code>RwLock</code> kaže da redosled zavisi od sistema: pisac koji čeka <i>might or might not block concurrent calls to read</i>. Ako novi čitaoci smeju ispred pisca, zahtevi ne čekaju, ali tada objava može da čeka još duže. Nijedan od ta dva ishoda nije dobar.</p>`],
      ["Zamke", `
        <ul><li><b>Dvaput zaključano u istoj niti.</b> Ako <code>weigh</code> ili neka funkcija ispod nje opet pozove <code>read()</code>, a pisac je u međuvremenu stao u red, nit može da čeka pisca koji čeka nju. Baš taj primer stoji u dokumentaciji kao mogući zastoj.</li>
        <li><b>Čuvar ne može u drugu nit.</b> <code>RwLockReadGuard</code> nije <code>Send</code>, pa se posao ne može podeliti a da brava pređe sa njim (E0277).</li></ul>`],
      ["Kada je ovo sasvim dobro", `
        <p>Kad u zahtevu nema čekanja. Za račun od nekoliko redova nad podacima u memoriji ovo je najkraći ispravan zapis, i ne traži ništa sa heap-a.</p>`],
    ],
    frames(input) {
      const s = start(input), queue = [];
      let ver = 0, late = 0;
      const holders = () => s.r.filter((r) => r.a != null && r.total == null), busy = () => holders().map((r) => r.name).join(", ");
      const snap = (o) => s.snap({ lock: busy() ? `čita ${busy()}` : undefined, queue: queue.some((q) => q.v) ? queue.filter((q) => q.v).map((q) => q.v + 1) : undefined, ...o });
      const enter = (i, after) => {
        const r = s.r[i];
        r.wait = false; r.a = s.live; r.to = s.live;
        snap({ on: i, hl: ["let now = tariff.read().unwrap();"], say: after ? `Zahtev ${r.name} konačno dobija bravu, i čita v${s.live + 1}. Do sada je stajao zbog tuđe vage.` : `Zahtev ${r.name} zaključa cenovnik za čitanje, i drži ga. Vaga se čeka <b>pod bravom</b>.` });
      };
      const write = (v, after) => { s.live = v; snap({ lock: "piše objava", changed: true, hl: ["*tariff.write().unwrap() = new;"], say: after ? `Više niko ne čita, pa objava prolazi: v${v + 1}.` : `Cenovnik niko ne čita, pa objava prolazi odmah: v${v + 1}.` }); };
      const finish = (i) => {
        const r = s.r[i];
        r.b = r.a; r.total = price(r.a, r.a, r.kg);
        delete r.to;
        const rest = busy();
        snap({ on: i, hl: ["now.base + kg * now.per_kg"], say: `Vaga je odgovorila. Oba broja su iz v${r.a + 1}, i cena je ${code(r.total)}. Čuvar nestaje.${queue.some((q) => q.v) ? (rest ? ` Objava i dalje čeka: ${code(rest)}.` : " Sada objava može dalje.") : ""}` });
        while (queue.length && !(queue[0].v && holders().length)) { const q = queue.shift(); if (q.v) write(q.v, true); else enter(q.i, true); }
      };
      snap({ hl: ["pub fn quote<W>(tariff: &RwLock<Tariff>, weigh: W) -> u32"], say: `Isti raspored. Sada svaki zahtev zaključava jednom, i ne pušta do kraja.` });
      const owed = input.people.map(() => 0);
      for (const t of input.order) {
        s.move(t);
        if (t === "N") {
          ver++;
          if (!queue.length && !holders().length) { write(ver); continue; }
          late++; queue.push({ v: ver });
          snap({ hl: ["pub fn publish(tariff: &RwLock<Tariff>, new: Tariff) {"], say: `Nov cenovnik v${ver + 1} je spreman, ali bravu za pisanje ne može da dobije. Čita: ${code(busy())}.` });
          continue;
        }
        const i = s.r.findIndex((r) => r.name === t), r = s.r[i];
        if (r.a != null) finish(i);
        else if (r.wait) owed[i]++;
        else if (queue.length) {
          r.wait = true; queue.push({ i });
          snap({ on: i, hl: ["let now = tariff.read().unwrap();"], say: `Zahtev ${t} samo hoće da čita, ali ispred njega u redu stoji objava. Čeka i on.` });
        } else enter(i);
        // Čiji je drugi potez prošao dok je čekao, završi čim dobije bravu.
        for (const k of owed.keys()) if (owed[k] && s.r[k].a != null) { owed[k] = 0; finish(k); }
      }
      const answer = `${s.r.map(text).join(", ")}; objava čekala: ${late}`;
      snap({ answer, out: [answer, late ? "compare" : "found"], hl: ["now.base + kg * now.per_kg"], say: late ? `Svaka cena je iz jednog cenovnika. Ali objava je čekala vagu, a to je mogao da bude i minut. Za to vreme svi novi zahtevi stoje ili rade po starom.` : `Svaka cena je iz jednog cenovnika, i ovaj put niko nije čekao. Duga brava se primeti tek kad objava naiđe na zahtev u toku.` });
      return s.f;
    },
    draw: (f, input) => board(f, input, false),
  };

  // ---------- 3. snimak ----------
  const snapshot = {
    id: "snimak", tab: "3. Snimak", name: "Snimak iza Arc-a", file: "snapshot", title: "Svako drži svoju verziju, a brava je slobodna", height: H, best: true,
    lead: "U bravi više nije cenovnik, nego pokazivač na njega: <code>RwLock&lt;Arc&lt;Tariff&gt;&gt;</code>. Zahtev kopira pokazivač i pušta bravu. Objava ne menja stari cenovnik, nego napravi nov i zameni pokazivač.",
    pro: "Ceo zahtev vidi jednu verziju, a objava čeka samo dok neko kopira pokazivač", con: "Stare verzije žive dok ih neko čita, a svaka izmena pravi ceo nov cenovnik",
    article: [
      ["Ideja", `
        <p>Prva dva rešenja imaju isti problem sa dve strane: podatak se menja <b>na mestu</b>, pa neko mora da pazi ko ga tada gleda. Ako se objavljen cenovnik nikad ne menja, nema na šta da se pazi. Promenljivo ostaje samo jedno: koji je trenutno važeći.</p>`],
      ["Zašto je tačno", `
        <p>Zahtev dira bravu jednom. Posle toga ima svoj <code>Arc</code>, a kroz <code>Arc</code> se vrednost ne može menjati: <code>now.base = 0</code> se ne prevodi (E0594). Zato oba broja moraju da budu iz istog cenovnika, ma koliko objava prošlo. Test <code>no_mixture_with_real_threads</code> to proverava sa 3.000 objava i tri niti koje čitaju.</p>`],
      ["Kako se brava pušta na vreme", `
        <p>Red <code>let now = Arc::clone(&amp;current.read().unwrap());</code> ima čuvara bez imena, pa brava traje do tačke i zareza. Zapis <code>let now = current.read().unwrap();</code> izgleda slično, a vraća nas na prethodno rešenje.</p>`],
      ["Ko oslobađa staru verziju", `
        <p>Poslednji koji je drži. Ako je to zahtev, oslobodi se na kraju funkcije <code>quote</code>. Ako je niko ne čita, oslobađa je objava. Zato <code>publish</code> staru vrednost prvo iznese pomoću <code>mem::replace</code>: da piše samo <code>*current.write().unwrap() = new</code>, veliki cenovnik bi se oslobađao dok je brava zaključana. Test <code>where_the_old_version_is_freed</code> i figura u tabu Dublje.</p>`],
      ["Zamke", `
        <ul><li><b>Dva snimka u istom zahtevu.</b> Ako i funkcija ispod pozove <code>current.read()</code>, opet su dva cenovnika u igri. Snimak se uzme jednom, na ulazu, a dalje se prosleđuje <code>&amp;Tariff</code>. Test <code>two_snapshots_are_two_versions</code>.</li>
        <li><b>Snimak koji se nikad ne pusti.</b> Nit koja ga uzme na početku i čuva u polju zauvek radi po starom cenovniku, i ne da da se oslobodi.</li>
        <li><b>Odluka po snimku, upis kasnije.</b> Snimak kaže šta je važilo, a ne šta važi. Za prodaju poslednjeg komada to nije dovoljno, kao na strani <a href="../check_then_act/index.html">Check and act under one lock</a>.</li></ul>`],
    ],
    frames(input) {
      const s = start(input), own = [1];
      const snap = (o) => s.snap({ owners: [...own], ...o });
      snap({ hl: ["pub type Current = RwLock<Arc<Tariff>>;"], say: `Brava čuva strelicu, a cenovnik stoji sa strane. Njegov jedini vlasnik je zasad ta strelica.` });
      for (const t of input.order) {
        s.move(t);
        if (t === "N") {
          const was = s.live, readers = s.r.filter((r) => r.to === was).map((r) => r.name);
          s.live++; own[was]--; own[s.live] = 1;
          snap({ lock: "piše objava", hl: ["let old = mem::replace(&mut *current.write().unwrap(), new);"], say: readers.length ? `v${s.live + 1} je nov cenovnik na drugom mestu, i strelica prelazi na njega. v${was + 1} ostaje <b>nepromenjen</b>, jer ga još čita: ${code(readers.join(", "))}.` : `v${s.live + 1} je napravljen sa strane, i strelica prelazi na njega. v${was + 1} niko ne čita, pa se odmah oslobađa.` });
          continue;
        }
        const i = s.r.findIndex((r) => r.name === t), r = s.r[i];
        if (r.a == null) {
          r.a = r.b = r.to = s.live; own[s.live]++;
          snap({ on: i, lock: `čita ${t}`, hl: ["let now = Arc::clone(&current.read().unwrap());"], say: `Zahtev ${t} dobija svoju strelicu na v${s.live + 1}. Vlasnika je sada ${code(own[s.live])}, a brava se pušta na kraju istog reda. Kroz strelicu su mu dostupna oba broja.` });
        } else {
          own[r.a]--; r.total = price(r.a, r.a, r.kg); delete r.to;
          const gone = own[r.a] === 0;
          snap({ on: i, hl: ["now.base + kg * now.per_kg"], say: `Vaga je odgovorila, i cena je ${code(`${T[r.a][0]} + ${r.kg} · ${T[r.a][1]} = ${r.total}`)}, cela po v${r.a + 1}. ${gone ? `Zahtev ${t} je bio poslednji koji ga drži, pa se v${r.a + 1} oslobađa.` : r.a < s.live ? "Važi već noviji cenovnik, ali to se ovog zahteva ne tiče." : "Bravu za ovo nije dirao."}` });
        }
      }
      const answer = s.r.map(text).join(", "), crossed = overlap(input).length;
      snap({ answer, out: [answer, "found"], hl: ["pub fn quote<W>(current: &Current, weigh: W) -> u32"], say: crossed ? `Svaka cena je iz jednog cenovnika, i nijedna objava nije čekala vagu. Ostao je samo cenovnik koji važi.` : `Svaka cena je iz jednog cenovnika. Ovaj put bi i kraći zapis prošao, ali ovde to ne zavisi od rasporeda.` });
      return s.f;
    },
    draw: (f, input) => board(f, input, true),
  };

  const compare = {
    verdictTitle: "Izabrano: snimak iza Arc-a",
    verdict: () => `<p>Prvo rešenje bez čekanja daje cenu po cenovniku koji ne postoji. Drugo daje ispravnu, a objavu veže za najsporiji zahtev. Treće razdvaja dva pitanja: brava čuva odgovor na „koji važi“, a sam cenovnik ne mora da se čuva, jer se ne menja.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je podatak mali. Za dva broja, kao na crtežu, dovoljno je <code>let now = *tariff.read().unwrap();</code> uz <code>Copy</code>: ista garancija, a bez <code>Arc</code>-a. <code>Arc</code> vredi kad cenovnik ima hiljade redova.</li>
      <li><b>Gde još:</b> kad se podatak često menja. Svaka objava pravi ceo nov, i za promenu jednog reda. Brojač ili stanje zaliha nisu za ovo.</li>
      <li><b>Memorija.</b> Dok spor zahtev traje, stara verzija ne može da se oslobodi. Uz dve objave i spore zahteve žive tri; izaberi primer „Dve objave“.</li>
      <li><b>Brzina nije merena.</b> Raspored je zadat, pa čekanje na crtežu kaže ko koga zadržava, a ne koliko dugo.</li></ul>`,
    article: [
      ["Šta koje rešenje garantuje", `
        <table><thead><tr><th>pitanje</th><th>brava po polju</th><th>brava ceo zahtev</th><th>snimak</th></tr></thead><tbody>
        <tr><td>cena iz jednog cenovnika</td><td><b>ne</b></td><td>da</td><td>da</td></tr>
        <tr><td>objava čeka vagu</td><td>ne</td><td><b>da</b></td><td>ne</td></tr>
        <tr><td>zahtev posle objave radi po novom</td><td>da</td><td>da, ali može da čeka</td><td>da</td></tr>
        <tr><td>verzija u memoriji</td><td>jedna</td><td>jedna</td><td>jedna, i po jedna za svaku koju neko još čita</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>brava po polju</th><th>brava ceo zahtev</th><th>snimak</th></tr></thead><tbody>
        <tr><td>cenovnik dobija treće polje</td><td>još jedno mesto za mešanje</td><td>bez izmene</td><td>bez izmene</td></tr>
        <tr><td>u računu piši po kom cenovniku je</td><td>nema tačnog odgovora</td><td>polje <code>version</code></td><td>polje <code>version</code></td></tr>
        <tr><td>deo računa ide u drugu nit</td><td>i ona čita bravu, dakle treći cenovnik</td><td>čuvar ne može u drugu nit</td><td>još jedna kopija <code>Arc</code>-a</td></tr>
        <tr><td>nov cenovnik nije ispravan</td><td>proveri pre objave</td><td>proveri pre objave</td><td>proveri pre objave; stari važi dalje</td></tr>
        <tr><td>promeni samo jedno polje</td><td>upis na mestu</td><td>upis na mestu</td><td><code>Arc::make_mut</code> pod bravom za pisanje</td></tr></tbody></table>`],
      ["Gotovi oblici", `
        <ul><li><b><code>arc_swap</code></b>, tip <code>ArcSwap</code>: dokumentacija ga opisuje kao sličan <code>RwLock&lt;Arc&lt;T&gt;&gt;</code>, ali bez zaključavanja, i kao primenu navodi baš podešavanja i tabele usmeravanja. Nije meren ovde.</li>
        <li><b><code>tokio::sync::watch</code></b>: kanal koji čuva samo poslednju poslatu vrednost, i ume da javi da se promenila. Za podešavanja u asinhronom programu.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>Mutex&lt;Arc&lt;T&gt;&gt;</code>.</b> Isti obrazac. Pošto se pod bravom samo kopira pokazivač, čitaoci se zadržavaju kratko. Da li je <code>RwLock</code> ovde brži od <code>Mutex</code>-a, nije mereno.</li>
        <li><b>Provera verzije na kraju.</b> Zahtev pročita broj verzije pre i posle, i počne ispočetka ako se razlikuju. Dobro kad posao može da se ponovi, a vaga se ne pita dvaput rado. Srodno: <a href="../../architecture/optimistic_concurrency/index.html">Optimistic concurrency control</a>.</li>
        <li><b><code>static</code> koji se jednom popuni.</b> Kad se podešavanja ne menjaju dok program radi, dovoljan je <a href="../lazy_lock/index.html"><code>LazyLock</code></a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  // Dve niti menjaju po jedno polje: gore bez, dole sa bravom preko cele izmene.
  const editors = {
    label: "Dve izmene u isto vreme", height: 286,
    frames: () => [
      { cur: [200, 50], a: null, b: null, say: "Dva urednika. Prvi hoće da promeni <code>base</code> na 150, a drugi <code>per_kg</code> na 60. Oba polja su u istom cenovniku, a objavljuje se ceo." },
      { cur: [200, 50], a: [150, 50], b: [200, 60], say: "Oba uzmu snimak v1 i prave svoju kopiju sa jednom izmenom. Svaka kopija je ispravna, ali nijedna ne zna za onu drugu." },
      { cur: [150, 50], a: [150, 50], b: [200, 60], on: "a", say: "Prvi objavi svoju. Važi <code>base 150</code>." },
      { cur: [200, 60], a: [150, 50], b: [200, 60], on: "b", bad: true, say: "Drugi objavi svoju, a u njoj je i dalje stari <code>base 200</code>. Prva izmena je <b>nestala</b>, i niko nije dobio grešku. Snimak štiti čitaoce, a ne urednike." },
      { cur: [150, 50], a: [150, 50], b: null, on: "a", held: "prvi", say: "Popravka: brava za pisanje se drži preko <b>cele</b> izmene, od čitanja do objave. <code>Arc::make_mut(&amp;mut *current.write().unwrap()).base = 150</code> kopira cenovnik samo ako ga još neko čita." },
      { cur: [150, 60], a: [150, 50], b: [150, 60], on: "b", held: "drugi", ok: true, say: "Drugi počinje tek posle, od cenovnika u kome je prva izmena već upisana. Ostaju obe. Test <code>two_editors</code> prolazi kroz oba slučaja." },
    ],
    draw(f) {
      const T2 = (v) => (v ? [`base ${v[0]}`, `per_kg ${v[1]}`] : ["još ništa"]), A = { x: 16, y: 170, w: 220, h: 84 }, B = { x: 524, y: 170, w: 220, h: 84 }, C = { x: 270, y: 60, w: 220, h: 84 };
      const m = [mark.cell("lock", 270, 14, 220, 32, f.held ? `piše: ${f.held}` : "brava: slobodna", { size: 13, state: f.held ? "active" : "idle" }), ...box("c", C, "važeći", { lines: T2(f.cur), state: f.bad ? "compare" : f.ok ? "found" : "idle" }),
        ...box("a", A, "prvi urednik", { lines: T2(f.a), state: f.on === "a" ? "active" : f.a ? "seen" : "idle" }), ...box("b", B, "drugi urednik", { lines: T2(f.b), state: f.on === "b" ? (f.bad ? "compare" : "active") : f.b ? "seen" : "idle" })];
      if (f.on === "a") m.push(mark.link("wa", 200, 167, 266, 128, { arrow: true, state: "active" }));
      if (f.on === "b") m.push(mark.link("wb", 560, 167, 494, 128, { arrow: true, state: f.bad ? "compare" : "active" }));
      if (f.bad || f.ok) m.push(mark.text("n", 380, 276, f.bad ? "base 150 je izgubljen" : "obe izmene su tu", { size: 14, anchor: "middle" }));
      return m;
    },
  };
  // Dva zapisa objave: dokle traje brava, i kad se oslobađa stara verzija.
  const freeing = {
    label: "Da li se staro oslobađa pod bravom", height: 262,
    frames: () => [
      { n: 0, say: "Objava velikog cenovnika koji više niko ne čita. Neko mora da ga oslobodi, i pitanje je da li dok drugi čekaju bravu." },
      { n: 1, say: "Obična dodela: <code>*current.write().unwrap() = new;</code>. Brava se uzme, i na istom mestu se stara vrednost zamenjuje novom." },
      { n: 2, say: "Dodela <b>odmah</b> oslobodi staru vrednost, a čuvar živi do kraja naredbe. Zato čitaoci čekaju i dok se vraća memorija hiljada redova." },
      { n: 3, say: "Drugi zapis: <code>let old = mem::replace(…);</code>. Stara vrednost samo izađe napolje i dobije ime. Naredba se završi, i brava je slobodna." },
      { n: 4, say: "<code>drop(old)</code> je u sledećem redu, bez brave. Isti posao, ali ga niko ne čeka. Kad cenovnik još neko čita, ovde samo opadne broj vlasnika." },
    ],
    draw(f) {
      const m = [label("l1", 16, 30, "obična dodela"), label("l2", 16, 156, "mem::replace, pa drop")];
      const row = (k, y, long, a, b) => {
        m.push(mark.cell(`${k}l`, 16, y, long ? 560 : 200, 32, "brava zaključana", { size: 13, state: a ? "active" : "idle" }), mark.cell(`${k}s`, 16, y + 38, 200, 32, "zamena pokazivača", { size: 13, state: a ? "found" : "idle" }), mark.cell(`${k}d`, 226, y + 38, 350, 32, "oslobađanje starog", { size: 13, state: b ? (long ? "compare" : "found") : "idle" }));
      };
      row("a", 42, true, f.n >= 1, f.n >= 2);
      row("b", 168, false, f.n >= 3, f.n >= 4);
      return m;
    },
  };

  LC.start({
    title: "Snapshot behind Arc", group: "Concurrency", home: "rust_patterns/index.html", strict: true,
    summary: "RwLock čuva samo pokazivač: zahtev ga kopira i pusti bravu, pa do kraja vidi istu verziju podešavanja, a objava ne čeka spore čitaoce.",
    input: {
      fields: [{ id: "people", label: "zahtevi", size: 22 }, { id: "order", label: "raspored", size: 26 }],
      presets: [
        { label: "Objava usred zahteva", values: { people: "A 10, B 4", order: "A N B A B" } },
        { label: "Dve objave", values: { people: "A 10, B 4, C 7", order: "A N B N C A B C" } },
        { label: "Objava između zahteva", values: { people: "A 10, B 4", order: "A A N B B" } },
        { label: "Bez objave", values: { people: "A 10, B 4", order: "A B A B" } },
        { label: "Jedan zahtev", values: { people: "A 10", order: "A N A" } },
      ],
      parse({ people, order }) {
        const list = people.split(",").map((p) => p.trim()).filter(Boolean).map((p) => {
          const hit = /^([a-c]) (\d{1,2})$/i.exec(p.replace(/\s+/g, " "));
          if (!hit || !Number(hit[2])) throw new Error(`„${p}“: treba slovo A, B ili C, pa težina od 1 do 99 kg.`);
          return { name: hit[1].toUpperCase(), kg: Number(hit[2]) };
        });
        if (!list.length || new Set(list.map((p) => p.name)).size < list.length) throw new Error("Za prikaz od jednog do tri zahteva, svaki sa svojim slovom.");
        const steps = order.toUpperCase().replace(/[\s,]+/g, "").split("");
        const strange = steps.find((t) => t !== "N" && !list.some((p) => p.name === t));
        if (strange) throw new Error(`„${strange}“ u rasporedu nije ni zahtev ni N.`);
        if (publications(steps) > 2) throw new Error("Cenovnika ima tri, pa su dve objave (N) najviše.");
        for (const { name } of list) {
          const n = steps.filter((t) => t === name).length;
          if (n > 2) throw new Error(`Zahtev ${name} ima dva poteza, a u rasporedu ih je ${n}.`);
          // Što nije navedeno, dešava se na kraju.
          for (let k = n; k < 2; k++) steps.push(name);
        }
        return { people: list, order: steps };
      },
      random(rnd) {
        const people = ["A", "B", "C"].slice(0, 1 + Math.floor(rnd() * 3)).map((name) => ({ name, kg: 1 + Math.floor(rnd() * 20) }));
        const order = [...people.flatMap((p) => [p.name, p.name]), ...Array(Math.floor(rnd() * 3)).fill("N")];
        for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        return { people, order };
      },
      // Broj verzije je broj objava pre poteza. Mešanje sme da se pojavi samo kod brave po polju.
      valid({ people, order }, answer, { id }) {
        const spots = (n) => order.flatMap((t, k) => (t === n ? [k] : [])), before = (k) => order.slice(0, k).filter((t) => t === "N").length;
        const seen = people.map((p) => ({ ...p, v: spots(p.name).map(before) }));
        const crossed = seen.filter((p) => p.v[0] !== p.v[1]).length;
        if (id === "zadatak") return answer === `zahteva koje objava zatekne: ${crossed}`;
        const list = seen.map(({ name, kg, v: [a, b] }) => {
          if (id !== "polje") b = a;
          return `${name}: ${T[a][0] + kg * T[b][1]} (v${a + 1}${a === b ? "" : ` i v${b + 1}`})`;
        }).join(", ");
        if (id !== "zahtev") return answer === list;
        const late = Number(answer.split("objava čekala: ")[1]);
        return answer.startsWith(`${list}; `) && (late > 0) === (crossed > 0) && late <= publications(order);
      },
    },
    scenes: [task, byField, longRead, snapshot],
    compare,
    deep: {
      figures: { Rešenje: freeing, "Kako se implementira": editors },
      article: [
        ["Problem", `
          <p>Podešavanja izgledaju kao nešto što samo stoji. Zato se čitaju u hodu, polje po polje, sa mesta gde baš zatrebaju. Dok se ne menjaju, to je ispravno. Prvog dana kad se učitaju ponovo bez gašenja programa, svaki zahtev koji je tada u toku može da završi sa pola starog i pola novog.</p>`],
        ["Rešenje", `
          <p>Objavljena vrednost se nikad ne menja. Izmena je nova vrednost, a zajedničko i promenljivo je samo mesto na kome piše koja važi. Brava se drži dok se to mesto pročita ili zameni, i ništa duže. Animacija pokazuje jednu sitnicu od koje zavisi da li je to „ništa duže“ tačno.</p>`],
        ["Analogija", `
          <p>Cenovnik na zidu i cenovnik u ruci. Ko gleda u zid, može da pročita prvi red pre nego što radnik zameni list, a drugi posle. Ko na ulazu uzme odštampan primerak, do kase računa po njemu. Nov cenovnik se tada okači odmah, i niko ne mora da čeka da mušterije izađu. Stari primerci nestanu kad ih poslednja mušterija baci.</p>`],
        ["Struktura", `
          <ul><li><b>Verzija</b>: <code>Tariff</code>, bez ikakve brave u sebi. Posle objave je samo za čitanje.</li>
          <li><b>Mesto važeće verzije</b>: <code>RwLock&lt;Arc&lt;Tariff&gt;&gt;</code>. Jedini promenljiv deo.</li>
          <li><b>Čitalac</b>: jednom kopira <code>Arc</code>, pa radi bez brave.</li>
          <li><b>Objava</b>: pravi novu verziju pre brave, zameni pokazivač, a staru pusti posle brave.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Podatak se često čita, a retko menja.</li>
          <li>Više polja mora da bude iz iste verzije.</li>
          <li>Između čitanja stoji nešto sporo: mreža, disk, uređaj.</li>
          <li><b>Ne:</b> kad svaki zahtev i menja podatak. Tu treba brava oko cele izmene, ili <a href="../atomic_updates/index.html">atomik</a> ako je u pitanju jedan broj.</li>
          <li><b>Ne:</b> kad zahtev mora da vidi izmenu istog trenutka, na primer ukinutu dozvolu. Snimak je po dogovoru zastareo.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Sva polja koja se čitaju zajedno stavi u jedan <code>struct</code>. Dve brave sa po jednim poljem vraćaju mešanje.</li>
          <li>Napravi ga ceo i proveri pre objave. Ako učitavanje ne uspe, stari važi dalje.</li>
          <li>Snimak uzmi jednom, na ulazu u zahtev, a dalje prosleđuj <code>&amp;Tariff</code>.</li>
          <li>Kad se menja samo deo, a piše više niti, drži bravu za pisanje od čitanja do objave. Zašto, vidi se u animaciji.</li>
          <li>U testu pozovi objavu <b>iz</b> sporog dela zahteva. Tako je raspored uvek isti.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> mešanje polja nije moguće napisati greškom, dok se snimak uzima jednom.</li>
          <li><b>Za:</b> zahtev koji se zaglavi ne zadržava ni objavu ni druge zahteve.</li>
          <li><b>Za:</b> snimak sme u drugu nit, i u strukturu bez parametra životnog veka.</li>
          <li><b>Protiv:</b> svaka izmena pravi ceo nov cenovnik.</li>
          <li><b>Protiv:</b> ko zaboravi da pusti snimak, drži staru verziju u memoriji.</li>
          <li><b>Protiv:</b> svako kopiranje i puštanje <code>Arc</code>-a menja zajednički brojač.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../lock_scope/index.html"><b>Short lock scope</b></a>: šta sme da stoji pod bravom, i dokle živi čuvar bez imena.</li>
          <li><a href="../../memory/rc_make_mut/index.html"><b>Rc::make_mut and copy on write</b></a>: kako se kopira samo ono što se menja, kad vrednost ima još vlasnika.</li>
          <li><a href="../../memory/rwlock_poison/index.html"><b>RwLock and lock poisoning</b></a>: čitaoci i pisci na istoj bravi, i šta ostane posle panike.</li>
          <li><a href="../check_then_act/index.html"><b>Check and act under one lock</b></a>: kad se po pročitanom odmah i menja, snimak nije dovoljan.</li>
          <li><a href="../lazy_lock/index.html"><b>LazyLock instead of static mut</b></a>: podešavanja koja se učitaju jednom i više se ne menjaju.</li><li><a href="../cheap_clone_handle/index.html"><b>Cheap clone handle</b></a>: i tamo se kopira <code>Arc</code>, ali sakriven u tipu, i sve kopije vide svaku izmenu.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/sync/struct.RwLock.html" target="_blank" rel="noopener">std::sync::RwLock</a>, <a href="https://doc.rust-lang.org/std/sync/struct.Arc.html" target="_blank" rel="noopener">std::sync::Arc</a>, <a href="https://doc.rust-lang.org/std/mem/fn.replace.html" target="_blank" rel="noopener">std::mem::replace</a>, a od paketa <a href="https://docs.rs/arc-swap/latest/arc_swap/" target="_blank" rel="noopener">arc_swap</a> i <a href="https://docs.rs/tokio/latest/tokio/sync/watch/index.html" target="_blank" rel="noopener">tokio::sync::watch</a>.</p>`],
      ],
    },
  });
})();
