// Condvar instead of a busy loop: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const list = (a) => (a.length ? a.join(", ") : "ništa");
  const isJobs = (e) => /^[a-z]/.test(e);
  const total = (printed, left, awake, T) => `odštampano: ${list(printed)}; ostalo: ${list(left)}; budan: ${awake} od ${T}`;

  // ---------- zajednički crtež ----------
  const X = 120, unit = (T, end = 752) => Math.min(78, (end - X) / T);
  /** Red sa brojevima trenutaka i red sa događajima. */
  const events = (ev, now, u) => [label("lt", 8, 24, "trenutak"), label("le", 8, 56, "događaj"), ...ev.flatMap((e, i) => [mark.text(`n${i}`, X + i * u + (u - 6) / 2, 24, i + 1, { size: 13, anchor: "middle" }),
    mark.cell(`e${i}`, X + i * u, 34, u - 6, 34, e === "." ? "" : [...e].join(" "), { size: 14, state: i + 1 === now ? (e === "!" ? "compare" : isJobs(e) ? "active" : "seen") : i + 1 < now ? "seen" : "idle" })])];

  // ---------- 0. zadatak ----------
  const NAPS = [1, 2, 3];
  /** Pitanje u svakom m-tom trenutku: koliko puta se pita i koliko najviše kasni. */
  const nap = (ev, m) => {
    const at = ev.flatMap((e, i) => (isJobs(e) ? [i + 1] : []));
    return { checks: Math.floor(ev.length / m), late: Math.max(0, ...at.map((t) => Math.ceil(t / m) * m - t)) };
  };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko često pitati ima li posla", height: 326,
    lead: "Nit štampača čeka dokumente koje šalju druge niti. Ne zna se kada će stići. Dok ih nema, ne treba ništa da radi, a kad stignu, treba odmah da počne.",
    article: [
      ["Šta se tačno traži", `
        <p>Dokumenti stižu u zajednički red, iza brave. Jedna nit ih uzima redom i štampa, dok se red ne zatvori. Traže se tri stvari: da se odštampa <b>svaki</b> dokument, da se počne <b>čim</b> stigne, i da se između ne troši procesor.</p>
        <p>U polju „događaji“ tačka je trenutak u kome se ne dešava ništa, slova su dokumenti koji su tada stigli, a uzvičnik je buđenje bez povoda. Posle poslednjeg trenutka red se zatvara.</p>`],
      ["Zašto red iza brave, a ne kanal", `
        <p>Kad jedna nit samo prima poruke, dovoljan je <a href="../channels/index.html">kanal</a>, i on sve sa ove strane već ima u sebi. Ovde i ekran prikazuje šta čeka, i korisnik sme da otkaže dokument pre štampe. Zato je red običan podatak u <code>Mutex</code>-u, koji više njih gleda i menja.</p>`],
      ["Čemu uzvičnik", `
        <p>Dokumentacija za <code>Condvar::wait</code> kaže da nit može da se probudi i kad je niko nije budio (engleski <i>spurious wakeup</i>). Ne može se izazvati po želji, pa je ovde deo unosa. Isti ishod ima i sasvim obična situacija: nit je probuđena zbog posla, ali ga je neko drugi uzeo pre nje.</p>`],
      ["Vreme na crtežu", `
        <p>Trenuci su zamišljeni, a štampa ne traje ništa. Crtež odgovara samo na pitanje kada je nit budna i koliko dokument čeka da bude primećen.</p>`],
    ],
    frames({ ev }) {
      const jobs = ev.filter(isJobs).join("").length, T = ev.length, f = [{ rows: 0, say: `Trenutaka: ${code(T)}, dokumenata: ${code(jobs)}. Nit ne vidi ovaj red unapred. Najprostije je da s vremena na vreme pita.` }];
      const why = ["Pita stalno: ništa ne kasni, ali nit ne spava nikad.", "Pita ređe: manje posla uzalud, ali dokument sme da čeka do sledećeg pitanja.", "Još ređe. Svaki razmak je pogodba: što manje pitanja, to veće moguće kašnjenje."];
      NAPS.forEach((m, i) => { const n = nap(ev, m); f.push({ rows: i + 1, say: `${why[i]} Pitanja: ${code(n.checks)}, najveće kašnjenje: ${code(n.late)}.` }); });
      f.push({ rows: 4, say: `Ono što se stvarno traži: nit spava, i budi je <b>onaj ko je doneo posao</b>. Nema razmaka koji treba pogoditi.` });
      f.push({ rows: 5, answer: total([...ev.filter(isJobs).join("")], [], ev.filter(isJobs).length, T), say: `Cilj: sve odštampano, a budan samo kad ima posla. ${ev.includes("!") ? `Ostaje uzvičnik: nit će se probuditi i tada, a posla nema. Rešenje mora to da preživi.` : `U ovom primeru nema praznih buđenja, ali rešenje mora da preživi i njih.`}` });
      return f;
    },
    draw(f, { ev }) {
      const u = unit(ev.length, 590), m = events(ev, 0, u);
      for (let r = 0; r < Math.min(4, f.rows); r++) {
        const y = 86 + r * 46, step = NAPS[r] ?? 0, n = step && nap(ev, step), on = r === f.rows - 1, awake = ev.filter(isJobs).length;
        m.push(label(`r${r}`, 8, y + 22, step === 1 ? "pita stalno" : step ? `pita svaki ${step}.` : "bude ga"));
        ev.forEach((e, i) => {
          const ask = step ? (i + 1) % step === 0 : isJobs(e);
          if (!ask) { m.push(mark.cell(`c${r}_${i}`, X + i * u, y, u - 6, 34, "", { state: "ghost" })); return; }
          const finds = step ? ev.slice(i + 1 - step, i + 1).some(isJobs) : true;
          m.push(mark.cell(`c${r}_${i}`, X + i * u, y, u - 6, 34, step ? "?" : "radi", { size: 13, state: finds ? "found" : on ? "compare" : "seen" }));
        });
        m.push(mark.text(`s${r}`, 752, y + 22, step ? `pita ${n.checks}, kasni ${n.late}` : `budan ${awake}, kasni 0`, { size: 13, anchor: "end", cls: on ? "strong" : undefined }));
      }
      if (f.rows === 5) m.push(mark.cell("goal", 8, 278, 744, 36, "budan samo kad ima posla, i nijedan dokument ne propadne", { size: 15, state: "found" }));
      return m;
    },
  };

  // ---------- tok, isti za sva tri rešenja ----------
  const draw = (f, { ev }) => {
    const u = unit(ev.length), m = [...events(ev, f.now, u), label("ls", 8, 98, "štampač")];
    f.track.forEach(([t, s], i) => m.push(mark.cell(`t${i}`, X + i * u, 76, u - 6, 34, t, { size: 13, state: s })));
    m.push(...box("q", { x: 8, y: 142, w: 226, h: 84 }, "Mutex<State>", { lines: [`red: ${list(f.jobs)}`, `zatvoren: ${f.closed ? "da" : "ne"}`, `brava: ${f.lock ?? "slobodna"}`], state: f.jobs.length ? (f.dead ? "compare" : "active") : "idle" }),
      ...box("p", { x: 276, y: 142, w: 208, h: 84 }, "nit štampača", { lines: [f.what], state: f.mood }),
      ...box("o", { x: 526, y: 142, w: 226, h: 84 }, "odštampano", { lines: [list(f.printed)], state: f.fresh ? "found" : f.printed.length ? "seen" : "idle" }),
      ...wire("w1", { x: 8, y: 142, w: 226, h: 84 }, { x: 276, y: 142, w: 208, h: 84 }, { state: f.ring ? (f.ring === "bad" ? "compare" : "active") : "idle" }),
      ...wire("w2", { x: 276, y: 142, w: 208, h: 84 }, { x: 526, y: 142, w: 226, h: 84 }, { state: f.fresh ? "active" : "idle" }));
    if (f.answer) m.push(mark.cell("out", 8, 244, 744, 38, f.answer, { size: 14, state: f.dead && f.jobs.length ? "compare" : "found" }));
    return m;
  };
  const base = () => ({ now: 0, track: [], jobs: [], printed: [], mood: "idle", what: "" });
  const copy = (s, o = {}) => ({ ...s, track: s.track.map((t) => [...t]), jobs: [...s.jobs], printed: [...s.printed], ...o });

  // ---------- 1. petlja ----------
  const busy = {
    id: "petlja", tab: "1. Petlja koja pita", name: "Petlja koja stalno pita", file: "busy_loop", title: "Tačno, i budno sve vreme", height: 296,
    lead: "Zaključaj, pogledaj, otključaj, pa opet. Svaki dokument bude odštampan odmah, a nit pri tome zauzima procesor i kad je red prazan.",
    pro: "Samo Mutex; nijedan dokument ne može da se izgubi ni da zakasni", con: "Čeka radeći: procesor je zauzet sve vreme, a brava se uzima bez razloga",
    article: [
      ["Kako radi", `
        <p>U petlji se brava uzme, red se pogleda, i ako je prazan, čuvar brave nestane na kraju prolaza. Sledeći prolaz počinje odmah. Na crtežu je po jedno pitanje u svakom trenutku; stvarna nit pita onoliko puta koliko procesor stigne.</p>`],
      ["Šta je tu skupo", `
        <p>Operativni sistem ne zna da nit čeka. Za njega je to nit koja radi, i daje joj procesor kao i svakoj drugoj. Dok štampač „čeka“ sat vremena, potroši sat vremena jednog jezgra.</p>
        <p>Uz to, svako pitanje uzme bravu koja treba i onome ko donosi dokument. Nit koja čeka posao tako smeta onima koji ga prave.</p>`],
      ["Zašto sleep nije lek", `
        <p>Red <code>thread::sleep(Duration::from_millis(10))</code> smanji potrošnju, ali uvede broj koji treba pogoditi. Sa 10 ms pita se sto puta u sekundi uzalud, a dokument može da čeka do 10 ms. Sa jednom sekundom je pitanja malo, a čekanje se već oseti. Scena „Zadatak“ pokazuje tu pogodbu za tri razmaka.</p>`],
      ["Kada je ovo u redu", `
        <p>Kad se tačno zna da je čekanje kraće od samog uspavljivanja i buđenja niti, i kad ima slobodnih jezgara. To je oblast za <code>std::hint::spin_loop</code> i <a href="../../memory/thread_functions/index.html">funkcije za niti</a>, i skoro nikad nije običan program. Ispitivanje sa pauzom je u redu i kad druga strana ne ume da javi, na primer kad se čeka da se pojavi fajl.</p>`],
    ],
    frames({ ev }) {
      const s = copy(base(), { what: "tek počinje" }), T = ev.length, f = [copy(s, { hl: ["let mut state = self.state.lock().unwrap();"], say: `Nema spavanja: u svakom prolazu petlje nit zaključa, pogleda u red i otključa.` })];
      let empty = 0;
      ev.forEach((e, i) => {
        s.now = i + 1;
        const got = isJobs(e) ? [...e] : [];
        s.printed.push(...got);
        if (!got.length) empty++;
        s.track.push(got.length ? ["radi", "found"] : ["pita", "compare"]);
        f.push(copy(s, { fresh: !!got.length, mood: got.length ? "found" : "compare", what: got.length ? "uzima i štampa" : "pita, i pita...", hl: got.length ? ["return Some(job);", "printed.push(job);"] : ["if let Some(job) = state.jobs.pop_front() {"],
          say: got.length ? `Stiže: ${code(list(got))}. Već sledeće pitanje ga nađe, pa kašnjenja nema.` : e === "!" ? `Uzvičnik ovde ne znači ništa: nit nije ni spavala, pa nema šta da je probudi. I dalje pita.` : empty === 1 ? `Red je prazan. Nit je zaključala, videla da nema ničega, otključala, i kreće ispočetka. Za operativni sistem ona <b>radi</b>.` : `Opet prazno. Ovakvih trenutaka do sada: ${code(empty)}.` }));
      });
      const answer = total(s.printed, [], T, T);
      f.push(copy(s, { closed: true, mood: "seen", what: "gotovo", answer, hl: ["return None;"], say: `Red je zatvoren i prazan, pa je kraj. Odštampano je sve, ali je nit bila budna u svakom trenutku${empty ? `, a posla nije bilo u njih ${code(empty)}` : ""}.` }));
      return f;
    },
    draw,
  };

  // ---------- 2 i 3. Condvar ----------
  const PUSH = [".jobs.push_back(job.to_string());", "self.changed.notify_one();"];
  const waiting = (once) => ({ ev }) => {
    const CHECK = once ? "if state.jobs.is_empty() && !state.closed {" : "let idle = |s: &mut State|", WAIT = once ? "state = self.changed.wait(state).unwrap();" : "let mut state = self.changed.wait_while(state, idle).unwrap();", POP = "        state.jobs.pop_front()";
    const T = ev.length, asleep = { mood: "seen", what: "spava, bez brave" };
    const s = copy(base(), { mood: "active", what: "proverava red", lock: "kod štampača" }), f = [copy(s, { hl: [CHECK], say: `Nit zaključa i pogleda red. Prazan je, i još nije zatvoren.` })];
    Object.assign(s, asleep, { lock: undefined });
    f.push(copy(s, { hl: [WAIT], say: `${code(once ? "wait" : "wait_while")} uradi dve stvari kao jednu: <b>otključa bravu i uspava nit</b>. Od sada ne troši procesor, a red je slobodan za druge.` }));
    let awake = 0, dead = false, quiet = 0, seenJob = false, seenBang = false;
    ev.forEach((e, i) => {
      s.now = i + 1;
      const got = isJobs(e) ? [...e] : [];
      if (dead) {
        s.jobs.push(...got); s.track.push(["", "ghost"]);
        f.push(copy(s, { dead, hl: got.length ? PUSH : ["while let Some(job) = queue.take() {"], say: got.length ? `Stiže: ${code(list(got))}. ${code("notify_one")} nema koga da probudi, i niko to ne javlja kao grešku. Dokument ostaje u redu.` : ev[i - 1] === "!" && ev.indexOf("!") === i - 1 ? `Štampača više nema. Red je i dalje otvoren i prima dokumente.` : `Trenutak ${code(i + 1)}: niko ne spava kod ${code("Condvar")}-a, i niko ne gleda u red. U njemu čeka dokumenata: ${code(s.jobs.length)}.` }));
        return;
      }
      if (got.length) {
        awake++; s.track.push(["radi", "found"]);
        if (!seenJob) {
          s.jobs.push(...got);
          f.push(copy(s, { ring: "ok", lock: "kod štampača", mood: "active", what: "probuđen", hl: PUSH, say: `Stiže: ${code(list(got))}. Prvo se upiše pod bravom, pa se javi. ${code("wait")} se vraća tek kad nit <b>ponovo dobije bravu</b>.` }));
          s.jobs = [];
        }
        s.printed.push(...got);
        f.push(copy(s, { ...asleep, what: "opet spava", fresh: true, hl: [POP, "printed.push(job);"], say: seenJob ? `Stiže: ${code(list(got))}. Buđenje, uzimanje, štampa, i nazad na spavanje.` : `${once ? "Uzima se prvi iz reda." : `Uslov ${code("idle")} više ne važi, pa se uzima prvi iz reda.`}${got.length > 1 ? " Pre spavanja se red opet pogleda, pa se i ostali uzmu bez čekanja." : ""} Zatim se nit vraća i ponovo zaspi.` }));
        seenJob = true;
      } else if (e === "!") {
        awake++; s.track.push(["budan", "compare"]);
        if (once) {
          f.push(copy(s, { ring: "bad", lock: "kod štampača", mood: "compare", what: "probuđen, a red je prazan", hl: [WAIT], say: `Nit se probudila, a niko nije ništa poslao. ${code("wait")} se vratio uredno, bez ikakvog znaka da posla nema.` }));
          dead = true; s.dead = true;
          Object.assign(s, { mood: "compare", what: "izašla iz petlje" });
          f.push(copy(s, { hl: [POP, "while let Some(job) = queue.take() {"], say: `Provera je bila pre spavanja, i ne ponavlja se. ${code("pop_front")} vraća ${code("None")}, a ${code("None")} po dogovoru znači „red je zatvoren“. Nit se <b>uredno završava</b>.` }));
        } else {
          if (!seenBang) f.push(copy(s, { ring: "bad", lock: "kod štampača", mood: "active", what: "probuđen, proverava", hl: [CHECK], say: `Nit se probudila, a niko nije ništa poslao. ${code("wait_while")} je još unutra: uzme bravu i pozove ${code("idle")}.` }));
          f.push(copy(s, { ...asleep, what: "opet spava", hl: [WAIT], say: seenBang ? `Opet buđenje bez posla. Provera, pa nazad na spavanje.` : `Red je prazan i otvoren, dakle ${code("idle")} je i dalje tačno, i nit ponovo zaspi. ${code("take")} se nije ni vratila, pa ostatak programa ne zna da se išta desilo.` }));
          seenBang = true;
        }
      } else {
        s.track.push(["spava", "seen"]);
        f.push(copy(s, { hl: [WAIT], say: ++quiet === 1 ? `Ništa se ne dešava, i nit ne radi ništa. Operativni sistem joj ne daje procesor dok je neko ne probudi.` : `I dalje spava. Trenutaka bez posla do sada: ${code(quiet)}.` }));
      }
    });
    const answer = total(s.printed, s.jobs, awake, T);
    s.closed = true;
    f.push(copy(s, dead ? { answer, hl: ["self.state.lock().unwrap().closed = true;"], say: s.jobs.length ? `Red se zatvara, a u njemu ostaje: ${code(list(s.jobs))}. Program se završi bez greške, samo papira nema.` : `Red se zatvara. Ovde posle praznog buđenja nije stigao nijedan dokument, pa se greška nije ni videla.` }
      : { answer, mood: "found", what: "gotovo", hl: ["self.changed.notify_all();"], say: `Zatvaranje menja isti podatak pod istom bravom, i budi sve. ${once ? "Ovaj put je sve odštampano, jer se nit nijednom nije probudila bez razloga. Probaj prvi primer." : `Odštampano je sve, a nit je bila budna trenutaka: ${code(awake)} od ${code(T)}.`}` }));
    return f;
  };
  const once = {
    id: "jednom", tab: "2. wait sa if", name: "Condvar, provera sa if", file: "wait_once", title: "Probuđen ne znači da posla ima", height: 296,
    lead: "Nit spava dok je neko ne probudi. Uslov se proveri pre spavanja, a posle buđenja se veruje da je sve spremno. Uglavnom i jeste.",
    pro: "Ne troši procesor dok čeka, i radi u svakoj običnoj probi", con: "Jedno buđenje bez posla izgleda kao kraj, i štampač ode dok dokumenti još stižu",
    article: [
      ["Šta je popravljeno", `
        <p><code>Condvar</code> je mesto na kome niti spavaju. <code>wait</code> primi čuvara brave, otključa je i uspava nit, a <code>notify_one</code> i <code>notify_all</code> bude one koji tu spavaju. Potrošnja dok se čeka je nestala, i razmak više ne treba pogađati.</p>`],
      ["Gde tačno pukne", `
        <p>U reči <code>if</code>. Ona kaže: ako posla nema, spavaj, a <b>posle toga ga ima</b>. Ali <code>wait</code> to ne obećava. Vraća se kad je nit probuđena, a zašto je probuđena, ne kaže.</p>
        <p>Ovde je posledica posebno neprijatna, jer <code>None</code> već ima značenje: red je zatvoren. Štampač izađe iz petlje kao da je posao završen. Nema panike, nema poruke, a dokumenti se gomilaju.</p>`],
      ["Odakle buđenje bez posla", `
        <ul><li><b>Bez povoda.</b> Dokumentacija ga izričito dozvoljava. Ne može se izazvati po želji, pa ga proba lako ne otkrije.</li>
        <li><b>Posao je uzeo neko drugi.</b> Sa dva štampača je dovoljno da jedan bude probuđen, a da drugi, koji nije ni spavao, prvi dođe do brave. Ovo je sasvim obično. Nacrtano je u tabu „Dublje“.</li>
        <li><b>Promenilo se nešto drugo.</b> Isti <code>Condvar</code> javlja i dokument i zatvaranje. Sutra će i pauzu.</li></ul>`],
      ["Kako je to dokazano testom", `
        <p>Pravo lažno buđenje se ne može naručiti. Test <code>page_example</code> zato zove <code>notify_all</code> bez ikakve izmene, i <code>print_all</code> se završi sa praznim spiskom. Test <code>another_worker_takes_the_job_first</code> radi isto bez ijednog lažnog buđenja: posao se stvarno pojavi, ali ga neko uzme pre nego što probuđena nit dobije bravu.</p>`],
      ["Šta kaže prevodilac", `
        <p>Ništa, jer su tipovi u redu. <code>wait</code> uzima čuvara i vraća novog, pa Rust sprečava da se podatak dira bez brave (<code>E0382</code>, doktest u <code>lib.rs</code>). Da li je podatak <i>onakav kakav očekuješ</i>, ne može da zna.</p>`],
    ],
    frames: waiting(true), draw,
  };
  const loop = {
    id: "uslov", tab: "3. wait_while", name: "Condvar sa wait_while", file: "wait_while", title: "Spavaj dok uslov važi", height: 296, best: true,
    lead: "Umesto „spavaj jednom“ kaže se „spavaj <b>dok je</b> red prazan“. <code>wait_while</code> uslov proverava pre spavanja i posle svakog buđenja, uvek pod bravom.",
    pro: "Kad se take vrati, dokument je tu ili je red zatvoren, ma koliko puta i zašto se nit budila", con: "Ko god menja uslov, mora i da javi; zaboravljeno notify se ne vidi pri prevođenju",
    article: [
      ["Ideja", `
        <p>Buđenje je samo <b>povod da se ponovo pogleda</b>, a odgovor daje podatak. Zato ne smeta ni prazno buđenje ni suvišno <code>notify_all</code>: u najgorem slučaju se jednom pogleda uzalud. Isto to, napisano petljom:</p>
        <pre><code>while state.jobs.is_empty() &amp;&amp; !state.closed {
    state = self.changed.wait(state).unwrap();
}</code></pre>
        <p><code>wait_while</code> je kraći i ne može se slučajno pretvoriti u <code>if</code>. Pazi na smer: zatvorenje kaže dokle se <b>spava</b>, a ne šta se čeka.</p>`],
      ["Zašto se nijedno buđenje ne izgubi", `
        <p>Nit drži bravu od provere do trenutka kad zaspi, jer <code>wait</code> otključa i uspava kao jedan korak. Ko dodaje dokument mora da uzme istu bravu. Zato izmena padne ili <b>pre</b> provere, pa je provera vidi, ili <b>posle</b> uspavljivanja, pa <code>notify</code> ima koga da probudi. Trećeg mesta nema.</p>
        <p>To važi samo ako se uslov menja pod <b>istom bravom</b>. Šta se desi kad se ne menja, nacrtano je u tabu „Dublje“.</p>`],
      ["Gde stoji notify", `
        <p>U <code>push</code> je posle otključavanja, i to je ispravno: podatak je već promenjen. Sme i dok se brava drži, kao u primerima iz dokumentacije. Tada se nit probudi, pa čeka da brava bude puštena. Bitna je samo <b>izmena</b> pod bravom.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljen <code>notify</code>.</b> Svako mesto koje menja uslov mora da javi. Zato su izmene u dve metode, <code>push</code> i <code>close</code>, a ne rasute po programu.</li>
        <li><b><code>notify_one</code> u <code>close</code>.</b> Probudio bi jednog, a ostali bi spavali zauvek. Kraj se tiče svih.</li>
        <li><b>Dve brave, jedan <code>Condvar</code>.</b> Dokumentacija kaže da to može da izazove paniku. Jedan <code>Condvar</code> ide uz jedan <code>Mutex</code>.</li>
        <li><b>Još neka brava u rukama.</b> <code>wait</code> pušta samo onu čiji je čuvar dobio. Svaka druga ostaje zaključana dok nit spava. Vidi <a href="../lock_scope/index.html">Short lock scope</a>.</li></ul>`],
      ["Kraj rada", `
        <p><code>closed</code> je deo istog uslova, pa isto buđenje služi i za posao i za kraj. Dokumenti koji su stigli pre zatvaranja se odštampaju: <code>pop_front</code> vraća <code>None</code> tek kad je red i zatvoren i prazan (test <code>closed_queue_is_drained_first</code>).</p>`],
    ],
    frames: waiting(false), draw,
  };

  const compare = {
    verdictTitle: "Izabrano: Condvar sa wait_while",
    verdict: () => `<p>Petlja je tačna, ali čeka radeći. <code>wait</code> sa <code>if</code> ne troši ništa, a ume da prekine posao na pola. <code>wait_while</code> uzima ono što je kod oba dobro: spava kao drugo rešenje, a posle svakog buđenja pita kao prvo.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je red samo red. Jedan primalac, a poruke niko ne gleda sa strane: tu je <a href="../channels/index.html">kanal</a> kraći, i nema ni uslova ni <code>notify</code> koji mogu da se zaborave.</li>
      <li><b>I gde još:</b> kad se čeka da nit <i>završi</i>. Za to postoji <code>join</code>, a za vrednost koja se postavi samo jednom <code>OnceLock::wait</code>.</li>
      <li><b>U <code>async</code> kodu</b> <code>Condvar</code> zaustavlja celu nit, zajedno sa ostalim poslovima na njoj. Tamo služe tipovi iz <code>async</code> biblioteka.</li>
      <li><b>Vreme nije mereno.</b> Broj budnih trenutaka je sa crteža. Odlučuje ispravnost, a petlja otpada jer troši procesor onoliko dugo koliko i čeka.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>petlja</th><th>wait sa if</th><th>wait_while</th></tr></thead><tbody>
        <tr><td>tri štampača umesto jednog</td><td>tri niti koje se vrte</td><td>prazno buđenje postaje obično, pa štampači odustaju</td><td>radi bez izmene</td></tr>
        <tr><td>otkaži dokument koji čeka</td><td>radi bez izmene</td><td>otkazan između javljanja i buđenja: štampač ode</td><td>radi bez izmene</td></tr>
        <tr><td>pauza</td><td>uslov u petlji</td><td>uslov u <code>if</code>, sa istom manom</td><td><code>|| s.paused</code> u uslovu, i <code>notify_all</code> pri nastavku</td></tr>
        <tr><td>ugasi se posle pola minuta bez posla</td><td>gledaj na sat u svakom prolazu</td><td><code>wait_timeout</code>, i opet prazna buđenja</td><td><code>wait_timeout_while</code></td></tr>
        <tr><td>najviše deset dokumenata u redu</td><td>još jedna petlja, u <code>push</code></td><td>još jedan <code>if</code> koji greši</td><td>drugi <code>Condvar</code>, za „ima mesta“</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><code>std::sync::Barrier</code></b> je iznutra <code>Mutex</code>, <code>Condvar</code> i <code>wait_while</code>: niti čekaju dok ne stignu sve, a poslednja zove <code>notify_all</code>.</li>
        <li><b><code>Receiver::recv</code></b> kod kanala je isto čekanje, samo već napisano: spava dok nema poruke, i javi kraj kad nestane poslednji pošiljalac.</li>
        <li><b><code>thread::park</code></b> budi tačno jednu, poznatu nit. I on sme da se vrati bez povoda, pa i uz njega ide petlja. Radi na strani <a href="../../memory/thread_functions/index.html">Thread functions</a>.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Petlja sa <code>sleep</code>.</b> Između prvog i trećeg: troši manje od prvog, kasni više od trećeg. Vidi se u sceni „Zadatak“.</li>
        <li><b><code>while</code> oko <code>wait</code>.</b> Isto što i treće rešenje, napisano ručno. Treba kad u petlji ima još posla, na primer ispis.</li>
        <li><b>Atomska zastavica uz <code>Condvar</code>.</b> Česta greška, a ne varijanta; objašnjena je u tabu „Dublje“.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const W = { x: 16, y: 96, w: 190, h: 60 }, S = { x: 554, y: 96, w: 190, h: 60 }, L = { x: 280, y: 20, w: 200, h: 60 }, C = { x: 280, y: 174, w: 200, h: 60 };
  const roles = {
    label: "Jedan dokument, od čekanja do buđenja", height: 256,
    frames: () => [
      { on: 0, say: "Nit koja čeka zaključa <code>Mutex</code> i proveri uslov. Red je prazan, a brava je kod nje." },
      { on: 1, say: "<code>wait</code>: brava se vraća, a nit odlazi na spavanje kod <code>Condvar</code>-a. To dvoje je <b>jedan korak</b>." },
      { on: 2, say: "Nit koja šalje sada može da zaključa. Upiše dokument i otključa. Uslov je promenjen, ali spavač to ne zna." },
      { on: 3, say: "<code>notify_one</code> ide na <code>Condvar</code>, a ne na podatak. Sam <code>Condvar</code> ne pamti ništa: da niko ne spava, poziv bi prošao bez traga." },
      { on: 4, say: "Probuđena nit prvo ponovo uzme bravu, pa tek onda proveri uslov. Tek sada zna da posla ima." },
    ],
    draw(f) {
      const st = (i) => (f.on === i ? "active" : "idle");
      return [...box("w", W, "nit koja čeka", { lines: [["drži bravu", "spava", "spava", "budi se", "opet drži bravu"][f.on]], state: f.on === 0 || f.on === 4 ? "active" : "seen" }), ...box("s", S, "nit koja šalje", { lines: [["", "", "push", "notify_one", "radi dalje"][f.on] || "još ne radi ništa"], state: f.on === 2 || f.on === 3 ? "active" : "idle" }),
        ...box("l", L, "Mutex<State>", { lines: [f.on < 2 ? "red: prazan" : "red: a"], state: f.on === 4 ? "found" : f.on === 0 || f.on === 2 ? "active" : "idle" }), ...box("c", C, "Condvar", { lines: [f.on >= 1 && f.on <= 3 ? "spavača: 1" : "spavača: 0"], state: f.on === 1 || f.on === 3 ? "active" : "idle" }),
        ...wire("a", W, L, { state: f.on === 4 ? "active" : st(0) }), ...wire("b", W, C, { state: st(1) }), ...wire("d", S, L, { state: st(2) }), ...wire("e", S, C, { state: st(3) })];
    },
  };
  const BAD = ["čeka: ready? ne", "šalje: ready = true", "šalje: notify, a niko ne spava", "čeka: wait, i zaspi", "čeka: spava, a spremno je"];
  const GOOD = ["čeka: zaključa, ready? ne", "šalje: hoće bravu, i stoji", "čeka: wait, otključa i zaspi", "šalje: ready = true, notify", "čeka: budi se, ready? da"];
  const lost = {
    label: "Isti raspored, uslov bez brave i pod bravom", height: 292,
    frames: () => [
      { on: 0, say: "Levo je uslov <code>AtomicBool</code>, koji se menja bez brave. Desno je <code>bool</code> u <code>Mutex</code>-u. Obe niti koje čekaju su upravo videle da nije spremno." },
      { on: 1, say: "Baš tada stiže izmena. Levo prođe odmah. Desno mora da sačeka bravu, a ona je kod niti koja proverava." },
      { on: 2, say: "Levo se javlja, a niko još ne spava. <code>notify</code> se ne pamti, pa je propao. Desno nit tek sada zaspi i time pusti bravu." },
      { on: 3, say: "Levo nit zaspi na osnovu odgovora koji više nije tačan. Desno izmena prolazi, i javljanje ima koga da probudi." },
      { on: 4, say: "Levo nit spava pored ispunjenog uslova, dok je neko slučajno ne probudi. Ni <code>wait_while</code> ne bi pomogao: greška je u izmeni, a ne u čekanju." },
    ],
    draw(f) {
      const m = [label("h0", 12, 26, "uslov van brave"), label("h1", 392, 26, "uslov pod bravom")];
      [BAD, GOOD].forEach((side, k) => side.forEach((t, i) => {
        if (i > f.on) return;
        const on = i === f.on;
        m.push(mark.cell(`c${k}_${i}`, 12 + k * 380, 40 + i * 49, 356, 38, t, { size: 14, state: !on ? "seen" : k ? (i === 4 ? "found" : "active") : i > 1 ? "compare" : "active" }));
      }));
      return m;
    },
  };
  const R1 = { x: 16, y: 40, w: 220, h: 60 }, R2 = { x: 16, y: 160, w: 220, h: 60 }, RQ = { x: 350, y: 100, w: 170, h: 60 };
  const stolen = {
    label: "Dva štampača, jedan dokument", height: 250,
    frames: () => [
      { on: 0, say: "Prvi štampač spava. Drugi upravo završava prethodni dokument, i nije ni zaspao." },
      { on: 1, say: "Stiže <code>a</code>, i <code>notify_one</code> budi prvog. Probuđen je, ali da bi nastavio, mora ponovo da dobije bravu." },
      { on: 2, say: "Drugi je u tom trenutku budan i traži sledeći posao. Do brave dolazi pre, i uzima <code>a</code>. Niko nije pogrešio." },
      { on: 3, say: "Prvi dobija bravu, a red je prazan. Sa <code>if</code> vraća <code>None</code> i odlazi zauvek. Sa <code>wait_while</code> ponovo zaspi i čeka sledeći dokument." },
    ],
    draw(f) {
      const m = [...box("r1", R1, "štampač 1", { lines: [["spava", "probuđen, čeka bravu", "i dalje čeka bravu", "ima bravu"][f.on]], state: ["seen", "active", "active", "compare"][f.on] }), ...box("r2", R2, "štampač 2", { lines: [["završava posao", "završava posao", "uzeo a", "štampa a"][f.on]], state: f.on >= 2 ? "found" : "idle" }),
        ...box("q", RQ, "red", { lines: [f.on === 1 ? "a" : "prazan"], state: f.on === 1 ? "active" : "idle" }), ...wire("w1", RQ, R1, { state: f.on === 1 ? "active" : f.on === 3 ? "compare" : "idle" }), ...wire("w2", RQ, R2, { state: f.on === 2 ? "active" : "idle" })];
      if (f.on === 3) m.push(mark.cell("a1", 556, 60, 192, 44, "if: None, odlazi", { size: 14, state: "compare" }), mark.cell("a2", 556, 156, 192, 44, "wait_while: spava", { size: 14, state: "found" }));
      return m;
    },
  };
  const NOTIFY = [["stigao jedan dokument", "jedan", "notify_one", "notify_all: ostali pogledaju uzalud"], ["red je zatvoren", "svi", "notify_all", "notify_one: ostali spavaju zauvek"], ["kraj pauze", "svi", "notify_all", "notify_one: radi samo jedan"], ["razni uslovi, isti Condvar", "ne zna se", "notify_all", "notify_one: probudi pogrešnog"]];
  const which = {
    label: "Koliko njih može dalje posle ove izmene", height: 262,
    frames: () => [
      { on: 0, say: "Jedan dokument može da uzme samo jedna nit. Budi se jedna; ostale bi samo proverile i vratile se na spavanje." },
      { on: 1, say: "Zatvaranje menja uslov za sve. Ko ostane neprobuđen, nema više ko da ga probudi, jer novih događaja neće biti." },
      { on: 2, say: "Isto važi kad se nastavlja posle pauze: u redu je možda deset dokumenata, a svi štampači spavaju." },
      { on: 3, say: "Ako na istom <code>Condvar</code>-u jedni čekaju posao, a drugi slobodno mesto, <code>notify_one</code> može da pogodi pogrešnog. Dva <code>Condvar</code>-a su čistije rešenje." },
    ],
    draw(f) {
      const m = [label("h0", 8, 26, "šta se promenilo"), label("h1", 232, 26, "ko može dalje"), label("h2", 344, 26, "uzmi"), label("h3", 462, 26, "ako se uzme drugo")];
      NOTIFY.forEach(([a, b, c, d], i) => {
        const y = 40 + i * 54, on = i === f.on;
        m.push(mark.cell(`a${i}`, 8, y, 214, 40, a, { size: 12, state: on ? "active" : i < f.on ? "seen" : "idle" }));
        if (i <= f.on) m.push(mark.cell(`b${i}`, 232, y, 102, 40, b, { size: 13, state: on ? "active" : "seen" }), mark.cell(`c${i}`, 344, y, 108, 40, c, { size: 13, state: "found" }), mark.cell(`d${i}`, 462, y, 292, 40, d, { size: 12, state: on && i ? "compare" : "seen" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Condvar instead of a busy loop", group: "Concurrency", home: "rust_patterns/index.html", strict: true,
    summary: "Nit spava dok uslov ne bude ispunjen, i proverava ga pod bravom posle svakog buđenja: wait_while umesto petlje koja pita ili jednog if.",
    input: {
      fields: [{ id: "ev", label: "događaji", size: 30 }],
      presets: [
        { label: "Prazno buđenje, pa dva dokumenta", values: { ev: ". ! . a . . b" } },
        { label: "Bez praznih buđenja", values: { ev: ". a . . b ." } },
        { label: "Prazno buđenje usred posla", values: { ev: "a . b ! c . d" } },
        { label: "Više dokumenata odjednom", values: { ev: ". abc . ! de" } },
        { label: "Dugo ništa", values: { ev: ". . . . . . . a" } },
      ],
      parse({ ev }) {
        const all = ev.trim().split(/\s+/).filter(Boolean);
        for (const t of all) if (!/^(\.|!|[a-z]{1,3})$/.test(t)) throw new Error(`„${t}“: piši tačku, uzvičnik ili do tri mala slova, razdvojeno razmacima.`);
        if (all.length < 1 || all.length > 8) throw new Error("Za prikaz: od 1 do 8 trenutaka.");
        const jobs = [...all.filter(isJobs).join("")];
        if (new Set(jobs).size < jobs.length) throw new Error("Isti dokument je naveden dvaput.");
        if (jobs.length > 6) throw new Error("Za prikaz: najviše 6 dokumenata.");
        return { ev: all };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), letters = [..."abcdef"];
        return { ev: Array.from({ length: 1 + int(8) }, () => { const k = int(6); return k === 0 ? "!" : k < 3 || !letters.length ? "." : letters.splice(0, k === 5 ? 2 : 1).join(""); }) };
      },
      // Jedna provera stane na prvom praznom buđenju; od nje se traži baš to.
      valid({ ev }, answer, scene) {
        const cut = scene.id === "jednom" && ev.includes("!") ? ev.indexOf("!") : ev.length;
        const text = (part) => part.join("").replace(/[.!]/g, "").split("").join(", ") || "ništa";
        const bangs = ev.filter((e) => e === "!").length, dots = ev.filter((e) => e === ".").length;
        const awake = { petlja: ev.length, uslov: ev.length - dots, zadatak: ev.length - dots - bangs, jednom: ev.slice(0, cut + 1).filter((e) => e !== ".").length }[scene.id];
        return answer === `odštampano: ${text(ev.slice(0, cut))}; ostalo: ${text(ev.slice(cut))}; budan: ${awake} od ${ev.length}`;
      },
    },
    scenes: [task, busy, once, loop],
    compare,
    deep: {
      title: "Condvar instead of a busy loop, dublje",
      figures: { "Struktura": roles, "Izgubljeno buđenje": lost, "Posao uzme neko drugi": stolen, "notify_one ili notify_all": which },
      article: [
        ["Problem", `
          <p><code>Mutex</code> odgovara na pitanje „ko sme sada“. Ne odgovara na pitanje „kada će biti nešto za mene“. Nit koja čeka na podatak iza brave zna samo da zaključa i pogleda, pa ostaje da to ponavlja. Ako gleda često, troši; ako gleda retko, kasni.</p>`],
        ["Rešenje", `
          <p>Tri dela koja idu zajedno: <b>podatak</b> koji kaže da li se može dalje, <b>brava</b> koja ga čuva, i <b><code>Condvar</code></b> na kome se spava. Ko čeka, spava dok podatak ne bude dobar. Ko menja podatak, radi to pod bravom i posle toga javi. <code>Condvar</code> sam ne nosi nikakvu vest; on samo skraćuje vreme do sledećeg gledanja u podatak.</p>`],
        ["Analogija", `
          <p>U čekaonici možeš svakih pola minuta da pokucaš i pitaš da li je red na tebe. Smetaš i sebi i lekaru. Bolje je da sediš dok te ne prozovu. Ali kad čuješ da su se vrata otvorila, pogledaj na tablu: možda je izašao prethodni pacijent, ili je prozvan neko drugi. Ko ustane i uđe čim čuje vrata, radi ono što i <code>if</code>.</p>`],
        ["Struktura", `
          <ul><li><b><code>State</code></b>: podatak i uslov, <code>jobs</code> i <code>closed</code> zajedno pod jednom bravom.</li>
          <li><b><code>Condvar</code></b>: mesto na kome se spava. Uvek uz isti <code>Mutex</code>.</li>
          <li><b>Uslov</b>, <code>idle</code>: dokle se spava. Menja se samo pod bravom.</li>
          <li><b><code>push</code> i <code>close</code></b>: jedina mesta koja menjaju uslov, pa i jedina koja javljaju.</li>
          <li><b><code>take</code></b>: spava, i vraća se tek kad ima odgovor.</li></ul>`],
        ["Izgubljeno buđenje", `
          <p>Ako uslov nije iza brave, između provere i spavanja postoji procep. Izmena i <code>notify</code> mogu da padnu baš u njega. Poziv <code>notify_one</code> se ne pamti: dokumentacija kaže da se pozivi ne čuvaju ni na koji način. Nit zatim zaspi, i niko više nema razloga da je budi.</p>
          <p>Zamka je u tome što se bravom ovde ne čuva vrednost. <code>AtomicBool</code> je i bez nje ispravan. Brava čuva <b>red događaja</b>: ne dozvoljava da se izmena umetne između „nije spremno“ i „spavam“.</p>
          <p>Test <code>wakeup_is_lost_without_the_lock</code> zada baš taj red događaja u jednoj niti, i čeka sa rokom: rok istekne iako je sve vreme spremno. Test <code>condition_is_checked_under_the_lock</code> pokazuje drugu stranu: dok <code>wait_while</code> proverava uslov, <code>try_lock</code> ne uspeva.</p>`],
        ["Posao uzme neko drugi", `
          <p>Od javljanja do trenutka kad probuđena nit dobije bravu prođe neko vreme, i u njemu red može da isprazni bilo ko. Zato „probuđen sam jer je stigao posao“ i „posao postoji“ nisu ista tvrdnja, čak i kad bi operativni sistem budio samo po pozivu. Provera posle buđenja nije zaštita od retke pojave, nego deo postupka.</p>`],
        ["notify_one ili notify_all", `
          <p>Pitaj koliko niti posle ove izmene može dalje. Ako jedna, i svi čekaju isti uslov, dovoljan je <code>notify_one</code>. U svakoj nedoumici uzmi <code>notify_all</code>: uz <code>wait_while</code> je uvek ispravan, a košta samo nekoliko provera uzalud. Obrnuta greška je zastoj.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Nit čeka da podatak iza brave dobije određen oblik: red nije prazan, brojač je nula, pauza je gotova.</li>
          <li>Isti podatak gledaju ili menjaju i drugi, pa kanal nije dovoljan.</li>
          <li>U kodu postoji petlja sa <code>sleep</code> koja čeka drugu nit <b>istog programa</b>.</li></ul>
          <p>Ne pomaže kad se čeka nešto spolja što ne ume da pozove <code>notify</code>: fajl, drugi program, odgovor sa mreže.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Napiši uslov kao rečenicu o podacima: „red je prazan i nije zatvoren“.</li>
          <li>Sve što se u njoj pominje stavi u jednu strukturu, iza jednog <code>Mutex</code>-a. Zastavica za kraj ide unutra, ne pored.</li>
          <li>Uz bravu dodaj <code>Condvar</code>, u istoj strukturi, da se ne razdvoje.</li>
          <li>Čekaj sa <code>wait_while</code>. Ako negde vidiš <code>if</code> oko <code>wait</code>, to je greška.</li>
          <li>Prođi kroz sva mesta koja menjaju podatak i proveri da li javljaju.</li>
          <li>U testu svako čekanje ograniči, da zaboravljeno javljanje bude pad testa, a ne test koji stoji. U <code>lib.rs</code> to radi pomoćna funkcija <code>finish</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> dok čeka, nit ne troši procesor i ne uzima bravu.</li>
          <li><b>Za:</b> uslov sme da bude bilo šta što se vidi iz podatka, i sme da se proširi bez novog mehanizma.</li>
          <li><b>Za:</b> isti red radi sa jednim štampačem i sa više njih (test <code>many_threads</code>).</li>
          <li><b>Protiv:</b> veza između izmene i javljanja je dogovor. Prevodilac ne prijavljuje zaboravljen <code>notify</code>.</li>
          <li><b>Protiv:</b> greška je zastoj, a ne poruka. Zato rok u testovima, a u programu <code>wait_timeout_while</code> tamo gde čekanje ima razuman kraj.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../channels/index.html"><b>Channels instead of shared state</b></a>: isto čekanje, već napisano, kad poruke imaju jednog primaoca.</li>
          <li><a href="../lock_scope/index.html"><b>Short lock scope</b></a>: šta sme da se radi dok je brava u rukama.</li>
          <li><a href="../atomic_updates/index.html"><b>Atomic update instead of load and store</b></a>: kad se ne čeka, nego samo menja jedan broj.</li>
          <li><a href="../../memory/shared_state/index.html"><b>Shared state</b></a>: gde su brava i podatak u memoriji.</li>
          <li><a href="../../memory/thread_functions/index.html"><b>Thread functions</b></a>: <code>sleep</code>, <code>yield_now</code> i <code>park</code>.</li>
          <li><a href="../../memory/atomics_ordering/index.html"><b>Atomics and ordering</b></a>: kad je zastavica bez brave ispravna, i šta tada mora da piše.</li><li><a href="../cancellation/index.html"><b>Cooperative cancellation</b></a>: prekid dugog posla, i zašto podignuta oznaka sama ne budi nit koja čeka.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/sync/struct.Condvar.html" target="_blank" rel="noopener">std::sync::Condvar</a>, metode <a href="https://doc.rust-lang.org/std/sync/struct.Condvar.html#method.wait" target="_blank" rel="noopener">wait</a>, <a href="https://doc.rust-lang.org/std/sync/struct.Condvar.html#method.wait_while" target="_blank" rel="noopener">wait_while</a>, <a href="https://doc.rust-lang.org/std/sync/struct.Condvar.html#method.wait_timeout_while" target="_blank" rel="noopener">wait_timeout_while</a> i <a href="https://doc.rust-lang.org/std/sync/struct.Condvar.html#method.notify_one" target="_blank" rel="noopener">notify_one</a>, <a href="https://doc.rust-lang.org/std/sync/struct.Barrier.html" target="_blank" rel="noopener">Barrier</a> i <a href="https://doc.rust-lang.org/std/thread/fn.park.html" target="_blank" rel="noopener">thread::park</a>.</p>`],
      ],
    },
  });
})();
