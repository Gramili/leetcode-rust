// Pipes and filters: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  const NAME = ["čitaj", "smanji", "sačuvaj"], MB = 72;
  const sum = (d) => d[0] + d[1] + d[2];
  const slow = (d) => d.indexOf(Math.max(...d));

  // ---------- raspored ----------
  /**
   * Isti račun kao `schedule` u src/lib.rs: kad je svaki korak uzeo sliku, završio je, i predao dalje.
   * `room` je broj mesta u cevi (Infinity: bez granice), a `one` znači da sve radi jedna nit.
   */
  const plan = ({ n, d, room }, kind) => {
    const cap = kind === "bounded" ? room : Infinity, rows = [];
    for (let i = 0; i < n; i++) {
      const r = { take: [], done: [], sent: [] }, prev = rows[i - 1];
      for (let j = 0; j < 3; j++) {
        r.take[j] = Math.max(j ? r.sent[j - 1] : 0, kind === "single" ? (j ? 0 : prev?.done[2] ?? 0) : prev?.sent[j] ?? 0);
        r.done[j] = r.take[j] + d[j];
        r.sent[j] = Math.max(r.done[j], j < 2 && i >= cap ? rows[i - cap].take[j + 1] : 0);
      }
      rows.push(r);
    }
    const p = { rows, end: rows[n - 1].done[2] };
    p.at = (t) => {
      const s = { left: 0, out: 0, pipe: [[], []], work: [null, null, null], held: [null, null, null], memory: 0 };
      rows.forEach((r, i) => {
        if (t < r.take[0]) s.left++; else if (t >= r.done[2]) s.out++; else s.memory++;
        for (let j = 0; j < 3; j++) {
          if (t >= r.take[j] && t < r.done[j]) s.work[j] = i + 1;
          if (j < 2 && t >= r.done[j] && t < r.sent[j]) s.held[j] = i + 1;
          if (j < 2 && t >= r.sent[j] && t < r.take[j + 1]) s.pipe[j].push(i + 1);
        }
      });
      return s;
    };
    p.states = Array.from({ length: p.end + 1 }, (_, t) => p.at(t));
    p.waiting = Math.max(...p.states.map((s) => Math.max(s.pipe[0].length, s.pipe[1].length)));
    p.memory = Math.max(...p.states.map((s) => s.memory));
    p.raw = Math.max(...p.states.map((_, t) => rows.filter((r) => t >= r.take[0] && t < r.done[1]).length));
    p.read = rows[n - 1].done[0];
    p.block = rows.flatMap((r, i) => [0, 1].filter((j) => r.sent[j] > r.done[j]).map((j) => ({ t: r.done[j], j, i: i + 1 }))).sort((a, b) => a.t - b.t)[0];
    return p;
  };
  const line = (p) => `kraj ${p.end} s, najviše čeka ${p.waiting}`;

  // ---------- crtež cevovoda ----------
  const BX = [8, 322, 640], BW = 104, BY = 40, BH = 82, CW = 18;
  /** Tri filtera, između njih cevi sa slikama, a ispod broj slika u memoriji po sekundama. Slika zadržava isti ključ dok putuje. */
  const pipeline = (p, f, input, kind) => {
    const { d, n, room } = input, s = p.states[f.t], m = [];
    m.push(label("hd", 8, 22, `sekunda ${f.t}`), label("hl", 322, 22, `nepročitanih: ${s.left}`), label("hr", 744, 22, `sačuvanih: ${s.out}`, { anchor: "end" }));
    NAME.forEach((name, j) => {
      const busy = s.work[j], held = s.held[j], state = held ? "compare" : busy ? "active" : s.out === n ? "found" : "idle";
      m.push(mark.cell(`b${j}`, BX[j], BY, BW, BH, "", { state }), mark.text(`bn${j}`, BX[j] + BW / 2, BY + 18, name, { anchor: "middle", size: 14, cls: "strong" }));
      m.push(mark.text(`bt${j}`, BX[j] + BW / 2, BY + 74, held ? "nema mesta" : busy ? `traje ${d[j]} s` : s.out === n ? "gotovo" : "stoji", { anchor: "middle", size: 12 }));
      const inside = busy ?? held;
      if (inside) m.push(mark.cell(`p${inside}`, BX[j] + BW / 2 - 15, BY + 28, 30, 28, inside, { size: 14, state: held ? "compare" : "seen" }));
      if (j === 2) return;
      m.push(mark.link(`w${j}`, BX[j] + BW + 3, BY + 58, BX[j + 1] - 4, BY + 58, { arrow: true, state: busy || held || s.pipe[j].length ? "active" : "idle" }));
      if (kind === "single") return;
      const right = BX[j + 1] - 6, q = s.pipe[j];
      q.forEach((id, k) => m.push(mark.cell(`p${id}`, right - (k + 1) * CW, BY + 24, CW - 1, 28, id, { size: 12, state: kind === "unbounded" && q.length > 3 ? "compare" : "seen" })));
      if (kind === "bounded") for (let k = q.length; k < room; k++) m.push(mark.cell(`sl${j}_${k}`, right - (k + 1) * CW, BY + 24, CW - 1, 28, "", { state: "ghost" }));
      m.push(label(`ql${j}`, (BX[j] + BW + BX[j + 1]) / 2, BY + 78, kind === "bounded" ? `čeka ${q.length}, mesta ${room}` : `čeka ${q.length}`, { anchor: "middle" }));
    });
    // Osa je ista u sve tri scene: dužina posla u jednoj niti.
    const T = n * sum(d), x0 = 60, w = 684 / T, base = 270, unit = Math.min(20, 90 / n), step = [1, 2, 5, 10, 20].find((k) => T / k <= 15);
    m.push(label("cm", 8, 158, `slika u memoriji: ${s.memory}`), label("cx", 744, 158, `najviše do sada: ${Math.max(...p.states.slice(0, f.t + 1).map((q) => q.memory))}`, { anchor: "end" }));
    p.states.forEach((q, t) => { if (t <= f.t && q.memory) m.push(mark.cell(`c${t}`, x0 + t * w, base - q.memory * unit, Math.max(1, w - 1), q.memory * unit, "", { state: t === f.t ? "active" : "seen" })); });
    m.push(mark.link("ax", x0, base + 2, 744, base + 2));
    for (let t = 0; t <= T; t += step) m.push(label(`x${t}`, x0 + t * w, base + 18, t, { anchor: "middle", size: 12 }));
    m.push(label("xs", 8, base + 18, "sekunda", { size: 12 }));
    if (f.t === p.end) m.push(mark.text("end", 744, 322, `kraj: ${p.end} s, najviše u jednoj cevi: ${p.waiting}`, { anchor: "end", size: 15, cls: "strong" }));
    return m;
  };
  /** Trenuci koje vredi pokazati: početak, zadati posebni, prvih nekoliko sačuvanih, pa četvrtine. */
  const moments = (p, n, extra = []) => {
    const saved = p.rows.map((r) => r.done[2]);
    return [...new Set([0, ...extra, ...saved.slice(0, 3), saved[Math.floor(n / 2)], saved[Math.floor((3 * n) / 4)], p.end])].sort((a, b) => a - b);
  };
  const doing = (s) => NAME.map((t, j) => (s.work[j] ? `${t} ${s.work[j]}` : null)).filter(Boolean).join(", ");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko traje, i ko koga čeka", height: 310,
    lead: "Folder pun slika treba pročitati sa diska, smanjiti i sačuvati. Tri koraka, a traju različito. Dok jedan radi, ostala dva ne moraju da stoje.",
    article: [
      ["Šta se tačno traži", `
        <p>Svaka slika prolazi tri koraka, uvek istim redom, i na izlazu mora da bude isti redosled kao na ulazu. Zadato je koliko koji korak traje. Traže se dva broja: <b>kada je sve gotovo</b>, i <b>koliko slika najviše čeka</b> u jednoj cevi između koraka.</p>`],
      ["Zašto drugi broj", `
        <p>Slika od 24 miliona tačaka, po 3 bajta, zauzima 72 MB kad se raspakuje. Osam takvih u cevi je 576 MB. Vreme se vidi odmah, a memorija tek kad neko pusti program nad celim folderom.</p>`],
      ["Najsporiji korak određuje tempo", `
        <p>Kad svaka slika u nekom koraku traje isto, preklopljeni posao traje: jedna slika kroz sva tri koraka, i zatim još po jedno trajanje <b>najsporijeg</b> koraka za svaku sledeću. Test <code>bound_costs_nothing_with_steady_times</code> proverava ovu formulu za sva trajanja od 1 do 4 i do 12 slika.</p>
        <p>Ubrzavanje bilo kog drugog koraka kraj pomeri najviše jednom, na prvoj slici.</p>`],
      ["Vreme je zadato", `
        <p>Sekunde na crtežu su račun iz zadatih trajanja, a ne merenje. Tako svako pokretanje daje istu sliku.</p>`],
    ],
    frames(input) {
      const { n, d } = input, k = Math.min(n, 4), one = n * sum(d), over = plan(input, "unbounded").end, w = slow(d), rate = d[w], f = [];
      f.push({ k: 1, say: `Jedna slika: čitanje ${code(d[0])} s, smanjivanje ${code(d[1])} s, čuvanje ${code(d[2])} s. Ukupno ${code(sum(d))} s, i tu se ništa ne može preklopiti.` });
      f.push({ k, say: `Slike jedna za drugom. Dok se jedna smanjuje, disk <b>stoji</b>, iako bi sledeća već mogla da se čita. Za ${code(k)} slike: ${code(k * sum(d))} s.` });
      f.push({ k, over: true, say: `Svaki korak uzima sledeću sliku čim završi prethodnu. Iste ${code(k)} slike su gotove za ${code(sum(d) + (k - 1) * rate)} s.` });
      f.push({ k, over: true, sums: 1, say: `Korak „${NAME[w]}“ traje ${code(rate)} s i radi bez prekida. Posle prve slike, svaka sledeća doda baš toliko. Za svih ${code(n)}: ${code(`${sum(d)} + ${n - 1} × ${rate} = ${over}`)} s, a jedna po jedna ${code(one)} s.` });
      f.push({ k, over: true, sums: 2, answer: `jedna po jedna ${one} s, preklopljeno ${over} s`, say: w === 0
        ? `${d[1] === d[0] && d[2] === d[0] ? "Svi koraci traju isto" : "Nijedan korak nije sporiji od čitanja"}, pa se ispred njih ništa ne skuplja. Probaj „Sporo smanjivanje“.`
        : `Ali korak ispred najsporijeg je brži: završi sliku za ${code(d[w - 1])} s, a ovaj je troši za ${code(rate)} s. ${d[w - 1] < rate || (w === 2 && d[0] < rate) ? "Razlika mora negde da stoji. <b>Gde, i koliko je to slika?</b>" : "Ovde su jednaki, pa se ništa ne skuplja."}` });
      return f;
    },
    draw(f, { n, d }) {
      const m = [], T = Math.min(n, 4) * sum(d), X = 90, w = 650 / T, free = [0, 0, 0], step = [1, 2, 5, 10].find((s) => T / s <= 16);
      for (let t = 0; t <= T; t += step) m.push(label(`x${t}`, X + t * w, 24, t, { anchor: "middle", size: 12 }));
      NAME.forEach((t, j) => m.push(label(`l${j}`, 82, 64 + j * 50, t, { anchor: "end" })));
      let last = 0;
      for (let i = 0; i < f.k; i++) {
        let t = f.over ? 0 : last;
        for (let j = 0; j < 3; j++) {
          t = Math.max(t, f.over ? free[j] : 0);
          m.push(mark.cell(`g${i}_${j}`, X + t * w, 42 + j * 50, d[j] * w - 2, 34, i + 1, { size: 12, state: f.sums && j === slow(d) ? "compare" : "found" }));
          t += d[j]; free[j] = t;
        }
        last = t;
      }
      m.push(mark.link("e", X + last * w, 34, X + last * w, 196, { state: "active" }));
      if (f.sums) {
        const one = n * sum(d), over = sum(d) + (n - 1) * Math.max(...d), u = 480 / one;
        m.push(label("t1", 150, 228, "jedna po jedna", { anchor: "end" }), mark.cell("r1", 160, 212, one * u, 24, "", { state: "seen" }), mark.text("v1", 648, 229, `${one} s`, { size: 14 }));
        m.push(label("t2", 150, 262, "preklopljeno", { anchor: "end" }), mark.cell("r2", 160, 246, over * u, 24, "", { state: "found" }), mark.text("v2", 168 + over * u, 263, `${over} s`, { size: 14 }));
      }
      if (f.sums === 2) m.push(mark.text("w", 160, 298, slow(d) === 0 ? "ispred čitanja nema cevi" : `šta stoji ispred koraka „${NAME[slow(d)]}“?`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. jedna nit ----------
  const single = {
    id: "jedna-nit", tab: "1. Jedna nit", name: "Lanac iteratora", file: "single", title: "Isti koraci, jedna slika po jedna", height: 336,
    lead: "Tri funkcije spojene u lanac. Koraci su već razdvojeni i mogu da se menjaju svaki za sebe. Samo se nikad ne preklapaju.",
    pro: "Jedan red, bez niti i bez čekanja u cevi; u memoriji je uvek jedna slika", con: "Trajanja se sabiraju: dok jedan korak radi, ostali stoje",
    article: [
      ["Ovo već jesu cevi i filteri", `
        <p>Obrazac traži male korake koji ne znaju jedan za drugog i spojeni su samo onim što kroz njih teče. <code>map(read).map(shrink).map(save)</code> je tačno to. Niti su odvojeno pitanje, i dodaju se tek kad zatreba vreme.</p>`],
      ["Zašto je u memoriji samo jedna", `
        <p>Lanac je lenj. <code>collect</code> traži jedan rezultat, <code>save</code> zato traži jednu smanjenu, ona jednu pročitanu. Slika koju niko nije tražio nije ni pročitana. Ovde <b>izlaz vuče</b> posao, pa se ništa ne nagomilava. Kako lenjost radi, piše na stranici <a href="../../rust_patterns/iterators/index.html">Iterators</a>.</p>
        <p>Dovoljan je jedan <code>collect</code> usred lanca da to nestane: tada se prvo pročitaju sve slike, pa se tek onda prva smanji.</p>`],
      ["Kada je ovo najbolje", `
        <p>Kad su svi koraci računanje, a posao se deli po slikama: tada je bolje pustiti ceo lanac na više jezgara, svako sa svojim delom foldera, nego razdvojiti korake. I uvek kad je ukupno trajanje već prihvatljivo.</p>`],
      ["Detalji u Rustu", `
        <p>Tipovi čuvaju redosled koraka. <code>read</code> daje <code>S</code>, <code>shrink</code> prima baš <code>S</code> i daje <code>T</code>. Ako neko zameni mesta koracima, a <code>S</code> i <code>T</code> su različiti tipovi, program se ne prevodi.</p>`],
    ],
    frames(input) {
      const p = plan(input, "single"), { n, d } = input, r = p.rows[0], hl = ["files.into_iter().map(read).map(shrink).map(save).collect()"];
      return moments(p, n, [r.take[1], r.take[2]]).map((t, i) => {
        const s = p.states[t], o = { t, hl: t === 0 ? ["pub fn run<S, T>("] : hl };
        if (t === 0) return { ...o, say: `Čita se slika ${code(1)}. Druga dva koraka stoje, jer još nemaju šta da rade.` };
        if (t === p.end) return { ...o, answer: line(p), say: `Kraj u ${code(p.end)}. sekundi: ${code(`${n} × ${sum(d)}`)}. U memoriji nikad nije bilo više od jedne slike. Memorija je najbolja moguća, a vreme najgore.` };
        if (t < r.done[2]) return { ...o, say: t === r.take[1] ? `Ista slika prelazi na smanjivanje. Sada stoji <b>čitanje</b>, iako na disku ima još: ${code(s.left)}.` : `Ostalo je još čuvanje. Stoje i čitanje i smanjivanje.` };
        return { ...o, say: `Sačuvano: ${code(s.out)}. ${s.out === 1 ? `Tek sada lanac traži sledeću sliku.` : `Radi samo jedan korak (${code(doing(s))}), kao i u svakom trenutku do sada.`}` };
      });
    },
    draw: (f, input) => pipeline(plan(input, "single"), f, input, "single"),
  };

  // ---------- 2. bez granice ----------
  const unbounded = {
    id: "bez-granice", tab: "2. Cev bez granice", name: "Cev bez granice", file: "unbounded", title: "Tri niti, a cev prima koliko god stigne", height: 336,
    lead: "Svaki korak dobija svoju nit i radi čim ima šta. Vreme padne na najmanje moguće. A ispred sporog koraka raste red koji niko ne ograničava.",
    pro: "Najkraće vreme, i nijedan korak nikad ne čeka zbog mesta", con: "Red raste koliko i ulaz; nad velikim folderom program ostane bez memorije",
    article: [
      ["Odakle ubrzanje", `
        <p>Koraci se preklapaju. Dok se jedna slika smanjuje, sledeće se čitaju, a prethodna se čuva. Ukupno trajanje više nije zbir, nego ga određuje najsporiji korak.</p>`],
      ["Zašto red raste", `
        <p>Čitanje je brže od smanjivanja, a niko mu ne kaže da uspori. Na početnom primeru se za 3 sekunde pročitaju tri slike, a smanji jedna, pa razlika od dve ostaje u cevi. Pročitane ranije nego što treba, one ne ubrzavaju ništa: samo zauzimaju mesto.</p>`],
      ["Zašto se to kasno otkrije", `
        <p>Program je tačan, a na test folderu sa deset slika i brz. Memorija zavisi od <b>veličine ulaza</b>, pa greška sačeka prvi veliki. Test <code>unbounded_holds_everything</code> to pokazuje na pravim nitima: smanjivanje stoji dok se ne pročita i poslednja, i svih 1000 slika je u tom trenutku u memoriji.</p>`],
      ["Kada je ovo u redu", `
        <p>Kad je ulaz mali i unapred poznat, ili kad kroz cev idu sitne stvari: obaveštenja, brojevi, putanje fajlova. Folder od hiljadu putanja je ništa; hiljadu slika nije.</p>`],
      ["Kako se posao završi", `
        <p>Nigde nema poruke „kraj“. Kad se čitanje završi, nestane njegov kraj cevi, pa se petlja <code>for item in from</code> kod sledećeg završi čim isprazni ostatak. Taj se zatim ugasi na isti način. Podrobno na stranici <a href="../../rust_patterns/channels/index.html">Channels</a>.</p>`],
    ],
    frames(input) {
      const p = plan(input, "unbounded"), { n, d } = input, peak = p.states.findIndex((s) => Math.max(s.pipe[0].length, s.pipe[1].length) === p.waiting);
      let told = false;
      return moments(p, n, [d[0], p.read, peak]).map((t) => {
        const s = p.states[t], q = Math.max(s.pipe[0].length, s.pipe[1].length), where = s.pipe[0].length >= s.pipe[1].length ? 1 : 2;
        if (t === 0) return { t, hl: ["let (raw_in, raw_out) = channel();"], say: `Tri niti i dve cevi. Čitanje počinje, a ostali čekaju prvu sliku.` };
        if (t === p.end) return { t, answer: line(p), hl: ["small_out.into_iter().map(save).collect()"], say: `Kraj u ${code(p.end)}. sekundi, umesto ${code(n * sum(d))}. ${p.raw > 3 ? "Cena" : "Memorija ovde nije problem"}: nesmanjenih slika je u jednom trenutku bilo ${code(p.raw)}, a kod ${code(MB)} MB po slici to je ${code(p.raw * MB)} MB.` };
        if (t === d[0]) return { t, hl: ["if raw_in.send(read(file)).is_err() {"], say: `Slika ${code(1)} je predata, i čitanje <b>odmah</b> kreće na sledeću. Dva koraka rade istovremeno.` };
        if (t === peak && p.waiting > 1) return { t, hl: ["fn filter<A, B>(from: Receiver<A>, to: Sender<B>, f: impl Fn(A) -> B) {"], say: `Ispred koraka „${NAME[where]}“ čeka ${code(q)}, i to je najviše.${t === p.read ? " Sve je pročitano, a disk se žurio bez razloga." : ""} Da je slika bilo dvaput više, i <b>ovaj broj bi bio veći</b>: zavisi od foldera, a ne od programa.` };
        if (t === p.read) return { t, hl: ["for file in files {"], say: `Sve je pročitano već u ${code(t)}. sekundi, a sačuvano je ${code(s.out)}. ${p.waiting > 1 ? "Disk se žurio bez razloga: do" : "Do"} kraja ima još ${code(p.end - t)} s.` };
        const grow = q > 1 && !told;
        told ||= grow;
        return { t, hl: ["if to.send(f(item)).is_err() {"], say: `Sačuvano: ${code(s.out)}. ${grow ? `U cevi ispred koraka „${NAME[where]}“ već čeka ${code(q)}. Pošiljalac to ne vidi i nastavlja.` : q > 1 ? `U cevi čeka ${code(q)}.${t > p.read ? " Red se sada samo prazni." : ""}` : `U cevima gotovo da nema čekanja: ${code(q)}.`}` };
      });
    },
    draw: (f, input) => pipeline(plan(input, "unbounded"), f, input, "unbounded"),
  };

  // ---------- 3. ograničena cev ----------
  const bounded = {
    id: "ogranicena", tab: "3. Ograničena cev", name: "Ograničena cev", file: "bounded", title: "Puna cev zaustavi onoga ko je puni", height: 336, best: true,
    lead: "Iste tri niti, a cev ima mesta za nekoliko slika. Kad se napuni, <code>send</code> čeka. Spor korak tako uspori brzog, i to bez ijednog reda koda koji bi ih usklađivao.",
    pro: "Memorija ima granicu koja ne zavisi od ulaza, a kraj je isti kad su trajanja ravnomerna", con: "Broj mesta neko mora da izabere, a premalo mesta uspori posao kad trajanja skaču",
    article: [
      ["Ideja", `
        <p>Ovo se zove <b>povratni pritisak</b> (engleski: <i>backpressure</i>). Zastoj putuje unazad: smanjivanje kasni, cev se napuni, čitanje stane. Niko nikome ne šalje „uspori“; dovoljno je što nema mesta.</p>`],
      ["Zašto kraj nije kasniji", `
        <p>Najsporiji korak i dalje nikad ne čeka, jer je sledeća slika uvek već tu kad on završi. A kraj zavisi samo od njega. Čitanje je radilo unapred ono što niko još nije mogao da upotrebi, pa njegovo čekanje ništa ne košta.</p>
        <p>To važi kad svaka slika u jednom koraku traje isto. Test prolazi kroz sve kombinacije trajanja od 1 do 4, do 12 slika i do 4 mesta: kraj je svaki put isti kao bez granice.</p>`],
      ["Koliko mesta", `
        <p>Mesta služe da ublaže <b>neravnomernost</b>. Ako je jedna slika ogromna, pa smanjivanje zastane, zaliha pre i posle njega drži ostale zaposlenim. U testu <code>small_bound_can_cost_time</code> prva slika se smanjuje 10 sekundi, a poslednja toliko čita: sa jednim mestom kraj je u 25. sekundi, a sa četiri u 17, kao i bez granice.</p>
        <p>Gornju granicu daje memorija. U svakoj cevi je najviše <code>room</code> slika, a uz to svaki korak drži po jednu: ukupno 2 · <code>room</code> + 3. Sa dva mesta to je 7 slika, dakle najviše 504 MB, a stvarno manje, jer su one iza smanjivanja već male. To proverava <code>bounded_memory</code>, na pravim nitima.</p>`],
      ["Zamke", `
        <ul><li><b>Izvor koji ne može da čeka.</b> Disk čeka, kamera ne. Tada treba odlučiti šta se baca. Slika toga je u tabu „Dublje“.</li>
        <li><b>Krug.</b> Ako poslednji korak vraća nešto prvom kroz ograničenu cev, svi mogu da stoje čekajući mesto jedni kod drugih, i program se ne završi.</li>
        <li><b>Skrivena cev bez granice.</b> Ako filter svoj ulaz prvo pokupi u <code>Vec</code>, granica ispred njega ne znači ništa.</li>
        <li><b>Broj mesta ne ubrzava.</b> Ako je cev stalno puna, spor je korak iza nje, i veća cev samo odloži isti zastoj.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>sync_channel(room)</code> daje <code>SyncSender</code>, drugi tip od <code>Sender</code>. Zato se granica vidi u potpisu: ko dobije <code>SyncSender</code>, zna da <code>send</code> može da čeka. <code>sync_channel(0)</code> je dozvoljen i nema zalihu: predaja se obavi tek kad se pošiljalac i primalac sretnu.</p>
        <p><code>send</code> vraća grešku kad primaoca više nema. Zato filter tada izlazi, umesto da pravi slike koje niko neće uzeti. U testu <code>broken_step_stops_everyone</code> srednji korak padne, čitanje na sledećem <code>send</code> dobije grešku i završi se, a <code>thread::scope</code> prenese paniku pozivaocu.</p>`],
    ],
    frames(input) {
      const p = plan(input, "bounded"), free = plan(input, "unbounded"), { n, d, room } = input, b = p.block;
      let still = false;
      return moments(p, n, [d[0], b?.t ?? 0]).map((t) => {
        const s = p.states[t], held = s.held.findIndex(Boolean), q = Math.max(s.pipe[0].length, s.pipe[1].length);
        if (t === 0) return { t, hl: ["let (raw_in, raw_out) = sync_channel(room);"], say: `Sve je isto kao malopre, samo svaka cev ima mesta: ${code(room)}. Prazna mesta su isprekidana.` };
        if (t === p.end) return { t, answer: line(p), hl: ["small_out.into_iter().map(save).collect()"], say: `Kraj u ${code(p.end)}. sekundi, <b>isto kao bez granice</b>. U jednoj cevi je najviše čekalo ${code(p.waiting)}, a bez granice ${code(free.waiting)}.${p.memory < free.memory ? ` U memoriji najviše ${code(p.memory)} umesto ${code(free.memory)}.` : free.waiting <= room ? " Ovde se cev nije ni prelivala, pa granica nije imala posla." : ` U memoriji je ukupno isto, ${code(p.memory)}: ovako kratak folder skoro ceo stane u dve cevi.`}` };
        if (b && t === b.t) return { t, hl: ["if to.send(f(item)).is_err() {", "room: usize,"], say: `Korak „${NAME[b.j]}“ je završio sliku ${code(b.i)}, ali u cevi nema mesta. Drži je u rukama i <b>stoji</b>. To je povratni pritisak: spor korak je upravo usporio brzog.` };
        if (t === d[0]) return { t, hl: ["if raw_in.send(read(file)).is_err() {"], say: `Slika ${code(1)} je predata. U cevi ima mesta, pa <code>send</code> prolazi odmah i čitanje nastavlja.` };
        const stuck = held >= 0 && !still;
        still ||= held >= 0;
        return { t, hl: ["for item in from {"], say: `Sačuvano: ${code(s.out)}. ${stuck ? `Čim sledeći korak uzme sliku, oslobodi se <b>jedno</b> mesto, i onaj pre njega napravi tačno jednu novu.` : held >= 0 ? `Tempo sada diktira najsporiji korak. U memoriji je ${code(s.memory)}, i do kraja neće preći ${code(p.memory)}.` : q ? `U cevi čeka ${code(q)}, a mesta je ${code(room)}.` : `Cevi su prazne: ovde nema ko koga da čeka.`}` };
      });
    },
    draw: (f, input) => pipeline(plan(input, "bounded"), f, input, "bounded"),
  };

  const compare = {
    verdictTitle: "Izabrano: ograničena cev",
    verdict: () => `<p>Ima vreme druge verzije i memoriju bliže prvoj. Od cevi bez granice razlikuje se u nekoliko redova: <code>sync_channel(room)</code> umesto <code>channel()</code>, i tip pošiljaoca.</p>
      <ul><li><b>Gde izabrano gubi:</b> od jedne niti u jednostavnosti i memoriji. Ako ukupno trajanje nikome ne smeta, lanac iteratora je jedan red i nema šta da se podešava.</li>
      <li><b>I gde još:</b> kad trajanja skaču, premalo mesta košta vreme. U primeru iz testa 25 sekundi umesto 17.</li>
      <li><b>Kada ne pomaže:</b> kad je jedan korak mnogo sporiji od svih. Tada je ukupno trajanje skoro isto kao u jednoj niti, i vredi podeliti baš taj korak.</li>
      <li><b>Brzina nije merena.</b> Sekunde su iz zadatih trajanja. Predaja slike drugoj niti takođe nešto košta, pa za sasvim kratke korake treba izmeriti pre nego što se uvedu niti.</li></ul>`,
    article: [
      ["Dvanaest slika, koraci 1, 3 i 1 sekunda", `
        <table><thead><tr><th></th><th>jedna nit</th><th>bez granice</th><th>dva mesta</th></tr></thead><tbody>
        <tr><td>kraj</td><td><b>60 s</b></td><td>38 s</td><td>38 s</td></tr>
        <tr><td>najviše čeka u cevi</td><td>nema cevi</td><td><b>8</b></td><td>2</td></tr>
        <tr><td>isto, za 1000 slika</td><td>nema cevi</td><td><b>666</b></td><td>2</td></tr></tbody></table>
        <p>Prva dva reda proverava <code>page_example</code>. Treći je isti račun: dok se pročita 1000 slika, prođe 1000 sekundi, a smanjivanje ih je preuzelo 334.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>jedna nit</th><th>bez granice</th><th>ograničena</th></tr></thead><tbody>
        <tr><td>nov korak, žig na slici</td><td>još jedan <code>map</code></td><td>cev i nit</td><td>cev i nit</td></tr>
        <tr><td>veći folder</td><td>samo duže traje</td><td>ponestane memorije</td><td>samo duže traje</td></tr>
        <tr><td>slike stižu sa mreže, bez kraja</td><td>radi, sporo</td><td>red raste bez kraja</td><td>pošiljalac uspori</td></tr>
        <tr><td>smanjivanje na dva jezgra</td><td>ne može samo ono</td><td>još jedna nit</td><td>još jedna nit</td></tr>
        <tr><td>prekini na prvoj grešci</td><td><code>collect</code> u <code>Result</code></td><td>pročitano se baca</td><td>baca se najviše nekoliko</td></tr></tbody></table>`],
      ["Isto to u komandnoj liniji", `
        <p><code>cat dnevnik | grep greška | sort</code> su tri programa koji ne znaju jedan za drugog, a cev između njih je ograničena. Na Linuxu podrazumevano prima 65.536 bajtova, i pisanje u punu cev čeka dok neko ne pročita (<a href="https://man7.org/linux/man-pages/man7/pipe.7.html" target="_blank" rel="noopener">pipe(7)</a>). Zato se kroz nju može pustiti i fajl veći od memorije.</p>
        <p>Izuzetak je korak koji mora da vidi sve pre nego što išta izbaci, kao <code>sort</code>. Takav filter prekida tok, i cev ispred njega ne ograničava ono što on sam čuva.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Deljenje po slikama.</b> Svaka nit radi ceo lanac nad svojim delom foldera. Kad su svi koraci računanje, to je obično prostije i bolje raspoređeno. Cevi se isplate kad koraci čekaju različite stvari: disk, procesor, mrežu.</li>
        <li><b>Koraci kao zasebni programi.</b> Isti oblik, a između su redovi poruka na mreži. Svaki korak se tada pušta i popravlja za sebe, a poruka može da stigne dvaput, pa treba <a href="../idempotency/index.html">Idempotency</a>.</li>
        <li><b>Asinhroni kanali.</b> I tamo postoje ograničeni i neograničeni, i izbor je isti. Razlika je što čeka zadatak, a ne nit.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Izvor, filteri, cevi, izlaz", height: 210,
    frames: () => [
      { on: ["s", "k"], w: [], say: "<b>Izvor</b> i <b>izlaz</b> dodiruju svet: folder na jednom kraju, disk na drugom." },
      { on: ["a"], w: [], say: "<b>Filter</b> dobije jednu stvar i preda jednu stvar. Ne zna ko je pre njega ni ko je posle." },
      { on: [], w: [0, 1], say: "<b>Cev</b> je jedino što dva koraka dele. Ona određuje tip onoga što prolazi, i koliko može da čeka." },
      { on: ["a", "b"], w: [0, 1, 2], more: true, say: "Nov korak se ubaci između dva postojeća. Ni jedan ni drugi se ne menjaju; menja se samo mesto na kome se cevi spajaju." },
    ],
    draw(f) {
      const list = f.more ? [["s", "čitaj", "izvor"], ["a", "smanji", "filter"], ["b", "žig", "nov filter"], ["k", "sačuvaj", "izlaz"]] : [["s", "čitaj", "izvor"], ["a", "smanji", "filter"], ["k", "sačuvaj", "izlaz"]];
      const gap = f.more ? 200 : 290, at = (i) => ({ x: 20 + i * gap, y: 70, w: 130, h: 60 });
      return list.flatMap(([k, t, l], i) => [...box(k, at(i), t, { lines: [l], state: f.on.includes(k) ? "active" : "idle" }), ...(i ? wire(`w${i}`, at(i - 1), at(i), { label: f.more ? (i === 1 ? "S" : "T") : i === 1 ? "S" : "T", state: f.w.includes(i - 1) ? "active" : "idle" }) : [])]);
    },
  };
  const camera = {
    label: "Kad izvor ne može da čeka", height: 230,
    frames: () => [
      { q: [1, 2, 3], say: "Kamera daje sliku svakih nekoliko milisekundi, stala obrada ili ne. Cev ima tri mesta, i sva su puna." },
      { q: [1, 2, 3], next: 4, how: "send: čekaj", bad: true, say: "<code>send</code> bi zaustavio nit koja čita kameru. Sledeće slike tada nema ko da preuzme, i ne zna se koliko ih je propalo." },
      { q: [1, 2, 3], next: 4, how: "baci novu", lost: 4, say: "<code>try_send</code> ne čeka: vrati <code>Full</code> i samu sliku. Može da se baci i <b>prebroji</b>. Dobro za dnevnik, gde početak objašnjava kvar." },
      { q: [2, 3, 4], how: "baci najstariju", lost: 1, say: "Za prikaz uživo je bolje obrnuto: zanima nas sada, a ne pre tri sekunde. <code>mpsc</code> to ne ume, pa treba svoj red, na primer kružni." },
    ],
    draw(f) {
      const m = [...box("c", { x: 20, y: 60, w: 130, h: 60 }, "kamera", { lines: ["ne čeka"], state: f.bad ? "compare" : "active" }), ...box("o", { x: 610, y: 60, w: 130, h: 60 }, "obrada", { lines: ["kasni"], state: "idle" })];
      for (let i = 0; i < 3; i++) m.push(mark.cell(`s${i}`, 398 - i * 64, 58, 60, 64, "", { state: "ghost" }));
      f.q.forEach((id, i) => m.push(mark.cell(`p${id}`, 406 - i * 64, 70, 44, 40, id, { size: 16, state: id === 4 ? "found" : "seen" })));
      m.push(mark.link("in", 153, 90, 264, 90, { arrow: true, state: f.bad ? "compare" : "active" }), mark.link("out", 462, 90, 606, 90, { arrow: true, state: "idle" }), label("cap", 366, 46, "cev, mesta: 3", { anchor: "middle" }));
      if (f.how) m.push(mark.text("h", 20, 186, f.how, { size: 15, cls: "strong" }));
      if (f.next && !f.lost) m.push(mark.cell("p4", 186, 136, 44, 40, 4, { size: 16, state: "compare" }));
      if (f.lost) m.push(mark.cell(`p${f.lost}`, 344, 166, 44, 40, f.lost, { size: 16, state: "compare" }), mark.text("lt", 400, 191, "bačena", { size: 14 }));
      return m;
    },
  };
  const wide = {
    label: "Dve niti na sporom koraku", height: 230,
    frames: () => [
      { a: [1], b: [2], out: [], say: "Smanjivanje je tri puta sporije od ostalih, pa dobija drugu nit. Obe uzimaju iz iste cevi, svaka sledeću slobodnu sliku." },
      { a: [1], b: [3], out: [2], say: "Slika 2 je manja i završi se pre. Druga nit odmah uzima 3. Ubrzanje je tu, ali <b>redosled na izlazu više nije isti</b>." },
      { a: [4], b: [3], out: [2, 1], say: "Ako izlaz sme da bude izmešan, posao je gotov." },
      { a: [4], b: [3], out: [1, 2], sorted: true, say: "Ako ne sme, slika nosi svoj redni broj, a izlaz zadrži one koje su stigle prerano. I to zadržavanje je red, pa i on treba da ima granicu." },
    ],
    draw(f) {
      const A = { x: 300, y: 20, w: 150, h: 60 }, B = { x: 300, y: 130, w: 150, h: 60 }, R = { x: 20, y: 75, w: 130, h: 60 }, O = { x: 590, y: 60, w: 150, h: 90 };
      const m = [...box("r", R, "čitaj"), ...box("a", A, "smanji", { lines: [`radi sliku ${f.a[0]}`], state: "active" }), ...box("b", B, "smanji", { lines: [`radi sliku ${f.b[0]}`], state: "active" }), ...wire("ra", R, A), ...wire("rb", R, B), mark.cell("o", O.x, O.y, O.w, O.h, "", { state: f.sorted ? "found" : "idle" }), label("ol", 665, 52, "izlaz", { anchor: "middle" }), ...wire("ao", A, O), ...wire("bo", B, O)];
      f.out.forEach((id, i) => m.push(mark.cell(`p${id}`, 606 + i * 62, 84, 54, 42, id, { size: 16, state: f.out.length > 1 && !f.sorted ? "compare" : "found" })));
      return m;
    },
  };

  LC.start({
    title: "Pipes and filters", group: "Processing", home: "architecture/index.html", strict: true,
    summary: "Obrada kao niz malih koraka: ograničena cev između njih uspori brzog, pa memorija ne raste sa ulazom.",
    input: {
      fields: [{ id: "n", label: "slika", size: 4 }, { id: "d", label: "trajanje koraka", size: 10 }, { id: "room", label: "mesta u cevi", size: 4 }],
      presets: [
        { label: "Sporo smanjivanje", values: { n: "12", d: "1, 3, 1", room: "2" } },
        { label: "Sporo čuvanje", values: { n: "10", d: "1, 1, 4", room: "3" } },
        { label: "Sporo čitanje", values: { n: "8", d: "3, 1, 1", room: "2" } },
        { label: "Sve jednako", values: { n: "8", d: "2, 2, 2", room: "1" } },
        { label: "Dve slike", values: { n: "2", d: "1, 2, 1", room: "1" } },
      ],
      parse({ n, d, room }) {
        const list = d.split(/[\s,]+/).filter(Boolean).map(Number), whole = (t) => (/^\d{1,2}$/.test(t.trim()) ? +t : NaN);
        if (!(whole(n) >= 2 && whole(n) <= 12)) throw new Error("Slika može biti od 2 do 12.");
        if (list.length !== 3 || list.some((x) => !Number.isInteger(x) || x < 1 || x > 4)) throw new Error("Trajanja su tri cela broja od 1 do 4, na primer 1, 3, 1.");
        if (!(whole(room) >= 1 && whole(room) <= 4)) throw new Error("Mesta u cevi može biti od 1 do 4.");
        return { n: whole(n), d: list, room: whole(room) };
      },
      random: (rnd) => ({ n: 2 + Math.floor(rnd() * 11), d: [0, 0, 0].map(() => 1 + Math.floor(rnd() * 4)), room: 1 + Math.floor(rnd() * 4) }),
      // Nezavisan račun: sekunda po sekunda, sa pravim redovima, umesto formule za trenutke.
      valid({ n, d, room }, answer, scene) {
        const one = n * (d[0] + d[1] + d[2]);
        if (scene.id === "jedna-nit") return answer === `kraj ${one} s, najviše čeka 0`;
        const cap = scene.id === "ogranicena" ? room : Infinity, left = [0, 0, 0], busy = [false, false, false], pipe = [0, 0];
        let files = n, out = 0, most = 0, t = 0;
        for (; out < n; t++) {
          for (let j = 0; j < 3; j++) if (busy[j]) left[j]--;
          for (let moved = true; moved;) {
            moved = false;
            for (let j = 2; j >= 0; j--) {
              if (busy[j] && left[j] <= 0 && (j === 2 || pipe[j] < cap)) { busy[j] = false; moved = true; if (j === 2) out++; else pipe[j]++; }
              if (!busy[j] && (j ? pipe[j - 1] : files) > 0) { if (j) pipe[j - 1]--; else files--; busy[j] = true; left[j] = d[j]; moved = true; }
            }
          }
          most = Math.max(most, ...pipe);
        }
        return answer === (scene.id === "zadatak" ? `jedna po jedna ${one} s, preklopljeno ${t - 1} s` : `kraj ${t - 1} s, najviše čeka ${most}`);
      },
    },
    scenes: [task, single, unbounded, bounded],
    compare,
    deep: {
      title: "Pipes and filters, dublje",
      figures: { "Struktura": roles, "Rešenje": camera, "Kako se primenjuje": wide },
      article: [
        ["Problem", `
          <p>Obrada ima nekoliko koraka koji traju različito i čekaju različite stvari. Ako su u jednoj petlji, disk stoji dok procesor radi, i obrnuto. Ako se samo razdvoje na niti, brzi zatrpaju spore.</p>`],
        ["Rešenje", `
          <p>Svaki korak je zaseban, a spaja ih cev ograničene veličine. Pun red znači „čekaj“, prazan znači „nema posla“. Iz ta dva pravila ceo niz sam nađe tempo najsporijeg koraka.</p>
          <p>Kad izvor ne može da čeka, granica i dalje mora da postoji. Samo se umesto čekanja bira šta se baca.</p>`],
        ["Analogija", `
          <p>Pranje sudova udvoje. Jedno pere, drugo briše, a između je cedilo za deset tanjira. Kad je cedilo puno, onaj ko pere stane. Bez cedila bi tanjire slagao po podu, i posao ne bi bio gotov ništa ranije, jer se brisanje nije ubrzalo.</p>`],
        ["Struktura", `
          <ul><li><b>Filter</b>: <code>read</code>, <code>shrink</code>, <code>save</code>. Obične funkcije; o nitima i cevima ne znaju ništa, pa se tako i testiraju.</li>
          <li><b>Cev</b>: par <code>SyncSender</code> i <code>Receiver</code>, sa brojem mesta.</li>
          <li><b>Pogon</b>: funkcija <code>filter</code>. Vrti petlju: uzmi, obradi, predaj.</li>
          <li><b>Spoj</b>: <code>run</code>. Jedino mesto koje zna redosled koraka.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Podaci teku u jednom smeru, i svaki korak radi nad jednom stvari.</li>
          <li>Koraci čekaju različite stvari, pa se vredi preklopiti.</li>
          <li>Ulaz je veći od memorije, ili nema kraja.</li></ul>
          <p>Ne primenjuje se kad korak mora da vidi sve, niti kad koraci stalno pitaju jedan drugog. Tada cevi idu u oba smera, i lako nastane krug.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Napiši korake kao obične funkcije i spoji ih iteratorom. Možda je to dovoljno.</li>
          <li>Izmeri koliko koji traje. Bez toga ne znaš ispred kog će se skupljati.</li>
          <li>Stavi cev i nit samo tamo gde se koraci stvarno preklapaju.</li>
          <li>Odmah izaberi granicu: koliko stvari sme da stoji u memoriji, podeljeno sa veličinom jedne.</li>
          <li>Prati popunjenost cevi. Uvek puna: spor je korak iza nje. Uvek prazna: spor je korak pre nje.</li>
          <li>Najsporijem koraku daj još jednu nit, i odluči šta sa redosledom. <code>Receiver</code> ne može da se klonira, pa ga dve niti dele kroz <code>Arc&lt;Mutex&lt;Receiver&gt;&gt;</code>, ili se uzima paket čiji kanal ima više primalaca.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> korak se proverava kao funkcija, bez niti.</li>
          <li><b>Za:</b> najveća memorija je poznata pre pokretanja.</li>
          <li><b>Protiv:</b> greška u trećem koraku stigne kad su prva dva već otišla dalje, pa uz sliku mora da putuje i njeno ime.</li>
          <li><b>Protiv:</b> svi koraci dele isti oblik onoga što prolazi. Kad poslednjem zatreba podatak iz prvog, kroz sve između mora da se pronese.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../../rust_patterns/channels/index.html"><b>Channels</b></a>: kako cev radi iznutra, ko je zatvara i kad. Ovde se bira njena veličina.</li>
          <li><a href="../../rust_patterns/iterators/index.html"><b>Iterators</b></a>: isti lanac bez niti, u kome izlaz vuče.</li>
          <li><a href="../../patterns/chain_of_responsibility/index.html"><b>Chain of Responsibility</b></a> liči na crtežu, ali tamo jedna karika obično odgovori umesto ostalih. Ovde svaka stvar prođe kroz sve.</li>
          <li><a href="../events/index.html"><b>Events between modules</b></a>: tamo jedan događaj čita više njih, svako za sebe. Ovde svaku stvar uzme tačno jedan korak.</li>
          <li><a href="../../data_structures/ring_buffer/index.html"><b>Ring buffer</b></a>: prirodan oblik za cev ograničene veličine, i za „baci najstariju“.</li><li><a href="../microkernel/index.html"><b>Microkernel and plugins</b></a>: koraci koje dodaju drugi, kroz isti ugovor.</li><li><a href="../../rust_patterns/graceful_shutdown/index.html"><b>Graceful shutdown</b></a>: lanac niti se gasi od izvora.</li></ul>`],
      ],
    },
  });
})();
