// Meeting Rooms: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const meetings = (n) => `${n} ${plural(n, "sastanak", "sastanka", "sastanaka")}`;
  const MAX_N = 6, MAX_T = 30;

  // ---------- račun ----------
  const span = (m) => `${m.s}–${m.e}`;
  const clash = (a, b) => a.s < b.e && b.s < a.e;
  const byStart = (ms) => [...ms].sort((a, b) => a.s - b.s || a.e - b.e || a.i - b.i);
  const pairsOf = (ms) => ms.flatMap((a, i) => ms.slice(i + 1).map((b) => [a, b]));
  const free = (ms) => !pairsOf(ms).some(([a, b]) => clash(a, b));
  const yes = (v) => (v ? "true" : "false");

  // ---------- crtanje ----------
  const X0 = 100, LANE = 30, TOP = 24, U = (ms) => 620 / Math.max(...ms.map((m) => m.e));
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  /** Sastanci na osi, svaki u svom redu; `order` je redosled odozgo naniže. Iznad ose su trake, ispod vremena. */
  function board(ms, look, { order = ms } = {}) {
    const u = U(ms), base = TOP + ms.length * LANE;
    return [...order.flatMap((m, row) => [label("n" + m.i, 20, TOP + row * LANE + 16, span(m), { size: 13 }), mark.cell("m" + m.i, X0 + m.s * u, TOP + row * LANE, (m.e - m.s) * u, 22, "", { state: look(m) })]), ...axis(ms, base)];
  }
  const axis = (ms, base) => [mark.link("axis", X0 - 4, base + 2, X0 + 624, base + 2, {}), ...[...new Set(ms.flatMap((m) => [m.s, m.e]))].map((t) => mark.text("x" + t, X0 + t * U(ms), base + 18, t, { anchor: "middle", size: 12, cls: "label" }))];
  /** Zajedničko vreme dva sastanka, preko obe trake. */
  const shared = (ms, a, b, order = ms) => { const u = U(ms), rows = [order.indexOf(a), order.indexOf(b)], s = Math.max(a.s, b.s), e = Math.min(a.e, b.e), y = TOP + Math.min(...rows) * LANE - 4; return mark.cell("hit", X0 + s * u, y, (e - s) * u, (Math.abs(rows[0] - rows[1]) + 1) * LANE, "", { over: true, state: "active" }); };
  const below = (ms) => TOP + ms.length * LANE + 28;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kada dva sastanka smetaju jedan drugom", height: 290,
    lead: "Dat je spisak sastanaka, svaki sa početkom i krajem. Može li jedna osoba da stigne na sve? Odgovor je ne čim postoji <b>bilo koji par</b> koji se preklapa.",
    frames({ ms }) {
      const f = [], pairs = pairsOf(ms), apart = pairs.find(([a, b]) => a.e < b.s || b.e < a.s), touch = pairs.find(([a, b]) => a.e === b.s || b.e === a.s), hit = pairs.find(([a, b]) => clash(a, b)), ok = !hit;
      f.push({ say: `Na spisku ${plural(ms.length, "je", "su", "je")} ${meetings(ms.length)}, redom kojim su upisani, a ne po vremenu. ${ms.length > 1 ? `Parova ima ${pairs.length}, i svaki mora da prođe.` : "Jedan sastanak nema sa kim da se sudari."}` });
      if (apart) { const [a, b] = apart[0].s < apart[1].s ? apart : [apart[1], apart[0]]; f.push({ pair: [a, b], note: `${a.e} < ${b.s}`, say: `Dva sastanka ne smetaju jedan drugom samo ako je jedan <b>ceo pre</b> drugog. Ovde se ${span(a)} završi pre nego što ${span(b)} počne.` }); }
      if (touch) { const [a, b] = touch[0].e === touch[1].s ? touch : [touch[1], touch[0]]; f.push({ pair: [a, b], note: `${a.e} = ${b.s}, i to je u redu`, say: `${span(a)} i ${span(b)} se dodiruju u ${b.s}. To nije preklapanje: sa jednog se u tom trenutku izlazi, a na drugi ulazi. Zato je granica „manje ili jednako“, i na njoj se najčešće pogreši.` }); }
      if (hit) { const [a, b] = hit; f.push({ pair: [a, b], hit: true, note: `zajedničko: ${Math.max(a.s, b.s)}–${Math.min(a.e, b.e)}`, say: `${span(a)} i ${span(b)} imaju zajedničko vreme, od ${Math.max(a.s, b.s)} do ${Math.min(a.e, b.e)}. Nijedan nije ceo pre drugog. Jedan ovakav par je dovoljan da odgovor bude ne.` }); }
      f.push({ done: true, answer: ok, say: ok ? `Nijedan par se ne preklapa, pa je odgovor <b>true</b>: može da se stigne na sve.` : `Odgovor je <b>false</b>. Ne pita se koji sastanci smetaju, ni koliko ih je. Koliko bi soba rešilo problem je pitanje sledećeg zadatka, ${problem("0253", "meeting_rooms_2", "", "Meeting Rooms II")}.` });
      return f;
    },
    draw(f, { ms }) {
      const m = board(ms, (x) => (f.pair ? (f.pair.includes(x) ? (f.hit ? "compare" : "found") : "dim") : f.done ? (free(ms) ? "found" : "seen") : "idle"));
      if (f.hit) m.push(shared(ms, ...f.pair));
      if (f.note) m.push(center("note", below(ms) + 24, f.note));
      if (f.done) m.push(center("note", below(ms) + 24, yes(free(ms))));
      return m;
    },
    article: [
      ["Šta se traži", `
        <p>Za ${code("[[0, 30], [5, 10], [15, 20]]")} odgovor je ${code("false")}, jer prvi sastanak traje preko oba ostala. Za ${code("[[7, 10], [2, 4]]")} je ${code("true")}: na spisku su obrnutim redom, ali se ne preklapaju.</p>`],
      ["Ključno zapažanje", `
        <p>Uslov za preklapanje se lakše pamti obrnuto. Dva sastanka su razdvojena ako se jedan završi najkasnije kad drugi počne: ${code("a.kraj <= b.početak")} ili ${code("b.kraj <= a.početak")}. Sve ostalo je preklapanje, dakle ${code("a.početak < b.kraj")} i ${code("b.početak < a.kraj")}. Time su pokriveni svi slučajevi: delimično, jedan unutar drugog, i dva ista. Više o tome na stranici ${concept("intervali", "Intervali")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Sastanaka je od 0 do 10.000. Za prazan spisak je odgovor ${code("true")}.</li>
        <li>Vremena su od 0 do 1.000.000, a početak je uvek pre kraja, pa sastanaka bez trajanja nema.</li>
        <li>Redosled na spisku nije uređen.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Dodir.</b> 5–10 i 10–15 mogu oba.</li>
        <li><b>Poređenje samo suseda na spisku.</b> Bez uređivanja susedi na spisku nemaju veze sa vremenom. U početnom primeru se nijedna dva susedna na spisku ne preklapaju, a odgovor je ipak ${code("false")}.</li>
        <li><b>Jedan unutar drugog.</b> Provera „da li početak jednog pada u drugi“ mora da se uradi u oba smera.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Svaki sa svakim", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Pitaj svaki par", height: 290,
    time: "O(n²)", space: "O(1)",
    lead: "Svaki sastanak se uporedi sa svima posle njega na spisku. Čim se nađe par koji se preklapa, posao je gotov.",
    pro: "Ne traži ni red ni memoriju; kad preklapanja ima mnogo, staje posle nekoliko poređenja", con: "Kad je odgovor <code>true</code>, mora da prođe sve parove",
    why: [["Prednost", "Na spisku punom sudara je brže od uređivanja, jer staje na prvom."], ["Mana", "10.000 sastanaka bez preklapanja je oko 50 miliona poređenja."]],
    frames({ ms }) {
      const f = [], total = pairsOf(ms).length; let count = 0;
      f.push({ count, hl: ["for (i, a) in intervals.iter().enumerate() {"], say: `Redom se uzima sastanak a, a sa njim svaki b koji je na spisku posle njega. ${ms.length > 1 ? `Najviše ${total} ${plural(total, "par", "para", "parova")}.` : "Ovde para nema."}` });
      for (const [a, b] of pairsOf(ms)) {
        count++;
        if (clash(a, b)) {
          f.push({ count, a, b, hit: true, hl: ["if a[0] < b[1] && b[0] < a[1] {"], say: `${span(a)} i ${span(b)}: ${a.s} < ${b.e} i ${b.s} < ${a.e}. Oba uslova važe, dakle preklapaju se.` });
          f.push({ count, a, b, done: true, answer: false, hl: ["return false;"], say: `Odgovor je <b>false</b>, posle ${count} od ${total} ${plural(total, "para", "para", "parova")}. ${count === total ? "Baš poslednji par je bio sporan." : "Ostali se ne gledaju, jer ne mogu da promene odgovor."}` });
          return f;
        }
        const first = a.s < b.s ? a : b, second = first === a ? b : a;
        f.push({ count, a, b, hl: ["for b in &intervals[i + 1..] {"], say: `${span(a)} i ${span(b)}: ${first.e === second.s ? `dodir u ${second.s}, pa nije preklapanje.` : `${span(first)} je ceo pre.`}${count === ms.length - 1 && ms.length > 2 ? ` Sa sastankom ${span(a)} je gotovo.` : ""}` });
      }
      f.push({ count, done: true, answer: true, hl: ["pub fn can_attend_meetings(intervals: Vec<Vec<i32>>) -> bool {"], say: `Provereno je ${count} ${plural(count, "par", "para", "parova")} i nijedan se ne preklapa: <b>true</b>.` });
      return f;
    },
    draw(f, { ms }) {
      const m = board(ms, (x) => (f.a && (x === f.a || x === f.b) ? (f.hit || (f.done && f.answer === false) ? "compare" : x === f.a ? "active" : "found") : f.done ? (f.answer ? "found" : "dim") : f.a && x.i < f.a.i ? "seen" : "idle"));
      if (f.hit) m.push(shared(ms, f.a, f.b));
      return [...m, label("c", W / 2, below(ms) + 4, `poređenja: ${f.count}`, { anchor: "middle" }), ...(f.done ? [center("r", below(ms) + 34, yes(f.answer))] : [])];
    },
    article: [
      ["Ideja", `<p>Zadatak kaže „nijedan par“, pa se tačno to i proveri. Par (a, b) i par (b, a) su isto pitanje, zato unutrašnja petlja kreće od sledećeg na spisku, a ne od početka.</p>`],
      ["Zašto je tačno", `<p>Svaki par bude pogledan jednom, a uslov je doslovno definicija preklapanja. Ovo rešenje zato služi i kao uzor za proveru ostalih.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: n · (n − 1) / 2 poređenja kad preklapanja nema. <b>Memorija, O(1)</b>.</p>`],
      ["Kad je ovo ipak brzo", `<p>Ako su sastanci dugi i nasumični, sudar se nađe među prvima. Tada uređivanje celog spiska uradi mnogo više posla nego što treba. Merenje to pokazuje u rasporedu „dugi sastanci“. Najgori slučaj je spisak bez ijednog sudara, a to je baš onaj koji svi žele.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("&intervals[i + 1..]")} je ${concept("isecak", "isečak")} svega posle i. Za poslednji sastanak je prazan, i to je dozvoljeno: početak isečka sme da bude jednak dužini.</li></ul>`],
    ],
  };

  // ---------- 2. kalendar ----------
  const CAL = 34;
  const calendar = {
    id: "kalendar", tab: "2. Uređen kalendar", name: "Uređen kalendar", file: "ordered_set", title: "Nov sastanak pita samo jednog suseda", height: 340,
    time: "O(n log n)", space: "O(n)",
    lead: "Sastanci se upisuju jedan po jedan u kalendar koji je uvek uređen. Dok u njemu nema preklapanja, nov sastanak može da smeta samo onom koji poslednji počinje pre njegovog kraja.",
    pro: "Radi i kad sastanci stižu uživo, i odmah kaže koji je sporan", con: "Uređeno stablo je po sastanku sporije od jednog uređivanja celog spiska",
    why: [["Prednost", "Odgovor postoji posle svakog upisa, a ne tek na kraju."], ["Mana", "Kad je ceo spisak već tu, plaća se nešto što nije potrebno."]],
    frames({ ms }) {
      const f = [], cal = [];
      f.push({ cal: [], hl: ["let mut calendar: BTreeSet<(i32, i32)> = BTreeSet::new();"], say: `Kalendar je prazan. Pravilo koje će stalno da važi: u njemu se nikoja dva ne preklapaju.` });
      for (const m of ms) {
        const before = byStart(cal).filter((x) => x.s < m.e).at(-1);
        if (before && before.e > m.s) {
          f.push({ cal: [...cal], now: m, before, hit: true, hl: ["if before.is_some_and(|&(_, busy_until)| busy_until > start) {"], say: `${span(m)}: poslednji koji počinje pre ${m.e} je ${span(before)}. On traje do ${before.e}, a nov počinje već u ${m.s}. Preklapaju se.` });
          f.push({ cal: [...cal], now: m, before, done: true, answer: false, hl: ["return false;"], say: `Odgovor je <b>false</b>. Tačno se zna koji je sastanak sporan i sa kim, a ${ms.length - cal.length - 1 ? `${meetings(ms.length - cal.length - 1)} sa kraja spiska nije ni pogledano.` : "to je bio poslednji sa spiska."}` });
          return f;
        }
        cal.push(m);
        f.push({ cal: [...cal], now: m, before, hl: [before ? "let before = calendar.range(..(end, 0)).next_back();" : "calendar.insert((start, end));"], say: before ? `${span(m)}: poslednji koji počinje pre ${m.e} je ${span(before)}. Završava se u ${before.e}${before.e === m.s ? ", tačno kad nov počinje" : ""}, pa ne smeta. ${cal.some((x) => x.s < before.s) ? "Oni pre njega su gotovi još ranije." : "Upisuje se."}` : `${span(m)}: ${cal.length === 1 ? "kalendar je prazan" : `niko upisan ne počinje pre ${m.e}`}, pa nema sa kim da se sudari. Upisuje se.` });
      }
      f.push({ cal: [...cal], done: true, answer: true, hl: ["for meeting in &intervals {"], say: `Svi su upisani bez sudara: <b>true</b>. Usput je nastao i ceo raspored, uređen po vremenu.` });
      return f;
    },
    draw(f, { ms }) {
      const u = U(ms), m = board(ms, (x) => (x === f.now ? (f.hit || f.answer === false ? "compare" : "active") : f.cal.includes(x) ? "dim" : "idle")), y = below(ms) + 22;
      m.push(label("cl", 20, y + 17, "kalendar", { size: 13 }), mark.link("calaxis", X0 - 4, y + 28, X0 + 624, y + 28, {}), ...f.cal.map((x) => mark.cell("c" + x.i, X0 + x.s * u, y, (x.e - x.s) * u, 24, "", { state: f.done && f.answer ? "found" : x === f.before ? "compare" : x === f.now ? "active" : "seen" })));
      return [...m, center("r", y + 28 + CAL, f.done ? yes(f.answer) : f.now ? (f.before ? `poslednji pre ${f.now.e}: ${span(f.before)}` : `pre ${f.now.e} ne počinje niko`) : "prazan", f.done ? {} : { cls: "label", size: 14 })];
    },
    article: [
      ["Ideja", `<p>Ovo je način na koji radi pravi program za zakazivanje: raspored postoji, stiže nov termin, i treba odmah reći može li. Umesto da se nov poredi sa svima, iskoristi se to što su upisani već razdvojeni.</p>`],
      ["Zašto je dovoljan jedan sused", `
        <p>Ko počinje u trenutku kraja novog sastanka ili kasnije, ne može da mu smeta. Među ostalima je ${code("before")} onaj koji počinje poslednji. Pošto se upisani ne preklapaju, on se i <b>završava</b> poslednji. Ako on ne traje preko početka novog, ne traje niko.</p>
        <p>Kad preklapanja u kalendaru ne bi bila zabranjena, to ne bi važilo: jedan dugačak i davno započet bi mogao da se provuče.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: za svaki sastanak jedno traženje i jedan upis u ${concept("btreeset", "BTreeSet")}. <b>Memorija, O(n)</b>. Kad sudar postoji, staje na prvom sastanku koji smeta.</p>`],
      ["Zamka: granica traženja", `<p>Opseg ${code("..(end, 0)")} obuhvata sve parove koji su manji od ${code("(end, 0)")}. Parovi se porede prvo po početku, a svaki kraj je veći od 0, pa su to tačno oni čiji je početak manji od ${code("end")}. Sa ${code("..=")} ili sa većim drugim brojem bi ušao i sastanak koji počinje tačno u ${code("end")}, i on bi pogrešno bio proglašen za sudar.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("range")} daje iterator koji može da se čita i sa kraja, pa je ${code("next_back()")} najveći element opsega, bez prolaska kroz ostale.</li>
        <li>${concept("is-some-and-i-is-none-or", "is_some_and")} pokriva i slučaj kad takvog nema: tada je odgovor ${code("false")}.</li></ul>`],
    ],
  };

  // ---------- 3. osa ----------
  const timeline = {
    id: "osa", tab: "3. Vreme kao niz", name: "Vreme kao niz polja", file: "timeline", technique: ["Direct addressing"], title: "Zauzmi svoja polja, ako su slobodna", height: 340,
    time: "O(n + h)", space: "O(h)",
    lead: "Za svaki deo vremena postoji jedno polje: slobodno ili zauzeto. Sastanak pogleda svoja polja, i ako su sva slobodna, zauzme ih.",
    pro: "Bez uređivanja; kad je osa kratka, najbrže za veći broj sastanaka", con: "Vreme i memorija zavise od veličine brojeva: za jedan sastanak u 999.999 treba milion polja",
    why: [["Prednost", "Za raspored u minutima jednog dana je osa duga samo 1.440."], ["Mana", "Za vreme u sekundama ili milisekundama ne dolazi u obzir."]],
    frames({ ms }) {
      const f = [], last = Math.max(...ms.map((m) => m.e)), busy = Array(last).fill(false); let used = 0;
      f.push({ busy: [...busy], hl: ["let mut busy = vec![false; last as usize];"], say: `Najkasniji kraj je ${last}, pa niz ima ${last} ${plural(last, "polje", "polja", "polja")}. Polje t je deo vremena od t do t + 1. Sva su slobodna.` });
      let told = false;
      for (const m of ms) {
        const bad = busy.findIndex((v, t) => v && t >= m.s && t < m.e);
        if (bad >= 0) {
          f.push({ busy: [...busy], now: m, bad, hl: ["if slots.contains(&true) {"], say: `${span(m)}: polje ${bad} je već zauzeto. Neko u to vreme ima sastanak.` });
          f.push({ busy: [...busy], now: m, bad, done: true, answer: false, hl: ["return false;"], say: `Odgovor je <b>false</b>. Zauzetih polja je do sada ${used}. Nikad ih ne može biti više od ${last}, jer bi se pre toga neko polje tražilo dvaput. Zato petlja ne uradi više od h upisa, ma koliko sastanaka bilo.` });
          return f;
        }
        for (let t = m.s; t < m.e; t++) busy[t] = true; used += m.e - m.s;
        f.push({ busy: [...busy], now: m, hl: ["slots.fill(true);"], say: `${span(m)}: ${m.e - m.s === 1 ? `polje ${m.s} je slobodno` : `polja od ${m.s} do ${m.e - 1} su slobodna`}, pa se ${m.e - m.s === 1 ? "zauzima" : "zauzimaju"}.${told ? "" : ` Polje ${m.e} ne pripada ovom sastanku: tada je već gotov.`}` }); told = true;
      }
      f.push({ busy: [...busy], done: true, answer: true, hl: ["for meeting in &intervals {"], say: `Svako je dobio svoja polja: <b>true</b>. Zauzeto je ${used} od ${last}, tačno koliko svi sastanci traju zajedno.` });
      return f;
    },
    draw(f, { ms }) {
      const u = U(ms), y = below(ms) + 22, w = Math.max(...ms.map((m) => m.e));
      const m = board(ms, (x) => (x === f.now ? (f.bad != null ? "compare" : "active") : f.now && x.i < f.now.i ? "dim" : f.done ? "seen" : "idle"));
      m.push(label("bl", 20, y + 17, "busy", { size: 13 }), ...f.busy.map((v, t) => mark.cell("b" + t, X0 + t * u + 1, y, u - 2, 24, "", { state: t === f.bad ? "compare" : f.now && t >= f.now.s && t < f.now.e && f.bad == null ? "active" : v ? (f.done && f.answer ? "found" : "seen") : "ghost" })));
      return [...m, center("r", y + 28 + CAL, f.done ? yes(f.answer) : `zauzeto: ${f.busy.filter(Boolean).length} od ${w}`, f.done ? {} : { cls: "label", size: 14 })];
    },
    article: [
      ["Ideja", `<p>Trenutak je mali ceo broj, pa može da bude indeks u nizu. To je ${concept("direktno-adresiranje", "direktno adresiranje")}: umesto da se sastanci porede među sobom, svaki se poredi sa vremenom koje traži.</p>`],
      ["Zašto je tačno", `<p>Dva sastanka se preklapaju tačno kad imaju bar jedno zajedničko polje. Prvi ga zauzme, a drugi ga nađe zauzetog. Kod dodira nema zajedničkog polja, jer sastanak ne uzima polje svog kraja.</p>`],
      ["Zašto nije O(n · h)", `<p>Jedan sastanak može da traži mnogo polja, pa izgleda kao da se množi. Ali uspešno zauzeta polja se nikad ne ponavljaju, i ima ih najviše h. Jedino poslednji, neuspešan sastanak može da pregleda polja koja nije zauzeo. Zato je ukupno O(n + h).</p>`],
      ["Kada vredi", `<p>Vredi kad je osa kratka u odnosu na broj sastanaka. Sa vremenom do 1.000.000 samo pravljenje niza od milion bajtova traje duže nego uređivanje hiljadu sastanaka. U merenju se to vidi iz razlike između dva rasporeda: isti broj sastanaka, a osa kratka ili duga.</p>`],
      ["Veza sa sledećim zadatkom", `<p>Ako se u polje umesto „zauzeto“ upiše broj, dobija se koliko sastanaka tada traje. To je ${problem("0253", "meeting_rooms_2", "promene", "rešenje sa promenama na osi")} za broj soba, a umesto svakog polja se tamo menjaju samo dva po sastanku.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("&mut busy[a..b]")} je isečak baš tih polja. ${code("contains")} ga pregleda, a ${concept("fill", "fill")} popuni, bez petlje i bez provere indeksa za svako polje.</li>
        <li>${code("max()")} nad praznim spiskom je ${code("None")}, pa ${code("unwrap_or(0)")} daje prazan niz.</li></ul>`],
    ],
  };

  // ---------- 4. uredi pa susedi ----------
  const sorted = {
    id: "susedi", tab: "4. Uredi, pa susedi", name: "Uredi po početku, pa susedi", file: "sort_neighbors", best: true, technique: ["Sorting"], title: "Od svih parova ostane n − 1", height: 290,
    time: "O(n log n)", space: "O(n)",
    lead: "Kad se sastanci poređaju po početku, dovoljno je pogledati susede. Ako se ne preklapaju nikoja dva susedna, ne preklapaju se nikoja dva uopšte.",
    pro: "Ne zavisi od veličine brojeva, i ima najbolji najgori slučaj", con: "Uredi ceo spisak i kad bi sudar mogao da se vidi odmah",
    why: [["Zašto ovo", "Najmanje vreme kad preklapanja nema, a tada svako rešenje mora da pregleda sve."], ["Kada ne", "Kad sastanci stižu jedan po jedan: tada kalendar."]],
    frames({ ms }) {
      const f = [], order = byStart(ms), n = ms.length;
      f.push({ order: ms, title: "kako su na spisku", hl: ["let pairs = intervals.iter().map(|m| (m[0], m[1]));"], say: `Ovako su sastanci upisani. ${n > 1 ? "Sused na spisku ovde ne znači ništa: može da bude i sa drugog kraja dana." : "Samo je jedan."}` });
      f.push({ order, title: "uređeno po početku", hl: ["meetings.sort_unstable_by_key(|meeting| meeting.0);"], say: n > 1 ? `Uređeni su po početku: ${order.map(span).join(", ")}. Sada je sused na spisku i sused u vremenu.` : "Nema šta da se uređuje." });
      for (let j = 0; j + 1 < n; j++) {
        const a = order[j], b = order[j + 1];
        if (a.e > b.s) {
          f.push({ order, a, b, hit: true, title: `${a.e} > ${b.s}`, hl: ["meetings.windows(2).all(|pair| pair[0].1 <= pair[1].0)"], say: `${span(a)} traje do ${a.e}, a ${span(b)} počinje već u ${b.s}. Preklapaju se, i ${code("all")} tu staje.` });
          f.push({ order, a, b, done: true, answer: false, title: "false", hl: ["pub fn can_attend_meetings(intervals: Vec<Vec<i32>>) -> bool {"], say: `Odgovor je <b>false</b>, posle ${j + 1} ${plural(j + 1, "poređenja", "poređenja", "poređenja")} suseda. Svih parova ima ${n * (n - 1) / 2}, a susednih samo ${n - 1}.` });
          return f;
        }
        f.push({ order, a, b, title: `${a.e} ≤ ${b.s}`, hl: ["meetings.windows(2).all(|pair| pair[0].1 <= pair[1].0)"], say: `${span(a)} i ${span(b)}: ${a.e === b.s ? `dodir u ${b.s}, dozvoljeno je i jednako.` : `gotov je u ${a.e}, a sledeći počinje u ${b.s}.`}${j === 0 && n > 2 ? ` Time je ${span(a)} proveren i prema svima ostalima, jer oni počinju još kasnije.` : ""}` });
      }
      f.push({ order, done: true, answer: true, title: "true", hl: ["pub fn can_attend_meetings(intervals: Vec<Vec<i32>>) -> bool {"], say: n > 1 ? `Svaki se završi pre nego što sledeći počne: <b>true</b>. ${plural(n - 1, "Bilo je dovoljno", "Bila su dovoljna", "Bilo je dovoljno")} ${n - 1} ${plural(n - 1, "poređenje", "poređenja", "poređenja")}, a svih parova ima ${n * (n - 1) / 2}.` : `Jedan sastanak nema suseda, pa je odgovor <b>true</b>.` });
      return f;
    },
    draw(f, { ms }) {
      const bad = f.hit || (f.done && !f.answer), m = board(ms, (x) => (x === f.a || x === f.b ? (bad ? "compare" : x === f.a ? "active" : "found") : f.done ? (f.answer ? "found" : "dim") : f.a && f.order.indexOf(x) < f.order.indexOf(f.a) ? "seen" : "idle"), { order: f.order });
      if (f.hit) m.push(shared(ms, f.a, f.b, f.order));
      return [...m, center("r", below(ms) + 24, f.title, f.a || f.done ? {} : { cls: "label", size: 14 })];
    },
    article: [
      ["Ideja", `<p>Poređenje svakog sa svakim troši vreme na parove koji su očigledno daleko jedan od drugog. ${concept("sortiranje", "Uređivanje")} po početku takve razdvoji, a one koji bi mogli da smetaju dovede jedne do drugih.</p>`],
      ["Zašto su dovoljni susedi", `
        <p>Neka su uređeni sastanci A, B, C i neka se A završi najkasnije kad B počne. C počinje kad i B ili kasnije, pa se A završava i pre početka C. Isto važi za sve posle njega. Ako dakle nijedan par suseda ne smeta, ne smeta nijedan par.</p>
        <p>Obrnuto je očigledno: ako dva suseda smetaju, odgovor je već ${code("false")}. Ne tvrdi se da će svaki sudar biti između suseda, nego da će, <b>ako sudara ima, bar jedan biti</b>.</p>`],
      ["Zašto po početku", `<p>Može i po kraju, sa istim dokazom okrenutim unazad. Ono što ne može je da se počeci i krajevi urede odvojeno, a da se posle čita ko sa kim: parovi su tada izgubljeni. Zanimljivo je da i to daje tačan odgovor na pitanje „da ili ne“, a čak i na pitanje „koliko najviše“. To koristi ${problem("0253", "meeting_rooms_2", "dva_niza", "izabrano rešenje zadatka 253")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b> za uređivanje i O(n) za prolaz. <b>Memorija, O(n)</b> za spisak parova. Može i bez njega, da se urede sami mali nizovi iz ulaza; vidi „Zašto parovi“ u poređenju.</p>`],
      ["Zamke", `
        <ul><li><b>Strogo manje.</b> Sa ${code("<")} umesto ${code("<=")} bi svaki dodir bio sudar.</li>
        <li><b>Isti početak.</b> Redosled dva takva sastanka nije određen, ali nije ni bitan: oba traju bar trenutak, pa se sigurno preklapaju, kako god stali.</li>
        <li><b>Dužina n − 1.</b> Petlja napisana sa ${code("0..n - 1")} za prazan spisak oduzima od nule i prekida program. ${concept("windows", "windows(2)")} za manje od dva elementa samo ne da ništa.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("sort-unstable-by-key", "sort_unstable_by_key")} poredi samo početak, jedan broj. ${code("sort_unstable()")} bi poredio cele parove, i to je u probnom merenju za veći broj sastanaka bilo sporije.</li>
        <li>${concept("any-i-all", "all")} nad praznim iteratorom daje ${code("true")}, a to je i tačan odgovor za nula ili jedan sastanak.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 252, title: "Meeting Rooms", difficulty: "Lako", url: "https://leetcode.com/problems/meeting-rooms/",
    meta: {
      date: "2026-12-22",
      card: "najvece-istovremeno",
      summary: "Preklapaju li se ikoja dva sastanka, odnosno može li jedna osoba da stigne na sve.",
      topics: ["Array", "Intervals", "Sorting"],
      techniques: ["Brute force", "Direct addressing", "Sorting"],
      structures: ["BTreeSet", "Vec"],
      rust: ["any and all", "fill", "is_some_and and is_none_or", "sort_unstable_by_key", "windows"],
    },
    input: {
      fields: [{ id: "m", label: "sastanci (početak kraj; …)", size: 44 }],
      presets: [
        { label: "Sudar koji se na spisku ne vidi", values: { m: "14 18; 4 7; 9 12; 1 4; 17 21" } },
        { label: "Dodiri, može na sve", values: { m: "9 12; 4 7; 12 16; 1 4" } },
        { label: "LeetCode 1", values: { m: "0 30; 5 10; 15 20" } },
        { label: "LeetCode 2", values: { m: "7 10; 2 4" } },
        { label: "Kratak unutar dugog", values: { m: "1 14; 16 20; 5 6" } },
        { label: "Jedan sastanak", values: { m: "3 8" } },
      ],
      parse(q) {
        const rows = q.m.replace(/\]\s*,?\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((t) => t.trim()).filter(Boolean);
        if (!rows.length || rows.length > MAX_N) throw new Error(`sastanci: za prikaz treba od 1 do ${MAX_N}.`);
        return { ms: rows.map((t, i) => {
          const p = t.split(/[\s,–-]+/);
          if (p.length !== 2 || p.some((x) => !/^\d{1,2}$/.test(x))) throw new Error(`sastanci: „${t}“ treba da bude dva cela broja, početak i kraj.`);
          const [s, e] = p.map(Number);
          if (s >= e || e > MAX_T) throw new Error(`sastanci: kod „${t}“ početak mora da bude pre kraja, a kraj najviše ${MAX_T}.`);
          return { i, s, e };
        }) };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), n = 1 + r(MAX_N);
        if (r(2)) return { ms: Array.from({ length: n }, (_, i) => { const s = r(MAX_T - 1); return { i, s, e: s + 1 + r(Math.min(8, MAX_T - s)) }; }) };
        // Bez preklapanja: 2n mesta na osi, susedna smeju da se poklope kod dodira.
        const out = []; let at = r(3);
        for (let i = 0; i < n && at < MAX_T; i++) { const e = Math.min(MAX_T, at + 1 + r(4)); out.push({ s: at, e, key: rnd() }); at = e + r(3); }
        return { ms: out.sort((a, b) => a.key - b.key).map(({ s, e }, i) => ({ i, s, e })) };
      },
      /** Nezavisno od scena: nijedan deo vremena ne traži više od jednog sastanka. */
      valid: ({ ms }, ans) => ans === Array.from({ length: MAX_T }, (_, t) => ms.filter((m) => m.s <= t && t < m.e).length).every((c) => c <= 1),
    },
    scenes: [task, brute, calendar, timeline, sorted],
    compare: {
      nLabel: "broj sastanaka",
      layouts: [["free", "bez preklapanja, vreme do 1.000.000"], ["tight", "bez preklapanja, kratka osa (10 · n)"], ["ordered", "bez preklapanja, već uređeni"], ["clash", "dugi sastanci, sudar odmah"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija druge sastanke. U vreme ulazi i oslobađanje ulaznog spiska, jednako za sva rešenja.",
      verdictTitle: "Izabrano: uredi po početku, pa susedi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 10000, a = at("free", N), s = at("free", 1000), d = at("tight", N), c = at("clash", N), o = at("ordered", N);
        const names = { brute_force: "gruba sila", ordered_set: "kalendar", timeline: "osa" }, kinds = { free: "bez preklapanja", tight: "kratka osa", ordered: "već uređeni", clash: "sudar odmah" };
        // Po rešenju i rasporedu jedan red: na kojim veličinama, i gde je razlika najveća.
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).map((k) => [l, k, bench[l].filter((r) => r[k] < r.sort_neighbors * 0.9)])).filter(([, , rs]) => rs.length)
          .map(([l, k, rs]) => { const w = rs.reduce((p, q) => (q[k] / q.sort_neighbors < p[k] / p.sort_neighbors ? q : p)); return `${names[k]}, ${kinds[l]}, za n = ${rs.map((r) => num(r.n)).join(", ")}${rs.length > 1 ? `, a najviše za ${num(w.n)}` : ""}: ${t(w[k])} prema ${t(w.sort_neighbors)}`; });
        return `<p>Ne zavisi od toga koliki su brojevi, i ne postoji raspored koji ga pokvari. Za ${num(N)} izmešanih sastanaka bez preklapanja mu treba ${t(a.sort_neighbors)}, a za već uređene ${t(o.sort_neighbors)}.</p>
        <ul><li><b>Zašto ne gruba sila:</b> bez preklapanja za ${num(N)} sastanaka traje ${t(a.brute_force)}, ${x(a.brute_force, a.sort_neighbors)} puta duže. Kad sudar postoji među prvima, slika je obrnuta: ${t(c.brute_force)} prema ${t(c.sort_neighbors)}.</li>
        <li><b>Zašto ne kalendar:</b> ista složenost, a ${x(a.ordered_set, a.sort_neighbors)} puta sporiji za ${num(N)} sastanaka. Njegova prednost je što radi uživo.</li>
        <li><b>Zašto ne osa:</b> sa vremenom do 1.000.000 za 1.000 sastanaka traje ${t(s.timeline)} prema ${t(s.sort_neighbors)}. Kad je osa kratka, odnos se okrene: za ${num(N)} sastanaka ${t(d.timeline)} prema ${t(d.sort_neighbors)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 %: ${loses.join("; ")}.` : "ni na jednom merenom ulazu za više od 10 %."}</li></ul>
        <p>Rešenja koja staju na prvom sudaru dobijaju samo kad sudara ima. Izabrano je ono koje je najbolje kad ga nema, jer se to ne zna unapred, a gubitak u prvom slučaju je mali naspram dobitka u drugom.</p>`;
      },
      article: [
        ["Kada koje rešenje staje", `
          <table><thead><tr><th>rešenje</th><th>kad sudara nema</th><th>kad ga ima</th><th>šta mora unapred</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>svi parovi</td><td>na prvom spornom paru</td><td>ništa</td></tr>
          <tr><td>kalendar</td><td>n upisa</td><td>na prvom spornom sastanku</td><td>ništa</td></tr>
          <tr><td>osa</td><td>n upisa i cela osa</td><td>na prvom spornom sastanku</td><td>najkasniji kraj</td></tr>
          <tr><td>uredi, pa susedi</td><td>uređivanje i n − 1 poređenje</td><td>isto uređivanje</td><td>ceo spisak</td></tr></tbody></table>`],
        ["Zašto parovi, a ne sami nizovi iz ulaza", `
          <p>Ulaz je ${code("Vec<Vec<i32>>")}: svaki sastanak je zaseban mali niz negde na heap-u. Ako se uređuju oni sami, dodatne memorije nema, ali svako poređenje ide po dve adrese. Zato se brojevi prvo prepišu u parove koji stoje jedan do drugog.</p>
          <p>Mereno je i jedno i drugo (dodatak ${code("sort_in_place")}). Za 10.000 izmešanih sastanaka su parovi jasno brži, a za mali broj, ili kad su već uređeni, razlike nema ili je na strani nizova.</p>`],
        ["Isti podaci, drugo pitanje", `
          <ul><li><b>Preklapaju li se ikoja dva?</b> Ovaj zadatak: uredi, pa susedi.</li>
          <li><b>Koliko ih najviše traje istovremeno?</b> ${problem("0253", "meeting_rooms_2", "", "Meeting Rooms II")}. Ovde je odgovor ${code("true")} tačno kad je tamo najviše jedan.</li>
          <li><b>Kada je zauzeto?</b> ${problem("0056", "merge_intervals", "", "Merge Intervals")}: isto uređivanje, a susedi se spajaju umesto da se prijave.</li>
          <li><b>Koliko najviše sastanaka može da se održi u jednoj sobi?</b> Uređivanje po <b>kraju</b> i ${concept("pohlepni-izbor", "pohlepni izbor")}.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređivanje po kraju.</b> Ista ideja i isto vreme.</li>
          <li><b>Počeci i krajevi u dva niza.</b> Daje tačan odgovor i ovde: sudara nema kad je svaki kraj, po redu, najkasnije u trenutku sledećeg početka po redu. Obrađeno je u zadatku 253, gde je potrebno.</li>
          <li><b>Uređivanje koje staje na sudaru.</b> Sopstveno sortiranje bi moglo da prijavi preklapanje čim uporedi dva takva sastanka. Kod je duži, a dobija samo kad sudara ima.</li></ul>`],
      ],
    },
  });
})();
