// Circuit breaker: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  // Iste vrednosti kao u src/ i u testovima.
  const TIMEOUT = 4, PATIENCE = 6, THRESHOLD = 2, COOLDOWN = 6, EVERY = 2;

  // ---------- račun ----------
  /** Jedan red po porudžbini: kad je stigla, koji su pozivi krenuli i kako su prošli, i stanje prekidača pre i posle. */
  const simulate = (kind, { n, from, to }) => {
    let now = 0, state = { id: "Closed", failures: 0 };
    const rows = [];
    for (let i = 0; i < n; i++) {
      const at = i * EVERY, calls = [];
      now = Math.max(now, at);
      const start = now, before = state;
      const call = () => { const ok = !(now >= from && now < to); calls.push({ t: now, w: ok ? 1 : TIMEOUT, ok }); now += ok ? 1 : TIMEOUT; return ok; };
      let priced = false, asked = state;
      if (kind === "breaker") {
        if (state.id === "Open" && now >= state.until) asked = { id: "HalfOpen" };
        if (asked.id !== "Open") {
          priced = call();
          state = priced ? { id: "Closed", failures: 0 } : asked.id === "Closed" && asked.failures + 1 < THRESHOLD ? { id: "Closed", failures: asked.failures + 1 } : { id: "Open", until: now + COOLDOWN };
        }
      } else {
        priced = call();
        if (!priced && kind === "retry") priced = call();
      }
      rows.push({ i, at, start, done: now, calls, priced, gone: now - at > PATIENCE, before, asked, after: state });
    }
    return rows;
  };
  const count = (rows) => ({ priced: rows.filter((r) => !r.gone && r.priced).length, bare: rows.filter((r) => !r.gone && !r.priced).length, gone: rows.filter((r) => r.gone).length });
  const line = (rows) => { const c = count(rows); return `sa cenom ${c.priced}, bez cene ${c.bare}, otišlo ${c.gone}`; };

  // ---------- tok vremena ----------
  const X = 72, S = 17, T = 40, px = (t) => X + t * S;
  /** Vreme sleva nadesno; gore je kurirska služba, a ispod po jedan red za svaku porudžbinu. */
  const flow = (rows, f, input, top, rh, extra = []) => {
    const { from, to } = input, m = [label("sek", 64, top, "sekunda", { anchor: "end", size: 12 })], sy = top + 8;
    for (let t = 0; t <= T; t += 4) m.push(label(`ax${t}`, px(t), top, t, { anchor: "middle", size: 12 }));
    m.push(label("kur", 64, sy + 14, "kurir", { anchor: "end", size: 12 }));
    [[0, from, "radi"], [from, to, "ne javlja se"], [to, T, "radi"]].forEach(([a, b, t], i) => {
      if (b <= a) return;
      const w = (b - a) * S - 1, s = [t, "ne", ""].find((x) => (x !== "ne" || i === 1) && x.length * 7.2 + 4 <= w);
      m.push(mark.cell(`kr${i}`, px(a), sy, w, 18, s, { size: 12, state: i === 1 ? "compare" : "found" }));
    });
    m.push(...extra);
    const y0 = f.rowsAt;
    for (let i = 0; i < input.n; i++) {
      const r = rows[i], y = y0 + i * rh, h = rh - 3, shown = i < f.k, partial = i === f.k && f.waiting;
      m.push(label(`no${i}`, 64, y + h - 1, i + 1, { anchor: "end", size: 12, cls: i === f.k - 1 || partial ? "strong" : "label" }));
      if (!shown && !partial) { m.push(mark.cell(`in${i}`, px(r.at), y, 5, h, "", { state: "dim" })); continue; }
      if (r.start > r.at) m.push(mark.cell(`wt${i}`, px(r.at), y, (r.start - r.at) * S - 1, h, "", { state: "ghost" }));
      if (partial) { m.push(mark.cell(`pr${i}`, px(r.start), y, 8, h, "", { state: "active" })); continue; }
      r.calls.forEach((c, j) => m.push(mark.cell(`cl${i}_${j}`, px(c.t), y, c.w * S - 1, h, "", { state: c.ok ? "found" : "compare" })));
      if (!r.calls.length) m.push(mark.cell(`cl${i}_0`, px(r.done), y, 8, h, "", { state: "seen" }));
      if (r.gone) m.push(mark.text(`go${i}`, px(r.done) + 5, y + h - 1, "otišao", { size: 12 }));
    }
    const c = count(rows.slice(0, f.k)), by = y0 + input.n * rh + 20;
    m.push(mark.text("sum", X, by, `sa cenom: ${c.priced}   bez cene: ${c.bare}   otišlo: ${c.gone}`, { size: 14, cls: "strong" }));
    m.push(label("leg", 750, by, "isprekidano: čeka na red", { anchor: "end", size: 12 }));
    return m;
  };
  const outage = ({ from, to }) => (to > from ? `Kurirska služba se ne javlja od ${code(from)}. do ${code(to)}. sekunde.` : "Kurirska služba ovaj put radi sve vreme.");
  const waited = (r) => `${r.done - r.at} s`;

  // ---------- 0. zadatak ----------
  const K = 40, KX = 96, kx = (t) => KX + t * K;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tuđ kvar puni naš red", height: 300,
    lead: "Prodavnica za svaku porudžbinu pita kurirsku službu za cenu dostave. Služba ponekad prestane da se javlja. Porudžbina može da prođe i bez cene, ali kupac neće čekati večno.",
    article: [
      ["Šta se tačno traži", `
        <p>Porudžbine stižu svake 2 sekunde, a obrađuje ih jedan radnik, redom. Kad kurirska služba radi, odgovori za 1 sekundu. Kad ne radi, ne kaže „ne“, nego <b>ćuti</b>, pa se posle 4 sekunde odustaje.</p>
        <p>Porudžbina bez cene dostave je i dalje porudžbina: kupcu piše „cenu javljamo naknadno“. Ali ko na odgovor čeka duže od 6 sekundi, odlazi. Izlaz su tri broja: koliko je kupaca dobilo cenu, koliko je prošlo bez nje, i koliko ih je otišlo.</p>`],
      ["Zašto je spor servis gori od ugašenog", `
        <p>Servis koji odmah kaže „ne“ ne zauzima nikoga. Servis koji ćuti drži onoga ko pita. Tako kvar iz tuđe zgrade zauzme radnika u našoj, a sa njim i kupce koji od kurira ne traže ništa posebno.</p>`],
      ["Jedan radnik ili mnogo niti", `
        <p>Ovde je radnik jedan da bi se red video. U serveru ih je, na primer, 50, i račun je isti: svaka nit koja čeka je radnik koji ne radi. Kad sve čekaju, stoje i stranice koje kurira uopšte ne zovu. To je na slici u tabu „Dublje“.</p>`],
      ["Vreme je broj", `
        <p>Sat je <code>u32</code> koji se prosleđuje, pa svako pokretanje daje iste sekunde. Prekidač koji sam čita pravi sat mogao bi da se proveri samo čekanjem.</p>`],
    ],
    frames(input) {
      const lost = simulate("timeout", input).flatMap((r) => r.calls).filter((c) => !c.ok).length, steps = Math.min(4, Math.ceil((input.to - input.from) / TIMEOUT)), f = [];
      f.push({ t: 16, ok: true, say: `Dok kurir radi: porudžbina stiže svake ${code(2)} sekunde, a poziv traje ${code(1)}. Radnik je pola vremena slobodan i niko ne čeka.` });
      f.push({ t: 4, say: `Kurir je zaćutao. Isti poziv sada drži radnika ${code(4)} sekunde, i ne donese ništa. Za to vreme je stigla još jedna porudžbina.` });
      for (let k = 2; k <= steps; k++) f.push({ t: 4 * k, say: `Posle ${code(4 * k)} sekundi: stiglo ${code(2 * k)}, obrađeno ${code(k)}, u redu ${code(k)}. ${k === 2 ? "Red raste jer stiže dvaput brže nego što odlazi." : k === 3 ? `Svaki poziv je doneo <b>isti odgovor</b>: ne javlja se. Prvi je bio vest, a treći više nije.` : "I tako dok se kurir ne vrati."}` });
      f.push({ t: 4 * Math.max(1, steps), wait: true, say: `Ko stigne baš kad je radnik počeo tuđ poziv, čeka njega pa svoj, dakle ${code("4 + 4 = 8")} sekundi. To je više od ${code(PATIENCE)}, pa <b>odlazi</b>. Dovoljan je jedan ispred njega.` });
      f.push({ t: 4 * Math.max(1, steps), wait: true, end: true, answer: `uzalud čekano ${lost * TIMEOUT} s`, say: lost
        ? `${outage(input)} Ako se uvek čeka, uzaludnih poziva je ${code(lost)}, ukupno ${code(lost * TIMEOUT)} s. Tražimo da se posle nekoliko istih odgovora <b>prestane sa pitanjem</b>, a da se ipak primeti kad kurir proradi.`
        : `${outage(input)} Zato uzaludnih poziva ovde nema. Pitanje ostaje: šta kad zaćuti, i ko će tada prestati da pita.` });
      return f;
    },
    draw(f) {
      const m = [label("s", 88, 28, "sekunda", { anchor: "end" })], step = f.ok ? 1 : TIMEOUT, arrived = f.t / EVERY, done = f.ok ? arrived : f.t / TIMEOUT;
      for (let t = 0; t <= 16; t += 2) m.push(label(`t${t}`, kx(t), 28, t, { anchor: "middle" }));
      m.push(label("a", 88, 62, "stiže", { anchor: "end" }), label("b", 88, 112, "radnik", { anchor: "end" }), label("c", 88, 170, "u redu", { anchor: "end" }));
      for (let i = 0; i < arrived; i++) m.push(mark.cell(`a${i}`, kx(i * EVERY), 42, 34, 30, i + 1, { size: 15, state: i < done ? "seen" : "active" }));
      for (let i = 0; i < done; i++) m.push(mark.cell(`b${i}`, kx(i * (f.ok ? EVERY : TIMEOUT)), 92, step * K - 6, 30, f.ok ? i + 1 : `${i + 1}: ćuti`, { size: 14, state: f.ok ? "found" : "compare" }));
      if (arrived === done) m.push(mark.text("none", KX, 170, "niko", { size: 14 }));
      for (let i = done; i < arrived; i++) m.push(mark.cell(`q${i}`, KX + (i - done) * 42, 150, 34, 30, i + 1, { size: 15, state: "compare" }));
      if (f.wait) {
        m.push(label("w", 88, 224, "drugi čeka", { anchor: "end" }), mark.cell("w1", kx(0), 204, 4 * K - 4, 30, "onaj ispred", { size: 14, state: "ghost" }), mark.cell("w2", kx(4), 204, 4 * K - 4, 30, "njegov poziv", { size: 14, state: "compare" }));
        m.push(mark.text("w3", kx(8) + 10, 224, "8 s, a odlazi posle 6", { size: 14, cls: "strong" }));
      }
      if (f.end) m.push(mark.text("e", KX, 276, `poziv se ponavlja, a odgovor je isti`, { size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. samo rok ----------
  const plain = {
    id: "rok", tab: "1. Samo rok", name: "Samo rok", file: "timeout", title: "Čekaj najviše četiri sekunde, svaki put", height: 294,
    lead: "Poziv ima rok, i to je već više nego što mnogi programi imaju. Ali radnik ništa ne pamti: svaka porudžbina iznova otkriva da kurir ne radi.",
    pro: "Jedan red, bez stanja; čim kurir proradi, prvi sledeći poziv uspe", con: "Dok traje kvar, svaki poziv košta pun rok, a red iza njega raste",
    article: [
      ["Zašto rok mora da postoji", `
        <p>Bez roka radnik čeka dok se veza ne prekine, a to može da bude i nikad. Rok pretvara „ne znam“ u „nije uspelo“. Prekidač ga ne zamenjuje: on broji neuspehe, a neuspeh nastaje tek kad rok istekne.</p>`],
      ["Šta rok ne rešava", `
        <p>Rok ograniči <b>jedan</b> poziv. Red pravi njihov zbir. Četiri sekunde po porudžbini, a nova stiže svake dve: posle svakog poziva u redu je jedna više.</p>`],
      ["Može li kraći rok", `
        <p>Može, i treba ga podesiti. Sa rokom od 2 sekunde red ovde ne bi rastao. Ali rok kraći od uobičajenog odgovora odbacuje i dobre odgovore, pa se sam pretvara u kvar. A kad porudžbine stižu svake sekunde, i 2 je previše.</p>`],
      ["Radnik radi i za one koji su otišli", `
        <p>Kupac ode posle 6 sekundi, ali njegova porudžbina je i dalje u redu. Radnik za nju zove kurira, i time odloži sledećeg, koji je možda još tu. Zato gubici traju i <b>posle</b> kvara.</p>`],
    ],
    frames(input) {
      const rows = simulate("timeout", input), f = [{ k: 0, rowsAt: 60, hl: ["pub const TIMEOUT: u32 = 4;"], say: `${outage(input)} Porudžbina: ${code(input.n)}. Svaki red ispod je jedna porudžbina, od trenutka kad je stigla.` }];
      let failed = false;
      rows.forEach((r, i) => {
        const bad = !r.priced;
        f.push({ k: i + 1, rowsAt: 60, hl: [bad ? "*now += TIMEOUT;" : "*now += 1;", "let priced = courier.quote(&mut now).is_some();"], say: bad
          ? `Broj ${code(i + 1)}: ${r.start > r.at ? `radnik je zauzet do ${code(r.start)}. sekunde, pa opet zove i čeka` : "poziv ne dobija odgovor"}. ${r.gone ? `Prošlo je ${code(waited(r))} i kupac je <b>otišao</b>.` : `Kupac dobija odgovor bez cene, posle ${code(waited(r))}.`}${failed ? "" : " Ovo iskustvo se nigde ne pamti."}`
          : `Broj ${code(i + 1)}: kurir odgovara za sekundu. ${r.gone ? `Ali ova porudžbina je čekala na red, pa je prošlo ${code(waited(r))}: kupac je <b>otišao</b>, iako cena postoji.` : `Kupac ima cenu posle ${code(waited(r))}.`}` });
        failed ||= bad;
      });
      const c = count(rows), f0 = f.at(-1);
      f[f.length - 1] = { ...f0, answer: line(rows), say: `${f0.say} Ukupno: ${c.gone ? `otišlo ${code(c.gone)}, a kvar je trajao ${code(input.to - input.from)} s` : `nije otišao niko, bez cene je prošlo ${code(c.bare)}`}.` };
      return f;
    },
    draw: (f, input) => flow(simulate("timeout", input), f, input, 20, 18),
  };

  // ---------- 2. ponovo ----------
  const retry = {
    id: "ponovo", tab: "2. Ponovni pokušaj", name: "Ponovni pokušaj", file: "retry", title: "Nije uspelo, pa probaj odmah još jednom", height: 294,
    lead: "Prva popravka koje se neko seti. Protiv trenutne smetnje je odlična. Protiv kvara koji traje udvostruči baš ono što nas guši.",
    pro: "Kratka smetnja prođe neprimećeno: kupac dobije cenu", con: "Kad kvar traje, svaki poziv košta dvaput, i nama i servisu koji se muči",
    article: [
      ["Kada ovo jeste rešenje", `
        <p>U primeru „Trenutna smetnja“ kurir ćuti samo dve sekunde. Tada drugi pokušaj uspe, svih deset kupaca dobije cenu, i prekidač tu nema šta da popravi. Ponavljanje polazi od pretpostavke da je greška <b>slučajna</b>.</p>`],
      ["Kada odmaže", `
        <p>Kad greška nije slučajna, drugi pokušaj samo potvrdi prvi. Radnik je zauzet 8 sekundi umesto 4, pa za isto vreme obradi upola manje. Na početnom primeru ode 8 kupaca od 10, a sa samim rokom 5.</p>`],
      ["Šta se dešava na drugoj strani", `
        <p>Ako kurir ćuti jer je preopterećen, svi njegovi korisnici koji ponavljaju šalju mu dvostruko više posla baš tada. Zato se između pokušaja pravi pauza koja raste, i uz to malo slučajna, da se svi ne vrate u istom trenutku.</p>`],
      ["Sme li se poziv ponoviti", `
        <p>Pitanje o ceni sme. Naplata ne sme tek tako: prvi poziv je možda uspeo, a izgubio se samo odgovor. O tome je stranica <a href="../idempotency/index.html">Idempotency</a>.</p>`],
      ["Detalji u Rustu", `
        <p><code>(0..ATTEMPTS).any(…)</code> staje na prvom <code>true</code>, pa se drugi poziv uopšte ne napravi ako je prvi uspeo. Zatvorenje <code>ask</code> pozajmljuje sat kao <code>&amp;mut</code>; pozajmica se završi pre nego što <code>push</code> pročita <code>now</code>.</p>`],
    ],
    frames(input) {
      const rows = simulate("retry", input), f = [{ k: 0, rowsAt: 60, hl: ["pub const ATTEMPTS: u32 = 2;"], say: `${outage(input)} Sada svaka porudžbina ima pravo na dva pokušaja.` }];
      let seen = false;
      rows.forEach((r, i) => {
        const two = r.calls.length > 1;
        f.push({ k: i + 1, rowsAt: 60, hl: [two ? "let priced = (0..ATTEMPTS).any(|_| ask());" : "*now += 1;"], say: `Broj ${code(i + 1)}: ${two
          ? r.priced ? `prvi poziv nije uspeo, a drugi jeste. ${r.gone ? "Cena je tu, ali" : "Smetnja je prošla."}` : `oba poziva su ćutala, ${code("4 + 4")} sekunde.${seen ? "" : " Drugi nije saznao ništa što prvi nije znao."}`
          : r.gone ? "prvi poziv uspe, ali se dugo čekalo na red." : "prvi poziv uspe."} ${r.gone ? `${two && r.priced ? "prošlo" : "Prošlo"} je ${code(waited(r))}, pa je kupac <b>otišao</b>.` : `Kupac ima odgovor posle ${code(waited(r))}.`}` });
        seen ||= two && !r.priced;
      });
      const c = count(rows), p = count(simulate("timeout", input)), f0 = f.at(-1);
      f[f.length - 1] = { ...f0, answer: line(rows), say: `${f0.say} Ukupno je otišlo ${code(c.gone)}, a sa samim rokom ${code(p.gone)}.${c.gone > p.gone ? " Popravka je pogoršala stvar." : c.priced > p.priced ? " Sa cenom ih je više, i tu ponavljanje vredi." : ""}` };
      return f;
    },
    draw: (f, input) => flow(simulate("retry", input), f, input, 20, 18),
  };

  // ---------- 3. prekidač ----------
  const N = { Closed: { x: 24, y: 14, w: 160, h: 48 }, Open: { x: 300, y: 14, w: 160, h: 48 }, HalfOpen: { x: 576, y: 14, w: 160, h: 48 } };
  const NAME = { Closed: "zatvoren", Open: "otvoren", HalfOpen: "proba" }, LOOK = { Closed: "found", Open: "compare", HalfOpen: "active" };
  const graph = (s, hop) => {
    const on = (k) => (hop === k ? "active" : "idle"), box3 = (k, l) => box(`g${k}`, N[k], NAME[k], { lines: [l], state: s.id === k ? LOOK[k] : "idle" });
    return [...box3("Closed", s.id === "Closed" ? `grešaka zaredom: ${s.failures}` : "pozivi prolaze"), ...box3("Open", s.id === "Open" ? `do ${s.until}. sekunde` : "pozivi se odbijaju"), ...box3("HalfOpen", "jedan poziv"),
      ...wire("e1", N.Closed, N.Open, { label: `${THRESHOLD} greške`, state: on("ClosedOpen") }),
      ...wire("e2", N.Open, N.HalfOpen, { label: `prošlo ${COOLDOWN} s`, shift: -11, labelDy: -5, state: on("OpenHalfOpen") }), ...wire("e3", N.HalfOpen, N.Open, { label: "opet ćuti", shift: -11, labelDy: 15, state: on("HalfOpenOpen") }),
      mark.link("e4a", 656, 64, 656, 86, { state: on("HalfOpenClosed") }), mark.link("e4b", 656, 86, 104, 86, { state: on("HalfOpenClosed") }), mark.link("e4c", 104, 86, 104, 65, { arrow: true, state: on("HalfOpenClosed") }),
      mark.text("e4n", 380, 81, "proba je uspela", { anchor: "middle", size: 12 })];
  };
  const breaker = {
    id: "prekidac", tab: "3. Circuit breaker", name: "Circuit breaker", file: "breaker", title: "Posle dve greške zaredom prestani da zoveš", height: 372, best: true,
    lead: "Između radnika i kurira stoji prekidač. On pamti poslednje ishode, i kad je jasno da kurir ne radi, odbija pozive bez čekanja. S vremena na vreme pusti jedan, da vidi ima li promene.",
    pro: "Čekanje je ograničeno i dok kvar traje; servis koji se oporavlja dobija jedan poziv, a ne sve odjednom", con: "Odbija i neke pozive koji bi uspeli, a prag i pauzu neko mora da pogodi",
    article: [
      ["Ideja", `
        <p>Kao osigurač u kući: kad nešto nije u redu, prekine kolo pre nego što izgori instalacija. Zato <b>zatvoren</b> znači da struja teče, dakle pozivi prolaze, a <b>otvoren</b> da ne teče. Nazivi zbunjuju dok se ne setiš žice.</p>
        <p>Za razliku od osigurača, ovaj se posle pauze sam proveri. To je treće stanje, <code>HalfOpen</code>: jedan poziv odlučuje da li se kolo zatvara ili ostaje otvoreno još jednu pauzu.</p>`],
      ["Zašto je čekanje ograničeno", `
        <p>Do otvaranja mogu da se dogode najviše dve greške zaredom, dakle 2 × 4 sekunde. Posle toga odbijeni pozivi ne troše vreme, pa se red isprazni odmah, a svaka sledeća proba košta najviše jedan rok na svakih 6 sekundi pauze.</p>
        <p>Test <code>nobody_leaves_with_breaker</code> prolazi kroz svaki prekid koji može da se unese na ovoj stranici: najduže čekanje je 6 sekundi, i nijedan kupac ne ode. To važi za ove brojeve, a ne za svaki prag i svaki rok.</p>`],
      ["Šta kupac dobije kad je otvoreno", `
        <p>Prekidač sam ne rešava ništa ako program tada prijavi grešku. Vredi zato što postoji <b>rezervni odgovor</b>: „cenu javljamo naknadno“, poslednja poznata cena, ili prosečna. Ako takvog odgovora nema, prekidač samo brže kaže „ne“. I to je korist, ali manja.</p>`],
      ["Zamke", `
        <ul><li><b>Šta se broji kao greška.</b> Istekao rok i „servis je pao“ da. Odgovor „adresa ne postoji“ ne: servis radi, a pogrešan je naš upit. Inače nekoliko pogrešnih adresa ugasi dostavu svima.</li>
        <li><b>Jedan prekidač za više servisa.</b> Kad jedan padne, isključe se i zdravi. Svaki servis ima svoj.</li>
        <li><b>Proba bez ishoda.</b> Ko dobije <code>true</code> od <code>allows</code>, a nikad ne pozove <code>record</code>, ostavlja prekidač na probi zauvek. Test <code>only_one_probe</code> to pokazuje. U većem programu ishod upisuje čuvar u svom <code>Drop</code>, kao na stranici <a href="../../rust_patterns/raii_guard/index.html">RAII guard</a>.</li>
        <li><b>Tiho otvaranje.</b> Kupci dobijaju rezervni odgovor i niko se ne buni. Svaka promena stanja zato ide u dnevnik rada i na uzbunu.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Stanje je <code>enum</code> sa podacima: broj grešaka postoji samo dok je zatvoreno, a <code>until</code> samo dok je otvoreno. Sa tri odvojena polja moglo bi da se desi „otvoreno do 18, grešaka 1“, i neko bi morao da odluči šta to znači.</p>
        <p><code>allows</code> i <code>record</code> su dve metode sa razlogom. Kad prekidač dele niti, stoji iza <code>Mutex</code>-a, i brava se uzima na trenutak pre poziva i na trenutak posle. Jedna metoda koja radi sve držala bi bravu dok kurir ćuti, i niti bi opet stajale u redu. Da u probu uđe samo jedna od osam niti proverava <code>shared_between_threads</code>.</p>`],
    ],
    frames(input) {
      const rows = simulate("breaker", input), start = { id: "Closed", failures: 0 }, segs = [{ id: "Closed", a: 0 }], f = [];
      const snap = (o) => f.push({ rowsAt: 178, segs: segs.map((s) => ({ ...s })), ...o });
      const move = (id, a) => { if (segs.at(-1).id !== id) segs.push({ id, a }); };
      snap({ k: 0, now: 0, s: start, hl: ["pub enum State {"], say: `Gore su tri stanja i jedini prelazi među njima, a dole isto vreme kao pre. Prekidač je zatvoren: pozivi prolaze.` });
      let refused = 0;
      rows.forEach((r, i) => {
        const nr = `Broj ${code(i + 1)}`;
        if (r.before.id === "Open" && r.asked.id === "HalfOpen") {
          move("HalfOpen", r.start);
          snap({ k: i, waiting: true, now: r.start, s: r.asked, hop: "OpenHalfOpen", hl: ["State::Open { until } if now >= until => {", "self.state = State::HalfOpen;"], say: `${code(r.start)}. sekunda: pauza je istekla. ${nr} se pušta kao <b>proba</b>. Da u istom trenutku zove još neko, bio bi odbijen.` });
        }
        if (r.after.id !== (r.asked.id)) move(r.after.id, r.done);
        const o = { k: i + 1, now: r.done, s: r.after, hop: r.after.id !== r.asked.id ? r.asked.id + r.after.id : undefined };
        if (!r.calls.length) {
          refused++;
          snap({ ...o, hl: ["State::Open { .. } | State::HalfOpen => false,"], say: refused === 1
            ? `${nr}: prekidač odbija, i poziva <b>nema</b>. Kupac dobija odgovor bez cene ${r.start > r.at ? `čim je došao na red, posle ${code(waited(r))}` : "istog trenutka"}. Radnik je odmah slobodan.`
            : `${nr}: odbijeno bez poziva, kupac ima odgovor ${r.done > r.at ? `posle ${code(waited(r))}` : "istog trenutka"}.${input.to <= r.done ? " Kurir je u međuvremenu proradio, ali prekidač to još <b>ne zna</b>." : ""}` });
        } else if (r.priced) snap({ ...o, hl: ["(_, true) => State::Closed { failures: 0 },"], say: r.asked.id === "HalfOpen"
          ? `Proba je uspela, pa se prekidač zatvara. Od sledeće porudžbine sve ide kao pre kvara.`
          : `${nr}: poziv prolazi i uspeva.${r.asked.failures ? " Brojač grešaka se vraća na nulu, jer se broje samo greške <b>zaredom</b>." : ` Kupac ima cenu posle ${code(waited(r))}.`}` });
        else if (r.asked.id === "HalfOpen") snap({ ...o, hl: ["(_, false) => State::Open { until },"], say: `Kurir i dalje ćuti. Proba je koštala ${code("4 s")}, i prekidač se otvara ponovo, do ${code(r.after.until)}. sekunde.` });
        else if (r.after.id === "Closed") snap({ ...o, hl: ["State::Closed { failures: n + 1 }"], say: `${nr}: nema odgovora. To je prva greška, i prekidač ostaje zatvoren. Jedna greška može biti slučajna.` });
        else snap({ ...o, hl: ["(_, false) => State::Open { until },"], say: `${nr}: druga greška zaredom, prag je dostignut. Prekidač se <b>otvara</b> i do ${code(r.after.until)}. sekunde ne pušta nikoga.` });
      });
      const c = count(rows), p = count(simulate("timeout", input)), last = f.at(-1);
      f[f.length - 1] = { ...last, answer: line(rows), say: `${last.say} Ukupno je otišlo ${code(c.gone)}, a sa samim rokom ${code(p.gone)}. ${refused ? `Cena je izostala kod ${code(c.bare)}: to je ono čime se plaća.` : "Prekidač se nije ni otvorio."}` };
      return f;
    },
    draw(f, input) {
      const bar = [label("prl", 64, 160, "prekidač", { anchor: "end", size: 12 })];
      f.segs.forEach((s, i) => {
        const b = f.segs[i + 1]?.a ?? Math.max(f.now, s.a + 0.5), w = (b - s.a) * S - 1, t = NAME[s.id];
        if (w > 0) bar.push(mark.cell(`sg${i}`, px(s.a), 146, w, 18, t.length * 7.2 + 4 <= w ? t : "", { size: 12, state: LOOK[s.id] }));
      });
      return [...graph(f.s, f.hop), ...flow(simulate("breaker", input), f, input, 116, 17, bar)];
    },
  };

  const compare = {
    verdictTitle: "Izabrano: circuit breaker",
    verdict: () => `<p>Jedino rešenje kod kog tuđ kvar ne tera naše kupce. Rok ograniči jedan poziv, a prekidač ograniči <b>koliko puta</b> ćemo taj rok platiti.</p>
      <ul><li><b>Gde izabrano gubi:</b> kod kratke smetnje. Kad kurir ćuti dve sekunde, ponovni pokušaj nabavi cenu za svih 10 kupaca, a prekidač za 9.</li>
      <li><b>I gde još:</b> kad se servis vrati pre kraja pauze. U primeru „Vrati se ranije“ prekidač cenu ima za 3 kupca, a sam rok za 6. Zauzvrat rok tu izgubi 2 kupca, a prekidač nijednog.</li>
      <li><b>Kada ga ne uzimati:</b> kad se servis zove jednom u sat, pa se greške zaredom nemaju iz čega skupiti, i kad bez odgovora ionako ne možeš dalje. Tada su dovoljni rok i red za kasnije.</li>
      <li><b>Brzina nije merena.</b> Sekunde na crtežu su zadate, a ne sa sata.</li></ul>`,
    article: [
      ["Isti kvar, od 4. do 18. sekunde", `
        <table><thead><tr><th>od 10 kupaca</th><th>samo rok</th><th>ponovni pokušaj</th><th>prekidač</th></tr></thead><tbody>
        <tr><td>dobilo cenu</td><td>3</td><td>2</td><td>3</td></tr>
        <tr><td>prošlo bez cene</td><td>2</td><td>0</td><td>7</td></tr>
        <tr><td>otišlo</td><td><b>5</b></td><td><b>8</b></td><td>0</td></tr></tbody></table>
        <p>Iste brojeve proverava test <code>page_example</code>. Prekidač nije nabavio nijednu cenu više; samo je prestao da ih skupo traži.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>samo rok</th><th>ponovni pokušaj</th><th>prekidač</th></tr></thead><tbody>
        <tr><td>kvar od pola sata</td><td>red raste sve vreme</td><td>red raste još brže</td><td>jedna proba po pauzi</td></tr>
        <tr><td>kvar od dve sekunde</td><td>jedna cena manje</td><td>ništa se ne primeti</td><td>jedna cena manje</td></tr>
        <tr><td>javi kad servis padne</td><td>brojanje grešaka sa strane</td><td>isto</td><td>prelaz u <code>Open</code></td></tr>
        <tr><td>drugi spoljni servis</td><td>isti rok</td><td>isto</td><td>još jedan <code>Breaker</code></td></tr>
        <tr><td>ručno isključi servis</td><td>uslov u kodu</td><td>uslov u kodu</td><td><code>Open</code> sa dalekim <code>until</code></td></tr></tbody></table>`],
      ["Kako se slažu", `
        <p>Nisu suparnici. Uobičajen raspored, spolja ka unutra: prekidač, ponovni pokušaj sa pauzom, rok, poziv. Tada prekidač broji tek neuspeh posle svih pokušaja, pa kratku smetnju reši ponavljanje, a dugu prekidač. Obrnut redosled bi ponavljao i odbijene pozive, bez ikakve koristi.</p>`],
      ["Odakle naziv", `
        <p>Obrazac je poznat po knjizi <i>Release It!</i> Majkla Najgarda (Michael Nygard). Kratak opis sa istim stanjima daje <a href="https://martinfowler.com/bliki/CircuitBreaker.html" target="_blank" rel="noopener">Martin Fowler</a>. U standardnoj biblioteci Rusta prekidača nema, a kao što se ovde vidi, staje u dve metode.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Udeo grešaka umesto niza.</b> „Pola od poslednjih 20 poziva“ hvata i servis koji pada svaki drugi put. Niz grešaka zaredom to nikad ne vidi, i test <code>success_resets_the_count</code> pokazuje baš to.</li>
        <li><b>Više proba pre zatvaranja.</b> Traže se, na primer, tri uspeha. Štiti od servisa koji je proradio samo na trenutak.</li>
        <li><b>Pauza koja raste.</b> Posle svake neuspele probe duplo duža. Kod dugog kvara manje proba, a sporije se primeti oporavak.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Ko šta zna", height: 230,
    frames: () => [
      { on: "ask", say: "<b>Pozivalac</b> pre svakog poziva pita prekidač: sme li se?" },
      { on: "call", say: "Ako sme, poziv ide <b>servisu</b>, i uvek ima rok. Bez roka prekidač nema šta da upiše." },
      { on: "rec", say: "Ishod se <b>upiše</b>. Iz upisanih ishoda prekidač sam menja stanje; servis za njega ne zna." },
      { on: "alt", say: "Ako ne sme, pozivalac uzima <b>rezervni odgovor</b>. On pripada poslu, a ne prekidaču: samo prodavnica zna da porudžbina može i bez cene." },
    ],
    draw(f) {
      const C = { x: 24, y: 76, w: 170, h: 60 }, B = { x: 310, y: 14, w: 190, h: 60 }, V = { x: 590, y: 76, w: 150, h: 60 }, A = { x: 310, y: 158, w: 190, h: 60 };
      const on = (k) => (f.on === k ? "active" : "idle"), bw = f.on === "ask" || f.on === "rec";
      return [...box("c", C, "serve", { lines: ["pozivalac"], state: "seen" }), ...box("b", B, "Breaker", { lines: ["allows, record"], state: bw ? "active" : "idle" }), ...box("v", V, "Courier", { lines: ["rok: 4 s"], state: on("call") }), ...box("a", A, "bez cene", { lines: ["rezervni odgovor"], state: on("alt") }),
        ...wire("cb", C, B, { label: f.on === "rec" ? "record(ok)" : "allows?", labelDy: -14, state: bw ? "active" : "idle" }), ...wire("cv", C, V, { label: "quote", state: on("call") }), ...wire("ca", C, A, { state: on("alt") })];
    },
  };
  const threads = {
    label: "Kako jedan spor servis zaustavi ceo server", height: 250,
    frames: () => [
      { t: ["cena", "katalog", "cena", "katalog"], w: [], say: "Server ima četiri niti. Neke stranice zovu kurira, a katalog ga ne zove." },
      { t: ["čeka kurira", "katalog", "čeka kurira", "katalog"], w: [], bad: true, say: "Kurir zaćuti. Dve niti čekaju, a dve još rade." },
      { t: ["čeka kurira", "čeka kurira", "čeka kurira", "čeka kurira"], w: ["katalog", "katalog", "cena"], bad: true, say: "Svaka nit koja se oslobodi uzme nov posao, i pre ili kasnije dobije cenu. Sada čekaju sve četiri, pa <b>ni katalog ne radi</b>, iako sa kurirom nema ništa." },
      { t: ["bez cene", "katalog", "bez cene", "katalog"], w: [], open: true, say: "Sa otvorenim prekidačem stranica sa cenom odmah dobije rezervni odgovor. Niti su slobodne, i katalog se otvara kao da kvara nema." },
      { t: ["čeka kurira", "katalog", "bez cene", "katalog"], w: [], bad: true, limit: true, say: "Druga zaštita se slaže sa ovom: <b>ograniči broj</b> niti koje smeju da čekaju kurira, ovde na jednu. Ona štiti i pre nego što se skupe dve greške." },
    ],
    draw(f) {
      const m = [label("l", 24, 28, "niti servera")], K2 = { x: 580, y: 60, w: 160, h: 60 };
      f.t.forEach((t, i) => {
        const wait = t === "čeka kurira";
        m.push(...box(`t${i}`, { x: 24, y: 40 + i * 50, w: 190, h: 42 }, `${i + 1}: ${t}`, { state: wait ? "compare" : t === "bez cene" ? "found" : "seen" }));
        if (wait) m.push(mark.link(`w${i}`, 217, 61 + i * 50, 576, 90, { arrow: true, state: "compare" }));
      });
      m.push(...box("k", K2, "kurir", { lines: [f.bad || f.open ? "ćuti" : "radi"], state: f.bad || f.open ? "compare" : "found" }));
      if (f.w.length) m.push(label("ql", 440, 176, "čekaju nit"), ...f.w.map((t, i) => mark.cell(`q${i}`, 440 + i * 100, 188, 92, 34, t, { size: 14, state: "compare" })));
      if (f.open || f.limit) m.push(mark.text("n", 440, 206, f.open ? "prekidač otvoren, poziva: 0" : "najviše jedna nit čeka", { size: 14, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Circuit breaker", group: "Reliability", home: "architecture/index.html", strict: true,
    summary: "Kad tuđ servis ne radi, neko vreme se ni ne zove, pa njegov kvar ne zauzme naše radnike.",
    input: {
      fields: [{ id: "n", label: "porudžbina", size: 4 }, { id: "from", label: "kurir ćuti od", size: 4 }, { id: "to", label: "do sekunde", size: 4 }],
      presets: [
        { label: "Duži kvar", values: { n: "10", from: "4", to: "18" } },
        { label: "Trenutna smetnja", values: { n: "10", from: "4", to: "6" } },
        { label: "Proba ne uspe", values: { n: "10", from: "0", to: "16" } },
        { label: "Vrati se ranije", values: { n: "10", from: "4", to: "13" } },
        { label: "Kurir radi", values: { n: "6", from: "0", to: "0" } },
      ],
      parse({ n, from, to }) {
        const v = [n, from, to].map((t) => (/^\d{1,2}$/.test(t.trim()) ? +t : NaN));
        if (!(v[0] >= 2 && v[0] <= 10)) throw new Error("Porudžbina može biti od 2 do 10.");
        if (!(v[1] <= 24 && v[2] <= 24)) throw new Error("Sekunde su celi brojevi od 0 do 24.");
        if (v[2] < v[1]) throw new Error("Kraj kvara ne može biti pre početka. Ako kvara nema, oba neka budu 0.");
        return { n: v[0], from: v[1], to: v[2] };
      },
      random(rnd) {
        const from = Math.floor(rnd() * 25);
        return { n: 2 + Math.floor(rnd() * 9), from, to: from + Math.floor(rnd() * (25 - from)) };
      },
      // Nezavisan račun: samo sat, bez kadrova. Prekidač je ovde „greške zaredom“ i „ćuti do“.
      valid({ n, from, to }, answer, scene) {
        let clock = 0, row = 0, quiet = -1, probe = false, wasted = 0;
        const out = [0, 0, 0];
        for (let at = 0; at < 2 * n; at += 2) {
          if (clock < at) clock = at;
          let ok = false;
          if (!(scene.id === "prekidac" && clock < quiet)) for (let left = scene.id === "ponovo" ? 2 : 1; left && !ok; left--) {
            ok = clock < from || clock >= to;
            clock += ok ? 1 : 4;
            if (!ok) wasted += 4;
            if (scene.id === "prekidac") { row = ok ? 0 : row + 1; if (!ok && (row >= 2 || probe)) { quiet = clock + 6; probe = true; } if (ok) probe = false; }
          }
          out[clock - at > 6 ? 2 : ok ? 0 : 1]++;
        }
        return answer === (scene.id === "zadatak" ? `uzalud čekano ${wasted} s` : `sa cenom ${out[0]}, bez cene ${out[1]}, otišlo ${out[2]}`);
      },
    },
    scenes: [task, plain, retry, breaker],
    compare,
    deep: {
      title: "Circuit breaker, dublje",
      figures: { "Struktura": roles, "Rešenje": threads },
      article: [
        ["Problem", `
          <p>Program zavisi od servisa koji nije njegov. Kad taj servis uspori ili zaćuti, svaki poziv drži nit, vezu i kupca dok rok ne istekne. Kvar koji je počeo na jednom mestu pređe na sve koji to mesto zovu, pa na one koji zovu njih.</p>`],
        ["Rešenje", `
          <p>Pamti kako su prošli poslednji pozivi. Kad ih je dovoljno propalo, ne zovi neko vreme, nego odmah odgovori onim što imaš. Posle pauze pusti jedan poziv: ako uspe, nastavi kao pre.</p>
          <p>Time se menja <b>ko plaća</b> otkrivanje kvara. Bez prekidača ga plaća svaki kupac, a sa njim po jedan na svaku pauzu.</p>`],
        ["Analogija", `
          <p>Zoveš prijatelja, a telefon zvoni bez odgovora. Posle drugog puta ne zoveš svakih pet minuta, nego ostaviš poruku i probaš uveče. Osigurač iz naziva radi isto za struju, samo što ga vraća čovek.</p>`],
        ["Struktura", `
          <ul><li><b>Prekidač</b>: <code>Breaker</code>. Stanje, prag i pauza. O kurirskoj službi ne zna ništa, pa isti tip služi za svaki servis.</li>
          <li><b>Servis</b>: <code>Courier</code>. Poziv koji može da ne uspe, i ima rok.</li>
          <li><b>Pozivalac</b>: <code>serve</code>. Pita, zove, upiše ishod, i zna rezervni odgovor.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Servis se zove često, pa se kvar brzo prepozna.</li>
          <li>Neuspeh je skup: dugo se čeka, ili se zauzima nešto čega ima malo.</li>
          <li>Postoji odgovor bez servisa, makar i slabiji.</li></ul>
          <p>Ne primenjuje se na pozive u istom programu, niti kad je kvar u samom upitu: loš upit će biti loš i posle pauze.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Prvo rok na svakom pozivu. Bez njega ostalo ne radi.</li>
          <li>Odluči šta kupac dobija kad cene nema, i dogovori to sa onim ko vodi prodaju.</li>
          <li>Napravi po jedan prekidač za svaki servis, i drži ga duže od jednog zahteva. Nov prekidač po zahtevu nikad ne nabroji do dva.</li>
          <li>Razdvoj greške servisa od grešaka upita, i upisuj samo prve.</li>
          <li>Vreme neka se prosleđuje. Testovi tada pređu ceo krug, od zatvorenog do zatvorenog, bez čekanja.</li>
          <li>Prati prelaze. Prekidač koji se otvara svaki dan u podne govori nešto o servisu ili o pragu.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> kupac čeka ograničeno i dok kvar traje.</li>
          <li><b>Za:</b> servis koji se podiže ne dočekaju svi odjednom, nego jedna proba.</li>
          <li><b>Protiv:</b> prag i pauza su nagađanje dok se ne vide pravi kvarovi. Predugačka pauza produži kvar i kad je prošao.</li>
          <li><b>Protiv:</b> svaka kopija programa ima svoj prekidač i sama otkriva kvar. Sa 20 kopija to je do 40 čekanja, a ne dva.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../bulkhead/index.html"><b>Bulkhead</b></a>: ograniči koliko niti sme istovremeno da čeka servis. Štiti i kad je servis samo spor, pa grešaka nema.</li>
          <li><a href="../../patterns/state/index.html"><b>State</b></a>: isti graf stanja i isti <code>enum</code>, ali ovde stanje menja i vreme, a ne samo radnja.</li>
          <li><a href="../../patterns/proxy/index.html"><b>Proxy</b></a>: prekidač se često stavi u zamenika servisa, pa pozivalac za njega i ne zna. Rezervni odgovor tada mora da stane u isti interfejs.</li>
          <li><a href="../hexagonal/index.html"><b>Hexagonal architecture</b></a>: mesto prekidača je u adapteru, a odluka šta bez cene je u jezgru.</li>
          <li><a href="../outbox/index.html"><b>Outbox</b></a>: kad posao ne sme da se preskoči, nego samo da sačeka. Prekidač tada odlučuje kada red vredi prazniti.</li><li><a href="../retry_backoff/index.html"><b>Retry with backoff and jitter</b></a>: koliko se čeka između pokušaja dok prekidač još propušta.</li><li><a href="../deadline_propagation/index.html"><b>Deadline propagation</b></a>: koliko još ima smisla čekati, kad se zna rok celog zahteva.</li><li><a href="../dead_letter_queue/index.html"><b>Dead letter queue</b></a>: tamo je neispravna poruka, a ovde servis koji ne radi.</li></ul>`],
      ],
    },
  });
})();
