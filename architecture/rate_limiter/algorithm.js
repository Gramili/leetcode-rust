// Rate limiter: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  // Isto kao u src/ i u testovima.
  const LIMIT = 5, WINDOW = 10, EVERY = 2, END = 24;

  // ---------- račun ----------
  /** Jedan red po zahtevu: kad je stigao, da li je prošao, i stanje ograničenja odmah posle njega. */
  const simulate = (kind, { times, burst }) => {
    let window = 0, count = 0, log = [], tokens = burst, filled = 0;
    return times.map((t, i) => {
      let ok, more = {};
      if (kind === "fixed") {
        const w = Math.floor(t / WINDOW), fresh = w !== window;
        if (fresh) { window = w; count = 0; }
        ok = count < LIMIT; if (ok) count++;
        more = { fresh };
      } else if (kind === "sliding") {
        const out = log.filter((x) => t - x >= WINDOW);
        log = log.filter((x) => t - x < WINDOW);
        ok = log.length < LIMIT; if (ok) log = [...log, t];
        more = { out };
      } else {
        const got = Math.floor((t - filled) / EVERY), before = tokens;
        filled += got * EVERY; tokens = Math.min(tokens + got, burst);
        more = { added: tokens - before };
        ok = tokens > 0; if (ok) tokens--;
      }
      return { t, i, ok, window, count, log, tokens, filled, ...more };
    });
  };
  const peak = (times, width) => Math.max(0, ...times.map((a) => times.filter((t) => t >= a && t < a + width).length));
  const summary = (rows) => { const p = rows.filter((r) => r.ok).map((r) => r.t); return { n: p.length, ten: peak(p, WINDOW), two: peak(p, 2) }; };
  const line = (rows) => { const s = summary(rows); return `propušteno ${s.n} od ${rows.length}; najviše u 10 s: ${s.ten}, u 2 s: ${s.two}`; };

  // ---------- zahtevi kroz vreme ----------
  const X = 110, S = 26, BASE = 138, px = (t) => X + t * S;
  /** Zahtevi su naslagani iznad svoje sekunde. `state(r)` daje boju zahteva. */
  const traffic = (rows, now, state) => {
    const m = [label("rl", X - 14, 128, "zahtevi", { anchor: "end" }), label("sl", X - 14, 160, "sekunda", { anchor: "end" })], pile = {};
    for (let t = 0; t < END; t++) if (t !== now) m.push(label(`t${t}`, px(t) + 12, 160, t, { anchor: "middle", size: 12 }));
    if (now != null) m.push(mark.cell("now", px(now), 145, 24, 20, now, { size: 13, state: "active" }));
    for (const r of rows) { const k = (pile[r.t] = (pile[r.t] ?? -1) + 1); m.push(mark.cell(`r${r.i}`, px(r.t), BASE - 22 - k * 23, 23, 21, "", { state: state(r) })); }
    return m;
  };
  /** Kadar po sekundi u kojoj nešto stigne. `tell` dobija zahteve te sekunde. */
  const story = (kind, input, tell) => {
    const rows = simulate(kind, input);
    return [...new Set(input.times)].map((t) => {
      const now = rows.filter((r) => r.t === t), ok = now.filter((r) => r.ok).length;
      return { t, ...tell({ t, now, ok, no: now.length - ok, last: now.at(-1), head: now[0] }) };
    });
  };
  const passes = (ok, no) => (no === 0 ? `Prolazi: ${code(ok)}.` : ok === 0 ? `Odbijeno: ${code(no)}.` : `Prolazi: ${code(ok)}, odbijeno: ${code(no)}.`);
  const scene = (kind, f, input, extra) => {
    const rows = simulate(kind, input), last = rows.filter((r) => r.t <= f.t).at(-1);
    const m = traffic(rows, f.t < 0 || f.end ? null : f.t, (r) => (r.t > f.t ? "ghost" : r.ok ? (r.t === f.t && !f.end ? "active" : "found") : "compare"));
    m.push(...extra(last, rows.filter((r) => r.t <= f.t)));
    if (f.end) m.push(mark.text("sum", X, 282, line(rows), { size: 14, cls: "strong" }));
    return m;
  };
  /** Pet (ili `n`) mesta u redu ispod ose: brojač, zapamćena vremena ili žetoni. */
  const slots = (name, n, text, state) => [label("st", X - 14, 236, name, { anchor: "end" }), ...Array.from({ length: n }, (_, i) => mark.cell(`s${i}`, X + i * 56, 216, 50, 30, text(i), { size: 13, state: state(i) }))];

  // ---------- 0. zadatak ----------
  const widest = (times, width) => times.reduce((b, a) => { const n = times.filter((t) => t >= a && t < a + width).length; return n > b.n ? { a, n } : b; }, { a: 0, n: 0 });
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kojih deset sekundi?", height: 262,
    lead: "Dogovor sa kupcem glasi: pet zahteva na deset sekundi. Pre nego što se dogovor pretvori u kod, treba odgovoriti od kog trenutka se tih deset sekundi broji.",
    article: [
      ["Šta se tačno traži", `
        <p>Zahtevi jednog kupca stižu u zadatim sekundama. Za svaki treba odmah reći: prolazi ili se odbija. Ko je odbijen, dobije <code>429 Too Many Requests</code> i ne čeka u redu.</p>
        <p>Dogovor je ${LIMIT} zahteva na ${WINDOW} sekundi, dakle u proseku jedan na dve sekunde. Meri se koliko je propušteno, i koliko je najviše propušteno u bilo kojih 10 i bilo kojih 2 sekunde. Prvi broj kaže da li se poštuje dogovor, drugi koliki udar dobije server.</p>`],
      ["Zašto rečenica nije dovoljna", `
        <p>„Pet na deset sekundi“ se čita bar na tri načina: u svakom od unapred iscrtanih delova po deset, u <i>bilo kojih</i> deset uzastopnih, ili u proseku, uz dozvoljen kratak nalet. Za kupca koji šalje ravnomerno sva tri daju isto. Razlikuju se samo na naletu, a ograničenje postoji baš zbog naleta.</p>`],
      ["Vreme je ulaz", `
        <p>Nijedno rešenje ne čita sat. Sekunda dolaska je parametar funkcije <code>allow(now)</code>, pa test može da proveri granicu prozora bez čekanja. U programu se predaje vreme od početka rada, izmereno sa <code>Instant</code>, jer sistemski sat može da bude vraćen unazad.</p>`],
      ["Nije isto što i ograničen broj poziva", `
        <p>Stranica <a href="../bulkhead/index.html">Bulkhead</a> ograničava koliko poziva <b>traje</b> odjednom. Ovde se ograničava koliko ih <b>stigne</b> u nekom vremenu, ma koliko kratko trajali. Hiljadu brzih zahteva u sekundi pregrada propusti kroz dva mesta, jedan za drugim.</p>`],
    ],
    frames({ times }) {
      const n = (a, w) => times.filter((t) => t >= a && t < a + w).length, best = widest(times, WINDOW), two = widest(times, 2), f = [];
      f.push({ say: `Jedan kupac, zahteva: ${code(times.length)}. Svaki kvadrat je jedan zahtev, naslagan iznad svoje sekunde. Dogovor: ${code(LIMIT)} na ${code(`${WINDOW} s`)}.` });
      f.push({ a: 0, w: WINDOW, say: `Lenjir od deset sekundi, od nule: ispod njega je ${code(n(0, WINDOW))}.${n(0, WINDOW) <= LIMIT ? " Dogovor je poštovan." : " Dogovor je prekršen."}` });
      f.push({ a: WINDOW, w: WINDOW, say: `Sledećih deset, od desete sekunde: ${code(n(WINDOW, WINDOW))}.${n(WINDOW, WINDOW) <= LIMIT ? " Tu je u granici." : " To je već preko granice."}` });
      f.push({ a: best.a, w: WINDOW, best: true, say: `Isti lenjir, pomeren na ${code(best.a)}. sekundu: sada ih je ${code(best.n)}. ${best.n > Math.max(n(0, WINDOW), n(WINDOW, WINDOW)) ? "Nijedan zahtev nije dodat, samo je <b>drugačije mereno</b>." : "Više od ovoga nema ni na jednom mestu."}` });
      f.push({ a: two.a, w: 2, say: `A server ne oseća prosek od deset sekundi, nego udar. U ${two.a === 0 && two.n === 0 ? "bilo koje" : "najgore"} dve uzastopne sekunde stigne ${code(two.n)}.` });
      f.push({ a: two.a, w: 2, end: true, answer: `zahteva ${times.length}; najviše u 10 s: ${best.n}, u 2 s: ${two.n}`, say: `Dva pitanja, dakle: koliko prođe u <b>bilo kojih</b> deset sekundi, i koliko prođe odjednom. Svako rešenje obećava nešto drugo.` });
      return f;
    },
    draw(f, { times }) {
      const rows = times.map((t, i) => ({ t, i })), m = traffic(rows, null, (r) => (f.a == null ? "idle" : r.t >= f.a && r.t < f.a + f.w ? (f.best || f.w === 2 ? "compare" : "active") : "ghost"));
      if (f.a != null) {
        const from = px(f.a), w = Math.min(END - f.a, f.w) * S - 3, n = times.filter((t) => t >= f.a && t < f.a + f.w).length;
        m.push(mark.cell("ruler", from, 176, w, 26, "", { state: f.best || f.w === 2 ? "compare" : "active" }), label("rul", X - 14, 194, "lenjir", { anchor: "end" }));
        m.push(mark.text("rn", X, 226, `od ${f.a}. do ${f.a + f.w - 1}. sekunde: ${n}`, { size: 14, cls: "strong" }));
      }
      if (f.end) m.push(mark.text("sum", X, 250, `u bilo kojih 10 s: do ${peak(times, WINDOW)}, u bilo koje 2 s: do ${peak(times, 2)}`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. fiksni prozor ----------
  const fixed = {
    id: "fiksni", tab: "1. Fiksni prozor", name: "Fiksni prozor", file: "fixed_window", title: "Jedan brojač, koji se na svakih deset sekundi vraća na nulu", height: 300,
    lead: "Vreme je isečeno unapred: od 0 do 9, od 10 do 19. U svakom delu se broji do pet. Najmanje koda, i jedno mesto na kom ne radi: granica.",
    pro: "Dva broja po kupcu; lako se objasni i lako se broji u zajedničkom skladištu", con: "Oko granice prozora prođe duplo više od dogovorenog, i to za kratko vreme",
    article: [
      ["Zašto se ovako počinje", `
        <p>Rečenica iz dogovora se prepiše skoro doslovno. Broj prozora je <code>now / 10</code>, a kad se promeni, brojač kreće od nule. Pamti se koji je prozor i dokle se stiglo, ništa više.</p>`],
      ["Šta se dogodi na granici", `
        <p>Pet zahteva na kraju jednog prozora, pet na početku sledećeg. Oba brojača su uredna, a server je primio deset za nekoliko sekundi. Test <code>promises</code> prolazi kroz hiljadu slučajnih rasporeda: najviše što prođe u bilo kojih deset sekundi je 10, tačno duplo.</p>
        <p>Ne mora da bude zla namera. Kupac koji je odbijen u 9. sekundi, a zna da se brojač vraća u desetoj, sačekaće baš do tada. I svi ostali kupci će, u istoj sekundi. O takvom poravnanju je <a href="../retry_backoff/index.html">Retry with backoff and jitter</a>.</p>`],
      ["I druga strana iste mane", `
        <p>Ko potroši pet u prvoj sekundi prozora, čeka devet sekundi do sledećeg. Ko ih potroši u poslednjoj, ne čeka ništa. Isto ponašanje, a kazna zavisi od toga kako je vreme isečeno.</p>`],
      ["Kada je dovoljno", `
        <p>Kad se broji nešto što se plaća po danu ili mesecu: „hiljadu izveštaja mesečno“. Tada granica prozora nije mana nego pravilo, a kupac i očekuje da se prvog u mesecu kreće od nule.</p>`],
    ],
    frames(input) {
      let seen = false;
      const f = story("fixed", input, ({ t, ok, no, last, head }) => {
        const jump = head.fresh && seen, first = !seen; seen = true;
        return {
          hl: [no ? "if self.count == LIMIT {" : head.fresh ? "self.count = 0;" : "self.count += 1;"],
          say: `${head.fresh ? `${code(t)}. sekunda je u novom prozoru, pa brojač kreće od nule${jump ? ", <b>ma šta bilo sekundu ranije</b>" : ""}. ` : `Sekunda ${code(t)}, ${first ? "prvi" : "isti"} prozor. `}${passes(ok, no)} Brojač je na ${code(last.count)}${last.count === LIMIT && ok ? ", i do kraja prozora niko više ne prolazi" : ""}.`,
        };
      }), rows = simulate("fixed", input), s = summary(rows);
      f.unshift({ t: -1, hl: ["let window = now / WINDOW;"], say: `Prozori su iscrtani unapred i ne pomeraju se. U svakom sme da prođe ${code(LIMIT)}.` });
      f.push({ t: input.times.at(-1), end: true, answer: line(rows), hl: ["if window != self.window {"], say: s.ten > LIMIT ? `Nijedan brojač nije prešao ${code(LIMIT)}, a u deset uzastopnih sekundi je prošlo ${code(s.ten)}. Granica prozora je mesto na kom dogovor ne važi.` : `U bilo kojih deset sekundi najviše ${code(s.ten)}. Ovog puta nalet nije pao na granicu, pa se mana ne vidi.` });
      return f;
    },
    draw: (f, input) => scene("fixed", f, input, (last, rows) => {
      const m = [label("wl", X - 14, 194, "prozori", { anchor: "end" })], now = last?.window ?? 0;
      [0, 1, 2].forEach((w) => m.push(mark.cell(`w${w}`, px(w * WINDOW), 176, Math.min(WINDOW, END - w * WINDOW) * S - 4, 26, last && w <= now ? `${rows.filter((r) => r.ok && Math.floor(r.t / WINDOW) === w).length} od ${LIMIT}` : "", { size: 13, state: !last || w > now ? "ghost" : w === now && !f.end ? "active" : "seen" })));
      return [...m, ...slots("brojač", LIMIT, () => "", (i) => (i < (last?.count ?? 0) ? "seen" : "ghost"))];
    }),
  };

  // ---------- 2. klizni prozor ----------
  const sliding = {
    id: "klizni", tab: "2. Klizni prozor", name: "Klizni prozor", file: "sliding_window", title: "Poslednjih deset sekundi, gledano od svakog zahteva", height: 300,
    lead: "Lenjir putuje sa vremenom, pa granice nema. Da bi se znalo šta ispada iza njega, pamti se vreme svakog propuštenog zahteva.",
    pro: "Dogovor važi doslovno: nikad više od pet u bilo kojih deset sekundi", con: "Pamti vreme svakog propuštenog zahteva; posle naleta kupac čeka dugo, pa sme odjednom sve",
    article: [
      ["Ideja", `
        <p>Na svaki zahtev se postavi isto pitanje: koliko je propušteno u poslednjih deset sekundi? Vremena stoje u redu, najstarije napred. Sve što je napunilo deset sekundi ispadne, i ono što ostane je odgovor. O istoj tehnici nad nizom govori <a href="../../concepts/klizni-prozor.html">Sliding window</a>.</p>`],
      ["Zašto je tačno", `
        <p>Uzmi bilo kojih deset uzastopnih sekundi, i poslednji propušteni zahtev u njima. Kad je on stigao, svi raniji iz tih deset sekundi još su bili u redu, a propušten je samo zato što ih je bilo najviše četiri. Sa njim ih je najviše pet.</p>`],
      ["Odbijeni se ne pamte", `
        <p>Kad bi i odbijeni ulazili u red, kupac koji uporno pokušava stalno bi produžavao sopstvenu zabranu. Neki to namerno žele. Tada to mora da piše u dogovoru, jer kupac inače ne razume zašto posle deset sekundi i dalje ne prolazi.</p>`],
      ["Šta kupac oseti", `
        <p>Ko pošalje pet odjednom, sledećih deset sekundi ne prolazi ništa, pa se svih pet mesta oslobodi u istom trenutku. Server dobija udar, tišinu, pa opet udar. Dogovor je poštovan, a posao je neravnomeran koliko dogovor dozvoljava.</p>`],
      ["Memorija", `
        <p>Do pet vremena po kupcu je sitnica. Kod dogovora „10.000 na sat“ to je do 10.000 vremena za svakog kupca koji ih potroši. Zato se veliki prozori često računaju približno, iz dva brojača; vidi „Šta je izostavljeno“ u poređenju.</p>`],
    ],
    frames(input) {
      const f = story("sliding", input, ({ t, now, ok, no, last }) => {
        const out = now.flatMap((r) => r.out), from = t - WINDOW + 1;
        return {
          hl: [no ? "if self.passed.len() == LIMIT {" : out.length ? "self.passed.pop_front();" : "self.passed.push_back(now);"],
          say: `Prozor je od ${code(Math.max(0, from))}. do ${code(t)}. sekunde.${out.length ? ` Iz njega ${out.length === 1 ? "ispada" : "ispadaju"} ${code(out.join(" "))}.` : ""} ${passes(ok, no)}${no && !ok ? ` Najstariji propušteni je iz ${code(last.log[0])}. sekunde, pa mesta nema do ${code(last.log[0] + WINDOW)}.` : ` U prozoru ih je sada ${code(last.log.length)}.`}`,
        };
      }), rows = simulate("sliding", input), s = summary(rows), b = summary(simulate("bucket", input));
      f.unshift({ t: -1, hl: ["passed: VecDeque<u32>,"], say: `Prozor se završava sekundom u kojoj zahtev stigne. Pamti se vreme svakog propuštenog, a mesta je ${code(LIMIT)}.` });
      f.push({ t: input.times.at(-1), end: true, answer: line(rows), hl: ["while self.passed.front().is_some_and(|t| now - t >= WINDOW) {"], say: `U bilo kojih deset sekundi najviše ${code(s.ten)}, i to važi za <b>svaki</b> raspored. ${s.n < b.n ? `Cena: propušteno je ${code(s.n)}, a kofa sa žetonima bi propustila ${code(b.n)}.` : `Propušteno je ukupno ${code(s.n)}.`}` });
      return f;
    },
    draw: (f, input) => scene("sliding", f, input, (last) => {
      const from = Math.max(0, f.t - WINDOW + 1), m = [label("wl", X - 14, 194, "prozor", { anchor: "end" })];
      m.push(mark.cell("w0", px(f.t < 0 ? 0 : from), 176, (f.t < 0 ? 1 : f.t - from + 1) * S - 4, 26, "", { state: f.t < 0 ? "ghost" : f.end ? "seen" : "active" }));
      return [...m, ...slots("pamti", LIMIT, (i) => (last?.log[i] != null ? `${last.log[i]}. s` : ""), (i) => (last?.log[i] != null ? "seen" : "ghost"))];
    }),
  };

  // ---------- 3. kofa sa žetonima ----------
  const bucket = {
    id: "kofa", tab: "3. Token bucket", name: "Token bucket", file: "token_bucket", title: "Žetoni stižu ravnomerno, a nalet troši ušteđene", height: 300, best: true,
    lead: "Dogovor se rastavi na dva broja: jedan žeton na dve sekunde, i kofa u koju stane nekoliko njih. Prvi je prosek, drugi je najveći nalet.",
    pro: "Tri broja po kupcu; prosek i nalet se biraju odvojeno; posle naleta kupac opet prolazi čim stigne prvi žeton", con: "U deset sekundi može da prođe više od pet: ceo nalet, i uz njega žetoni koji u međuvremenu stignu",
    article: [
      ["Ideja", `
        <p>Svaki zahtev uzme žeton. Ko ga ne nađe, odbijen je. Žetoni stižu stalnim tempom, a kofa ima vrh: višak se preliva. Ko je neko vreme ćutao, ima punu kofu i sme nalet. Ko šalje bez prestanka, prolazi tačno tempom kojim žetoni stižu.</p>`],
      ["Šta se tačno obećava", `
        <p>U bilo kojih nekoliko sekundi prođe najviše <b>puna kofa i žetoni koji za to vreme stignu</b>. Test <code>promises</code> to proverava za svaku dužinu od 1 do 20 sekundi, na hiljadu slučajnih rasporeda i za sve veličine kofe od 1 do 5.</p>
        <p>Za kofu od tri i deset sekundi to je 3 + 5 = 8, dakle više od pet iz dogovora. Zato uz kofu dogovor treba i <i>napisati</i> drugačije: „jedan zahtev na dve sekunde, uz nalet do tri“.</p>`],
      ["Bez posla u pozadini", `
        <p>Nijedna nit ne sipa žetone. Kad zahtev stigne, iz proteklog vremena se izračuna koliko ih je trebalo da stigne. Kupac koji se ne javlja ne troši ništa sem ta tri broja, a pravilo se zove kad i zahtev.</p>`],
      ["Zamka: započet žeton", `
        <p>Posle dopune je najlakše napisati <code>filled = now</code>. To baci ostatak: ako je od poslednjeg žetona prošla sekunda, a treba dve, ta sekunda se zaboravi. Kupac koji pita svake sekunde tako <b>nikad</b> ne dočeka nov žeton. Zato se <code>filled</code> pomera za cele žetone. Slika je uz odeljak „Rešenje“ u tabu „Dublje“, a ishod proverava test <code>dropping_the_remainder_starves</code>.</p>`],
      ["Koliko velika kofa", `
        <p>Jedan broj, dve krajnosti. Kofa od jednog žetona propušta najviše jedan zahtev odjednom, pa odbija i stranicu koja se otvara sa tri poziva. Velika kofa propusti veliki nalet. Dobra mera je najveći nalet koji <i>server</i> podnosi, a ne onaj koji bi kupac voleo.</p>`],
      ["Detalji u Rustu", `
        <p><code>now - self.filled</code> pretpostavlja da vreme ne ide unazad. Sa <code>Instant</code> je tako. Kad vreme stiže spolja, od drugog računara, tu ide <code>saturating_sub</code>: inače oduzimanje u debug izdanju padne, a u release izdanju da ogroman broj i punu kofu.</p>
        <p>Metoda traži <code>&amp;mut self</code>, pa dve niti ne mogu istovremeno da uzmu isti žeton. Kad ih ima više, oko stanja ide brava. Držati je treba samo dok traje <code>allow</code>, a ne i dok se zahtev obrađuje; vidi <a href="../../rust_patterns/lock_scope/index.html">Short lock scope</a>.</p>`],
    ],
    frames(input) {
      const f = story("bucket", input, ({ t, now, ok, no, last, head }) => ({
        hl: [no ? "if self.tokens == 0 {" : head.added ? "self.tokens = (self.tokens + fresh).min(self.burst);" : "self.tokens -= 1;"],
        say: `Sekunda ${code(t)}. ${head.added ? `Od poslednje dopune ${head.added === 1 ? "stigao je jedan žeton" : `stiglo ih je ${code(head.added)}`}. ` : ""}${passes(ok, no)} ${last.tokens ? `U kofi ostaje ${code(last.tokens)}.` : `Kofa je prazna, a sledeći žeton stiže u ${code(last.filled + EVERY)}. sekundi.`}`,
      })), rows = simulate("bucket", input), s = summary(rows), w = summary(simulate("sliding", input));
      f.unshift({ t: -1, hl: ["tokens: burst,"], say: `Kofa prima ${code(input.burst)}, i na početku je puna. Nov žeton stiže svake druge sekunde, što je isti prosek: pet na deset sekundi.` });
      f.push({ t: input.times.at(-1), end: true, answer: line(rows), hl: ["let fresh = (now - self.filled) / EVERY;"], say: `Propušteno je ${code(s.n)}${s.n === w.n ? ", kao i kod kliznog prozora" : `, a kod kliznog prozora ${code(w.n)}`}. ${s.ten > LIMIT ? `U deset sekundi je prošlo i ${code(s.ten)}: nalet, pa žetoni koji su stigli posle njega. To je dozvoljeno, i zato mora da piše u dogovoru.` : `U deset sekundi najviše ${code(s.ten)}.`}` });
      return f;
    },
    draw: (f, input) => scene("bucket", f, input, (last) => {
      const n = last ? last.tokens : input.burst, at = f.t < 0 ? 0 : f.t, m = [label("wl", X - 14, 194, "stižu", { anchor: "end" })];
      for (let t = EVERY; t < END; t += EVERY) m.push(mark.cell(`d${t}`, px(t), 176, 23, 26, "+1", { size: 12, state: t > at || f.t < 0 ? "ghost" : t === at && !f.end ? "active" : "seen" }));
      return [...m, ...slots("kofa", input.burst, (i) => (i < n ? "žeton" : ""), (i) => (i < n ? "found" : "ghost"))];
    }),
  };

  const compare = {
    verdictTitle: "Izabrano: token bucket",
    verdict: () => `<p>Jedino rešenje u kom se udar na server i prosek kupca biraju <b>odvojeno</b>. Uz istih pet zahteva na deset sekundi u proseku, server zna da odjednom dobija najviše tri, a kupac posle naleta ne ćuti deset sekundi, nego nastavlja svake druge.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad dogovor doslovno kaže „najviše pet u bilo kojih deset sekundi“. Na početnom primeru kofa propusti sedam u deset sekundi. Ako tuđ servis tako broji <i>nas</i>, uzmi klizni prozor, inače će nas odbijati.</li>
      <li><b>I gde još:</b> kod naleta posle tišine. Pet zahteva odjednom oba prozora puste, a kofa od tri odbije dva. Ko je do tada ćutao ne razume zašto.</li>
      <li><b>Teže se objašnjava.</b> „Ostalo vam je 2 od 5 do 10.00“ kupac razume odmah. Za kofu se kaže kada stiže sledeći žeton.</li>
      <li><b>Kada prostije:</b> za mesečni paket po ugovoru dovoljan je brojač sa fiksnim prozorom.</li>
      <li><b>Brzina nije merena.</b> Sekunde na crtežu su zadate.</li></ul>`,
    article: [
      ["Četiri kupca, tri ograničenja", `
        <table><thead><tr><th>kupac</th><th>fiksni prozor</th><th>klizni prozor</th><th>kofa od 3</th></tr></thead><tbody>
        <tr><td>nalet na granici (13 zahteva)</td><td>prođe 10; u 10 s <b>10</b>, u 2 s <b>8</b></td><td>prođe 6; u 10 s 5, u 2 s 4</td><td>prođe 8; u 10 s <b>7</b>, u 2 s 4</td></tr>
        <tr><td>po jedan svake 2 s (12)</td><td>prođe 12</td><td>prođe 12</td><td>prođe 12</td></tr>
        <tr><td>po jedan svake sekunde (16)</td><td>prođe 10, u dva bloka po 5</td><td>prođe 10, u dva bloka po 5</td><td>prođe 10, pred kraj svaki drugi</td></tr>
        <tr><td>5 odjednom posle tišine</td><td>prođe 5</td><td>prođe 5</td><td>prođe <b>3</b></td></tr></tbody></table>
        <p>Treći red pokazuje razliku koju zbir krije. Svi propuste deset, ali prozori daju pet sekundi rada pa pet sekundi odbijanja, a kofa se posle početnog naleta ustali na svaki drugi zahtev. Sve redove proveravaju testovi.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>fiksni prozor</th><th>klizni prozor</th><th>kofa</th></tr></thead><tbody>
        <tr><td>dozvola 100 puta veća</td><td>jedan broj</td><td>jedan broj, i 100 puta više vremena u memoriji</td><td>nov tempo i nova kofa</td></tr>
        <tr><td>isti prosek, manji udar na server</td><td>kraći prozor i manja dozvola</td><td>kraći prozor i manja dozvola</td><td>manja kofa</td></tr>
        <tr><td>skup zahtev vredi kao pet običnih</td><td>povećaj brojač za 5</td><td>pet vremena umesto jednog</td><td>uzmi 5 žetona; kofa mora da ih primi</td></tr>
        <tr><td>javi kada da se pokuša opet</td><td>početak sledećeg prozora</td><td>kad najstariji napuni 10 s</td><td>kad stigne sledeći žeton</td></tr>
        <tr><td>svaki kupac za sebe</td><td>mapa kupac → ograničenje</td><td>isto</td><td>isto, a pune kofe smeju da se obrišu</td></tr></tbody></table>
        <p>U poslednjem redu je i jedna lepa osobina: puna kofa ima isto stanje kao nova, pa se zaboravljanjem ništa ne gubi. Mapa kupaca bi inače samo rasla.</p>`],
      ["Iz stvarnih sistema", `
        <p><a href="https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html" target="_blank" rel="noopener">Amazon API Gateway</a> koristi baš kofu sa žetonima, i podešavaju se ista dva broja: <i>rate</i> i <i>burst</i>. Dokumentacija upozorava da su to ciljevi, a ne zagarantovane granice.</p>
        <p>U Rustu postoji paket <a href="https://docs.rs/governor" target="_blank" rel="noopener"><code>governor</code></a>. On koristi srodan postupak, <i>Generic Cell Rate Algorithm</i>, i ume da vodi posebno stanje za svaki ključ, na primer za svakog kupca.</p>
        <p>Odgovor <code>429</code> opisuje <a href="https://www.rfc-editor.org/rfc/rfc6585#section-4" target="_blank" rel="noopener">RFC 6585</a>: uz njega sme da ide zaglavlje <code>Retry-After</code>, a kako se zahtevi broje namerno nije propisano.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Približan klizni prozor</b> iz dva brojača: prethodni prozor se uračuna srazmerno delu koji lenjir još pokriva. Dva broja umesto spiska vremena. <a href="https://blog.cloudflare.com/counting-things-a-lot-of-different-things/" target="_blank" rel="noopener">Cloudflare</a> ga je proverio na 400 miliona zahteva, i pogrešno je propušteno ili odbijeno 0,003 %.</li>
        <li><b>Leaky bucket kao red.</b> Zahtevi se ne odbijaju nego čekaju, i izlaze stalnim tempom. Dobro za posao u pozadini; kupac pred ekranom bi čekao bez objašnjenja.</li>
        <li><b>Ograničenje kod kupca.</b> Isti kod može da stoji i kod onoga ko šalje, da ne bi ni stigao do odbijanja. Tada se umesto odbijanja čeka na žeton.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Kofa po kupcu, ispred skupog posla", height: 250,
    frames: () => [
      { on: "ask", a: 3, b: 3, say: "Zahtev kupca A stiže pred <b>ograničenje</b>. Po ključu se nađe njegova kofa, i ničija druga." },
      { on: "ok", a: 2, b: 3, say: "Žeton postoji, pa zahtev ide dalje. Server ne zna da je neko brojao." },
      { on: "no", a: 0, b: 3, say: "Kad je kofa prazna, odgovor <code>429</code> odlazi odmah. Server za taj zahtev <b>nije ni čuo</b>, i u tome je ušteda." },
      { on: "other", a: 0, b: 2, say: "Kupac B ima svoju kofu. Prazna kofa kupca A njega ne usporava." },
    ],
    draw(f) {
      const A = { x: 16, y: 40, w: 110, h: 46 }, B = { x: 16, y: 164, w: 110, h: 46 }, Sv = { x: 590, y: 100, w: 150, h: 56 }, m = [];
      m.push(...box("a", A, "kupac A", { state: f.on === "other" ? "idle" : "active" }), ...box("b", B, "kupac B", { state: f.on === "other" ? "active" : "idle" }));
      const pail = (key, y, n, hot) => { m.push(mark.cell(key, 220, y, 220, 70, "", { state: hot ? (f.on === "no" ? "compare" : "active") : "idle" }), label(`${key}t`, 232, y + 18, key === "ka" ? "kofa A" : "kofa B")); for (let i = 0; i < 3; i++) m.push(mark.cell(`${key}${i}`, 232 + i * 66, y + 28, 60, 32, i < n ? "žeton" : "", { size: 13, state: i < n ? "found" : "ghost" })); };
      pail("ka", 28, f.a, f.on !== "other"); pail("kb", 152, f.b, f.on === "other");
      m.push(...box("s", Sv, "server", { lines: ["skup posao"], state: f.on === "ok" || f.on === "other" ? "found" : "idle" }));
      m.push(mark.link("aa", 129, 56, 216, 56, { arrow: true, state: f.on === "other" ? "idle" : "active" }), mark.link("bb", 129, 187, 216, 187, { arrow: true, state: f.on === "other" ? "active" : "idle" }));
      m.push(mark.link("as", 443, 63, 586, 116, { arrow: true, state: f.on === "ok" ? "active" : "idle" }), mark.link("bs", 443, 187, 586, 140, { arrow: true, state: f.on === "other" ? "active" : "idle" }));
      if (f.on === "no") m.push(mark.link("back", 216, 78, 129, 78, { arrow: true, state: "compare" }), mark.text("n429", 172, 104, "429", { size: 14, cls: "strong", anchor: "middle" }));
      return m;
    },
  };
  /** Kupac pita svake sekunde, kofa od jednog žetona: tačna dopuna i ona koja baci ostatak. */
  const starve = (keep) => { let tokens = 1, filled = 0; return Array.from({ length: 12 }, (_, now) => { const fresh = Math.floor((now - filled) / EVERY); filled = keep ? filled + fresh * EVERY : now; tokens = Math.min(1, tokens + fresh); const ok = tokens > 0; if (ok) tokens--; return ok; }); };
  const remainder = {
    label: "Kupac pita svake sekunde, žeton stiže svake druge", height: 220,
    frames: () => [
      { n: 1, say: "Kofa od jednog žetona. Prvi zahtev ga uzme, i u oba slučaja prolazi." },
      { n: 2, say: "Posle jedne sekunde žeton još nije gotov. Gornji račun to vreme pamti, a donji ga sa <code>filled = now</code> <b>zaboravi</b>." },
      { n: 3, say: "Posle druge sekunde gore stiže žeton. Dole je od poslednjeg pitanja prošla opet samo jedna sekunda." },
      { n: 12, say: "Tako ostaje zauvek: gore prolazi svaki drugi zahtev, dole nijedan posle prvog. Ko bi pitao ređe, prolazio bi; <b>kažnjen je onaj ko pita češće</b>." },
    ],
    draw(f) {
      const m = [];
      [[true, "filled += fresh * EVERY", 0], [false, "filled = now", 1]].forEach(([keep, name, r]) => {
        const y = 20 + r * 96, row = starve(keep);
        m.push(mark.text(`h${r}`, 40, y + 14, name, { size: 14, cls: "strong" }));
        row.forEach((ok, i) => m.push(mark.cell(`c${r}_${i}`, 40 + i * 56, y + 26, 50, 34, i < f.n ? (ok ? "prođe" : "429") : "", { size: 13, state: i >= f.n ? "ghost" : ok ? "found" : "compare" })));
      });
      m.push(label("s0", 40, 208, `sekunde od 0 do 11, prikazano prvih ${f.n}`));
      return m;
    },
  };
  const fleet = {
    label: "Tri servera, dozvoljen nalet je tri", height: 250,
    frames: () => [
      { got: [3, 3, 3], total: 9, own: true, say: "Svaki server ima <b>svoju</b> kofu. Raspodela šalje zahteve redom, pa kupac u istoj sekundi dobije tri dozvole: prođe devet." },
      { got: [1, 1, 1], total: 3, own: true, say: "Dozvola podeljena na tri. Zbir je tačan dok se zahtevi ravnomerno dele. Ko uvek stigne do istog servera, dobije <b>trećinu</b> svoje." },
      { got: [1, 1, 1], total: 3, shared: true, say: "Jedna kofa u <b>zajedničkom</b> skladištu. Tačno je, ali svaki zahtev sada ide i tamo, pa treba odlučiti šta kad ono ne radi." },
      { got: [2, 1, 1], total: 4, shared: true, race: true, say: "Zamka: dva servera pročitaju isti poslednji žeton, i oba ga uzmu. Čitanje i upis moraju da budu <b>jedna</b> radnja u skladištu." },
    ],
    draw(f) {
      const m = [], C = { x: 16, y: 92, w: 110, h: 56 }, K = { x: 560, y: 92, w: 180, h: 56 };
      m.push(...box("c", C, "kupac", { lines: [`prođe ${f.total}`], state: f.total > 3 ? "compare" : "found" }));
      f.got.forEach((n, i) => {
        const Sv = { x: 250, y: 16 + i * 78, w: 170, h: 56 };
        m.push(...box(`s${i}`, Sv, `server ${i + 1}`, { lines: [f.own ? `svoja kofa: ${n}` : `propustio ${n}`], state: f.race && i < 2 ? "compare" : "seen" }), ...wire(`w${i}`, C, Sv, {}));
        if (f.shared) m.push(...wire(`k${i}`, Sv, K, { state: f.race && i < 2 ? "compare" : "active" }));
      });
      if (f.shared) m.push(...box("k", K, "zajednička kofa", { lines: [f.race ? "poslednji žeton" : "3 žetona"], state: f.race ? "compare" : "active" }));
      return m;
    },
  };

  LC.start({
    title: "Rate limiter", group: "Reliability", home: "architecture/index.html", strict: true,
    summary: "Pet zahteva na deset sekundi na tri načina: fiksni prozor na granici propusti duplo, klizni pamti sva vremena, a kofa sa žetonima odvaja prosek od naleta.",
    input: {
      fields: [{ id: "times", label: "sekunde u kojima stižu zahtevi", size: 32 }, { id: "burst", label: "žetona u kofi", size: 3 }],
      presets: [
        { label: "Nalet na granici", values: { times: "7 9 9 9 9 10 10 10 10 11 13 16 18", burst: "3" } },
        { label: "Ravnomerno", values: { times: "0 2 4 6 8 10 12 14 16 18 20 22", burst: "3" } },
        { label: "Svake sekunde", values: { times: "0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15", burst: "3" } },
        { label: "Nalet posle tišine", values: { times: "6 6 6 6 6 9 12", burst: "3" } },
        { label: "Kofa od jednog", values: { times: "1 1 1 4 4 4 9 9 9", burst: "1" } },
      ],
      parse({ times, burst }) {
        const all = times.split(/[\s,]+/).filter(Boolean), bad = all.find((t) => !/^\d{1,2}$/.test(t) || +t >= END);
        if (bad) throw new Error(`„${bad}“: sekunda je ceo broj od 0 do ${END - 1}.`);
        const list = all.map(Number).sort((a, b) => a - b);
        if (!list.length || list.length > 16) throw new Error("Za prikaz treba od 1 do 16 zahteva.");
        if (list.some((t) => list.filter((x) => x === t).length > 5)) throw new Error("U istoj sekundi najviše 5 zahteva, da stanu na sliku.");
        if (!/^[1-5]$/.test(burst.trim())) throw new Error("U kofu staje od 1 do 5 žetona.");
        return { times: list, burst: +burst };
      },
      random(rnd) {
        const times = [], n = 1 + Math.floor(rnd() * 16), from = Math.floor(rnd() * 12), wide = 3 + Math.floor(rnd() * (END - from - 3));
        for (let i = 0; i < n * 3 && times.length < n; i++) { const t = from + Math.floor(rnd() * wide); if (times.filter((x) => x === t).length < 5) times.push(t); }
        return { times: times.sort((a, b) => a - b), burst: 1 + Math.floor(rnd() * 5) };
      },
      // Nezavisno: sekundu po sekundu, sa spiskom propuštenih umesto stanja ograničenja.
      valid({ times, burst }, answer, scene) {
        const through = [];
        let pail = burst;
        for (let s = 0; s < END; s++) {
          if (s && s % 2 === 0) pail = Math.min(burst, pail + 1);
          for (const _ of times.filter((t) => t === s)) {
            const used = scene.id === "fiksni" ? through.filter((t) => t - (t % 10) === s - (s % 10)).length : through.filter((t) => t > s - 10).length;
            if (scene.id === "zadatak") through.push(s);
            else if (scene.id === "kofa") { if (pail) { pail--; through.push(s); } } else if (used < 5) through.push(s);
          }
        }
        const most = (w) => { let best = 0; for (let a = 0; a < END; a++) best = Math.max(best, through.filter((t) => a <= t && t < a + w).length); return best; };
        const tail = `najviše u 10 s: ${most(10)}, u 2 s: ${most(2)}`;
        return answer === (scene.id === "zadatak" ? `zahteva ${times.length}; ${tail}` : `propušteno ${through.length} od ${times.length}; ${tail}`);
      },
    },
    scenes: [task, fixed, sliding, bucket],
    compare,
    deep: {
      title: "Rate limiter, dublje",
      figures: { "Struktura": roles, "Rešenje": remainder, "Jedan ili više servera": fleet },
      article: [
        ["Problem", `
          <p>Server deli isti rad na sve kupce. Jedan od njih, zbog greške u petlji ili zbog preterane želje, pošalje sto puta više nego ostali, i ostali čekaju. Njegovi zahtevi su ispravni, pa nema razloga da ih bilo koja druga provera odbije.</p>
          <p>Ograničenje uvodi pravilo pre rada: svako ima svoj deo, i višak se odbija dok je još jeftin.</p>`],
        ["Rešenje", `
          <p>Stanje po kupcu i jedna funkcija, <code>allow(now)</code>, koja odlučuje samo iz tog stanja i vremena. Izbor između tri oblika je izbor <b>šta se obećava</b>. Kod je kratak u sva tri, pa se greši u sitnicama, a slika pokazuje onu koja se najteže primeti: test sa retkim zahtevima prolazi i kad je račun pogrešan.</p>`],
        ["Analogija", `
          <p>Dete dobija džeparac od 10 dinara dnevno, a u kasicu staje 50. Ako nedelju dana ništa ne kupi, sme odjednom da potroši 50, ali ne 70, jer je višak ostao kod roditelja. Kad isprazni kasicu, i dalje svakog dana ima za jednu sitnicu. Niko ne mora da broji šta je kupljeno prošle srede; gleda se samo koliko je u kasici.</p>`],
        ["Struktura", `
          <ul><li><b>Ključ</b>: čiji je zahtev. Nalog je bolji od adrese, jer iza jedne adrese može da stoji cela firma.</li>
          <li><b>Stanje po ključu</b>: <code>Limiter</code>, dva ili tri broja.</li>
          <li><b>Pravilo</b>: <code>allow</code>, pre bilo kakvog skupog posla.</li>
          <li><b>Odgovor odbijenom</b>: <code>429</code> i kada vredi pokušati opet.</li></ul>`],
        ["Jedan ili više servera", `
          <p>Sve sa ove stranice radi u memoriji jednog programa. Čim servera ima više, pitanje je gde stoji kofa, i svaki odgovor nešto plaća. Prvi kadar proverava test <code>one_bucket_per_server</code>.</p>
          <p>Kad je stanje zajedničko, „pročitaj, uporedi, upiši“ u tri koraka ima rupu između njih. Dokumentacija za <a href="https://redis.io/docs/latest/commands/incr/" target="_blank" rel="noopener"><code>INCR</code> u Redisu</a> pokazuje baš brojač zahteva, trku koja u njemu nastaje između dve komande, i popravku skriptom koja se izvrši kao celina.</p>
          <p>Često je dovoljno grubo: svaki server ima svoju kofu, malo manju od pune dozvole. Cilj je zaštita servera, a ne knjigovodstvo, pa malo više ili manje nikome ne šteti. Kod naplate po zahtevu to ne važi.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Isti server koristi više kupaca, i jedan ne sme da ga potroši.</li>
          <li>Zahtev košta: šalje SMS, zove servis koji se plaća, pravi izveštaj.</li>
          <li>Nešto ne sme da se pokušava brzo: prijava lozinkom.</li></ul>
          <p>Ne primenjuje se kad je gužva od <i>mnogo</i> kupaca koji svi poštuju dogovor. Svako je u svojoj granici, a zbir ipak obori server. Tu treba ograničenje po serveru, a ne po kupcu.</p>`],
        ["Kako se implementira", `
          <ol><li>Napiši obećanje rečenicom sa brojevima, i iz nje izaberi oblik: „u bilo kojih“ je klizni prozor, „u proseku, uz nalet do“ je kofa.</li>
          <li>Odredi ključ, i šta je sa zahtevima bez ključa.</li>
          <li>Vreme primi kao parametar. Test neka obavezno ima zahteve sa obe strane granice, i kupca koji pita češće nego što stižu žetoni.</li>
          <li>Proveri pre skupog posla, ali posle provere ko je kupac. Inače svako može da potroši tuđu dozvolu.</li>
          <li>Briši stanje kupaca kojih dugo nema. Kod kofe je to svaka koja bi do sada bila puna.</li>
          <li>Prvo samo broji koga bi odbilo, bez odbijanja. Tek kad se vidi ko je to, uključi ga.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> odbijen zahtev košta prijem i kratak odgovor, a propušten ceo posao.</li>
          <li><b>Za:</b> jedan kupac troši svoj deo i ništa više.</li>
          <li><b>Protiv:</b> odbija i kad je server prazan. Pravilo gleda kupca, a ne opterećenje.</li>
          <li><b>Protiv:</b> broj neko mora da pogodi. Premali smeta ispravnim kupcima, preveliki ne štiti.</li>
          <li><b>Protiv:</b> kupac koji na <code>429</code> ponavlja odmah pravi više zahteva nego pre odbijanja.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../bulkhead/index.html"><b>Bulkhead</b></a> broji pozive koji traju, a ne one koji stižu. Spor servis zauzme pregradu i sa malo zahteva.</li>
          <li><a href="../retry_backoff/index.html"><b>Retry with backoff and jitter</b></a> je druga strana: šta kupac radi kad dobije <code>429</code>. I budžet za ponavljanja je kofa sa žetonima.</li>
          <li><a href="../circuit_breaker/index.html"><b>Circuit breaker</b></a> štiti od servisa koji ne radi, a ovo servis od kupca koji previše radi.</li>
          <li><a href="../../patterns/decorator/index.html"><b>Decorator</b></a>: ograničenje se obično obmota oko obrade zahteva, koja za njega ne zna.</li><li><a href="../../rust_patterns/atomic_updates/index.html"><b>Atomic update instead of load and store</b></a>: dve niti koje uzimaju poslednji žeton moraju da provere i umanje u jednom koraku.</li><li><a href="../consistent_hashing/index.html"><b>Consistent hashing</b></a>: kako isti kupac uvek stigne na isti server, pa njegov brojač stoji na jednom mestu.</li></ul>`],
      ],
    },
  });
})();
