// Channels instead of shared state: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const total = (first, last) => `prvi: ${first}, poslednji: ${last}`;

  /**
   * Zamišljeni raspored: zaključavanje, slanje i pokretanje niti ne traju ništa, svaki radnik ima svoj
   * procesor, a bravu dobija ko najduže čeka (pri izjednačenju manji broj). Stvarni raspored bira sistem.
   */
  const plan = ({ workers, jobs }, long = false) => {
    const groups = Array.from({ length: workers }, (_, w) => jobs.filter((_, i) => i % workers === w));
    const blocks = [], waits = [], ready = groups.map(() => 0), next = groups.map(() => 0);
    let free = 0;
    for (;;) {
      const w = groups.map((_, i) => i).filter((i) => next[i] < groups[i].length).sort((a, b) => ready[a] - ready[b] || a - b)[0];
      if (w == null) break;
      const job = groups[w][next[w]++], from = long ? Math.max(free, ready[w]) : ready[w], to = from + job.pages;
      if (from > ready[w]) waits.push({ w, from: ready[w], to: from });
      blocks.push({ w, name: job.name, from, to });
      ready[w] = free = to;
    }
    const done = [...blocks].sort((a, b) => a.to - b.to || a.w - b.w);
    return { groups, blocks, waits, done, times: [...new Set(done.map((b) => b.to))], ends: ready, end: Math.max(...ready), sum: jobs.reduce((s, j) => s + j.pages, 0) };
  };
  const names = (list) => list.map((b) => code(b.name)).join(" i ");

  // ---------- zajednički crtež ----------
  const X = 130, unit = (p) => Math.min(90, 600 / p.sum);
  /** Trake radnika do trenutka `now`; `top` je visina prve trake. */
  const lanes = (p, now, top) => {
    const m = [], u = unit(p);
    p.groups.forEach((g, w) => m.push(...box(`w${w}`, { x: 8, y: top + w * 44, w: 112, h: 38 }, `radnik ${w + 1}`, { size: 13, lines: [g.map((j) => j.name + j.pages).join(" ") || "bez posla"], state: now && p.ends[w] <= now ? "seen" : "idle" })));
    const put = (key, s, text, state) => {
      const to = Math.min(now, s.to), wide = (to - s.from) * u;
      if (wide > 0) m.push(mark.cell(key, X + s.from * u, top + s.w * 44, wide, 38, wide >= 8 * text.length + 4 ? text : "", { size: 13, state }));
    };
    p.waits.forEach((s) => put(`z${s.w}_${s.from}`, s, "čeka", "compare"));
    p.blocks.forEach((b) => put(`b${b.name}`, b, b.name, b.to === now ? "found" : b.to < now ? "seen" : "active"));
    return m;
  };
  const axis = (p, now, y) => [label("ax", 8, y, "trenutak"), ...p.times.filter((t) => t <= now).map((t) => mark.text(`t${t}`, X + t * unit(p) - 4, y, t, { anchor: "end", size: 13 }))];
  const results = (shown, y, state) => [label("lp", 8, y + 21, "prikazano"), ...shown.map((r, i) => mark.cell(`p${r.name}`, X + i * 78, y, 74, 32, `${r.name} u ${r.at}`, { size: 13, state }))];
  const STATUS = { x: 618, y: 204, w: 134, h: 44 };
  const order = (f) => `Vreme na crtežu je <b>zamišljeno</b>: jedna strana traje jedan trenutak, a sve ostalo ništa. ${f}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Više radnika, jedan izveštaj", height: 312,
    lead: "Niti pretvaraju dokumente, a glavna nit prikazuje svaki čim je gotov. Posao je lako podeliti; pitanje je kako rezultati stignu do nje.",
    article: [
      ["Šta se tačno traži", `
        <p>Unos <code>a 4</code> je dokument <code>a</code> od četiri strane. Dokumenti se redom dele radnicima: prvi prvom, drugi drugom, pa ispočetka. Svaki radnik svoje pretvara u svojoj niti. Glavna nit prikazuje ime i veličinu gotovog dokumenta.</p>
        <p>Gledaju se dva trenutka: kada je prikazan <b>prvi</b> rezultat i kada <b>poslednji</b>. Prvi govori da li korisnik vidi napredak, a drugi da li se niti uopšte isplate.</p>`],
      ["Kako čitati crtež", `
        <p>Raspored je zamišljen i uvek isti za isti unos: strana traje jedan trenutak, svaki radnik ima svoj procesor, a zaključavanje i slanje ne traju. Ako dva dokumenta budu gotova istovremeno, prvi se računa radnik sa manjim brojem.</p>
        <p>U stvarnom programu redosled bira operativni sistem, i od pokretanja do pokretanja je drugačiji. Zato testovi u <code>lib.rs</code> ne proveravaju redosled, nego ono što važi u svakom rasporedu: koliko poslova najviše teče odjednom i da li je prvi rezultat stigao pre kraja.</p>`],
      ["Šta je ovde teško", `
        <p>Ne podatak, nego <b>vest</b>. Spisak gotovih dokumenata je lako podeliti. Ali glavna nit mora i da sazna da je nešto stiglo, i da zna kada više ništa neće stići. Brava rešava prvo, deljenje, a o druga dva ne govori ništa.</p>`],
    ],
    frames(input) {
      const p = plan(input), f = [{ now: 0, say: order(`Dokumenata: ${code(input.jobs.length)}, strana ukupno: ${code(p.sum)}.`) }];
      f.push({ now: 0, one: true, say: `U jednoj niti se sve radi redom, i traje ${code(p.sum)}. Ali se bar prvi dokument vidi odmah, u trenutku ${code(input.jobs[0].pages)}.` });
      p.times.forEach((t) => {
        const now = p.done.filter((b) => b.to === t);
        f.push({ now: t, one: true, say: `Trenutak ${code(t)}: ${now.length > 1 ? "gotovi su" : "gotov je"} ${names(now)}. ${t === p.times[0] ? "Glavna nit treba to da prikaže <b>sada</b>, dok ostali još rade." : t === p.end ? "Posla više nema." : "I ovo treba da se vidi odmah."}` });
      });
      f.push({ now: p.end, one: true, end: true, answer: total(p.times[0], p.end), say: `Najbolje što se sa ovom podelom može: ${code(total(p.times[0], p.end))}. ${p.end < p.sum ? `Jednoj niti treba ${code(p.sum)}.` : "Ovde niti ne skraćuju posao, jer je sav kod jednog radnika."} Ostaje da se vidi kako rezultati stižu do glavne niti.` });
      return f;
    },
    draw(f, input) {
      const p = plan(input), u = unit(p), m = [...box("one", { x: 8, y: 30, w: 112, h: 38 }, "jedna nit", { size: 13, lines: [f.one ? `traje ${p.sum}` : "sve redom"] }), ...lanes(p, f.now, 92), ...axis(p, f.now, 244)];
      let at = 0;
      if (f.one) for (const j of input.jobs) { m.push(mark.cell(`o${j.name}`, X + at * u, 30, j.pages * u, 38, j.name, { size: 13, state: f.now ? "dim" : "active" })); at += j.pages; }
      return [...m, ...results(p.done.filter((b) => b.to <= f.now).map((b) => ({ name: b.name, at: b.to })), 264, f.end ? "found" : "active")];
    },
  };

  // ---------- 1 i 2. brave ----------
  const drawLock = (long) => (f, input) => {
    const p = plan(input, long), u = unit(p), m = [...lanes(p, f.now, 40), ...axis(p, f.now, 190), label("lb", 8, 231, "zaključano")];
    if (long) p.blocks.filter((b) => b.from < f.now).forEach((b) => m.push(mark.cell(`k${b.name}`, X + b.from * u, 210, (b.to - b.from) * u, 32, `${b.w + 1}`, { size: 13, state: b.to === f.now ? "compare" : "seen" })));
    else p.times.filter((t) => t <= f.now).forEach((t) => m.push(mark.cell(`k${t}`, X + t * u - 7, 210, 7, 32, "", { state: t === f.now ? "active" : "seen" })));
    const shown = f.end ? p.done.map((b) => ({ name: b.name, at: p.end })) : [];
    return [...m, ...results(shown, 264, "found"), ...box("st", { ...STATUS, y: 258 }, "glavna nit", { size: 13, lines: [f.end ? "prikazuje" : "čeka u join"], state: f.end ? "found" : "idle" })];
  };
  const PUSH = "done.lock().unwrap().push((name, convert(&job)));";
  const longLock = {
    id: "duga-brava", tab: "1. Brava tokom posla", name: "Brava tokom posla", file: "long_lock", title: "Jedan red koji zaustavi sve ostale", height: 312,
    lead: "Zajednički spisak u <code>Arc&lt;Mutex&lt;Vec&gt;&gt;</code>. Rezultat je tačan, podataka ne nedostaje, a niti rade jedna po jedna.",
    pro: "Kratko i tačno: prevodilac ne dozvoljava pristup spisku bez brave", con: "Spor posao se radi pod bravom, pa uporednog rada nema, a o tome nema nikakvog upozorenja",
    article: [
      ["Gde je greška", `
        <p>U redu <code>done.lock().unwrap().push((name, convert(&amp;job)))</code>. Rust prvo izračuna ono na čemu se metoda zove, dakle zaključa, pa tek onda argumente. <code>convert</code> se zato izvršava dok je čuvar brave već živ, a on nestaje tek na kraju reda.</p>
        <p>Test <code>receiver_is_locked_before_the_argument</code> to pokazuje u jednom redu: pokušaj zaključavanja unutar argumenta ne uspe.</p>`],
      ["Zašto se ne primeti", `
        <p>Rezultat je ispravan. Nema panike, nema upozorenja, i <code>clippy</code> sa podrazumevanim podešavanjem ćuti. Procesori samo nisu zauzeti. Obično se prvo dodaju niti, a to ovde ne menja ništa: posao traje isto sa dva radnika i sa dvadeset.</p>
        <p>Test <code>long_lock_runs_one_at_a_time</code> broji poslove koji teku odjednom, sa četiri niti i 200 dokumenata. Najviše je <b>jedan</b>, u svakom mogućem rasporedu.</p>`],
      ["Šta se vidi na crtežu", `
        <p>Crveno je čekanje. Traka „zaključano“ nema nijednu prazninu, a broj u njoj je radnik koji drži bravu. Ko sledeći dobije bravu, na crtežu je onaj ko najduže čeka; <code>Mutex</code> to ne obećava.</p>`],
      ["Panika pod bravom", `
        <p>Ako <code>convert</code> pukne dok je spisak zaključan, brava postane <b>zatrovana</b>: svaki sledeći <code>lock()</code> vrati <code>Err</code>, pa ovde puknu i ostali radnici. Jedan neispravan dokument tako obori ceo posao.</p>`],
    ],
    frames(input) {
      const p = plan(input, true), fair = plan(input), f = [{ now: 0, hl: ["let done = Arc::new(Mutex::new(Vec::new()));"], say: order("Spisak gotovih je zajednički. Ko hoće da doda, mora da zaključa.") }];
      p.times.forEach((t, i) => {
        const b = p.done[i], idle = p.waits.filter((s) => s.from < t && s.to >= t).map((s) => s.w + 1), stuck = [...new Set(idle)];
        f.push({ now: t, hl: [PUSH], say: i === 0 ? `Radnik ${b.w + 1} zaključa, pa <b>tek onda</b> pretvara ${code(b.name)}. ${stuck.length ? `Ostali hoće isti red i čekaju do trenutka ${code(t)}.` : `To traje do trenutka ${code(t)}.`}`
          : `Bravu dobija radnik ${b.w + 1} i drži je dok radi ${code(b.name)}, od ${code(b.from)} do ${code(t)}. ${stuck.length ? "Za to vreme niko drugi ne radi ništa." : "Ostali više nemaju posla."}` });
      });
      f.push({ now: p.end, end: true, hl: ["worker.join().expect(\"radnik je pukao\");", "show(name, size);"], answer: total(p.end, p.end), say: `Glavna nit sačeka sve, pa prikaže ceo spisak: ${code(total(p.end, p.end))}. ${p.end > fair.end ? `Bez čekanja na bravu bilo bi gotovo u ${code(fair.end)}. Ovo je spor način da se sve uradi u jednoj niti.` : "Ovde nema ko da čeka, pa se greška ne vidi. Probaj prvi primer."}` });
      return f;
    },
    draw: drawLock(true),
  };
  const shortLock = {
    id: "kratka-brava", tab: "2. Kratka brava", name: "Kratka brava", file: "short_lock", title: "Zaključaj samo dodavanje", height: 312,
    lead: "Ista brava i isti spisak, ali se spor posao uradi pre zaključavanja. Niti sada stvarno rade uporedo. Glavna nit i dalje ne zna kad je nešto stiglo.",
    pro: "Pun uporedan rad, a spisak u svakom trenutku može da pogleda bilo ko", con: "Brava čuva podatak, ali ne javlja da se promenio; za napredak treba još jedan mehanizam",
    article: [
      ["Ideja", `
        <p>Rezultat <code>convert</code> ide u svoj <code>let</code>, a brava se uzima u sledećem redu. Zaključano je samo dok traje <code>push</code>. Pravilo važi svuda: pod bravom se podatak samo premesti, a posao se radi pre ili posle.</p>
        <p>Test <code>short_lock_and_channel_overlap</code> dokazuje uporedan rad bez merenja vremena: svaki posao čeka da i drugi počne, pa se završe samo ako teku istovremeno.</p>`],
      ["Šta nedostaje", `
        <p>Glavna nit stoji u <code>join()</code> i prvi rezultat vidi tek kad su svi gotovi. Može da povremeno zaključa spisak i pogleda. Tada ili gleda prečesto i troši procesor, ili preretko i kasni.</p>
        <p>Pravi lek za bravu je <code>Condvar</code>: radnik javi, glavna nit se probudi. Uz to treba i brojač radnika koji su završili, da bi se znalo kada je kraj. Kad se to napiše, dobija se red poruka sa bravom i obaveštenjem, dakle <b>kanal</b>, samo svoj.</p>`],
      ["Kada je ovo baš dobro", `
        <p>Kad napredak nikoga ne zanima: sačekaj sve, pa uzmi celinu. Još kraće je bez ikakvog zajedničkog spiska: svaka nit vrati svoj <code>Vec</code> iz <code>join()</code>, a glavna ih spoji.</p>`],
    ],
    frames(input) {
      const p = plan(input), f = [{ now: 0, hl: ["let size = convert(&job);", "done.lock().unwrap().push((job.name, size));"], say: order("Dva reda umesto jednog: prvo posao, pa tek onda brava.") }];
      p.times.forEach((t) => {
        const now = p.done.filter((b) => b.to === t);
        f.push({ now: t, hl: [now.length > 1 || t > p.times[0] ? "done.lock().unwrap().push((job.name, size));" : "let size = convert(&job);"], say: `${now.length > 1 ? "Gotovi su" : "Gotov je"} ${names(now)}. ${t === p.times[0] ? `Brava se uzima na trenutak, samo za ${code("push")}. ${p.times.length > 1 ? "Ostali za to vreme rade." : ""}` : t === p.end ? "To je bio poslednji." : "U spisku je, ali glavna nit to <b>ne zna</b>: još stoji u <code>join</code>."}` });
      });
      f.push({ now: p.end, end: true, hl: ["worker.join().expect(\"radnik je pukao\");", "show(name, size);"], answer: total(p.end, p.end), say: `Sve je gotovo u ${code(p.end)}, najbolje što može. ${p.times[0] < p.end ? `Ali se tek sada išta vidi, iako je ${code(p.done[0].name)} bio spreman još u ${code(p.times[0])}.` : "Svi su završili istovremeno, pa se ni kašnjenje ne vidi."}` });
      return f;
    },
    draw: drawLock(false),
  };

  // ---------- 3. kanal ----------
  const LOOP = "for (name, size) in rx {", SEND = "if tx.send((job.name, size)).is_err() {";
  const channel = {
    id: "kanal", tab: "3. Kanal", name: "Kanal", file: "channel", title: "Rezultat se pošalje, a ne ostavi", height: 312, best: true,
    lead: "Radnici ništa ne dele. Svaki ima pošiljaoca, a glavna nit jedinog primaoca. Poruka nosi podatak, vest da je stigao, a zatvaranje kanala nosi vest da je kraj.",
    pro: "Rezultat se vidi čim postoji, a petlja se sama završi kad svi radnici odu", con: "Primalac je jedan, i ko god želi trenutno stanje mora njega da pita",
    article: [
      ["Ideja", `
        <p><code>mpsc::channel()</code> vraća dva kraja. <code>Sender</code> se umnožava sa <code>clone()</code>, po jedan za svakog radnika. <code>Receiver</code> je jedan; otuda i ime, <i>multi-producer, single-consumer</i>. <code>send</code> stavlja poruku u red i odmah se vraća, a petlja nad <code>rx</code> spava dok nešto ne stigne.</p>
        <p>Spisak gotovih više nije zajednički: ima ga samo glavna nit, pa mu brava ne treba.</p>`],
      ["Zašto se podaci ne mogu pokvariti", `
        <p><code>send</code> uzima poruku u <b>vlasništvo</b>. Radnik posle toga više ne može da je dodirne, i to proverava prevodilac:</p>
        <pre><code>tx.send(page).unwrap();
