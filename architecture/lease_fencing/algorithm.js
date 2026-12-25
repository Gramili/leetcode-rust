// Lease with fencing token: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire, token } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 15, ...o });
  const WORK = 3, END = 41, list = (n) => Array.from({ length: n }, (_, i) => i + 1);

  // ---------- 0. zadatak ----------
  /** Koliko trenutaka oba procesa misle da je posao njihov, kad je zakup sa rokom. */
  const both = ({ ttl, pause }) => Math.min(WORK + 1, Math.max(0, WORK + 1 + pause - ttl));
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Pao, ili samo zastao?", height: 372,
    lead: "Dva procesa smeju da prave raspored dostave, ali samo jedan u isto vreme. Ko dobije pravo, možda padne usred posla. Možda se samo zaustavi, pa nastavi kao da se ništa nije desilo.",
    article: [
      ["Šta se tačno traži", `
        <p>Raspored dostave za sutra pravi jedan proces. Drugi stoji spreman, za slučaj da prvi padne. Služba za zaključavanje kaže ko sme da radi. Tražena su dva svojstva:</p>
        <ul><li>posao se nastavi i kad proces koji je imao pravo <b>padne</b>,</li>
        <li>u skladištu na kraju ostane <b>noviji</b> raspored, a ne stariji.</li></ul>`],
      ["Šta je lease", `
        <p><i>Lease</i>, ovde zakup, je zaključavanje sa rokom. Ko ga dobije ima pravo do određenog trenutka, i posle toga pravo prestaje samo, bez ičije odluke. Obično zaključavanje bi posle pada ostalo zauvek, jer nema ko da ga otključa.</p>`],
      ["Odakle pauza", `
        <p>Proces može da stoji, a da nije pao: ceo računar je uspavan, virtuelna mašina je premeštena, sistem je dao procesor drugima, ili se čeka stranica memorije sa diska. U jezicima sa sakupljačem smeća zaustavi ga i on. Martin Kleppmann ovo opisuje u tekstu <a href="https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html">How to do distributed locking</a>, odakle je i naziv <i>fencing token</i>.</p>
        <p>Proces ne zna da je stajao. Za njega je sledeći red programa došao odmah posle prethodnog.</p>`],
      ["Zašto ovo nije obična brava", `
        <p>U jednom programu <a href="../../memory/shared_state/index.html">Mutex</a> nema rok. Ako nit stane dok drži bravu, ostale čekaju koliko treba, i dvoje nikad ne uđe. Tu je čekanje prihvatljivo, jer kad program padne, nestanu i brava i svi koji čekaju. Među računarima pada samo jedan, pa rok mora da postoji, a sa njim i problem sa ove stranice.</p>`],
    ],
    frames(input) {
      const { ttl, pause } = input, k = both(input), f = [];
      f.push({ n: 0, say: `Četiri slučaja: proces A je pao ili samo zastao, a zaključavanje je bez roka ili sa rokom od ${code(ttl)}. Obojeno je vreme u kome proces smatra da je posao <b>njegov</b>.` });
      f.push({ n: 1, say: `Bez roka, a A je pao. Niko ne otključava, pa B čeka <b>zauvek</b>. Raspored za sutra ne postoji.` });
      f.push({ n: 2, say: `Bez roka, a A je ${pause ? `zastao na ${code(pause)}` : "radio bez zastoja"}. B je čekao, i to je bilo ispravno. Ali dok čeka, B ne može da zna da je ovo drugi slučaj, a ne prvi.` });
      f.push({ n: 3, say: `Sa rokom, a A je pao. U trenutku ${code(ttl)} pravo istekne samo, i B preuzme posao. Zbog ovoga rok postoji.` });
      f.push({ n: 4, say: k ? `Sa rokom, a A je zastao na ${code(pause)}. B preuzme u trenutku ${code(ttl)}, isto kao malopre. Ali A je živ, i kad nastavi, <b>i dalje misli da je posao njegov</b>.` : `Sa rokom, a A je ${pause ? `zastao na ${code(pause)}` : "radio bez zastoja"}. Završio je pre isteka, pa preklapanja nema. Duža pauza bi ga napravila.` });
      f.push({ n: 4, same: true, say: `Uporedi redove B u poslednja dva slučaja. B vidi potpuno isto: tišinu, pa istek roka. Nikakvo čekanje mu ne kaže da li je A pao ili stoji.` });
      f.push({ n: 4, end: true, answer: `oba smatraju da je njihov: ${k}`, say: `${k ? `Trenutaka u kojima oba smatraju da je posao njihov: ${code(k)}.` : "Ovde se nisu preklopili, ali samo zato što je pauza bila kratka."} Rok se ne može izabrati tako da preklapanja nikad ne bude, jer pauza nema gornju granicu. Zato pitanje nije kako da se spreči, nego <b>kako da ne napravi štetu</b>.` });
      return f;
    },
    draw(f, { ttl, pause }) {
      const X = (t) => 172 + t * 13.8, m = [], done = WORK + 1 + pause;
      const cases = [["bez roka, A pao", 3, true, null], ["bez roka, A zastao", done, false, done], [`rok ${ttl}, A pao`, 3, true, ttl], [`rok ${ttl}, A zastao`, done, false, ttl]];
      cases.forEach(([name, a, dead, b], i) => {
        const y = 14 + i * 90, on = i < f.n, now = i === f.n - 1 && !f.same && !f.end, hot = f.end && i === 3, st = now ? "active" : "seen";
        m.push(strong(`n${i}`, 12, y + 20, name.split(", ")[0], { size: 13 }), strong(`m${i}`, 12, y + 50, name.split(", ")[1], { size: 13 }), label(`a${i}`, 156, y + 20, "A", { anchor: "end" }), label(`b${i}`, 156, y + 50, "B", { anchor: "end" }));
        if (!on) { m.push(mark.cell(`w${i}`, X(0), y, X(END) - X(0), 58, "", { state: "ghost" })); return; }
        m.push(mark.cell(`A${i}`, X(0), y + 4, X(a) - X(0), 24, a > 4 ? "moje" : "", { size: 12, state: hot && both({ ttl, pause }) ? "compare" : st }));
        if (dead) m.push(mark.cell(`d${i}`, X(a) + 2, y + 4, 24, 24, "✕", { size: 13, state: "compare" }));
        const wait = b ?? END;
        m.push(mark.cell(`q${i}`, X(0), y + 34, X(wait) - X(0) - 2, 24, "čeka", { size: 12, state: b == null ? "compare" : f.same && i > 1 ? "active" : "ghost" }));
        if (b != null) m.push(mark.cell(`B${i}`, X(b), y + 34, X(4) - X(0), 24, "moje", { size: 12, state: hot && both({ ttl, pause }) ? "compare" : f.same && i > 1 ? "active" : i === 2 || i === 1 ? "found" : st }));
      });
      return m;
    },
  };

  // ---------- 1. do 3. isti događaji na vremenskoj osi ----------
  const PX = 15, X0 = 122, X = (t) => X0 + t * PX;
  const LANE = { lock: 50, a: 106, store: 176, b: 250, news: 306 };
  const outcome = (left, input, refused, quit) => `u rasporedu ${left} od ${input.packages + 1}; odbijeno ${refused}, odustalo ${quit}`;

  function timeline(input, mode, HL, T) {
    const { ttl, pause, when, packages: n } = input, check = mode === "check", fence = mode === "fence";
    const write = WORK + pause, wake = (when === 1 ? 2 : 3) + pause, bWrite = ttl + WORK, f = [];
    const s = { lane: [], writes: [], plan: null, seen: 0, news: false, locks: 1, refused: 0, quit: 0, awake: false };
    const snap = (t, o) => f.push({ t, ...s, lane: [...s.lane], writes: [...s.writes], ...o });
    const events = [];
    const at = (t, order, run) => events.push({ t, order, run });
    at(0, 0, (t) => { s.lane.push({ who: "a", from: 0, to: when === 1 ? 2 : check ? 2 : 3, text: "radi" }); snap(t, { hl: [HL.acquire], say: `A dobija zakup do trenutka ${code(ttl)}${fence ? ", i uz njega <b>redni broj 1</b>" : ""}. Čita porudžbine i počinje raspored za pakete ${list(n).join(", ")}.` }); });
    at(1, 0, (t) => { s.news = true; snap(t, { hl: [], say: `Stiže još jedan paket, broj ${n + 1}. A je porudžbine već pročitao, pa ga u njegovom rasporedu neće biti. Ko počne posle ovoga, videće ga.` }); });
    if (check && when === 2) at(2, 1, (t) => { s.lane.push({ who: "a", from: 2, to: 3, text: "?" }); snap(t, { hl: [HL.check], say: `A pred upis proverava zakup: sada je ${code(2)}, a rok je ${code(ttl)}. Važi, pa sledeći korak je upis.` }); });
    if (pause) {
      const from = wake - pause;
      at(from, 2, (t) => { s.lane.push({ who: "a", from, to: wake, text: "pauza", pause: true }); snap(t, { hl: [check && when === 2 ? HL.gap : HL.write], say: `A ${check && when === 2 ? "staje <b>između provere i upisa</b>" : "staje pre upisa"}. Ne pada i ne javlja grešku; prosto se ne izvršava. Služba za to ne zna.` }); });
      at(wake, 0, (t) => { s.awake = true; snap(t, { hl: [check && when === 1 ? HL.check : HL.write], say: `A se budi. Za njega je prošao samo trenutak, i nastavlja od sledećeg reda. ${wake >= ttl ? `Zakup mu je istekao u ${code(ttl)}, a ništa ga nije obavestilo.` : "Zakup još važi."}` }); });
    }
    const quits = check && when === 1 && wake >= ttl;
    if (check && when === 1) at(2 + pause, 1, (t) => {
      s.lane.push({ who: "a", from: t, to: t + 1, text: "?", bad: quits });
      if (quits) s.quit = 1;
      snap(t, { hl: quits ? [HL.check, HL.quit] : [HL.check], say: quits ? `A proverava zakup: sada je ${code(t)}, a rok je bio ${code(ttl)}. Istekao je, pa <b>odustaje</b>. Provera je ovog puta stigla na vreme.` : `A proverava zakup: sada je ${code(t)}, a rok je ${code(ttl)}. Važi.` });
    });
    if (!quits) at(write, 1, (t) => {
      const late = t > bWrite, stale = fence && late;
      if (stale) s.refused = 1; else { s.plan = n; if (fence) s.seen = Math.max(s.seen, 1); }
      s.writes.push({ who: "a", t, text: stale ? "✕" : String(n), bad: late });
      snap(t, { hl: stale ? [HL.compare, HL.reject] : [HL.write], say: T.aWrite({ late, expired: t >= ttl, n, ttl, t }) });
    });
    at(ttl, 3, (t) => { s.locks = 2; s.lane.push({ who: "b", from: ttl, to: ttl + (check ? 2 : 3), text: "radi" }); snap(t, { hl: [HL.free ?? HL.acquire], say: `Zakup je istekao, i B ga dobija${fence ? ", sa <b>brojem 2</b>. Broj raste sa svakim izdatim zakupom" : ""}. Čita porudžbine iznova, pa vidi i paket ${n + 1}.` }); });
    if (check) at(ttl + 2, 1, (t) => { s.lane.push({ who: "b", from: t, to: t + 1, text: "?" }); snap(t, { hl: [HL.check], say: `I B proverava svoj zakup. Dobio ga je u ${code(ttl)}, pa još važi.` }); });
    at(bWrite, 1, (t) => {
      const over = s.plan != null; s.plan = n + 1; if (fence) s.seen = 2;
      s.writes.push({ who: "b", t, text: String(n + 1) });
      snap(t, { hl: [HL.write, ...(fence ? [HL.remember] : [])], say: `B upisuje raspored od ${n + 1} paketa${over ? ", preko starijeg od A" : ""}.${fence ? ` Skladište pamti i <b>najveći viđen broj: 2</b>.` : ""}` });
    });
    events.sort((a, b) => a.t - b.t || a.order - b.order).forEach((e) => e.run(e.t));
    const last = Math.max(bWrite, quits ? wake : write) + 1, ok = s.plan === n + 1;
    snap(last, { end: true, hl: [HL.end], answer: outcome(s.plan, input, s.refused, s.quit), say: T.end({ ok, ...s, n, late: write > bWrite, quits }) });
    return f;
  }
  function drawTimeline(fence) {
    return (f, { ttl, packages: n }) => {
      const m = [label("l0", 12, 25, "vreme"), label("l1", 12, LANE.lock + 21, "zakup"), label("l2", 12, LANE.a + 21, "proces A"), label("l3", 12, LANE.store + 22, "skladište"), label("l4", 12, LANE.b + 21, "proces B"), label("l5", 12, LANE.news + 20, "porudžbine")];
      m.push(token("now", Math.min(Math.max(X(f.t), X0 + 30), 716), 20, `t = ${f.t}`, { state: "active" }));
      const lease = (who, from, no) => mark.cell(`z${no}`, X(from), LANE.lock, ttl * PX - 2, 32, fence ? `${who}: ${no}` : who, { size: 13, state: f.t >= from + ttl ? "dim" : "active" });
      m.push(lease("A", 0, 1)); if (f.locks > 1) m.push(lease("B", ttl, 2));
      m.push(mark.cell("line", X0, LANE.store, END * PX, 34, "", {}));
      f.lane.forEach((b, i) => {
        const to = b.pause ? Math.max(b.from + 1, Math.min(b.to, f.t)) : b.to, w = (to - b.from) * PX - 2;
        m.push(mark.cell(`${b.who}${b.from}`, X(b.from), LANE[b.who], w, 32, diagram.width(b.text, 12) <= w ? b.text : "", { size: 12, state: b.bad ? "compare" : b.pause ? (f.awake ? "dim" : "ghost") : i === f.lane.length - 1 && !f.end ? "active" : "seen" }));
      });
      for (const w of f.writes) {
        const x = X(w.t), st = w.bad ? "compare" : w.who === "b" ? "found" : "seen";
        m.push(mark.cell(`w${w.who}`, x, LANE.store + 4, PX - 1, 26, w.text, { size: 13, state: st }));
        m.push(w.who === "a" ? mark.link("ua", x + 7, LANE.a + 32, x + 7, LANE.store - 2, { arrow: true, state: st }) : mark.link("ub", x + 7, LANE.b, x + 7, LANE.store + 36, { arrow: true, state: st }));
      }
      if (f.news) m.push(mark.cell("new", X(1), LANE.news, PX - 1, 28, "+", { size: 14, state: "active" }), label("nw", X(1) + 24, LANE.news + 20, `paket ${n + 1}`));
      const plan = f.plan == null ? "još ništa" : `paketi ${list(f.plan).join(" ")}`;
      m.push(strong("sum", 380, 366, `u skladištu: ${plan}${fence ? ` · najveći broj: ${f.seen || "nema"}` : ""}`, { anchor: "middle", size: 16 }));
      return m;
    };
  }

  const only = {
    id: "samo-zakup", tab: "1. Samo zakup", name: "Zakup bez provere", file: "lease_only", title: "Pravo se proveri na početku, a koristi na kraju", height: 380,
    lead: "Proces uzme zakup, napravi raspored i upiše ga. Između uzimanja i upisa može da prođe proizvoljno mnogo vremena, a upis to ne primeti.",
    pro: "Najmanje koda; dovoljno kad je dvostruki rad samo gubitak vremena", con: "Proces koji zakasni prepiše noviji raspored starijim, bez ijedne greške",
    article: [
      ["Gde je greška", `
        <p>${code("acquire")} vraća ${code("Some(Lease)")} i to je tačno u trenutku kad se vrati. Funkcija ${code("publish")} zatim radi kao da to važi zauvek. Zakup se u njoj i ne pominje.</p>`],
      ["Zašto se ovo ne vidi u testovima", `
        <p>Dok je pauza kraća od zakupa, sve radi. U stvarnom radu je zakup desetak sekundi ili više, a priprema traje delić sekunde, pa preklapanja nema mesecima. Kad se desi, nema ni poruke o grešci: oba upisa su uspela, i oba procesa su u dnevnik zapisala da su završila.</p>`],
      ["Zašto ne samo duži zakup", `
        <p>Duži zakup čini preklapanje ređim, a oporavak sporijim: posle pravog pada B čeka ceo rok. Nijedna dužina ne rešava stvar, jer uspavan računar može da stoji satima.</p>`],
      ["Zašto ne obnavljanje zakupa", `
        <p>Dobra je navika da proces zakup produžava dok radi, pa rok može da bude kratak. Ali kad stane ceo proces, stane i nit koja produžava, a kad se probudi, prvo može da nastavi baš ona koja upisuje.</p>`],
      ["Detalji u Rustu", `
        <p>U jednom programu tip ume da čuva pravo: dok postoji <code>MutexGuard</code>, brava je zaključana (<a href="../../rust_patterns/lock_scope/index.html">Short lock scope</a>). ${code("Lease")} izgleda slično, ali znači manje. Pravo je zapisano na drugom računaru i ističe po vremenu, a kompajler o tome ne zna ništa.</p>`],
    ],
    frames: (input) => timeline(input, "only", { acquire: "self.until = now + ttl;", free: "if now < self.until {", write: "store.plan = plan;", end: "pub fn publish(store: &mut Store, plan: Vec<u32>) {" }, {
      aWrite: ({ late, expired, n }) => late ? `A upisuje svoj raspored od ${n} paketa, <b>preko novijeg</b>. Skladište prima upis kao i svaki drugi. Paket ${n + 1} je nestao iz rasporeda.` : expired ? `A upisuje raspored od ${n} paketa, iako mu je zakup istekao. B još nije upisao svoj, pa će ovaj biti prepisan. To je <b>sreća, a ne pravilo</b>.` : `A upisuje raspored od ${n} paketa, dok zakup još važi.`,
      end: ({ ok, n }) => ok ? `Na kraju je u skladištu raspored od ${n + 1} paketa, i to je tačno. Samo zato što je A upisao pre B.` : `Na kraju je u skladištu raspored bez paketa ${n + 1}. Oba upisa su uspela, i nijedan proces nema razloga da posumnja.`,
    }),
    draw: drawTimeline(false),
  };

  const check = {
    id: "provera", tab: "2. Provera pre upisa", name: "Provera zakupa pre upisa", file: "check_lease", title: "Provera je tačna, a upis ipak zakasni", height: 380,
    lead: "Proces neposredno pre upisa pogleda na sat i odustane ako mu je zakup istekao. Pomaže kad je pauza bila ranije. Ako pauza padne između provere i upisa, ne pomaže ništa.",
    pro: "Hvata većinu zakašnjenja, i to bez izmene skladišta", con: "Između provere i upisa uvek postoji razmak; zavisi i od satova",
    article: [
      ["Šta je popravljeno", `
        <p>Priprema traje dugo, a provera i upis kratko, pa pauza mnogo češće padne u pripremu. Takvu provera uhvati, i to je korisno: proces ne radi uzalud i ne šalje zastareo upis.</p>`],
      ["Šta nije", `
        <p>Provera i upis su dve radnje, na dva mesta: sat je kod procesa, a podaci u skladištu. Koliko god bile blizu, između njih postoji razmak. Kleppmann to kaže izričito: problem se ne može rešiti proverom roka neposredno pre upisa.</p>
        <p>Ni samo slanje nije trenutno. Zahtev može da krene dok zakup važi, da se zadrži na mreži, i da stigne kad je B odavno upisao svoje. Proces tada nije ni imao pauzu.</p>`],
      ["Ista rupa, drugo mesto", `
        <p>Ovo je <i>check-then-act</i>, kao na stranici <a href="../idempotency/index.html">Idempotency and retries</a>. Tamo se rupa zatvori tako što provera i upis postanu jedna transakcija. Ovde bi u tu transakciju morao da uđe sat procesa, a to ne može. Zato u sledećem rešenju proverava skladište, i to nešto što ne zavisi od vremena.</p>`],
      ["Sat koji ne broji spavanje", `
        <p>Rok se obično meri sa ${code("Instant")}. Dokumentacija za <a href="https://doc.rust-lang.org/std/time/struct.Instant.html">Instant</a> kaže da nije određeno da li se vreme dok je računar uspavan računa. Na Linux-u koristi ${code("CLOCK_MONOTONIC")}, koji po svom uputstvu to vreme <b>ne broji</b>. Posle buđenja uspavanog računara provera zato može da kaže da zakup još važi, i kad je odavno istekao.</p>`],
      ["Detalji u Rustu", `
        <p>${code("gap: impl FnOnce()")} je mesto na kome test pusti drugi proces, isto kao na stranici o ključevima. ${code("Cell")} i ${code("RefCell")} su ovde da bi oba procesa u testu videla isti sat i isto skladište (<a href="../../rust_patterns/interior_mutability/index.html">Interior mutability</a>).</p>`],
    ],
    frames: (input) => timeline(input, "check", { acquire: "self.until = now + ttl;", free: "if now < self.until {", check: "if !lease.is_valid(clock.get()) {", quit: "return Err(Expired);", gap: "gap();", write: "store.plan.replace(plan);", end: "pub fn is_valid(&self, now: u32) -> bool {" }, {
      aWrite: ({ late, expired, n, ttl, t }) => late ? `A upisuje raspored od ${n} paketa, u trenutku ${code(t)}. Proverio je zakup pre pauze i ne proverava opet. Noviji raspored je <b>prepisan starijim</b>.` : expired ? `A upisuje raspored od ${n} paketa u trenutku ${code(t)}, a rok je bio ${code(ttl)}. Provera je prošla, a upis zakasnio. B će ga prepisati, pa se ovog puta ne vidi.` : `A upisuje raspored od ${n} paketa, dok zakup još važi.`,
      end: ({ ok, n, quits }) => ok ? (quits ? `Na kraju je u skladištu ${n + 1} paketa. Provera je pomogla, jer je pauza bila <b>pre</b> nje. Šta bude kad je posle, pokazuje prvi primer.` : `Na kraju je u skladištu ${n + 1} paketa, i to je tačno. A je upisao pre B.`) : `Fali paket ${n + 1}, iako je A uradio proveru i ona je bila tačna. Još jedna provera bi samo pomerila razmak na drugo mesto.`,
    }),
    draw: drawTimeline(false),
  };

  const fencing = {
    id: "redni-broj", tab: "3. Redni broj", name: "Redni broj uz svaki upis", file: "fencing", title: "Skladište odbija onoga ko nosi stariji broj", height: 380, best: true,
    lead: "Uz svaki zakup služba izda broj veći od svih ranijih. Broj putuje uz upis, a skladište pamti najveći koji je videlo i odbija manji. Vreme se nigde ne poredi.",
    pro: "Stariji raspored ne može da prepiše noviji, ma koliko pauza trajala i gde god pala", con: "Skladište mora da ume da poredi brojeve; tuđi sistem to često ne ume",
    article: [
      ["Šta je promenjeno", `
        <p>Odluku više ne donosi proces koji piše, jer on ne može da zna da je zakasnio. Donosi je <b>skladište</b>, jedino mesto kroz koje prolaze svi upisi. A ne pita „da li zakup važi“, nego „da li sam već videlo noviji“. Na to može da odgovori samo, bez sata i bez službe.</p>`],
      ["Zašto je tačno", `
        <p>Brojevi rastu redom izdavanja. Posle prihvaćenog upisa sa brojem 2, u skladištu je najveći broj bar 2, i nikad se ne smanji. Upis sa brojem 1 zato odbija i posle sekunde i posle godinu dana. Test ${code("fencing_never_goes_back")} prolazi sve zakupe od 5 do 20 i sve pauze do 30.</p>`],
      ["Šta ovo ne obećava", `
        <p>Ne obećava da u svakom trenutku radi samo jedan. Dva procesa i dalje mogu da rade istovremeno. Obećava da se <b>upisi</b> ne vrate unazad.</p>
        <p>Dok B ništa nije poslao, skladište za broj 2 ne zna, i prima A. Kad B upisuje ceo raspored to ne smeta. Kad bi dopunjavao ono što je pročitao, smetalo bi, jer je u međuvremenu promenjeno. Tada B svoj broj <b>najavi pre čitanja</b>: to je ${code("enter")}, i slika je u tabu „Dublje“.</p>`],
      ["Poređenje i upis moraju zajedno", `
        <p>Kad bi skladište prvo proverilo broj, pa posebno upisalo, rupa bi se samo preselila. Ovde to čuva ${code("&mut self")}. U bazi je jedan uslovni upit: <code>UPDATE plan SET body = ?, token = ? WHERE id = ? AND token &lt;= ?</code>. Nula promenjenih redova znači da je broj zastareo.</p>
        <p>Isti oblik upita koristi i <a href="../optimistic_concurrency/index.html">Optimistic concurrency</a>, a pitanje je drugo. Tamo dva korisnika sa jednakim pravom menjaju isti zapis, i pazi se da nijedna izmena ne propadne. Ovde je pitanje ko uopšte još ima pravo da radi.</p>`],
      ["Odakle broj", `
        <p>Od službe koja izdaje zakup, jer samo ona zna redosled. Kleppmann za ZooKeeper predlaže <code>zxid</code> ili verziju čvora, a etcd u <a href="https://etcd.io/docs/v3.5/learning/why/">svojoj dokumentaciji</a> za to koristi broj revizije. Ista dokumentacija upozorava da zakup sam po sebi ne garantuje da samo jedan ima pravo.</p>
        <p>Vreme početka zakupa nije dobra zamena: satovi dva računara se razlikuju, a sat može i da se vrati unazad. Broj mora da bude sačuvan i kad se služba ponovo pokrene, inače kreće od jedan i svi novi upisi budu odbijeni.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Token")} je poseban tip, sa poljem koje nije javno (<a href="../../rust_patterns/newtype/index.html">Newtype</a>). Van modula niko ne može da ga napravi, pa ne može ni da pošalje izmišljen broj ili broj paketa umesto njega.</li>
        <li>${code("derive(PartialOrd)")} nad jednim poljem poredi to polje, pa ${code("token < newest")} radi bez pisanja ijedne funkcije.</li>
        <li>${code("write")} vraća ${code("Result")}, a kompajler upozorava kad se on ne pogleda. Odbijen upis je vest koju A mora da dobije: treba da stane, a ne da pokuša ponovo sa istim brojem.</li></ul>`],
    ],
    frames: (input) => timeline(input, "fence", { acquire: "self.last += 1;", write: "self.plan = plan;", remember: "self.newest = Some(token);", compare: "if token < newest {", reject: "self.enter(by)?;", end: "newest: Option<Token>," }, {
      aWrite: ({ late, expired, n }) => late ? `A šalje raspored sa brojem <b>1</b>. Skladište je već videlo 2, pa upis <b>odbija</b>, i raspored ostaje netaknut. A iz odgovora sazna da više nema pravo.` : expired ? `A šalje raspored sa brojem 1, posle isteka zakupa. Skladište za broj 2 <b>još ne zna</b>, pa ga prima. B će ceo raspored prepisati svojim, pa štete nema.` : `A šalje raspored od ${n} paketa sa brojem 1. Većeg broja skladište nije videlo, pa prima.`,
      end: ({ n, late, seen }) => `U skladištu je raspored od ${n + 1} paketa${late ? ", a zakasneli upis je odbijen" : ""}. Skladište nije znalo ni koliko je sati ni ko je pauziran. Bio mu je dovoljan jedan broj: ${seen}.`,
    }),
    draw: drawTimeline(true),
  };

  // ---------- poređenje ----------
  const compare = {
    verdictTitle: "Izabrano: redni broj koji proverava skladište",
    verdict: () => `<p>Jedino od tri rešenja kod koga raspored na kraju ne zavisi od dužine pauze ni od mesta na kome je pala. Prvo ne poredi ništa, a drugo poredi vreme, i to na sat procesa koji je možda upravo stajao.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad skladište nije pod tvojom kontrolom. Služba za slanje pošte ili tuđa banka ne pamti najveći viđen broj. Tu pomaže ključ po poslu, <a href="../idempotency/index.html">Idempotency</a>, koji sprečava da se isti posao uradi dvaput.</li>
      <li><b>Kad je prostije bolje:</b> ako je dvostruki rad samo gubitak vremena, na primer dva puta izračunat isti izveštaj, dovoljan je zakup bez provere.</li>
      <li><b>Kad zakup uopšte ne treba:</b> ako sve staje u jednu bazu, posao može da se uradi u jednoj njenoj transakciji. Zakup vredi tek kad je posao dug ili skup, pa ne sme da ga radi više njih.</li>
      <li><b>Ne umesto provere, nego uz nju:</b> provera zakupa je i dalje dobar način da se zastareo posao prekine ranije. Samo ne sme da bude jedina zaštita.</li>
      <li><b>Brzina nije merena.</b> Dodatak je jedno poređenje brojeva uz upis koji se ionako radi.</li></ul>`,
    article: [
      ["Isti posao, po trenutku buđenja", `
        <table><thead><tr><th>A upisuje</th><th>samo zakup</th><th>provera pre upisa</th><th>redni broj</th></tr></thead><tbody>
        <tr><td>dok zakup važi</td><td>tačno</td><td>tačno</td><td>tačno</td></tr>
        <tr><td>posle isteka, a pre nego što B upiše</td><td>tačno, slučajno</td><td>odustaje, ili tačno slučajno</td><td>primljeno, pa prepisano</td></tr>
        <tr><td>posle B, a pauza je bila pre provere</td><td><b>fali paket</b></td><td>odustaje, tačno</td><td>odbijeno, tačno</td></tr>
        <tr><td>posle B, a pauza je bila posle provere</td><td><b>fali paket</b></td><td><b>fali paket</b></td><td>odbijeno, tačno</td></tr></tbody></table>
        <p>Prvu i treću kolonu testovi prolaze za sve zakupe od 5 do 20 i pauze do 30, a drugu na početnom primeru, sa pauzom pre i posle provere.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>samo zakup</th><th>provera pre upisa</th><th>redni broj</th></tr></thead><tbody>
        <tr><td>tri rezervna procesa umesto jednog</td><td>ništa</td><td>ništa</td><td>ništa, brojevi samo rastu dalje</td></tr>
        <tr><td>raspored se upisuje u dva fajla</td><td>mogu da budu od različitih procesa</td><td>isto</td><td>broj se proverava u oba; prvi upis može da prođe, a drugi da bude odbijen</td></tr>
        <tr><td>B dopunjuje raspored umesto da ga piše ceo</td><td>gubi izmene</td><td>gubi izmene</td><td>dodaje se najava broja pre čitanja</td></tr>
        <tr><td>satovi računara se razlikuju</td><td>pravo ističe po satu službe</td><td>provera greši za tu razliku</td><td>ništa, vreme se ne poredi</td></tr>
        <tr><td>treba znati ko je napravio raspored</td><td>nov podatak</td><td>nov podatak</td><td>broj je već zapisan uz raspored</td></tr></tbody></table>`],
      ["Dve vrste razloga za zaključavanje", `
        <p>Kleppmann razdvaja dva razloga. Prvi je <b>ušteda</b>: isti posao da se ne radi dvaput. Kad zakup tu ponekad pogreši, izgubljeno je malo računanja. Drugi je <b>ispravnost</b>: dva procesa ne smeju da pokvare podatke. Tu zakup sam nije dovoljan. Vredi odmah zapisati o kom se razlogu radi, jer od toga zavisi da li je ova stranica uopšte potrebna.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Predaja zakupa pre roka.</b> A bi po završetku javio službi da je gotov, pa B ne bi čekao. Ne menja ništa u priči o pauzi. Služba tada mora da proveri da ga vraća baš onaj čiji je, inače bi probuđeni A pustio zakup koji drži B.</li>
        <li><b>Nasumičan broj umesto rednog.</b> Razlikuje dva zakupa, ali ne kaže koji je noviji, pa skladište ne bi znalo koga da odbije.</li>
        <li><b>Gašenje starog procesa.</b> Pre nego što B krene, A se nasilno zaustavi ili mu se isključi pristup skladištu. Rešava isto, a traži vlast nad drugim računarom.</li>
        <li><b>Kako služba sama preživi pad.</b> Izdavanje brojeva mora da bude na jednom mestu koje ne gubi podatke. To rade etcd i ZooKeeper, i posebna je tema.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Ko izdaje broj, ko ga nosi, a ko ga proverava", height: 250,
    frames: () => [
      { on: ["l"], say: "<b>Služba za zaključavanje</b> odlučuje ko radi i izdaje brojeve. Jedino mesto na kome broj nastaje, i svaki sledeći je veći." },
      { on: ["a", "b"], n: true, say: "<b>Procesi</b> broj samo nose. Ne porede ga i ne tumače, pa ne može ni da ih prevari pogrešan sat." },
      { on: ["s"], n: true, w: true, say: "<b>Skladište</b> poredi. Obe strelice ka njemu nose broj, i dovoljno je da zapamti najveći." },
      { on: ["s"], n: true, w: true, cut: true, say: "Služba i skladište <b>ne razgovaraju</b>. Skladište ne zna čiji je zakup ni kada ističe, i baš zato radi i kad služba ne odgovara." },
    ],
    draw(f) {
      const s = (k) => (f.on.includes(k) ? "active" : "idle"), L = { x: 20, y: 88, w: 170, h: 70 }, A = { x: 300, y: 20, w: 150, h: 60 }, B = { x: 300, y: 168, w: 150, h: 60 }, S = { x: 560, y: 88, w: 180, h: 70 };
      return [...box("l", L, "služba", { lines: ["poslednji broj: 2"], state: s("l") }), ...box("a", A, "proces A", { lines: [f.n ? "nosi 1" : "čeka"], state: s("a") }), ...box("b", B, "proces B", { lines: [f.n ? "nosi 2" : "čeka"], state: s("b") }), ...box("s", S, "skladište", { lines: [f.w ? "najveći viđen: 2" : "raspored"], state: f.cut ? "found" : s("s") }),
        ...wire("la", L, A, { state: f.n ? "active" : "idle" }), ...wire("lb", L, B, { state: f.n ? "active" : "idle" }), ...(f.w ? [...wire("as", A, S, { state: "compare" }), ...wire("bs", B, S, { state: "found" })] : []),
        ...(f.cut ? [label("no", 375, 128, "nema veze", { anchor: "middle" })] : [])];
    },
  };
  const early = {
    label: "B dopunjuje raspored, a zakasneli A stigne prvi", height: 260,
    frames: () => [
      { plan: "1 2", seen: "nema", a: "pauza", b: "čeka", say: "Drugačiji posao: raspored već ima pakete 1 i 2, a proces ga pročita i <b>dopiše</b> svoje. A ima broj 1, i stoji. Zakup mu ističe." },
      { plan: "1 2", seen: "nema", a: "pauza", b: "pročitao 1 2", on: "b", say: "B dobija broj 2 i čita raspored: 1 i 2. Još ništa nije upisao, pa skladište za broj 2 ne zna." },
      { plan: "1 2 3", seen: "1", a: "dopisao 3", b: "pročitao 1 2", on: "a", say: "A se budi i dopisuje paket 3, sa brojem 1. Većeg broja skladište nije videlo, pa <b>prima</b>." },
      { plan: "1 2 4", seen: "2", a: "misli: gotovo", b: "upisao 1 2 4", on: "b", bad: true, say: "B upisuje ono što je pročitao, uz svoj paket 4. Broj 2 je u redu, i upis prolazi. Paket 3 je <b>nestao</b>, iako je redni broj bio na svakom upisu." },
      { plan: "1 2", seen: "2", a: "pauza", b: "najavio 2", on: "b", again: true, say: "Popravka: B prvo <b>najavi</b> svoj broj, pa tek onda čita. Skladište od tog trenutka zna za 2." },
      { plan: "1 2", seen: "2", a: "odbijen", b: "pročitao 1 2", on: "a", again: true, no: true, say: "A se budi i šalje broj 1. Sada je manji od viđenog, pa je odbijen. A to sazna, i paket 3 ostaje u porudžbinama." },
      { plan: "1 2 3 4", seen: "2", a: "odbijen", b: "upisao sve", on: "b", again: true, ok: true, say: "Između čitanja i upisa niko stariji nije mogao da uđe. B upiše i paket 3, koji nađe među porudžbinama, i svoj. Cena je jedan zahtev više na početku." },
    ],
    draw(f) {
      const st = (k) => (f.on === k ? "active" : "idle"), A = { x: 20, y: 60, w: 170, h: 70 }, S = { x: 285, y: 60, w: 190, h: 90 }, B = { x: 570, y: 60, w: 170, h: 70 };
      return [strong("h", 380, 32, f.again ? "sa najavom broja" : "bez najave", { anchor: "middle" }), ...box("a", A, "A, broj 1", { lines: [f.a], state: f.no ? "compare" : st("a") }), ...box("s", S, "skladište", { lines: [`paketi: ${f.plan}`, `najveći broj: ${f.seen}`], state: f.bad ? "compare" : f.ok ? "found" : "seen" }), ...box("b", B, "B, broj 2", { lines: [f.b], state: st("b") }),
        ...(f.on === "a" ? [mark.link("la", 193, 95, 281, 95, { arrow: true, state: f.no ? "compare" : "active" })] : f.on === "b" ? [mark.link("lb", 567, 95, 479, 95, { arrow: true, state: "active" })] : []),
        strong("r", 380, 214, f.bad ? "paket 3 je izgubljen" : f.no ? "zakasneli upis je odbijen" : f.ok ? "svi paketi su tu" : `u skladištu: ${f.plan}`, { anchor: "middle", size: 16 })];
    },
  };

  LC.start({
    title: "Lease with fencing token", group: "Reliability", home: "architecture/index.html", strict: true,
    summary: "Procesu koji je zastao istekne zakup, a on to ne zna. Redni broj uz svaki upis dozvoli skladištu da odbije zakasnelog.",
    input: {
      fields: [{ id: "packages", label: "paketa na početku", size: 3 }, { id: "ttl", label: "zakup traje", size: 3 }, { id: "pause", label: "pauza traje", size: 3 }, { id: "when", label: "pauza pre (1) ili posle (2) provere", size: 3 }],
      presets: [
        { label: "Pauza posle provere", values: { packages: "3", ttl: "10", pause: "15", when: "2" } },
        { label: "Pauza pre provere", values: { packages: "3", ttl: "10", pause: "15", when: "1" } },
        { label: "Zakasni, ali pre drugog", values: { packages: "3", ttl: "10", pause: "8", when: "2" } },
        { label: "Kratka pauza", values: { packages: "5", ttl: "12", pause: "4", when: "2" } },
        { label: "Dug zakup, još duža pauza", values: { packages: "2", ttl: "20", pause: "30", when: "2" } },
        { label: "Bez pauze", values: { packages: "3", ttl: "8", pause: "0", when: "1" } },
      ],
      parse(v) {
        const int = (t, lo, hi, what) => { const s = t.trim(); if (!/^\d+$/.test(s) || +s < lo || +s > hi) throw new Error(`${what}: ceo broj od ${lo} do ${hi}.`); return +s; };
        const input = { packages: int(v.packages, 1, 8, "Paketa"), ttl: int(v.ttl, 5, 20, "Zakup"), pause: int(v.pause, 0, 30, "Pauza"), when: int(v.when, 1, 2, "Mesto pauze") };
        if (input.pause === input.ttl) throw new Error("Pauza i zakup iste dužine: oba upisa bi pala u isti trenutak. Promeni jedno za bar 1.");
        return input;
      },
      random(rnd) {
        const ttl = 5 + Math.floor(rnd() * 16); let pause = Math.floor(rnd() * 31);
        if (pause === ttl) pause = ttl - 1;
        return { packages: 1 + Math.floor(rnd() * 8), ttl, pause, when: 1 + Math.floor(rnd() * 2) };
      },
      // Prva dva rešenja greše po opisanom pravilu, i od njih se to i traži.
      valid({ packages: n, ttl, pause, when }, answer, scene) {
        if (scene.id === "zadatak") return answer === `oba smatraju da je njihov: ${pause >= ttl ? 4 : Math.max(0, 4 + pause - ttl)}`;
        const after = pause > ttl, quit = scene.id === "provera" && when === 1 && 2 + pause >= ttl;
        const wrong = after && scene.id !== "redni-broj" && !quit;
        return answer === `u rasporedu ${wrong ? n : n + 1} od ${n + 1}; odbijeno ${after && scene.id === "redni-broj" ? 1 : 0}, odustalo ${quit ? 1 : 0}`;
      },
    },
    scenes: [task, only, check, fencing],
    compare,
    deep: {
      title: "Lease with fencing token, dublje",
      figures: { "Struktura": roles, "Rešenje": early },
      article: [
        ["Problem", `
          <p>Pravo na posao je zapisano na jednom računaru, posao radi drugi, a podaci su na trećem. Svaka od te tri strane može da stane ili da zakasni nezavisno od ostalih. Zato „imam pravo“ nikad nije činjenica o sadašnjosti, nego sećanje na trenutak kad je služba odgovorila.</p>`],
        ["Rešenje", `
          <p>Umesto da svi znaju ko trenutno ima pravo, dovoljno je da se prava mogu <b>poređati</b>. Redni broj to daje. Mesto na kome se podaci menjaju pamti dokle je stiglo, i ne prima ništa starije.</p>
          <p>Slika pokazuje slučaj u kome ni to nije dovoljno: novi vlasnik čita pre nego što se javi. Test ${code("announcing_closes_the_early_gap")} prolazi oba puta, bez najave i sa njom.</p>`],
        ["Analogija", `
          <p>Ključ od hotelske sobe. Kad gost ostane duže nego što je plaćeno, recepcija ne mora da ga nađe i oduzme mu karticu. Izda novu sledećem gostu, a brava od prvog otvaranja novom karticom prestaje da prima staru. Odluku donosi brava, a ne gost koji tvrdi da je soba njegova.</p>`],
        ["Struktura", `
          <ul><li><b>Služba</b>: ko ima zakup, do kada, i poslednji izdat broj.</li>
          <li><b>Zakup</b>: rok i redni broj, jedan po dobijenom pravu.</li>
          <li><b>Proces</b>: šalje broj uz <b>svaki</b> upis, i staje kad bude odbijen.</li>
          <li><b>Skladište</b>: uz podatak čuva najveći viđen broj, i poredi ga u istoj radnji u kojoj upisuje.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Jedan od više jednakih procesa radi posao koji menja zajedničke podatke: noćni obračun, pravljenje rasporeda, spajanje fajlova.</li>
          <li>Bira se glavni proces, a stari glavni može da se vrati.</li>
          <li>Skladište ume da uradi uslovni upis.</li></ul>
          <p>Ne primenjuje se u jednom programu: tamo je obična brava i jednostavnija i jača. Ne treba ni kad je upis uvek isti, ma ko ga radio.</p>`],
        ["Kako se implementira", `
          <ol><li>Uzmi zakup od službe koja izdaje rastući broj. Ako ga ne izdaje, dodaj brojač koji se u istoj transakciji uveća kad se zakup dodeli.</li>
          <li>Dodaj kolonu za broj uz podatak koji se štiti.</li>
          <li>Svaki upis pretvori u uslovni: prolazi samo ako broj nije manji od zapisanog. Jednak mora da prođe, jer isti proces piše više puta.</li>
          <li>Ako posao čita pa dopunjuje, prvo upiši svoj broj, pa onda čitaj.</li>
          <li>Odbijen upis znači kraj posla. Ne ponavljaj ga sa istim brojem.</li>
          <li>Zakup produžavaj dok posao traje, a rok izaberi prema tome koliko dugo sme da se čeka posle pravog pada.</li>
          <li>Napiši test sa pauzom na <b>svakom</b> mestu između uzimanja zakupa i upisa. Vreme neka bude broj koji test zadaje, a ne pravi sat.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> ispravnost ne zavisi od roka. Rok može da bude kratak, pa je oporavak brz, a pogrešno procenjen rok donosi samo suvišan rad.</li>
          <li><b>Za:</b> skladište ne pita službu, pa nema novog poziva preko mreže pri upisu.</li>
          <li><b>Protiv:</b> svako mesto u koje se upisuje mora da proverava broj. Jedno zaboravljeno mesto prima sve kao i pre.</li>
          <li><b>Protiv:</b> posao koji je zakasneli proces već uradio propada, i to se sazna tek na kraju.</li>
          <li><b>Protiv:</b> ne pokriva radnje izvan skladišta. Poruka kupcu koju pošalje A stigne, sa brojem ili bez njega.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../optimistic_concurrency/index.html"><b>Optimistic concurrency</b></a> koristi isti uslovni upis, a čuva od izgubljene izmene među jednakima. Broj tamo raste sa svakom izmenom zapisa, a ovde sa svakim zakupom.</li>
          <li><a href="../idempotency/index.html"><b>Idempotency</b></a> štiti od istog posla urađenog dvaput. Redni broj štiti od zastarelog posla. Kad B ponovi ono što je A već poslao napolje, treba i ono prvo.</li>
          <li><a href="../outbox/index.html"><b>Transactional outbox</b></a>: pošiljalac poruka je tipičan posao koji sme da radi jedan. Tamo je dvostruko slanje već dozvoljeno, pa je zakup samo ušteda, i redni broj ne mora da postoji.</li>
          <li><a href="../../memory/shared_state/index.html"><b>Arc i Mutex</b></a> i <a href="../../rust_patterns/lock_scope/index.html"><b>Short lock scope</b></a>: isto pitanje u jednom programu, gde rok ne postoji.</li>
          <li><a href="../circuit_breaker/index.html"><b>Circuit breaker</b></a> takođe donosi odluku po isteku vremena, ali pogrešna odluka tamo ne kvari podatke.</li><li><a href="../quorum/index.html"><b>Quorum reads and writes</b></a>: šta znači da se većina kopija složila.</li></ul>`],
      ],
    },
  });
})();
