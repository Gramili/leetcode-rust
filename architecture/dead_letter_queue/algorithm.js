// Dead letter queue: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const list = (a) => a.join(" ") || "nijedna";
  const TURNS = 8, TRIES = 5, MAX = 3;
  const digits = (t) => /^\d+$/.test(t), currency = (t) => /^\d+( din)?$/.test(t);
  const WHY = { text: "ne čita se", db: "baza ne radi" };
  const result = (paid, queue, dead = []) => `upisano: ${list(paid)}; u redu: ${list(queue)}; odloženo: ${list(dead)}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ista greška, a dva potpuno različita kvara", height: 340,
    lead: "Računovodstvo iz reda čita porudžbine i upisuje iznose. Jedna poruka ne može da se pročita, a kod druge baza na trenutak ne radi. Kako čitalac da zna šta s kojom?",
    article: [
      ["Šta se tačno traži", `
        <p>Poruke stižu redom i obrađuju se jedna po jedna. Poruka se skida iz reda tek kad je iznos upisan, pa se nijedna ne izgubi. Tada treba da važi:</p>
        <ul><li>svaka poruka koja <b>može</b> da se obradi, bude obrađena,</li>
        <li>ona koja ne može, ne zadržava ostale,</li>
        <li>i za nju se zna: gde je, šta u njoj piše i šta je pošlo naopako.</li></ul>`],
      ["Odakle poruka koju niko ne ume da pročita", `
        <p>Retko od zlonamernog pošiljaoca. Obično je prodavnica dobila novu verziju koja uz iznos piše i valutu, a računovodstvo još nije. Poruka je ispravna, samo je čita stari program. Zato brisanje nije rešenje: kad stigne nova verzija čitaoca, ista poruka prolazi bez ijedne izmene.</p>
        <p>Takva poruka se na engleskom zove <i>poison message</i>, otrovna poruka.</p>`],
      ["Zašto se ne pogleda samo vrsta greške", `
        <p>Ponekad može. „Nije broj“ sigurno neće proći za sekundu. Ali spisak grešaka koje nikad ne prolaze niko ne napiše do kraja: deljenje nulom u obradi, artikal koji ne postoji, poruka od koje program padne. Broj pokušaja pokriva i ono što nije predviđeno.</p>`],
    ],
    frames({ bodies, busy, times }) {
      const f = [], tries = bodies.map(() => []);
      const snap = (o) => f.push({ tries: tries.map((t) => [...t]), ...o });
      const open = () => bodies.map((_, i) => i).filter((i) => tries[i].at(-1) !== true);
      snap({ say: `Poruka ima: ${code(bodies.length)}. Svaka se proba, i ako ne uspe, proba se opet. Kolone su pokušaji.` });
      for (let n = 1; n <= TRIES && open().length; n++) {
        const now = open();
        now.forEach((i) => tries[i].push(digits(bodies[i]) && !(i + 1 === busy && n <= times)));
        const bad = open();
        snap({ n, say: n === 1
          ? bad.length > 1 ? `Prvi pokušaj. Nisu prošle poruke: ${code(bad.map((i) => i + 1).join(", "))}. Na slici su iste: po jedna greška, i <b>ništa ne kaže koja ima izgleda da prođe</b>.` : bad.length ? `Prvi pokušaj. Nije prošla poruka ${code(bad[0] + 1)}. Još se ne vidi da li vredi pokušati opet.` : `Prvi pokušaj, i sve su prošle. Čitalac koji ne predviđa greške danas izgleda ispravno.`
          : bad.length < now.length ? `Pokušaj ${code(n)}: prošla je poruka ${code(now.filter((i) => !bad.includes(i)).map((i) => i + 1).join(", "))}. Tekst je sve vreme bio dobar, samo baza nije radila. Da je odbačena posle prve greške, bila bi izgubljena.`
          : `Pokušaj ${code(n)}: i dalje ne prolazi ${code(bad.map((i) => i + 1).join(", "))}. ${["Ponavljanje ne menja ni tekst ni program koji ga čita.", "Svaki neuspeh čini uspeh sledećeg manje verovatnim, ali nijedan nije dokaz.", "Ako je razlog u samoj poruci, moglo bi ovako do sutra.", "Ovde slika staje, ali čitalac bez pravila ne bi."][n - 2]}` });
      }
      const failed = tries.filter((t) => !t[0]).length, later = tries.filter((t) => !t[0] && t.at(-1)).length;
      snap({ end: true, answer: `palo iz prve: ${failed}; prošlo kasnije: ${later}`, say: failed
        ? `Iz prve ih je palo ${code(failed)}, a kasnije prošlo ${code(later)}. Razlika se vidi tek posle nekoliko pokušaja. Zato pravilo mora da kaže dve stvari: koliko puta se pokušava, i <b>šta biva sa onom koja ni tada ne prođe</b>.`
        : `Ovog puta nije bilo greške. Pitanje je šta bi čitalac radio da jeste, jer za to još nema pravila.` });
      return f;
    },
    draw(f, { bodies }) {
      const m = [label("h0", 20, 34, "poruka")];
      for (let n = 1; n <= TRIES; n++) m.push(mark.text(`h${n}`, 218 + n * 88, 34, `${n}. pokušaj`, { anchor: "middle", cls: "label", size: 13 }));
      bodies.forEach((b, i) => {
        const y = 48 + i * 46, t = f.tries[i], ok = t.at(-1) === true, bad = t.length && !ok;
        m.push(mark.cell(`b${i}`, 20, y, 200, 38, `${i + 1}: ${b}`, { size: 15, state: ok ? (f.end ? "found" : "seen") : bad ? "compare" : "idle" }));
        for (let n = 1; n <= TRIES; n++) m.push(mark.cell(`t${i}_${n}`, 178 + n * 88, y, 80, 38, t[n - 1] == null ? "" : t[n - 1] ? "prošla" : "greška", { size: 13, state: t[n - 1] == null ? "ghost" : t[n - 1] ? "found" : f.n === n ? "active" : "compare" }));
      });
      m.push(mark.text("sum", 380, 312, f.end ? f.answer : f.n ? `još nije prošlo: ${f.tries.filter((t) => t.at(-1) !== true).length}` : "nijedna još nije probana", { anchor: "middle", size: 16, cls: "strong" }));
      return m;
    },
  };

  // ---------- zajednički crtež: red, čitalac, baza, i donja ploča ----------
  const Q = { x: 16, w: 170 }, WK = { x: 246, y: 52, w: 150, h: 218 }, TOP = 52, RH = 44, RX = 456, RW = 288;
  function drawWorker(f, { bodies }, dlq) {
    const n = bodies.length, m = [label("lq", Q.x + 2, 38, "red"), label("ld", RX + 2, 38, "baza: upisane, redom"), label("lx", RX + 2, 146, dlq ? "odložene, sa razlogom" : "neuspelih pokušaja po poruci")];
    m.push(mark.cell("Q", Q.x, TOP, Q.w, 5 * RH - 2, ""), mark.cell("D", RX, TOP, RW, 56, ""), mark.cell("X", RX, 160, RW, 110, "", { state: dlq && f.move ? "active" : "idle" }));
    f.queue.forEach((id, i) => m.push(mark.cell(`m${id}`, Q.x + 8, TOP + 6 + i * RH, Q.w - 16, 34, `${id}: ${bodies[id - 1]}`, { size: 14, state: f.now === id ? (f.why ? "compare" : "active") : "idle" })));
    for (let i = 0; i < n; i++) m.push(mark.cell(`p${i}`, RX + 6 + i * 56, TOP + 10, 52, 36, f.paid[i] ?? "", { size: 16, state: f.paid[i] == null ? "ghost" : f.now === f.paid[i] && !f.why ? "active" : f.end ? "found" : "seen" }));
    if (dlq) f.dead.forEach((d, i) => m.push(...box(`x${d.id}`, { x: RX + 6 + (i % 3) * 94, y: 166 + Math.floor(i / 3) * 50, w: 88, h: 44 }, `${d.id}`, { lines: [d.why === "text" ? WHY.text : "baza: ne"], state: f.move === d.id ? "active" : "compare" })));
    else bodies.forEach((_, i) => m.push(mark.cell(`c${i}`, RX + 6 + i * 56, 186, 52, 40, f.fails[i], { size: 16, sub: `${i + 1}`, state: f.fails[i] ? (f.why && f.now === i + 1 ? "active" : "compare") : "idle" })));
    const ok = f.now && !f.why;
    m.push(...box("w", WK, f.title ?? "čitalac", { lines: f.lines, state: f.why ? "compare" : ok || f.fix ? "active" : "idle" }));
    m.push(mark.link("wq", Q.x + Q.w + 3, 92, WK.x - 4, 92, { arrow: true, state: f.now ? "active" : "idle" }), mark.link("wd", WK.x + WK.w + 3, 80, RX - 4, 80, { arrow: true, state: ok ? "active" : "idle" }));
    if (f.back) m.push(mark.link("wb", WK.x - 3, 236, Q.x + Q.w + 4, 236, { arrow: true, state: "compare" }));
    if (dlq) m.push(mark.link("wx", WK.x + WK.w + 3, 215, RX - 4, 215, { arrow: true, state: f.move ? "active" : "idle" }));
    m.push(mark.text("sum", 380, 304, f.end ? f.answer : `pokušaja: ${f.turn}, uzalud: ${f.lost}`, { anchor: "middle", size: 14, cls: "strong" }));
    return m;
  }
  /** Stanje i jedan pokušaj; `read` je verzija čitača. Vraća razlog neuspeha, ili ništa. */
  function shop({ bodies, busy, times }) {
    const s = { queue: bodies.map((_, i) => i + 1), paid: [], dead: [], fails: bodies.map(() => 0), turn: 0, lost: 0, left: times, f: [] };
    s.snap = (o) => s.f.push({ queue: [...s.queue], paid: [...s.paid], dead: s.dead.map((d) => ({ ...d })), fails: [...s.fails], turn: s.turn, lost: s.lost, ...o });
    s.attempt = (id, read) => {
      s.turn++;
      const why = !read(bodies[id - 1]) ? "text" : id === busy && s.left > 0 ? "db" : null;
      if (why === "db") s.left--;
      if (why) { s.fails[id - 1]++; s.lost++; } else s.paid.push(id);
      return why;
    };
    return s;
  }
  const tell = (why, body) => (why === "text" ? `Tekst ${code(body)} nije broj.` : "Tekst je dobar, ali baza ne prima upis.");
  const TAKE = { stop_at_error: "let Some(message) = self.queue.front() else {", requeue: "let Some(message) = self.queue.pop_front() else {" };

  function naive(input, file) {
    const s = shop(input), stop = file === "stop_at_error", hl = stop ? "if handle(message, &mut self.db).is_ok() {" : "if handle(&message, &mut self.db).is_err() {";
    let oks = 0, stuck = 0;
    s.snap({ lines: ["čeka poruku"], hl: [TAKE[file]], say: stop ? `Levo je red, prva poruka je gore. Čitalac uzme prvu, i skida je tek kad je iznos upisan. Prati se najviše ${code(TURNS)} pokušaja.` : `Isti red i isti ulaz. Razlika je šta biva posle greške: poruka ide na <b>kraj</b> reda. Opet se prati najviše ${code(TURNS)} pokušaja.` });
    while (s.queue.length && s.turn < TURNS) {
      const id = s.queue[0], why = s.attempt(id, digits), body = input.bodies[id - 1], k = s.fails[id - 1];
      if (!why) {
        s.queue.shift();
        s.snap({ now: id, title: `poruka ${id}`, lines: ["upisana"], hl: [stop ? "self.queue.pop_front();" : "self.paid.push((id, total));"], say: oks++ ? `Poruka ${code(id)} je upisana${k ? `, iz pokušaja broj ${code(k + 1)}` : ""}.${!stop && k && s.paid.some((x) => x > id) ? " Dok je čekala na kraju reda, druge su prošle pre nje." : ""}` : `Poruka ${code(id)}: iznos ${code(body)} je pročitan i upisan, pa se skida iz reda.` });
        continue;
      }
      if (!stop) { s.queue.shift(); s.queue.push(id); }
      const alone = !stop && s.queue.length === 1;
      s.snap({ now: id, why, back: !stop, title: `poruka ${id}`, lines: [WHY[why], `neuspeh ${k}.`], hl: [stop ? hl : "self.queue.push_back(message);"], say: stop
        ? k === 1 ? `Poruka ${code(id)}. ${tell(why, body)} Ostaje na čelu, i sledeći pokušaj je opet ona.${s.queue.length > 1 ? ` Iza nje čeka: ${code(s.queue.length - 1)}.` : ""}` : `${why === "db" ? `Baza i dalje ne radi. Neuspeha kod poruke ${code(id)}: ${code(k)}.` : ++stuck === 1 ? `Isti tekst, isti program, ista greška. ${s.queue.length > 1 ? `Poruke iza nje su možda sasvim ispravne, a <b>niko ih ne uzima</b>.` : "Čitalac je zauzet poslom koji ne može da završi."}` : `Pokušaj ${code(s.turn)}: ista poruka, ista greška. Neuspeha: ${code(k)}.`}`
        : k === 1 ? `Poruka ${code(id)}. ${tell(why, body)} Ide na kraj reda, a sledeća odmah dolazi na red.` : alone && ++stuck > 1 ? `Opet ona, neuspeh broj ${code(k)}. Ništa se nije promenilo između dva pokušaja, a nije ni imalo kad.` : alone ? `U redu je ostala samo poruka ${code(id)}. Kraj reda je sada isto što i početak, pa je čitalac uzima <b>bez predaha</b>.` : `Opet poruka ${code(id)}, neuspeh broj ${code(k)}. Koliko je puta već vraćena, čitalac ne zna: to piše samo na ovoj slici.` });
    }
    const left = s.queue.length;
    s.snap({ end: true, title: left ? "i dalje pokušava" : "red je prazan", lines: left ? [`uzalud: ${s.lost} od ${s.turn}`] : ["čeka poruku"], answer: result(s.paid, s.queue), hl: [stop ? "pub queue: VecDeque<Message>," : "pub struct Message {"], say: !left
      ? s.lost ? `Kvar je bio kratak, pa je sve prošlo. ${stop ? "Red je čekao na jednu poruku, ali je redosled sačuvan." : s.paid.some((id, i) => i && id < s.paid[i - 1]) ? "Redosled obrade više nije redosled slanja." : "Redosled je ovog puta ostao isti, jer iza nje nije bilo nikoga."}` : `Bez greške se ovaj oblik ponaša savršeno. Zato se rupa u probi ne vidi.`
      : stop ? `Pokušaja ${code(s.turn)}, uzalud ${code(s.lost)}. U redu čeka: ${code(list(s.queue))}. Ovo se ne završava samo od sebe: jedna poruka je <b>zaustavila red</b>.` : `Pokušaja ${code(s.turn)}, uzalud ${code(s.lost)}. Upisano: ${code(list(s.paid))}, a u redu se i dalje vrti: ${code(list(s.queue))}. Čitalac radi punom snagom, i <b>nikome ništa ne javlja</b>.` });
    return s.f;
  }

  const stop = {
    id: "stani", tab: "1. Stani na grešci", name: "Stani na grešci", file: "stop_at_error", title: "Prva u redu, dok ne prođe", height: 320,
    lead: "Poruka se skida iz reda tek kad uspe. To čuva i poruku i redosled. Ali ako jedna nikad ne može da uspe, iza nje više ništa ne prolazi.",
    pro: "Redosled je uvek sačuvan, i nijedna poruka se ne preskače", con: "Jedna neispravna poruka zaustavi sve iza sebe, zauvek",
    article: [
      ["Zašto se ovako piše", `
        <p>Pravilo „skini tek kad je urađeno“ je ispravno, i ostaje i u izabranom rešenju. Bez njega bi pad programa usred posla izgubio poruku. Ovde je problem samo u onome što nije napisano: <b>dokle</b> se pokušava.</p>`],
      ["Kako izgleda spolja", `
        <p>Čitalac radi, baza radi, a broj poruka u redu raste. Greška u dnevniku rada je stalno ista, za isti broj poruke. Prvi znak obično nije greška, nego kašnjenje: računovodstvo nema današnje iznose.</p>`],
      ["Upitnik na pogrešnom mestu", `
        <p>Česta varijanta je petlja u kojoj obrada izađe sa <code>?</code>. Tada program stane, nadzor ga pokrene ponovo, on uzme prvu poruku, i opet stane. Isti zastoj, samo se ceo program vrti umesto petlje.</p>`],
      ["Kada je baš ovo ispravno", `
        <p>Kad sledeća poruka <b>nema smisla</b> bez prethodne: izmene jednog dokumenta, koraci jednog naloga. Preskočiti jednu značilo bi primeniti ostale na pogrešno stanje. Tada red treba da stane, ali uz uzbunu, a ne ćutke.</p>`],
    ],
    frames: (input) => naive(input, "stop_at_error"),
    draw: (f, input) => drawWorker(f, input, false),
  };

  const requeue = {
    id: "na-kraj", tab: "2. Vrati na kraj", name: "Vrati na kraj reda", file: "requeue", title: "Neka sačeka, ostali idu dalje", height: 320,
    lead: "Poruka koja ne uspe ide na kraj reda. Ostale prolaze, a kratak kvar se sam popravi. Neispravna poruka ostaje da kruži.",
    pro: "Ispravne poruke prolaze, a kratak kvar se popravi bez ičije pomoći", con: "Neispravna poruka kruži zauvek i troši čitaoca, a redosled se menja već posle prve greške",
    article: [
      ["Šta je popravljeno", `
        <p>Jedna poruka više ne zadržava ostale. Dok ispravnih ima dosta, neispravna dolazi na red retko, i sve izgleda dobro.</p>`],
      ["Kada postane skupo", `
        <p>Kad se red isprazni. Tada između dva pokušaja iste poruke nema ničega, i čitalac je uzima koliko god brzo može. Uz to upisuje grešku u dnevnik rada pri svakom krugu. A neispravne poruke se <b>sabiraju</b>: svaka nova ostaje zauvek, pa sve veći deo rada ide na njih.</p>`],
      ["Zašto pauza nije dovoljna", `
        <p>Pauza između pokušaja smiri čitaoca, i kod kratkog kvara je ispravan potez. Ali poruku koja nikad neće proći samo učini tišom. Pitanje „ko će ovo da pogleda“ ostaje bez odgovora.</p>`],
      ["Redosled", `
        <p>U početnom primeru poruka <code>3</code> je ispravna, a baza je kod nje samo jednom zakazala. To je bilo dovoljno da poruka <code>4</code> prođe pre nje. Kod iznosa je svejedno. Kod „stavi u korpu“ pa „plati“ nije.</p>`],
      ["Kada je dovoljno", `
        <p>Kad poruke same isteknu. Ako red briše sve starije od jednog dana, neispravna kruži najviše dan. Cena je što nestane bez traga, i što sa njom mogu da nestanu i ispravne, ako baza ne radi duže od toga.</p>`],
    ],
    frames: (input) => naive(input, "requeue"),
    draw: (f, input) => drawWorker(f, input, false),
  };

  // ---------- 3. dead letter queue ----------
  const deadLetter = {
    id: "odlozi", tab: "3. Odloži sa razlogom", name: "Dead letter queue", file: "dead_letter", title: "Tri pokušaja, pa poseban red", height: 320, best: true,
    lead: "Svaka poruka nosi broj neuspeha. Posle trećeg se sklanja u poseban red, cela i sa razlogom. Kad se uzrok ukloni, pušta se ponovo.",
    pro: "Red se uvek isprazni, ništa se ne gubi, a neispravna poruka je vidljiv podatak", con: "Neko mora da gleda odložene; redosled se menja, a dug kvar baze odloži i ispravne",
    article: [
      ["Ideja", `
        <p>Čitalac ne ume da odluči da li je poruka beznadežna, ali ume da broji. Posle dogovorenog broja neuspeha pitanje se predaje nekome ko ume: čoveku. Red za odložene je mesto gde ga to pitanje čeka.</p>`],
      ["Zašto se red uvek isprazni", `
        <p>Svaki pokušaj ili skine poruku iz reda, ili joj poveća broj neuspeha. Taj broj ne prelazi <code>3</code>. Zato je pokušaja najviše tri puta više nego poruka, ma kakve one bile. Test <code>always_ends_and_loses_nothing</code> to proverava za svaki raspored neispravnih među pet poruka, i uz to da je svaka poruka na kraju na tačno jednom mestu.</p>`],
      ["Šta ide uz poruku", `
        <p>Ceo originalni tekst i razlog. Bez teksta nema šta da se pusti ponovo, a bez razloga neko mora da nagađa. U stvarnom sistemu dodaj i vreme, verziju čitaoca i iz kog reda je došla.</p>`],
      ["Najvažnija zamka: dug kvar izgleda isto", `
        <p>Tri pokušaja zaredom traju kratko. Ako baza ne radi deset minuta, tri puta padne <b>svaka</b> poruka, i sve ispravne završe među odloženima. To proverava test <code>long_outage_sets_aside_healthy_messages</code>, a vidi se i u primeru „Baza dugo ne radi“.</p>
        <p>Zato pokušaji treba da budu razmaknuti. Još bolje: kad baza ne radi, čitalac prestane da uzima poruke, jer krivac nije poruka. To radi <a href="../circuit_breaker/index.html">Circuit breaker</a>.</p>`],
      ["Ponovno puštanje", `
        <p><code>replay</code> vraća odložene na kraj reda i briše im broj neuspeha. Pušta se tek kad je uzrok uklonjen: nova verzija čitaoca, ili baza koja opet radi. Bez toga se svaka posle još tri pokušaja vrati odakle je došla.</p>
        <p>Obrada mora da podnese ponavljanje. Poruka je možda pala <i>posle</i> upisa, a pre potvrde redu, pa je iznos već u bazi. O tome je <a href="../idempotency/index.html">Idempotency and retries</a>.</p>`],
      ["Detalji u Rustu", `
        <p><code>Dead</code> sadrži <code>Message</code>, a ne samo njen broj: poruka se <b>premešta</b>, pa ne može da ostane i u redu i među odloženima. <code>drain(..)</code> isprazni spisak i svaku poruku preda kao vlasništvo, bez kopiranja teksta.</p>
        <p>Verzija čitača je polje <code>read: fn(&amp;str) -&gt; Option&lt;u32&gt;</code>. Tako se u testu i na slici zameni samo ona, a poruke ostanu iste.</p>
        <p>U ovom modelu je poruka tokom obrade u promenljivoj, pa bi je pad programa izgubio. Pravi red je drži kod sebe dok ne stigne potvrda.</p>`],
    ],
    frames(input) {
      const { bodies } = input, s = shop(input), count = bodies.map(() => 0);
      let oks = 0;
      const run = (read, second) => {
        while (s.queue.length) {
          const id = s.queue[0], why = s.attempt(id, read), body = bodies[id - 1];
          if (!why) {
            s.queue.shift();
            s.snap({ now: id, title: `poruka ${id}`, lines: ["upisana"], hl: ["self.paid.push((id, total));"], say: second ? `Poruka ${code(id)}, ista kao kad je stigla: ${code(body)}. Sada prolazi.` : count[id - 1] ? `Poruka ${code(id)} je upisana iz pokušaja broj ${code(count[id - 1] + 1)}. Kvar je bio kratak, a ona je zadržala svoje mesto u redu.` : oks++ ? `Poruka ${code(id)} je upisana iz prve.` : `Poruka ${code(id)}: upisana iz prve, kao i ranije.` });
            continue;
          }
          const n = ++count[id - 1];
          if (n < MAX) { s.snap({ now: id, why, title: `poruka ${id}`, lines: [WHY[why], `neuspeh ${n} od ${MAX}`], hl: [n === 1 ? "message.failed += 1;" : "self.queue.push_front(message);"], say: second && why === "db" ? `Poruka ${code(id)}: baza još nije potpuno spremna. Neuspeh broj ${code(n)}, brojano od puštanja.` : n === 1 ? `Poruka ${code(id)}. ${tell(why, body)} Broj neuspeha se upisuje <b>u samu poruku</b>: ${code(n)}. Ostaje na čelu.` : `Drugi neuspeh poruke ${code(id)}. Još jedan pokušaj, i to je sve.` }); continue; }
          s.queue.shift(); s.dead.push({ id, why });
          s.snap({ now: id, why, move: id, title: `poruka ${id}`, lines: [WHY[why], `neuspeh ${n} od ${MAX}`], hl: ["self.dead.push(Dead { message, reason });"], say: second ? `I treći put isto, pa se poruka ${code(id)} vraća među odložene. Uzrok nije uklonjen, i to se sada <b>zna</b>.` : `Treći neuspeh. Poruka ${code(id)} se premešta među odložene, zajedno sa razlogom: ${code(WHY[why])}. ${s.queue.length ? "Red ide dalje." : "Red je sada prazan."}` });
        }
      };
      s.snap({ lines: [`najviše ${MAX} pokušaja`], hl: ["pub const MAX_ATTEMPTS: u32 = 3;"], say: `Isti red, i novo mesto dole desno: odložene poruke. Pravilo je unapred dogovoreno, najviše ${code(MAX)} pokušaja po poruci.` });
      run(digits, false);
      if (s.dead.length) {
        const ids = s.dead.map((d) => d.id), text = s.dead.some((d) => d.why === "text"), db = s.dead.some((d) => d.why === "db");
        s.snap({ title: "red je prazan", lines: [`odloženo: ${ids.length}`], hl: ["pub dead: Vec<Dead>,"], say: `Red je prazan posle ${code(s.turn)} pokušaja. ${s.paid.length ? `Upisano je sve što je prošlo: ${code(list(s.paid))}.` : "Nijedna poruka nije mogla da se upiše."} Odloženo: ${code(list(ids))}. Čovek vidi tekst i razlog, a <b>ništa ga ne žuri</b>.` });
        s.snap({ fix: true, title: text ? "nova verzija" : "baza opet radi", lines: text ? ["čita i „din“"] : ["poruke iste"], hl: ["pub fn with_currency(body: &str) -> Option<u32> {"], say: text ? `Razlog kaže da čitač ne ume tekst. Popravlja se <b>program, a ne poruka</b>: nova verzija prihvata i valutu iza broja.${db ? " Baza za to vreme opet radi." : ""}` : `Tekst odloženih je ispravan, i nova verzija ne bi pomogla. Razlog je bila baza, i čeka se da ona proradi.` });
        s.queue.push(...ids); s.dead = []; ids.forEach((id) => (count[id - 1] = 0));
        s.snap({ title: "replay", lines: ["odložene u red"], hl: ["message.failed = 0;"], say: `${code("replay")} vraća odložene u red, sa brojem neuspeha nula. Tekst je onaj isti koji je stigao prvi put.` });
        run(currency, true);
      }
      const bad = s.dead.map((d) => d.id);
      s.snap({ end: true, title: "red je prazan", lines: [`odloženo: ${bad.length}`], answer: result(s.paid, s.queue, bad), hl: ["pub struct Dead {"], say: bad.length
        ? `Red je opet prazan, a ${code(list(bad))} čeka sa razlogom. To nije neuspeh pravila: poruka je ili neispravna od početka, ili joj treba druga popravka.`
        : s.lost ? `Sve je upisano, redom ${code(list(s.paid))}.${s.paid.some((id, i) => i && id < s.paid[i - 1]) ? " Odložena je stigla <b>posle</b> onih koje su poslate iza nje. Ako je redosled važan, to je cena; vidi tab „Dublje“." : " I redosled je ostao isti."}` : `Sve je prošlo iz prve, pa odloženih nema. Drugi red ne košta ništa dok greške nema.` });
      return s.f;
    },
    draw: (f, input) => drawWorker(f, input, true),
  };

  const compare = {
    verdictTitle: "Izabrano: dead letter queue",
    verdict: () => `<p>Jedino rešenje kod kog se red uvek isprazni, a da se nijedna poruka ne izgubi. Prva dva se ne završavaju: jedno stoji na neispravnoj poruci, a drugo je vrti ukrug.</p>
      <ul><li><b>Gde izabrano gubi:</b> na redosledu. Ono što je poslato posle odložene poruke obradi se pre nje. Kad svaka poruka zavisi od prethodne, bolje je stati i pozvati čoveka, kao u prvom rešenju.</li>
      <li><b>I gde još:</b> kod dugog kvara baze među odložene odu i ispravne poruke, pa ih treba ručno vratiti. Pokušaji moraju da budu razmaknuti.</li>
      <li><b>Cena van koda:</b> red za odložene koji niko ne gleda isti je kao brisanje, samo sporije. Traži uzbunu čim nije prazan, i nekoga ko odgovara za njega.</li>
      <li><b>Kada prostije:</b> kad poruka sme da se izgubi, zapiši grešku i preskoči je. Za brojanje poseta to je sasvim dovoljno.</li>
      <li><b>Brzina nije merena.</b> Prebrojani su samo pokušaji.</li></ul>`,
    article: [
      ["Iste četiri poruke, tri ishoda", `
        <p>Poruka 2 je <code>800 din</code>, a čitač zna samo cifre. Kod poruke 3 baza jednom ne primi upis. Prva dva rešenja se prate osam pokušaja.</p>
        <table><thead><tr><th></th><th>stani</th><th>vrati na kraj</th><th>odloži</th></tr></thead><tbody>
        <tr><td>upisano, redom</td><td><b>1</b></td><td>1, 4, 3</td><td>1, 3, 4, pa 2</td></tr>
        <tr><td>i dalje u redu</td><td><b>2, 3, 4</b></td><td><b>2</b></td><td>nijedna</td></tr>
        <tr><td>pokušaja uzalud</td><td>7 od 8</td><td>5 od 8</td><td>4 od 8</td></tr>
        <tr><td>da li se samo završi</td><td>ne</td><td>ne</td><td>da</td></tr></tbody></table>
        <p>Kod trećeg je osmi pokušaj ponovno puštanje, posle nove verzije čitača. Ishode proverava test <code>page_example</code>.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>stani</th><th>vrati na kraj</th><th>odloži</th></tr></thead><tbody>
        <tr><td>javi kad nešto ne valja</td><td>meri se starost prve u redu</td><td>teško: red se stalno kreće</td><td>uzbuna čim odloženih ima</td></tr>
        <tr><td>koje poruke su sporne, i zašto</td><td>vidi se samo prva</td><td>pretraga dnevnika rada</td><td>pročita se spisak</td></tr>
        <tr><td>obradi ih posle popravke</td><td>nastavi sam</td><td>nastavi sam</td><td><code>replay</code></td></tr>
        <tr><td>neispravan tekst ne probaj tri puta</td><td>nema pravila</td><td>nema pravila</td><td>jedna grana po razlogu</td></tr>
        <tr><td>strogo sačuvaj redosled</td><td>već je tako</td><td>ne može</td><td>odloži i sve kasnije za isti ključ</td></tr></tbody></table>`],
      ["Iz stvarnih sistema", `
        <ul><li><b><a href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html">Amazon SQS</a></b>: broj pokušaja je <code>maxReceiveCount</code>. Dokumentacija kaže da se uz FIFO red ne koristi ako ne sme da se naruši tačan redosled.</li>
        <li><b><a href="https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-dead-letter-queues">Azure Service Bus</a></b>: svaki red već ima svoj, sa poljima za razlog i opis. Podrazumevano je 10 isporuka. Odložene se ne brišu same.</li>
        <li><b><a href="https://www.rabbitmq.com/docs/quorum-queues">RabbitMQ</a></b>, <i>quorum</i> redovi: od verzije 4.0 granica je podrazumevano 20. Ako mesto za odložene nije podešeno, poruka se posle toga <b>briše</b>.</li></ul>`],
      ["Rok trajanja i među odloženima", `
        <p>Kod običnih SQS redova starost poruke se računa od prvog slanja, a ne od odlaganja. Primer iz iste dokumentacije: jedan dan u glavnom redu i rok od četiri dana kod odloženih ostavlja <b>tri</b> dana za popravku. Zato rok kod odloženih mora da bude duži nego u glavnom redu.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Zapiši i preskoči.</b> Greška ide u dnevnik rada, a poruka se skine. Red nikad ne stoji, ali poruke više nema. Ispravno samo kad gubitak ne smeta.</li>
        <li><b>Red za kasnije.</b> Između glavnog i odloženih stoji još jedan, iz kog se poruke vraćaju posle pauze. Tako kratak kvar ne zadržava ostale. Cena je redosled, već kod prvog neuspeha.</li>
        <li><b>Provera pre slanja.</b> Pošiljalac i čitalac dele opis poruke, pa se nova valuta ne pošalje dok je čitalac ne razume. Smanji broj ovakvih poruka, ali ih ne ukida.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Ko šta drži, i ko šta odlučuje", height: 250,
    frames: () => [
      { on: ["s", "q"], say: "<b>Pošiljalac</b> ne zna ništa o neuspesima. On je svoj posao završio kad je red primio poruku." },
      { on: ["q", "w", "d"], say: "<b>Čitalac</b> uzima, obrađuje i potvrđuje. Uz svaku poruku stoji broj neuspeha." },
      { on: ["w", "x"], move: true, say: "Kad broj dostigne granicu, poruka se <b>premešta</b>. Čitalac ne odlučuje da li je bezvredna, samo da on sa njom više ništa ne može." },
      { on: ["x", "h"], say: "<b>Čovek</b> dobija tekst i razlog. Popravi program, sačeka bazu, ili odluči da se poruka obriše." },
      { on: ["x", "q"], back: true, say: "<b>Replay</b>: poruka se vraća u isti red i prolazi kroz istog čitaoca. Za odložene ne postoji poseban kod koji radi isti posao." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), S = { x: 16, y: 30, w: 120, h: 56 }, U = { x: 206, y: 30, w: 120, h: 56 }, K = { x: 396, y: 30, w: 130, h: 56 }, D = { x: 616, y: 30, w: 120, h: 56 }, X = { x: 386, y: 160, w: 150, h: 60 }, H = { x: 616, y: 160, w: 120, h: 60 };
      return [...box("s", S, "prodavnica", { lines: ["šalje"], state: st("s") }), ...box("q", U, "red", { lines: ["čuva redosled"], state: st("q") }), ...box("w", K, "čitalac", { lines: ["broji neuspehe"], state: st("w") }), ...box("d", D, "baza", { state: st("d") }), ...box("x", X, "odložene", { lines: ["tekst i razlog"], state: f.move ? "compare" : st("x") }), ...box("h", H, "čovek", { lines: ["traži uzrok"], state: st("h") }),
        ...wire("sq", S, U, { state: f.on[0] === "s" ? "active" : "idle" }), ...wire("qw", U, K, { state: f.on.includes("d") ? "active" : "idle" }), ...wire("wd", K, D, { state: f.on.includes("d") ? "active" : "idle" }), ...wire("wx", K, X, { state: f.move ? "compare" : "idle" }), ...wire("xh", X, H, { state: f.on.includes("h") ? "active" : "idle" }), ...wire("xq", X, U, { state: f.back ? "active" : "ghost" })];
    },
  };
  const M1 = "1: A = 100", M2 = "2: A = 120", M3 = "3: B = 50";
  const order = {
    label: "Odložena poruka koja vrati staru cenu", height: 250,
    frames: () => [
      { q: [M1, M2, M3], a: "90", b: "40", say: "Sada poruke postavljaju cenu artikla. Artikal A se menja dvaput: prvo na 100, pa na 120. Važi poslednja." },
      { q: [], dead: [M1], a: "120", b: "50", say: "Prva je odložena, a ostale su prošle. Cena A je 120, i to je <b>tačno</b>. Odložena poruka izgleda bezazleno." },
      { q: [], dead: [], a: "100", b: "50", bad: true, say: "Posle ponovnog puštanja stara izmena stiže poslednja. Cena A je opet 100, a niko nije pogrešio: poruka je samo zakasnila." },
      { q: [], dead: [], a: "120", b: "50", how: "broj izmene: 1 < 2, preskoči", say: "Prvi lek: uz cenu se pamti <b>broj izmene</b>. Zakasnela poruka nosi manji broj, pa se preskoči." },
      { q: [], dead: [M1, M2], a: "90", b: "50", how: "ceo artikal A čeka", say: "Drugi lek: kad se odloži jedna poruka za A, odlažu se i <b>sve kasnije za A</b>. Artikal B ide dalje. Posle popravke se puštaju redom, 100 pa 120." },
    ],
    draw(f) {
      const m = [label("l1", 20, 34, "red"), label("l2", 250, 34, "odložene"), label("l3", 500, 34, "cene u bazi")];
      for (let i = 0; i < 3; i++) m.push(mark.cell(`q${i}`, 20, 48 + i * 46, 180, 38, f.q[i] ?? "", { size: 14, state: f.q[i] ? "idle" : "ghost" }));
      for (let i = 0; i < 2; i++) m.push(mark.cell(`d${i}`, 250, 48 + i * 46, 180, 38, f.dead?.[i] ?? "", { size: 14, state: f.dead?.[i] ? "compare" : "ghost" }));
      m.push(mark.cell("a", 500, 48, 220, 38, `A = ${f.a}`, { size: 16, state: f.bad ? "compare" : f.a === "120" ? "found" : "idle" }), mark.cell("b", 500, 94, 220, 38, `B = ${f.b}`, { size: 16, state: f.b === "50" ? "found" : "idle" }));
      m.push(mark.text("s", 380, 222, f.how ?? (f.bad ? "stara cena preko nove" : f.dead ? "odloženo: 1" : "čeka: 3"), { anchor: "middle", size: 15, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Dead letter queue", group: "Messaging", home: "architecture/index.html", strict: true, date: "2026-12-23",
    summary: "Poruka koja ni posle nekoliko pokušaja ne prođe sklanja se u poseban red, sa razlogom, i pušta ponovo kad se uzrok ukloni.",
    input: {
      fields: [{ id: "bodies", label: "poruke", size: 28 }, { id: "busy", label: "baza ne radi kod poruke (0: radi)", size: 3 }, { id: "times", label: "koliko puta", size: 3 }],
      presets: [
        { label: "Valuta i kratak kvar", values: { bodies: "1200, 800 din, 500, 300", busy: "3", times: "1" } },
        { label: "Baza dugo ne radi", values: { bodies: "1200, 500, 300", busy: "2", times: "3" } },
        { label: "Popravka ne pomaže", values: { bodies: "1200, ???, 500", busy: "0", times: "0" } },
        { label: "Dve sa valutom", values: { bodies: "800 din, 450 din, 300, 90, 75", busy: "4", times: "1" } },
        { label: "Bez kvara", values: { bodies: "1200, 800, 500", busy: "0", times: "0" } },
      ],
      parse({ bodies, busy, times }) {
        const a = bodies.split(",").map((t) => t.trim().replace(/\s+/g, " ")).filter(Boolean), bad = a.find((t) => !/^[\da-z? ]{1,8}$/i.test(t));
        if (bad) throw new Error(`„${bad}“: poruka ima do 8 znakova, i to cifre, slova bez kvačica, razmak i ?.`);
        if (a.length < 2 || a.length > 5) throw new Error("Za prikaz treba od 2 do 5 poruka, odvojenih zarezom.");
        const num = (t, max, what) => { if (!/^\d$/.test(t.trim()) || +t > max) throw new Error(`${what}: broj od 0 do ${max}.`); return +t; };
        return { bodies: a, busy: num(busy, a.length, "Poruka kod koje baza ne radi"), times: num(times, 9, "Koliko puta") };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), n = 2 + pick(4);
        return { bodies: Array.from({ length: n }, () => { const v = 1 + pick(9999); return pick(3) ? `${v}` : pick(3) ? `${v} din` : "???"; }), busy: pick(n + 1), times: pick(7) };
      },
      // Broj neuspeha svake poruke je poznat unapred (neispravna: beskonačno), pa se ishod računa bez kadrova.
      valid({ bodies, busy, times }, answer, scene) {
        const n = bodies.length, need = bodies.map((b, i) => (!digits(b) ? Infinity : i + 1 === busy ? times : 0)), ids = bodies.map((_, i) => i + 1);
        if (scene.id === "zadatak") return answer === `palo iz prve: ${need.filter((k) => k > 0).length}; prošlo kasnije: ${need.filter((k) => k > 0 && k < TRIES).length}`;
        if (scene.id === "stani") {
          let used = 0, k = 0;
          while (k < n && (used += need[k] + 1) <= TURNS) k++;
          return answer === result(ids.slice(0, k), ids.slice(k));
        }
        if (scene.id === "na-kraj") {
          let round = ids.map((id) => [id, need[id - 1]]), turns = TURNS;
          const paid = [];
          while (turns && round.length) {
            const part = round.slice(0, turns), rest = round.slice(turns);
            turns -= part.length;
            paid.push(...part.filter((p) => p[1] === 0).map((p) => p[0]));
            round = [...rest, ...part.filter((p) => p[1] > 0).map(([id, k]) => [id, k - 1])];
          }
          return answer === result(paid, round.map((p) => p[0]));
        }
        const late = ids.filter((id) => need[id - 1] >= MAX), left = (id) => (!currency(bodies[id - 1]) ? Infinity : id === busy ? (digits(bodies[id - 1]) ? times - MAX : times) : 0);
        return answer === result([...ids.filter((id) => need[id - 1] < MAX), ...late.filter((id) => left(id) < MAX)], [], late.filter((id) => left(id) >= MAX));
      },
    },
    scenes: [task, stop, requeue, deadLetter],
    compare,
    deep: {
      title: "Dead letter queue, dublje",
      figures: { "Struktura": roles, "Rešenje": order },
      article: [
        ["Problem", `
          <p>Red obećava da poruku neće izgubiti: vraća je dok je neko ne potvrdi. Čitalac obećava da neće potvrditi ono što nije uradio. Oba obećanja su dobra, a zajedno prave petlju bez izlaza čim stigne poruka koja <b>ne može</b> da se uradi.</p>`],
        ["Rešenje", `
          <p>Dodaje se treći ishod. Pored „urađeno“ i „pokušaj opet“, postoji i „ja ne umem, neka pogleda neko drugi“. Broj pokušaja određuje kada se na njega prelazi.</p>
          <p>Cena je redosled, i slika pokazuje kako ona ume da se naplati tek pri ponovnom puštanju, danima kasnije. Oba leka proverava test <code>replay_can_bring_back_an_old_price</code>. Broj izmene je ista ideja kao na stranici <a href="../optimistic_concurrency/index.html">Optimistic concurrency</a>.</p>`],
        ["Analogija", `
          <p>Poštar nosi pisma ulicom. Na jednom adresa ne može da se pročita. Ne stoji pred kućama dok ne odgonetne rukopis, i ne nosi isto pismo ukrug do kraja radnog veka. Vraća ga u poštu, na policu za neuručena, sa beleškom šta nije uspelo. Tamo ga neko pogleda na miru.</p>`],
        ["Struktura", `
          <ul><li><b>Poruka</b>: tekst, i broj neuspeha uz njega.</li>
          <li><b>Čitalac</b>: obradi, pa potvrdi, vrati ili odloži.</li>
          <li><b>Granica</b>: <code>MAX_ATTEMPTS</code>, dogovorena unapred.</li>
          <li><b>Odložene</b>: ista poruka i razlog, u posebnom redu.</li>
          <li><b>Replay</b>: vraćanje u glavni red, tek posle popravke.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Poruke dolaze iz programa koji se menja nezavisno od čitaoca.</li>
          <li>Jedna sporna poruka ne sme da zadrži ostale.</li>
          <li>Poruka je previše vredna da se obriše.</li></ul>
          <p>Ne primenjuje se kad neko čeka odgovor. Tada grešku treba vratiti njemu odmah, a ne odložiti je na policu.</p>`],
        ["Kako se implementira", `
          <ol><li>Prvo pogledaj da li red to već ima. Kod sva tri sistema sa ove stranice je dovoljno podešavanje.</li>
          <li>Broj neuspeha čuvaj uz poruku ili u redu, a ne u memoriji čitaoca. Poruka od koje program <b>padne</b> inače svaki put kreće od nule.</li>
          <li>Pokušaje razmakni. Tri zaredom mere samo jedan trenutak.</li>
          <li>Ako odlaganje pišeš sam, to su dva upisa: u odložene, pa potvrda glavnom redu. Baš tim redom: pad između njih ostavi poruku na oba mesta, a obrnut redosled je izgubi.</li>
          <li>Uzbunu veži za prvu odloženu poruku, a ne za stotu.</li>
          <li>Napravi alat za ponovno puštanje pre nego što zatreba, i to da može i samo jedna.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> broj pokušaja ima gornju granicu, pa čitalac ne troši vreme na beznadežno.</li>
          <li><b>Za:</b> spisak odloženih pokazuje i grešku u <i>pošiljaocu</i>, koju on sam ne vidi.</li>
          <li><b>Protiv:</b> još jedan red o kome neko brine, sa svojim rokom trajanja i svojim pravima pristupa. U njemu su podaci kupaca.</li>
          <li><b>Protiv:</b> poruka obrađena danima kasnije zatiče drugačiji svet. Cena, zaliha ili sam nalog su možda promenjeni.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../outbox/index.html"><b>Transactional outbox</b></a> brine da poruka stigne <i>u</i> red. Ova stranica počinje tamo gde se on završava.</li>
          <li><a href="../idempotency/index.html"><b>Idempotency and retries</b></a>: ponovljen pokušaj i ponovno puštanje smeju samo ako obrada podnosi ponavljanje.</li>
          <li><a href="../circuit_breaker/index.html"><b>Circuit breaker</b></a> razlikuje pokvarenu poruku od pokvarene baze: kad pada sve, staje se sa uzimanjem.</li>
          <li><a href="../saga/index.html"><b>Saga</b></a> ima isti ishod za korak koji ne uspe ni treći put: <code>Stuck</code>, i čovek.</li>
          <li><a href="../../rust_patterns/error_enum/index.html"><b>Error enum</b></a>: razlog kao <code>enum</code>, a ne kao tekst, dozvoljava da se po njemu i odlučuje.</li><li><a href="../retry_backoff/index.html"><b>Retry with backoff and jitter</b></a>: kako se razmaknu pokušaji pre odlaganja.</li></ul>`],
      ],
    },
  });
})();