println!("{page}");     // error[E0382]: borrow of moved value: `+"`page`"+`</code></pre>
        <p>U svakom trenutku podatak ima jednog vlasnika, pa nema ni šta da se zaključava. Memorija se pri slanju ne kopira: kod <code>String</code>-a se preda samo pokazivač, dužina i kapacitet.</p>`],
      ["Kako petlja zna da je kraj", `
        <p>Kanal je zatvoren kad nestane <b>poslednji</b> <code>Sender</code>. Radnikov nestaje na kraju njegove niti. Ali i glavna nit ima jednog, onog od kog su pravljene kopije. Red <code>drop(tx)</code> zato nije ukras: bez njega bi petlja čekala poruku od nas samih, zauvek. Nacrtano je u tabu „Dublje“.</p>
        <p>Poruke poslate pre zatvaranja se ne gube. Petlja prvo isprazni red, pa se tek onda završi (test <code>messages_outlive_the_sender</code>).</p>`],
      ["Zamke", `
        <ul><li><b>Radnik koji pukne samo ućuti.</b> Njegov pošiljalac nestane kao i svaki drugi, i petlja se uredno završi, sa manje rezultata. Zato se posle nje ipak zove <code>join()</code>. Test <code>panic_in_a_worker_is_reported</code> pokazuje oba: drugi radnik je završio sve, a panika nije prećutana.</li>
        <li><b><code>join</code> pre petlje.</b> Sa ovim kanalom samo odloži prikaz. Sa ograničenim, <code>sync_channel</code>, radnici stanu kad se red napuni, a glavna nit čeka njih: zastoj.</li>
        <li><b>Redosled.</b> Poruke jednog radnika stižu redom kojim su poslate. Među radnicima reda nema, pa uz poruku šalji i ime ili redni broj.</li>
        <li><b>Red bez granice.</b> Ako radnici prave brže nego što glavna nit troši, red raste dok ima memorije.</li></ul>`],
      ["Složenost", `<p>Po jedna poruka za svaki dokument. U redu ih u najgorem slučaju stoji onoliko koliko ima dokumenata, kao i u zajedničkom spisku.</p>`],
    ],
    frames(input) {
      const p = plan(input), f = [{ now: 0, main: true, hl: ["let (tx, rx) = mpsc::channel();", "let tx = tx.clone();"], say: order(`Svaki radnik dobija kopiju pošiljaoca. Sa originalom ih je ${code(input.workers + 1)}.`) }];
      f.push({ now: 0, hl: ["drop(tx);"], say: `Glavna nit pušta svog pošiljaoca, jer ona ništa ne šalje. Od sada kanal drže otvorenim <b>samo radnici</b>.` });
      p.times.forEach((t, i) => {
        const now = p.done.filter((b) => b.to === t), left = p.ends.filter((e) => e > t).length;
        f.push({ now: t, hl: t === p.end ? [LOOP] : [SEND, LOOP], say: `Trenutak ${code(t)}: ${now.length > 1 ? "stižu" : "stiže"} ${names(now)}, i petlja ${i ? "" : "se budi i "}odmah prikazuje. ${t === p.end ? "Nestao je i poslednji pošiljalac." : `Pošiljalaca još ima: ${code(left)}${i ? "." : ", pa se čeka dalje."}`}` });
      });
      f.push({ now: p.end, end: true, hl: ["worker.join().expect(\"radnik je pukao\");"], answer: total(p.times[0], p.end), say: `Kanal je prazan i zatvoren, pa je petlja gotova. ${code("join")} još proveri da niko nije pukao. ${code(total(p.times[0], p.end))}: isti kraj kao sa kratkom bravom${p.times[0] < p.end ? ", a prvi rezultat se vidi ranije" : ""}.` });
      return f;
    },
    draw(f, input) {
      const p = plan(input), m = [...lanes(p, f.now, 40), ...axis(p, f.now, 190), label("lb", 8, 231, "pošiljaoci")];
      [...p.groups.map((_, w) => [`radnik ${w + 1}`, f.main || p.ends[w] > f.now]), ["glavna", f.main]].forEach(([t, live], i) => m.push(mark.cell(`s${i}`, X + i * 120, 210, 112, 32, live ? t : "pušten", { size: 13, state: live ? "active" : "ghost" })));
      const shown = p.done.filter((b) => b.to <= f.now).map((b) => ({ name: b.name, at: b.to }));
      return [...m, ...results(shown, 264, "found"), ...box("st", { ...STATUS, y: 258 }, "glavna nit", { size: 13, lines: [f.end ? "gotovo" : f.main ? "pravi niti" : f.now && shown.some((r) => r.at === f.now) ? "prikazuje" : "čeka poruku"], state: f.end ? "found" : f.main ? "idle" : "active" })];
    },
  };

  const compare = {
    verdictTitle: "Izabrano: kanal",
    verdict: () => `<p>Rezultati ovde teku u jednom smeru, od radnika ka glavnoj niti, i svaki je posle toga potreban samo njoj. Za to je kanal pravi oblik: predaje vlasništvo, budi primaoca i sam javlja kraj. Brava bi za poslednja dva tražila još <code>Condvar</code> i brojač.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad isto stanje čita i menja više niti. Zajednički keš, brojač ili podešavanja kroz kanal traže posebnu nit koja odgovara na pitanja, i po dve poruke za svako. Tu je kratka brava, ili atomik, i kraća i jasnija.</li>
      <li><b>I gde još:</b> <code>channel()</code> nema granicu. Ako primalac kasni, red raste. Tada uzmi <code>sync_channel</code>.</li>
      <li><b>Ako napredak nikoga ne zanima,</b> ne treba ni kanal ni brava: svaka nit neka vrati svoj deo kroz <code>join()</code>.</li>
      <li><b>Duga brava</b> nikad nije izbor, ali je najčešća greška od sve tri, jer je rezultat tačan.</li>
      <li><b>Brzina nije merena.</b> Trenuci na crtežu su iz zamišljenog rasporeda, a ne sa sata.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>duga brava</th><th>kratka brava</th><th>kanal</th></tr></thead><tbody>
        <tr><td>dvostruko više radnika</td><td>ništa se ne ubrza</td><td>radi bez izmene</td><td>radi bez izmene</td></tr>
        <tr><td>prikaži svaki dokument čim je gotov</td><td>ne može</td><td>dodaj <code>Condvar</code> i brojač gotovih</td><td>već radi</td></tr>
        <tr><td>prekini posle prve greške</td><td>zajednička oznaka</td><td>zajednička oznaka</td><td>izađi iz petlje; <code>send</code> radnicima vraća <code>Err</code> kad <code>rx</code> nestane</td></tr>
        <tr><td>najviše deset rezultata u memoriji</td><td>poseban brojač i čekanje</td><td>poseban brojač i čekanje</td><td><code>sync_channel(10)</code></td></tr>
        <tr><td>tri niti čitaju trenutni zbir</td><td>radi, uz čekanje</td><td>zaključaj i pročitaj</td><td>pitanje i odgovor, dve poruke</td></tr>
        <tr><td>jedan dokument obori radnika</td><td>brava zatrovana, padaju i ostali</td><td>strada samo taj radnik</td><td>strada samo taj radnik; vidi se tek u <code>join</code></td></tr></tbody></table>`],
      ["Iz standardne biblioteke i poznatih paketa", `
        <ul><li><b><code>std::sync::mpsc</code></b>: <code>channel()</code> bez granice i <code>sync_channel(n)</code> sa granicom. <code>recv_timeout</code> čeka ograničeno, a <code>try_recv</code> uopšte ne čeka.</li>
        <li><b>Paket <code>crossbeam-channel</code></b>: i primalac može da se umnoži, pa više radnika uzima poslove iz istog reda. Nije korišćen ovde.</li>
        <li><b><code>tokio::sync::mpsc</code></b>: isti oblik za <code>async</code>, gde slanje u pun kanal čeka bez zauzimanja niti. Nije korišćen ovde.</li>
        <li><b><code>JoinHandle::join</code></b> je i sam kanal za jednu poruku: povratna vrednost niti.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>Mutex</code> i <code>Condvar</code>.</b> Tačno rešenje koje je zapravo ručno napravljen kanal, sa dva dodatna mesta za grešku: zaboravljeno obaveštenje i čekanje bez petlje.</li>
        <li><b>Zajednički red poslova.</b> Umesto podele unapred, radnici uzimaju sledeći dokument kad završe. Bolje kad su poslovi vrlo različiti. Za to <code>Receiver</code> mora u <code>Arc&lt;Mutex&lt;Receiver&gt;&gt;</code>, ili drugi paket.</li>
        <li><b><code>thread::scope</code>.</b> Niti koje smeju da pozajme podatke, pa <code>Arc</code> ne treba. Ne menja odnos brave i kanala.</li>
        <li><b>Paket <code>rayon</code>.</b> Kad se samo obrađuje spisak i čeka celina, <code>par_iter</code> zamenjuje sve sa ove stranice. Nije korišćen ovde.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const A = { x: 16, y: 30, w: 150, h: 54 }, B = { x: 16, y: 150, w: 150, h: 54 }, Q = { x: 290, y: 78, w: 200, h: 78 }, R = { x: 596, y: 90, w: 148, h: 54 };
  const roles = {
    label: "Jedna poruka, od vlasnika do vlasnika", height: 230,
    frames: () => [
      { at: 0, say: "Radnik ima gotov dokument. On je vlasnik, i još sme da ga menja." },
      { at: 1, say: "<code>tx.send(page)</code>: vlasništvo prelazi u kanal, i radnik se <b>odmah</b> vraća poslu. Svako dalje pominjanje <code>page</code> je greška E0382." },
      { at: 2, say: "Primalac je spavao u petlji. Poruka ga budi i prelazi kod njega. Sada je vlasnik glavna nit." },
      { at: 3, say: "Radnici su završili, i njihovi pošiljaoci su nestali. Kanal je prazan i zatvoren, pa petlja nema šta da čeka." },
    ],
    draw(f) {
      const closed = f.at === 3;
      const m = [...box("a", A, "radnik 1", { lines: [closed ? "gotov" : "Sender"], state: f.at === 0 ? "active" : closed ? "ghost" : "idle" }), ...box("b", B, "radnik 2", { lines: [closed ? "gotov" : "Sender"], state: closed ? "ghost" : "idle" }),
        mark.cell("q", Q.x, Q.y, Q.w, Q.h, "", { state: closed ? "ghost" : f.at === 1 ? "active" : "idle" }), mark.text("qt", 390, 98, closed ? "zatvoren" : "kanal", { anchor: "middle", size: 14, cls: "strong" }),
        ...box("r", R, "glavna nit", { lines: [closed ? "petlja gotova" : "Receiver"], state: f.at === 2 ? "active" : closed ? "found" : "idle" }),
        ...wire("w1", A, Q, { state: f.at === 1 ? "active" : closed ? "ghost" : "idle" }), ...wire("w2", B, Q, { state: closed ? "ghost" : "idle" }), ...wire("w3", Q, R, { state: f.at === 2 ? "active" : closed ? "ghost" : "idle" })];
      const spot = [[91, 102], [390, 128], [670, 162]][f.at];
      if (spot) m.push(diagram.token("p", spot[0], spot[1], "page", { state: f.at === 2 ? "found" : "active" }));
      return m;
    },
  };
  const EVENTS = [["tx i dve kopije", 3, 2], ["radnik 1 gotov", 2, 1], ["radnik 2 gotov", 1, 0], ["petlja", 1, 0]];
  const forgotten = {
    label: "Broj živih pošiljalaca, bez drop(tx) i sa njim", height: 250,
    frames: () => [
      { on: 0, say: "Niti su pokrenute. Levo glavna nit i dalje drži svoj <code>tx</code>. Desno ga je pustila pre petlje." },
      { on: 1, say: "Prvi radnik je završio, i njegov pošiljalac nestaje. Sa obe strane je jedan manje." },
      { on: 2, say: "I drugi je završio. Desno je nula, i kanal je zatvoren. Levo je ostao <b>jedan</b>, onaj koji nikad neće ništa poslati." },
      { on: 3, say: "Leva petlja čeka sledeću poruku. Može da je pošalje samo nit koja upravo čeka. Program stoji bez greške i bez potrošnje procesora." },
    ],
    draw(f) {
      const m = [label("h0", 20, 24, "šta se desilo"), label("h1", 290, 24, "bez drop(tx)"), label("h2", 540, 24, "sa drop(tx)")];
      EVENTS.forEach(([t, a, b], i) => {
        const y = 38 + i * 50, on = i === f.on, last = i === 3;
        m.push(mark.cell(`e${i}`, 20, y, 200, 38, t, { size: 14, state: on ? "active" : i < f.on ? "seen" : "idle" }));
        if (i > f.on) return;
        m.push(mark.cell(`a${i}`, 290, y, 180, 38, last ? "čeka zauvek" : `živih: ${a}`, { size: 14, state: last || (i === 2 && on) ? "compare" : on ? "active" : "seen" }),
          mark.cell(`b${i}`, 540, y, 180, 38, last ? "završena" : `živih: ${b}`, { size: 14, state: b === 0 && (on || last) ? "found" : on ? "active" : "seen" }));
      });
      return m;
    },
  };
  const pressure = {
    label: "Pravi se jedna poruka po trenutku, troši jedna u tri", height: 220,
    frames: () => [
      { t: 3, q: 2, say: "Posle tri trenutka: napravljene su 3 poruke, potrošena je 1. U oba reda čekaju po 2." },
      { t: 6, q: 4, say: "Gore <code>channel()</code>: red raste, i <code>send</code> se i dalje odmah vraća. Dole <code>sync_channel(2)</code>: nema mesta, pa <code>send</code> <b>čeka</b>." },
      { t: 9, q: 6, say: "Dole radnik napravi novu poruku tek kad se stara potroši. Brzina se sama izjednačila sa sporijim. To je povratni pritisak." },
      { t: 12, q: 8, say: "Gore je za četiri puta duže vreme i četiri puta duži red. Ako posao ne prestaje, ne prestaje ni rast. Dole je memorija poznata unapred." },
    ],
    draw(f) {
      const m = [mark.text("t", 20, 28, `trenutak: ${f.t}`, { size: 15, cls: "strong" }), label("a", 20, 78, "channel()"), label("b", 20, 158, "sync_channel(2)"), mark.text("as", 620, 78, `u redu: ${f.q}`, { size: 14 }), mark.text("bs", 620, 158, "u redu: 2", { size: 14 })];
      for (let i = 0; i < f.q; i++) m.push(mark.cell(`q${i}`, 170 + i * 54, 54, 46, 38, "", { state: i < 2 ? "seen" : "compare" }));
      for (let i = 0; i < 2; i++) m.push(mark.cell(`r${i}`, 170 + i * 54, 134, 46, 38, "", { state: "found" }));
      if (f.t > 3) m.push(mark.cell("w", 310, 134, 220, 38, "radnik čeka u send", { size: 14, state: "active" }));
      return m;
    },
  };
  const ASK = { x: 20, y: 46, w: 170, h: 60 }, OWN = { x: 570, y: 46, w: 170, h: 60 }, ASK2 = { x: 20, y: 186, w: 170, h: 60 }, MAP = { x: 570, y: 186, w: 170, h: 60 };
  const question = {
    label: "Jedno čitanje keša: kroz kanal i kroz bravu", height: 270,
    frames: () => [
      { at: 0, say: "Kroz kanal keš pripada jednoj niti. Ko želi vrednost, šalje pitanje, a uz njega i <b>povratnog pošiljaoca</b>, da odgovor zna kuda će." },
      { at: 1, say: "Vlasnik pročita pitanje, pogleda u svoj keš i pošalje odgovor. Za jedno čitanje: dve poruke, i čekanje da vlasnik stigne na red." },
      { at: 2, say: "Kroz bravu: zaključaj, pročitaj, pusti. Nema posebne niti, ni poruka, ni tipa za pitanje." },
      { at: 3, say: "Kad svi pitaju i svi menjaju isto stanje, brava je kraća. Kanal vredi kad podatak <b>putuje</b>, a ne kad stoji." },
    ],
    draw: (f) => [
      ...box("a", ASK, "nit", { lines: [f.at === 1 ? "ima odgovor" : f.at ? "sa kanalom" : "pita"], state: f.at === 0 ? "active" : f.at === 1 ? "found" : "idle" }), ...box("o", OWN, "vlasnik keša", { lines: ["posebna nit"], state: f.at === 1 ? "active" : "idle" }),
      ...wire("q", ASK, OWN, { shift: -14, label: "get(ključ), reply", state: f.at === 0 ? "active" : "idle" }), ...wire("r", OWN, ASK, { shift: -14, label: "vrednost", labelDy: 18, state: f.at === 1 ? "active" : "ghost" }),
      ...box("b", ASK2, "nit", { lines: [f.at === 3 ? "ima odgovor" : "sa bravom"], state: f.at === 2 ? "active" : f.at === 3 ? "found" : "idle" }), ...box("m", MAP, "Mutex", { lines: ["HashMap"], state: f.at === 2 ? "active" : f.at === 3 ? "found" : "idle" }),
      ...wire("l", ASK2, MAP, { label: "cache.lock().get(ključ)", state: f.at === 2 ? "active" : f.at === 3 ? "found" : "idle" }),
    ],
  };

  LC.start({
    title: "Channels instead of shared state", group: "Concurrency", home: "rust_patterns/index.html", strict: true,
    summary: "Niti šalju rezultate kroz mpsc umesto da ih ostavljaju u Arc<Mutex<Vec>>: vidi se prvi rezultat, i zna se kada je kraj.",
    input: {
      fields: [{ id: "workers", label: "radnika", size: 3 }, { id: "jobs", label: "dokumenti i strane", size: 34 }],
      presets: [
        { label: "Dug dokument i tri kraća", values: { workers: "2", jobs: "a 4, b 1, c 2, d 2" } },
        { label: "Tri radnika", values: { workers: "3", jobs: "a 3, b 5, c 1, d 2, e 1, f 4" } },
        { label: "Svi gotovi istovremeno", values: { workers: "3", jobs: "a 3, b 3, c 3" } },
        { label: "Jedan dokument, niti ne pomažu", values: { workers: "2", jobs: "a 5" } },
        { label: "Kratki, pa jedan dug", values: { workers: "2", jobs: "a 1, b 1, c 1, d 5, e 1" } },
      ],
      parse({ workers, jobs }) {
        if (!/^\s*[23]\s*$/.test(workers)) throw new Error("Za prikaz: 2 ili 3 radnika.");
        const list = jobs.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^([a-z])\s+([1-5])$/.exec(t);
          if (!hit) throw new Error(`„${t}“: piši jedno malo slovo i broj strana od 1 do 5, na primer „a 4“.`);
          return { name: hit[1], pages: Number(hit[2]) };
        });
        if (!list.length || list.length > 6) throw new Error("Za prikaz: od 1 do 6 dokumenata.");
        if (new Set(list.map((j) => j.name)).size < list.length) throw new Error("Isti dokument je naveden dvaput.");
        if (list.reduce((s, j) => s + j.pages, 0) > 24) throw new Error("Za prikaz: najviše 24 strane ukupno.");
        return { workers: Number(workers), jobs: list };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n);
        return { workers: 2 + int(2), jobs: [..."abcdef"].slice(0, 1 + int(6)).map((name) => ({ name, pages: 1 + int(4) })) };
      },
      // Duga brava sve uradi redom, a obe brave prikazuju tek na kraju; od svake scene se traži ono što stvarno daje.
      valid({ workers, jobs }, answer, scene) {
        const load = Array(workers).fill(0);
        jobs.forEach((j, i) => (load[i % workers] += j.pages));
        const all = load.reduce((a, b) => a + b, 0), end = Math.max(...load), first = Math.min(...jobs.slice(0, workers).map((j) => j.pages));
        return answer === ({ "duga-brava": `prvi: ${all}, poslednji: ${all}`, "kratka-brava": `prvi: ${end}, poslednji: ${end}` }[scene.id] ?? `prvi: ${first}, poslednji: ${end}`);
      },
    },
    scenes: [task, longLock, shortLock, channel],
    compare,
    deep: {
      title: "Channels instead of shared state, dublje",
      figures: { "Struktura": roles, "Zaboravljen pošiljalac": forgotten, "Povratni pritisak": pressure, "Kada je brava bolja": question },
      article: [
        ["Problem", `
          <p>Niti koje rade zajedno moraju nekako da razmene podatke. Deljeni spisak iza brave je prva pomisao, jer je najbliži običnom kodu. Ali odgovara samo na pitanje „kako da se ne pokvari“. Ostaju „kada je nešto stiglo“ i „kada više neće stići ništa“, i na njih svaki program sa bravom odgovara svojim, usput smišljenim načinom.</p>`],
        ["Rešenje", `
          <p>Ne deli podatak, nego ga <b>predaj</b>. Kanal je red poruka sa dva kraja. Ko šalje, odriče se poruke; ko prima, postaje vlasnik. Čekanje, buđenje i kraj su deo kanala. Rust to pojačava: predaja vlasništva nije dogovor, nego nešto što prevodilac proverava.</p>`],
        ["Analogija", `
          <p>U kuhinji može da stoji jedna tabla na koju svi kuvari upisuju gotova jela. Kreda je jedna, pa se čeka, a konobar mora stalno da prilazi i gleda. Druga mogućnost je pult: kuvar stavi tanjir i okrene se poslu, a konobar uzme šta je stiglo. Tanjir je u svakom trenutku kod jednog čoveka. A ako neko drži kredu i dok kuva jelo, to je prvo rešenje sa ove stranice.</p>`],
        ["Struktura", `
          <ul><li><b><code>Sender</code></b>: umnožava se, po jedan za svakoga ko šalje. Nestaje sa svojim vlasnikom.</li>
          <li><b>Kanal</b>: red poruka, bez granice ili sa njom. Ne vidi se kao poseban tip.</li>
          <li><b><code>Receiver</code></b>: jedini. Može da se koristi kao iterator.</li>
          <li><b>Poruka</b>: bilo koji tip koji sme u drugu nit, dakle <code>Send</code>. Za više vrsta poruka uzima se <code>enum</code>.</li></ul>`],
        ["Zaboravljen pošiljalac", `
          <p>Najčešća greška sa kanalima. U petlji se pravi <code>tx.clone()</code> za svaku nit, a original ostane u funkciji koja i prima. Petlja <code>for x in rx</code> se završava tek kad nestanu <b>svi</b> pošiljaoci, pa čeka i njega.</p>
          <p>Dva leka: <code>drop(tx)</code> pre petlje, ili da se original preda poslednjoj niti umesto kopije. Test <code>forgotten_sender_keeps_the_channel_open</code> pokazuje razliku bez čekanja: dok original postoji, <code>try_recv</code> vraća <code>Empty</code>, a posle <code>drop(tx)</code> vraća <code>Disconnected</code>.</p>
          <p>Isto se desi kad se <code>Sender</code> sačuva u strukturi koja živi koliko i program. Tada kraj mora da bude izričita poruka, na primer <code>Message::Done</code>.</p>`],
        ["Povratni pritisak", `
          <p><code>channel()</code> nema granicu, i <code>send</code> nikad ne čeka. To je u redu kad je broj poruka unapred poznat i mali, kao ovde. Kad nije, uzmi <code>sync_channel(n)</code>: posle <code>n</code> poruka koje čekaju, <code>send</code> stane dok se ne oslobodi mesto.</p>
          <p><code>try_send</code> umesto čekanja vrati <code>Full</code> i samu poruku, pa pošiljalac može da je odbaci ili sačuva. Sa granicom nula nema nikakvog reda: pošiljalac čeka da primalac lično preuzme poruku.</p>
          <p>Granica uvodi i nov način da se stane: ako primalac čeka da pošiljaoci završe, a oni čekaju mesto u redu. Zato se prvo prima, pa tek onda zove <code>join</code>.</p>`],
        ["Kada je brava bolja", `
          <p>Kanal je za podatak koji <b>putuje</b>. Stanje koje stoji na jednom mestu, a gledaju ga svi, bolje je iza brave:</p>
          <ul><li><b>Mali brojač.</b> <code>AtomicU64</code> i <code>fetch_add</code>; ni brava ni kanal.</li>
          <li><b>Zajednički keš.</b> <code>Mutex&lt;HashMap&gt;</code> ili <code>RwLock</code>, uz pravilo iz drugog rešenja: skupa vrednost se računa van brave.</li>
          <li><b>Podešavanja koja se retko menjaju.</b> <code>RwLock&lt;Arc&lt;Config&gt;&gt;</code>: zaključaj, iskopiraj <code>Arc</code>, pusti.</li></ul>
          <p>Pitanje i odgovor kroz kanal ima smisla kad je vlasnik ionako posebna nit, na primer jedina koja sme da koristi vezu ka bazi. Oblik je u testu <code>question_carries_its_reply_channel</code>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Rezultati teku od više niti ka jednoj.</li>
          <li>Posao ima faze: jedna nit čita, druga obrađuje, treća piše.</li>
          <li>Napredak treba da se vidi pre kraja.</li>
          <li>Jedna nit je vlasnik nečega što se ne deli: veze, fajla, ekrana.</li></ul>`],
        ["Kako se primenjuje", `
          <ol><li>Nacrtaj kuda podatak ide. Ako strelica ima jedan smer, kandidat je za kanal.</li>
          <li>Napiši tip poruke. Za uspeh i grešku neka to bude <code>Result</code>, da se greška ne izgubi u niti.</li>
          <li>Napravi kanal, u petlji daj svakoj niti <code>tx.clone()</code>.</li>
          <li>Odmah posle petlje napiši <code>drop(tx)</code>.</li>
          <li>Primaj u niti koja je vlasnik rezultata, pa tek posle toga zovi <code>join</code>.</li>
          <li>Reši granicu: da li broj poruka koje čekaju ima razuman maksimum? Ako ne, <code>sync_channel</code>.</li>
          <li>U testu nikad ne računaj na redosled među nitima, i svako čekanje ograniči sa <code>recv_timeout</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> spisak rezultata ima jednog vlasnika, pa je običan <code>Vec</code> ili zbir.</li>
          <li><b>Za:</b> radnik ne zna ko prima. Prikaz na ekranu i upis u fajl se menjaju bez dodirivanja radnika.</li>
          <li><b>Za:</b> kraj se ne računa rukom; nastaje iz nestajanja pošiljalaca.</li>
          <li><b>Protiv:</b> baš zato jedan zaboravljen pošiljalac zaustavi program, bez poruke.</li>
          <li><b>Protiv:</b> trenutno stanje ne može da se pogleda sa strane. Zna ga samo primalac.</li>
          <li><b>Protiv:</b> panika u radniku izgleda kao uredan kraj, dok se ne pozove <code>join</code>.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../interior_mutability/index.html"><b>Interior mutability</b></a>: <code>Mutex</code> je isti izuzetak kao <code>RefCell</code>, samo za niti.</li>
          <li><a href="../raii_guard/index.html"><b>RAII guard</b></a>: zašto brava ostaje zaključana do kraja reda, i kako se pušta ranije.</li>
          <li><a href="../borrow_not_clone/index.html"><b>Borrow instead of clone</b></a>: predaja, pozajmica i kopija u jednoj niti.</li>
          <li><a href="../../patterns/command/index.html"><b>Command</b></a>: poruka koja nosi posao, a ne rezultat.</li>
          <li><a href="../../patterns/observer/index.html"><b>Observer</b></a>: javljanje promene unutar jedne niti.</li>
          <li><a href="../../architecture/events/index.html"><b>Events</b></a>: ista ideja između delova programa.</li>
          <li><a href="../../concepts/drop.html"><b>Drop</b></a>: zatvaranje kanala je samo još jedan <code>drop</code>.</li><li><a href="../atomic_updates/index.html"><b>Atomic update instead of load and store</b></a>: kad je deljen samo jedan broj, pa kanal nije potreban.</li>
          <li><a href="../../data_structures/spsc_queue/index.html"><b>SPSC queue</b></a>: šta je unutra kad jedan šalje i jedan prima, bez brave.</li><li><a href="../../memory/channels_memory/index.html"><b>Channels in memory</b></a>: šta se pri slanju dešava na stack-u i heap-u.</li><li><a href="../condvar/index.html"><b>Condvar instead of a busy loop</b></a>: isto čekanje kad je podatak iza brave, a ne u poruci.</li><li><a href="../graceful_shutdown/index.html"><b>Graceful shutdown</b></a>: kako se kanal zatvara na kraju programa, i šta biva sa onim što je u redu.</li><li><a href="../scoped_threads/index.html"><b>Scoped threads instead of Arc</b></a>: kad se rezultat čeka na kraju, a ne stiže deo po deo.</li></ul>`],
        ["Dokumentacija", `
          <p>Modul <a href="https://doc.rust-lang.org/std/sync/mpsc/index.html" target="_blank" rel="noopener">std::sync::mpsc</a>, <a href="https://doc.rust-lang.org/std/sync/mpsc/fn.sync_channel.html" target="_blank" rel="noopener">sync_channel</a>, <a href="https://doc.rust-lang.org/std/sync/struct.Mutex.html#poisoning" target="_blank" rel="noopener">zatrovana brava</a>, <a href="https://doc.rust-lang.org/reference/destructors.html#temporary-scopes" target="_blank" rel="noopener">dokle živi privremena vrednost</a>, i poglavlja knjige <a href="https://doc.rust-lang.org/book/ch16-02-message-passing.html" target="_blank" rel="noopener">Message Passing</a> i <a href="https://doc.rust-lang.org/book/ch16-03-shared-state.html" target="_blank" rel="noopener">Shared-State Concurrency</a>.</p>`],
      ],
    },
  });
})();
