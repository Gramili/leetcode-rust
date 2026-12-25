// Retry with backoff and jitter: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  // Isto kao u src/ i u testovima.
  const WORK = 10, RECEIVE = 1, SERVE = 2, ATTEMPTS = 6;
  const serve = (n) => Math.min(n, Math.floor(Math.max(0, WORK - n * RECEIVE) / SERVE));
  const limit = (failed) => Math.min(8, 2 ** failed);
  const generator = (seed) => { let s = seed; return (max) => { s = (s * 48271) % 2147483647; return 1 + (s % max); }; };

  // ---------- račun ----------
  /** Talasi: u kojoj sekundi ko šalje i ko dobije odgovor. `next[i]` je sledeći pokušaj kupca, ili null. */
  const simulate = (kind, { clients, up, seed }) => {
    const roll = generator(seed), next = Array(clients).fill(0), tries = Array(clients).fill(0), waves = [];
    for (;;) {
      const left = next.filter((t) => t !== null);
      if (!left.length) return waves;
      const t = Math.min(...left), ask = next.flatMap((n, i) => (n === t ? [i] : [])), room = t < up ? 0 : serve(ask.length), row = [];
      ask.forEach((i, k) => {
        const n = ++tries[i], ok = k < room, pause = ok || n === ATTEMPTS ? null : kind === "immediate" ? 1 : kind === "backoff" ? limit(n) : roll(limit(n));
        next[i] = pause === null ? null : t + pause;
        row.push({ i, n, ok, pause });
      });
      waves.push({ t, row, down: t < up, room });
    }
  };
  const count = (waves) => { const all = waves.flatMap((w) => w.row.map((r) => ({ ...r, t: w.t }))), ok = all.filter((r) => r.ok); return { sent: all.length, ok: ok.length, last: ok.length ? ok.at(-1).t : null }; };
  const line = (waves, n) => { const c = count(waves); return `odgovor dobilo ${c.ok} od ${n}; zahteva ${c.sent}; poslednji odgovor: ${c.last === null ? "nikad" : `${c.last}. s`}`; };

  // ---------- pokušaji kroz vreme ----------
  const X = 104, S = 20, LAST = 30;
  /** Red je kupac, kolona sekunda; broj u polju je redni broj pokušaja. */
  const timeline = (kind, f, input) => {
    const n = input.clients, waves = simulate(kind, input).filter((w) => w.t <= f.t), m = [label("ax", X - 14, 20, "sekunda", { anchor: "end", size: 12 })], px = (t) => X + t * S, base = 32 + n * 20 + 8;
    for (let t = 0; t <= LAST; t += 5) if (f.t < 0 || Math.abs(t - f.t) > 1) m.push(label(`t${t}`, px(t) + 9, 20, t, { anchor: "middle", size: 12 }));
    if (f.t >= 0) m.push(mark.cell("now", px(f.t) - 3, 6, 24, 20, f.t, { size: 13, state: "active" }));
    for (let i = 0; i < n; i++) m.push(label(`k${i}`, X - 14, 32 + i * 20 + 13, `kupac ${i + 1}`, { anchor: "end", size: 12 }));
    for (const w of waves) for (const r of w.row) m.push(mark.cell(`a${r.i}_${r.n}`, px(w.t), 32 + r.i * 20, 18, 17, r.n, { size: 12, state: r.ok ? "found" : w.t === f.t && !f.end ? "active" : "compare" }));
    m.push(label("sl", X - 14, base + 16, "server", { anchor: "end", size: 12 }));
    if (input.up) m.push(mark.cell("down", X, base, input.up * S - 2, 22, input.up > 3 ? "ne radi" : "", { size: 12, state: "compare" }));
    m.push(mark.cell("up", px(input.up), base, (LAST + 1 - input.up) * S - 2, 22, "radi", { size: 12, state: "found" }));
    m.push(label("al", X - 14, base + 45, "stiglo", { anchor: "end", size: 12 }), label("ol", X - 14, base + 69, "odgovoreno", { anchor: "end", size: 12 }));
    for (const w of waves) m.push(mark.cell(`c${w.t}`, px(w.t), base + 30, 18, 20, w.row.length, { size: 12, state: w.t === f.t && !f.end ? "active" : "seen" }), mark.cell(`o${w.t}`, px(w.t), base + 54, 18, 20, w.room, { size: 12, state: w.room ? "found" : "compare" }));
    if (f.end) m.push(mark.text("sum", X, base + 100, line(waves, n), { size: 14, cls: "strong" }));
    return m;
  };
  const story = (kind, input, tell) => {
    const waves = simulate(kind, input);
    let firstUp = true;
    return waves.map((w, i) => {
      const back = !w.down && firstUp;
      if (!w.down) firstUp = false;
      const quit = w.row.filter((r) => !r.ok && r.pause === null).length;
      return { t: w.t, ...tell({ ...w, asked: w.row.length, back, first: i === 0, quit, left: w.row.length - w.room }) };
    });
  };
  const cost = (n) => `prijem troši ${code(n * RECEIVE)} od ${code(WORK)} jedinica rada`;
  const upper = (t) => t[0].toUpperCase() + t.slice(1);
  const gone = (quit) => (quit ? ` Potrošenih svih ${code(ATTEMPTS)} pokušaja: ${code(quit)}, i ti kupci odustaju.` : "");

  // ---------- 0. zadatak ----------
  const sizes = (n) => [...new Set([1, 2, 3, 4, 6, 8, 10].filter((k) => k < n).concat(n))].slice(-6);
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Više zahteva, manje odgovora", height: 330,
    lead: "Server je pao i ustao. Svi kupci koji su u međuvremenu dobili grešku pokušaće ponovo. Koliko njih će server uslužiti ako dođu zajedno?",
    article: [
      ["Šta se tačno traži", `
        <p>Kupci pošalju zahtev u istom trenutku, sekundi 0. Server do zadate sekunde ne radi, a onda opet radi punom snagom. Svaki kupac sme da pošalje najviše ${ATTEMPTS} puta. Traži se da <b>svi</b> dobiju odgovor, sa što manje zahteva i što pre.</p>
        <p>Server se ne menja. Bira se samo jedno: koliko kupac čeka posle neuspeha.</p>`],
      ["Zašto odgovora ima sve manje", `
        <p>Server u sekundi stigne ${WORK} jedinica rada. Prijem svakog zahteva košta ${RECEIVE}: prihvatiti vezu, pročitati zahtev, proveriti ko je. Obrada košta još ${SERVE}. Prijem se plaća i za zahtev koji će na kraju biti odbijen, jer se tek posle njega zna šta je stiglo.</p>
        <p>Kad stignu tri zahteva, prijem uzme 3, ostane 7, i svi se obrade. Kad stigne deset, prijem uzme svih 10. Server je zauzet cele sekunde, a nije odgovorio nikome.</p>`],
      ["Koliko je model stvaran", `
        <p>Brojevi su izmišljeni i mali, da bi se videli na slici. Pojava nije: opisana je u radu <a href="https://sigops.org/s/conferences/hotos/2021/papers/hotos21-s11-bronson.pdf" target="_blank" rel="noopener">Metastable Failures in Distributed Systems</a>. Uzrok kvara nestane, a sistem ostane u lošem stanju, jer ga u njemu drži sopstveno opterećenje. Prvi primer u tom radu su baš ponovljeni zahtevi.</p>`],
      ["Šta je već na drugoj stranici", `
        <p>Koje greške uopšte vredi ponoviti, i zašto ponovljena naplata mora da nosi ključ, objašnjava <a href="../idempotency/index.html#razmak">Idempotency and retries</a>. Tamo je pogled jednog kupca. Ovde je pogled servera koji ih gleda sve odjednom.</p>`],
    ],
    frames({ clients, up }) {
      const list = sizes(clients), f = [], best = Math.max(...Array.from({ length: clients }, (_, i) => serve(i + 1)));
      f.push({ k: 0, say: `U jednoj sekundi server ima ${code(WORK)} jedinica rada. Prijem zahteva košta ${code(RECEIVE)}, a obrada još ${code(SERVE)}. Koliko zahteva stigne, toliko prijema mora da se plati.` });
      list.forEach((n, i) => {
        const s = serve(n), was = i ? serve(list[i - 1]) : 0;
        f.push({ k: i + 1, say: s === n ? `Stigne ${code(n)}: prijem uzme ${code(n)}, a za obradu treba ${code(n * SERVE)}. Staje sve, pa svako dobija odgovor.`
          : s === 0 ? `Stigne ${code(n)}: ${cost(n)}, i za obradu ne ostane dovoljno ni za jednog. Server radi punom snagom i <b>ne odgovori nikome</b>.`
          : `Stigne ${code(n)}: ${cost(n)}. Ostatak je dovoljan za ${code(s)}${s < was ? ", manje nego kad ih je stiglo manje" : ""}.` });
      });
      f.push({ k: list.length, end: true, answer: `najviše odgovora u sekundi: ${best}; svi odjednom: ${serve(clients)}`, say: serve(clients) < best
        ? `${up ? `Dok server nije radio, svi kupci su dobili grešku, njih ${code(clients)},` : `Kvara nema, ali svi kupci dolaze, njih ${code(clients)},`} <b>u istom trenutku</b>. Ako se u istom trenutku i vrate, čeka ih poslednji red, a ne najbolji.`
        : `Ovoliko kupaca server podnosi i kad dođu zajedno, pa nije ni važno kako ponavljaju. Sa više njih postaje važno.` });
      return f;
    },
    draw(f, { clients }) {
      const list = sizes(clients), m = [label("h1", 110, 24, "stigne", { anchor: "end" }), label("h2", 140, 24, "rad u jednoj sekundi: prijem, pa obrada"), label("h3", 600, 24, "odgovoreno")];
      list.slice(0, f.k).forEach((n, r) => {
        const y = 36 + r * 40, s = serve(n), hot = r === f.k - 1 && !f.end;
        m.push(mark.text(`n${r}`, 100, y + 21, n, { size: 16, cls: "strong", anchor: "end" }));
        for (let j = 0; j < WORK; j++) m.push(mark.cell(`w${r}_${j}`, 140 + j * 42, y, 38, 30, j < n ? "pr" : j < n + s * SERVE ? "ob" : "", { size: 12, state: j < n ? (hot ? "active" : "compare") : j < n + s * SERVE ? "found" : "ghost" }));
        m.push(mark.cell(`s${r}`, 600, y, 60, 30, s, { size: 15, state: s === n ? "found" : s ? "seen" : "compare" }));
      });
      if (!f.k) for (let j = 0; j < WORK; j++) m.push(mark.cell(`w0_${j}`, 140 + j * 42, 36, 38, 30, "", { state: "idle" }));
      m.push(label("leg", 140, 292, "pr: prijem jednog zahteva, ob: polovina jedne obrade"));
      if (f.end) m.push(mark.text("sum", 140, 316, f.k ? `svih ${clients} odjednom: odgovora ${serve(clients)}` : "", { size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. odmah ----------
  const immediate = {
    id: "odmah", tab: "1. Odmah ponovo", name: "Ponavljanje odmah", file: "immediate", title: "Nije uspelo, pokušaj sledeće sekunde", height: 350,
    lead: "Ko ne dobije odgovor, pita opet. Za jednog kupca je to najbrži način. Kad to rade svi, serveru se nijedne sekunde ne smanji posao.",
    pro: "Najbrži oporavak od kratke smetnje, kad kupaca nema mnogo", con: "Pokušaji se potroše dok server još ne radi, a ako radi, gužva ga drži zauzetog prijemom",
    article: [
      ["Zašto se ovako piše", `
        <p>Petlja oko poziva, tri reda koda. Na računaru programera server je jedan, kupac je jedan, i smetnja prođe pre drugog pokušaja. Tu je ovo zaista najbolje: u primeru „Kratka smetnja“ sva tri kupca završe u 1. sekundi, pre nego kod druga dva rešenja.</p>`],
      ["Prvi kvar: pokušaji se potroše prerano", `
        <p>Šest pokušaja u šest sekundi pokrije kvar koji traje manje od šest sekundi. Ako server ustane u sedmoj, svi su već odustali. Više pokušaja nije rešenje, jer pogoršava sledeći kvar.</p>`],
      ["Drugi kvar: server se vratio, a odgovora nema", `
        <p>Od 4. sekunde server u početnom primeru radi. Stiže mu deset zahteva, i sav rad ode na prijem. Sledeće sekunde stiže istih deset. Ništa u ovom krugu ne smanjuje gužvu: <b>izašao bi samo onaj ko dobije odgovor, a odgovora nema dok neko ne izađe</b>.</p>
        <p>U primeru „Osam kupaca“ krug se prekine, jer osam ostavi rada za jednog. Taj jedan više ne dolazi, pa je sledeće sekunde lakše. Granica između „izvuče se za nekoliko sekundi“ i „ne izvuče se nikad“ ovde je jedan jedini kupac.</p>`],
      ["Kako izgleda spolja", `
        <p>Server je zauzet do kraja, a svaki odgovor je greška. Ponovno pokretanje ne pomaže, jer ga posle pokretanja čeka ista gužva. Pomaže tek kad neko sa strane smanji broj zahteva.</p>`],
    ],
    frames(input) {
      const n = input.clients, f = story("immediate", input, ({ t, asked, room, down, back, first, quit }) => ({
        hl: [first ? "sent.push(now);" : down ? "true => 0," : room ? "client.served = room > 0;" : "let left = WORK.saturating_sub(asked * RECEIVE);"],
        say: first && down ? `Šalju svi kupci, njih ${code(asked)}. Server ne radi, pa svi dobijaju grešku u istom trenutku.${gone(quit)}`
          : down ? `Pauze nema, pa u ${code(t)}. sekundi stiže svih ${code(asked)} opet. Server i dalje ne radi, a pokušaji se troše.${gone(quit)}`
          : room === asked ? `Stiže ${code(asked)}, a toliko server može odjednom. Svi dobijaju odgovor.`
          : room === 0 ? `${back ? "Server <b>radi</b>. " : "Sledeća sekunda, isti broj, isti ishod. "}Stiže ${code(asked)}: ${cost(asked)}, pa ne odgovori nikome.${gone(quit)}`
          : `${back ? "Server radi. " : ""}Stiže ${code(asked)}, odgovor ${room === 1 ? "dobija" : "dobijaju"} ${code(room)}.${back ? " Ko je dobio odgovor više ne šalje, pa je sledeće sekunde manja gužva." : ""}${gone(quit)}`,
      })), waves = simulate("immediate", input), c = count(waves);
      f.unshift({ t: -1, hl: ["pub const PAUSE: u32 = 1;"], say: `Svaki red je jedan kupac, a broj u polju je redni broj pokušaja. Posle neuspeha se ne čeka: sledeći pokušaj je već sledeće sekunde.` });
      f.push({ t: waves.at(-1).t, end: true, answer: line(waves, n), hl: ["let done = client.served || failed == ATTEMPTS;"], say: c.ok === n ? `Svi su dobili odgovor, poslednji u ${code(c.last)}. sekundi. Smetnja je bila kratka, a kupaca malo.`
        : c.ok ? `Bez odgovora je ostalo ${code(n - c.ok)}. Poslato je ${code(c.sent)} zahteva za ${code(n)} kupaca.`
        : `Poslato je ${code(c.sent)} zahteva, a odgovor nije dobio <b>niko</b>.${waves.at(-1).t >= input.up ? " Server je za to vreme radio." : " Svi su odustali pre nego što je server ustao."}` });
      return f;
    },
    draw: (f, input) => timeline("immediate", f, input),
  };

  // ---------- 2. sve duže pauze ----------
  const backoff = {
    id: "razmak", tab: "2. Sve duže pauze", name: "Rastuća pauza", file: "backoff", title: "Posle svakog neuspeha čekaj duplo duže", height: 350,
    lead: "Pauze od 2, 4 i 8 sekundi daju serveru vremena. Ali svi kupci računaju istu pauzu od istog trenutka, pa se i dalje vraćaju zajedno.",
    pro: "Isti broj pokušaja pokrije mnogo duži kvar, a između talasa server miruje", con: "Talas je i dalje visok koliko ima kupaca; između talasa server stoji prazan",
    article: [
      ["Ideja", `
        <p>Prvi neuspeh ne govori mnogo. Drugi već kaže da smetnja nije trenutna, a treći da je kvar ozbiljan. Što duže traje, to ređe vredi pitati. Pauza se zato udvostručuje, a <code>min(8)</code> je zaustavi, inače bi posle petnaestog neuspeha čekao preko devet sati.</p>`],
      ["Šta je popravljeno", `
        <p>Šest pokušaja sada pokriva 30 sekundi, a ne 5. Kvar od 20 sekundi kod prvog rešenja potroši sve pokušaje svima; ovde posle njega ostanu još dva talasa.</p>`],
      ["Šta nije", `
        <p>Pauze su duže, ali su <b>iste za sve</b>. Greška je sve kupce poravnala na istu sekundu, a isti račun ih tako poravnate i drži. Talas od deset kupaca u 6. sekundi za server je isti kao talas od deset u prvoj.</p>
        <p>U primeru „Osam kupaca“ svaki talas usluži jednog do troje, pa se čeka sledeći. Poslednji odgovor stiže u 30. sekundi, a kod ponavljanja odmah u 5. Posao je rađen u pet sekundi od trideset, a ostalo vreme je server bio prazan.</p>`],
      ["Kada je dovoljno", `
        <p>Kad je kupac jedan: noćni posao koji šalje izveštaj, ili uređaj koji se javlja jednom serveru. Tada nema ko sa kim da se poravna.</p>`],
      ["Detalji u Rustu", `
        <p><code>saturating_pow</code> na velikom broju pokušaja stane na najvećem mogućem broju umesto da se prelije, pa <code>min(8)</code> i tada vrati 8. Obično stepenovanje bi u debug izdanju tu palo; o tome je <a href="../../rust_patterns/explicit_overflow/index.html">Explicit overflow</a>.</p>`],
    ],
    frames(input) {
      const n = input.clients, f = story("backoff", input, ({ t, row, asked, room, down, back, first, quit }) => {
        const p = row.find((r) => r.pause !== null)?.pause;
        return {
          hl: [p ? "next[i] = (!done).then(|| now + limit(failed));" : "let done = client.served || failed == ATTEMPTS;"],
          say: `${first ? `Šalju svi kupci, njih ${code(asked)}.` : `Talas u ${code(t)}. sekundi: ${asked === 1 ? "stiže samo jedan" : `stiže ${code(asked)}, i to svi zajedno`}.`} ${down ? "Server ne radi." : room === asked ? "Toliko server može, pa svi dobijaju odgovor." : room ? `Odgovor ${room === 1 ? "dobija" : "dobijaju"} ${code(room)}.` : `${back ? `Server radi, ali ${cost(asked)}` : upper(cost(asked))}, pa odgovora nema.`}${p ? ` ${first ? "Svi računaju istu pauzu" : "Sledeća pauza"}: ${code(p)} s.` : ""}${gone(quit)}`,
        };
      }), waves = simulate("backoff", input), c = count(waves), q = count(simulate("immediate", input));
      f.unshift({ t: -1, hl: ["2u32.saturating_pow(failed as u32).min(8)"], say: `Pauza posle prvog neuspeha je ${code("2 s")}, pa ${code("4 s")}, pa ${code("8 s")}, i dalje ne raste. Sve ostalo je isto.` });
      f.push({ t: waves.at(-1).t, end: true, answer: line(waves, n), hl: ["pub fn limit(failed: usize) -> u32 {"], say: c.ok === 0 ? `Između talasa server stoji prazan, a u talasu se guši. Pauze su talase <b>razredile</b>, a nisu ih smanjile.`
        : c.ok === n && q.ok === n && c.last > q.last ? `Svi su dobili odgovor, ali poslednji u ${code(c.last)}. sekundi, a kod ponavljanja odmah u ${code(q.last)}.`
        : `Odgovor je dobilo ${code(c.ok)} od ${code(n)}, poslednji u ${code(c.last)}. sekundi. Između talasa server nije imao šta da radi.` });
      return f;
    },
    draw: (f, input) => timeline("backoff", f, input),
  };

  // ---------- 3. slučajna pauza ----------
  const jitter = {
    id: "jitter", tab: "3. Slučajna pauza", name: "Rastuća pauza uz jitter", file: "jitter", title: "Granica raste, a pauza se ispod nje bira slučajno", height: 350, best: true,
    lead: "Svaki kupac baci svoju kocku: od jedne sekunde do granice. Talas se raspadne na nekoliko manjih, a manji talas server ume da usluži.",
    pro: "Kupci se raziđu, pa server i pod istim brojem kupaca stiže da odgovara", con: "Jedan kupac ponekad čeka duže nego što je moralo; pokušaja i dalje može da ponestane",
    article: [
      ["Ideja", `
        <p>Kupci ne znaju jedni za druge i ne mogu da se dogovore ko će kad. Slučajnost je dogovor bez razgovora: ako svako bira za sebe, retko će svi izabrati isto. <i>Jitter</i> znači podrhtavanje, malo pomeranje u vremenu.</p>`],
      ["Zašto se gužva sama topi", `
        <p>Deset kupaca se posle prvog neuspeha podeli na dve sekunde, posle drugog na četiri, posle trećeg na osam. Talas od pet server već ume da usluži delimično, a ko dobije odgovor, više ne dolazi. Gužva opada iz dva razloga: pokušaji su rašireniji, i kupaca je sve manje.</p>`],
      ["Da li je primer sreća", `
        <p>Nije. Test <code>jitter_works_for_every_seed</code> prolazi kroz svih 999 semena i svaki kvar do 5 sekundi: svih deset kupaca uvek dobije odgovor. Kod prva dva rešenja sa deset kupaca odgovor ne dobije niko, bez obzira na kvar.</p>`],
      ["Koliki slučajan deo", `
        <p>Ovde je cela pauza slučajna, od jedne sekunde do granice. To je oblik poznat kao <i>full jitter</i>, samo što on kreće od nule. Mali dodatak, recimo pauza plus do 10 %, ne bi pomogao: kod granice od 2 sekunde svi bi i dalje stigli u razmaku od petine sekunde.</p>`],
      ["Kad ni ovo nije dovoljno", `
        <p>U primeru „Dug kvar“ server ustane u 20. sekundi. Većina kupaca je dotle potrošila svih šest pokušaja, i odgovor dobiju samo trojica. Više pokušaja bi pomoglo njima, a odmoglo serveru. Za kvar koji traje bolje je prestati sa slanjem: <a href="../circuit_breaker/index.html">Circuit breaker</a>.</p>`],
      ["Detalji u Rustu", `
        <p>Seme se zadaje spolja, pa isti test uvek vidi iste pauze. U pravom programu svaki kupac mora da ima <b>različito</b> seme. Generator pokrenut svuda sa istim brojem vraća svima iste „slučajne“ pauze, i kupci su opet poravnati.</p>
        <p>U standardnoj biblioteci nema gotovog generatora u stabilnom Rustu; obično se uzima paket <a href="https://docs.rs/rand" target="_blank" rel="noopener"><code>rand</code></a>.</p>`],
    ],
    frames(input) {
      const n = input.clients, f = story("jitter", input, ({ t, row, asked, room, down, back, first, quit }) => {
        const p = row.filter((r) => r.pause !== null), top = Math.max(0, ...p.map((r) => limit(r.n)));
        return {
          hl: [p.length ? "next[i] = (!done).then(|| now + dice.roll(limit(failed)));" : "client.served = room > 0;"],
          say: first ? `Šalju svi kupci, njih ${code(asked)}. ${down ? "Server ne radi." : `Odgovora: ${code(room)}.`}${p.length ? ` Granica je ${code("2 s")} za sve, a izabrane pauze su ${code(p.map((r) => r.pause).join(" "))}: više <b>nisu iste</b>.` : ""}`
            : `U ${code(t)}. sekundi stiže ${code(asked)}. ${down ? "Server još ne radi." : `${back ? "Server radi. " : ""}${room === asked ? (asked === 1 ? "Dobija odgovor." : "Svi dobijaju odgovor.") : room ? `Odgovora: ${code(room)}.` : "Previše odjednom, odgovora nema."}`}${p.length ? ` Granica je do ${code(`${top} s`)}, izabrano ${code(p.map((r) => r.pause).join(" "))}.` : ""}${gone(quit)}`,
        };
      }), waves = simulate("jitter", input), c = count(waves), b = count(simulate("backoff", input)), q = count(simulate("immediate", input));
      f.unshift({ t: -1, hl: ["1 + (self.0 % u64::from(max)) as u32"], say: `Granice su iste, ${code("2, 4, 8")}. Ali pauza više nije granica, nego slučajan broj od ${code(1)} do nje, za svakog kupca drugi.` });
      f.push({ t: waves.at(-1).t, end: true, answer: line(waves, n), hl: ["let mut dice = Dice(seed);"], say: c.ok === n
        ? `Svi imaju odgovor, njih ${code(n)}, poslednji u ${code(c.last)}. sekundi, uz ${code(c.sent)} zahteva. ${q.ok === n && q.last < c.last ? `Ponavljanje odmah je ovde bilo brže, u ${code(q.last)}. sekundi.` : `Rastuća pauza bez kocke: odgovora ${code(b.ok)}, zahteva ${code(b.sent)}.`}`
        : `Odgovor je dobilo ${code(c.ok)} od ${code(n)}. Ostali su potrošili svih ${code(ATTEMPTS)} pokušaja, dobar deo njih dok server još nije radio.` });
      return f;
    },
    draw: (f, input) => timeline("jitter", f, input),
  };

  const compare = {
    verdictTitle: "Izabrano: rastuća pauza uz jitter",
    verdict: () => `<p>Isti server i istih deset kupaca, a odgovor dobije 0, 0 i 10. Rastuća pauza čuva pokušaje za kasnije, a slučajan deo razbije talas. Tek zajedno rade: bez rasta se pokušaji potroše prerano, a bez slučajnosti svi dođu zajedno.</p>
      <ul><li><b>Gde izabrano gubi:</b> kod kratke smetnje sa malo kupaca. Tri kupca i kvar od jedne sekunde: ponavljanje odmah završi u 1. sekundi, a ovo u 2. Kad je jedan ponovljen pokušaj dovoljan, neka bude odmah.</li>
      <li><b>I gde još:</b> kad kvar traje duže od svih pauza. Kvar od 20 sekundi ostavi sedam od deset kupaca bez odgovora. Tu pomaže <a href="../circuit_breaker/index.html">prekidač</a>, a ne još pokušaja.</li>
      <li><b>Ne smanjuje stalnu gužvu.</b> Kad novi kupci stižu svake sekunde i svi propadaju, pauze samo odlože isti broj zahteva. Tu treba budžet za ponavljanja; slika je u tabu „Dublje“.</li>
      <li><b>Brzina nije merena.</b> Sekunde na crtežu su zadate, a rad servera je izmišljen.</li></ul>`,
    article: [
      ["Pet dana, tri načina", `
        <table><thead><tr><th>dan</th><th>odmah</th><th>sve duže</th><th>sve duže, slučajno</th></tr></thead><tbody>
        <tr><td>10 kupaca, kvar 4 s</td><td><b>0</b></td><td><b>0</b></td><td>10, do 9. s</td></tr>
        <tr><td>10 kupaca, bez kvara, svi odjednom</td><td><b>0</b></td><td><b>0</b></td><td>10, do 7. s</td></tr>
        <tr><td>8 kupaca, kvar 2 s</td><td>7, do 5. s</td><td>8, tek do <b>30. s</b></td><td>8, do 6. s</td></tr>
        <tr><td>3 kupca, kvar 1 s</td><td>3, do 1. s</td><td>3, do 2. s</td><td>3, do 2. s</td></tr>
        <tr><td>10 kupaca, kvar 20 s</td><td><b>0</b></td><td><b>0</b></td><td><b>3</b></td></tr></tbody></table>
        <p>U poljima je koliko je kupaca dobilo odgovor i u kojoj sekundi poslednji. Seme je 7. Drugi red je najneobičniji: ništa se nije pokvarilo, dovoljno je da svi dođu zajedno, recimo kad počne rasprodaja. Sve redove proveravaju testovi.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>odmah</th><th>sve duže</th><th>sve duže, slučajno</th></tr></thead><tbody>
        <tr><td>kvar traje do minuta</td><td>oko 60 pokušaja umesto 6</td><td>10 pokušaja umesto 6</td><td>nešto više od 10, jer je pauza u proseku upola kraća od granice</td></tr>
        <tr><td>server kaže koliko čekati (<code>Retry-After</code>)</td><td>dodaje se pauza</td><td>zameni granicu</td><td>zameni granicu, a slučajan deo se <b>doda</b>, da ne dođu svi tačno tada</td></tr>
        <tr><td>duplo više kupaca</td><td>ne izvuče se</td><td>ne izvuče se</td><td>raširi ih više: veća gornja granica</td></tr>
        <tr><td>ponoviti test sa istim pauzama</td><td>već je tako</td><td>već je tako</td><td>zadaj seme</td></tr>
        <tr><td>kupac čeka najviše 10 s</td><td>broj pokušaja</td><td>stani kad sledeća pauza prelazi rok</td><td>isto; vidi rok u nastavku</td></tr></tbody></table>
        <p>Poslednji red je važan u svakom programu: pokušaji i pauze moraju da stanu u vreme koje onaj ko čeka još ima. Pauza posle koje više nema ko da primi odgovor samo troši server.</p>`],
      ["Iz stvarnih sistema", `
        <p>Google u knjizi <a href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">Site Reliability Engineering</a> savetuje da se ponavljanja <b>uvek</b> raspoređuju uz slučajan deo i rastuću pauzu, da se broj po zahtevu ograniči, i da ceo server ima budžet za ponavljanja, na primer 60 u minutu po procesu.</p>
        <p>Amazon u tekstu <a href="https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter" target="_blank" rel="noopener">Timeouts, retries, and backoff with jitter</a> opisuje isti budžet kao kofu sa žetonima: dok žetona ima, ponavlja se slobodno, a posle toga stalnim, malim tempom. Od 2016. je ugrađen u njihov paket za pozivanje servisa.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Slučajan deo bez rasta.</b> Kupci se raziđu, ali se pokušaji potroše brzo, kao kod prvog rešenja.</li>
        <li><b>Pauza po rednom broju kupca.</b> Radi savršeno kad je broj kupaca poznat i mali: svako dobije svoju sekundu. Kupci na internetu nemaju redne brojeve.</li>
        <li><b>Odbijanje na ulazu.</b> Server može sam da odbije višak pre skupog prijema. To je druga polovina odbrane, i ne zavisi od dobre volje kupaca.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const decide = {
    label: "Odluka posle svakog odgovora", height: 256,
    frames: () => [
      { on: ["s", "a", "sa"], say: "Zahtev ode, i vrati se odgovor, greška, ili ništa. Prvo pitanje je <b>šta</b> se vratilo." },
      { on: ["a", "k", "ak"], say: "Uspeh i greške kao <code>400</code> su konačne. Isti zahtev bi dobio isti odgovor, pa se staje." },
      { on: ["a", "p", "ap"], say: "<code>503</code> ili tišina mogu sutra da budu drugačiji. Samo ovo se ponavlja, a ako nešto menja, uz ključ." },
      { on: ["p", "l", "pl"], say: "Drugo pitanje: ima li još pokušaja, i još <b>vremena</b>? Bez ovoga petlja traje koliko i kvar." },
      { on: ["l", "g", "lg"], bad: true, say: "Ako nema, greška ide onome ko je zvao. On nek ne ponavlja ispočetka: slojevi koji ponavljaju se množe." },
      { on: ["l", "w", "s", "lw", "ws"], say: "Ako ima, pauza: granica po broju neuspeha, a ispod nje kocka. Tek onda opet." },
    ],
    draw(f) {
      const s = (k) => (f.on.includes(k) ? (f.bad && k === "g" ? "compare" : "active") : "idle");
      const Sx = { x: 16, y: 96, w: 110, h: 52 }, A = { x: 186, y: 96, w: 130, h: 52 }, K = { x: 376, y: 14, w: 160, h: 52 }, P = { x: 376, y: 96, w: 160, h: 52 }, L = { x: 596, y: 96, w: 148, h: 52 }, W = { x: 186, y: 192, w: 130, h: 52 }, Q = { x: 596, y: 192, w: 148, h: 52 };
      return [...box("s", Sx, "pošalji", { state: s("s") }), ...box("a", A, "odgovor", { state: s("a") }), ...box("k", K, "konačno", { lines: ["uspeh, 400, 402"], state: s("k") }), ...box("p", P, "prolazno", { lines: ["503, tišina"], state: s("p") }), ...box("l", L, "ima li još", { lines: ["pokušaja, vremena"], state: s("l") }), ...box("w", W, "pauza", { lines: ["kocka"], state: s("w") }), ...box("g", Q, "odustani", { state: s("g") }),
        ...wire("sa", Sx, A, { state: s("sa") }), ...wire("ak", A, K, { state: s("ak") }), ...wire("ap", A, P, { state: s("ap") }), ...wire("pl", P, L, { state: s("pl") }), ...wire("lg", L, Q, { state: s("lg") }), ...wire("lw", L, W, { state: s("lw") }), ...wire("ws", W, Sx, { state: s("ws") })];
    },
  };
  const ROWS = [["običan dan", 100, 0], ["4 pokušaja, odmah", 100, 300], ["4 pokušaja, sve ređe", 100, 300], ["budžet: 1 na 10", 100, 10]];
  const budget = {
    label: "Sto novih kupaca svake sekunde, a server ne odgovara", height: 236,
    frames: () => [
      { k: 1, say: "Svake sekunde stigne 100 <b>novih</b> kupaca. Dok sve radi, server dobija 100 zahteva u sekundi." },
      { k: 2, say: "Server stane. Svako šalje do četiri puta, pa uz nove stižu i ponovljeni: ukupno 400 u sekundi, baš kad je najslabiji." },
      { k: 3, say: "Sve duže pauze? Prvih sekundi je bolje, ali od 14. sekunde je opet 400. Stari zahtevi stignu <b>kasnije</b>, a ne nestanu." },
      { k: 4, say: "Budžet: na svakih deset zahteva dozvoljeno je jedno ponavljanje, za sve kupce zajedno. Sada je najviše 110, ma koliko kvar trajao." },
    ],
    draw(f) {
      const m = [label("h", 230, 22, "zahteva u sekundi, kad se ustali")];
      ROWS.slice(0, f.k).forEach(([name, fresh, again], i) => {
        const y = 34 + i * 48, hot = i === f.k - 1;
        m.push(label(`l${i}`, 214, y + 22, name, { anchor: "end" }), mark.cell(`n${i}`, 230, y, fresh, 34, "novi", { size: 13, state: hot ? "active" : "seen" }));
        if (again) m.push(mark.cell(`r${i}`, 230 + fresh + 2, y, again, 34, again > 100 ? "ponovljeni" : "", { size: 13, state: again > 100 ? "compare" : "found" }));
        m.push(mark.text(`t${i}`, 230 + fresh + again + 16, y + 23, fresh + again, { size: 15, cls: "strong" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Retry with backoff and jitter", group: "Reliability", home: "architecture/index.html", strict: true,
    summary: "Kad se server vrati, svi kupci ponove zahtev u istom trenutku i opet ga obore; rastuća i slučajna pauza ih raziđe.",
    input: {
      fields: [{ id: "clients", label: "kupaca", size: 3 }, { id: "up", label: "server radi od sekunde", size: 3 }, { id: "seed", label: "seme", size: 5 }],
      presets: [
        { label: "Deset kupaca, kvar 4 s", values: { clients: "10", up: "4", seed: "7" } },
        { label: "Navala bez kvara", values: { clients: "10", up: "0", seed: "7" } },
        { label: "Osam kupaca", values: { clients: "8", up: "2", seed: "7" } },
        { label: "Kratka smetnja", values: { clients: "3", up: "1", seed: "7" } },
        { label: "Dug kvar", values: { clients: "10", up: "20", seed: "7" } },
      ],
      parse({ clients, up, seed }) {
        const whole = (t, lo, hi, what) => { if (!/^\d{1,3}$/.test(t.trim()) || +t < lo || +t > hi) throw new Error(`${what}: ceo broj od ${lo} do ${hi}.`); return +t; };
        return { clients: whole(clients, 2, 10, "Kupaca"), up: whole(up, 0, 20, "Početak rada servera"), seed: whole(seed, 1, 999, "Seme") };
      },
      random: (rnd) => ({ clients: 2 + Math.floor(rnd() * 9), up: Math.floor(rnd() * 21), seed: 1 + Math.floor(rnd() * 999) }),
      // Nezavisno: sekundu po sekundu, sa odbrojavanjem do sledećeg pokušaja za svakog kupca.
      valid({ clients, up, seed }, answer, scene) {
        const fits = (n) => { let k = 0; while (k < n && n + 2 * (k + 1) <= 10) k++; return k; };
        if (scene.id === "zadatak") return answer === `najviše odgovora u sekundi: ${Math.min(clients, 3)}; svi odjednom: ${fits(clients)}`;
        const crowd = Array.from({ length: clients }, () => ({ wait: 0, failed: 0, out: false }));
        let dice = seed, sent = 0, ok = 0, last = "nikad";
        for (let t = 0; t < 60; t++) {
          const now = crowd.filter((c) => !c.out && c.wait === 0);
          let room = t < up ? 0 : fits(now.length);
          for (const c of crowd) {
            if (c.out) continue;
            if (c.wait > 0) { c.wait--; continue; }
            sent++;
            if (room > 0) { room--; ok++; last = `${t}. s`; c.out = true; continue; }
            if (++c.failed === 6) { c.out = true; continue; }
            const top = [0, 2, 4, 8, 8, 8][c.failed];
            if (scene.id === "jitter") { dice = (dice * 48271) % 2147483647; c.wait = dice % top; } else c.wait = scene.id === "odmah" ? 0 : top - 1;
          }
        }
        return answer === `odgovor dobilo ${ok} od ${clients}; zahteva ${sent}; poslednji odgovor: ${last}`;
      },
    },
    scenes: [task, immediate, backoff, jitter],
    compare,
    deep: {
      title: "Retry with backoff and jitter, dublje",
      figures: { "Struktura": decide, "Rešenje": budget },
      article: [
        ["Problem", `
          <p>Ponavljanje je razumna odluka za svakog kupca posebno, a loša za sve zajedno. Kupac koji ponovi troši još malo tuđeg rada da bi povećao svoje izglede. Dok je grešaka malo, to niko ne oseti. Kad greši svaki zahtev, ponavljanja postanu veći deo gužve od samog posla.</p>
          <p>Kvar pri tome uradi i nešto što običan dan ne radi: <b>poravna</b> kupce. Do tada je svako dolazio kad mu treba. Od trenutka greške svi odbrojavaju isto.</p>`],
        ["Rešenje", `
          <p>Tri odluke, i svaka rešava drugi deo: <b>rast</b> pauze čuva pokušaje za duži kvar, <b>slučajnost</b> razbija talas, a <b>ograničenje</b> broja sprečava da ponavljanja postanu stalna gužva. Slika pokazuje treću, jer je scene ne pokazuju: tamo je broj kupaca zadat, a u stvarnosti novi stalno stižu.</p>
          <p>Isto zapažanje iznosi i <a href="https://brooker.co.za/blog/2022/08/11/backoff.html" target="_blank" rel="noopener">Marc Brooker</a>: pauza odlaže posao, a dugotrajno preopterećenje prolazi samo ako se posao <i>smanji</i>.</p>`],
        ["Analogija", `
          <p>Lift u velikoj zgradi se pokvari pred kraj radnog vremena. Kad proradi, pred njim su svi, i vrata ne mogu da se zatvore. Ako se svi raziđu i vrate tačno za pet minuta, ista gužva je opet pred vratima. Ako svako ode po kafu i vrati se kad je popije, lift radi ceo sat i niko ne čeka dugo.</p>`],
        ["Struktura", `
          <ul><li><b>Pravilo šta se ponavlja</b>: prolazno da, konačno ne. Ceo spisak je u sceni <a href="../idempotency/index.html#razmak">Kada i posle koliko</a>.</li>
          <li><b>Granica</b>: <code>limit</code>, raste sa brojem neuspeha i ima vrh.</li>
          <li><b>Kocka</b>: <code>Dice</code>, bira pauzu ispod granice.</li>
          <li><b>Broj pokušaja</b> i rok: posle čega se greška vraća.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Greška je prolazna, i isti zahtev kasnije može da uspe.</li>
          <li>Zahtev samo čita, ili server ume da prepozna ponovljen.</li>
          <li>Onaj ko čeka još ima vremena za sledeći pokušaj.</li></ul>
          <p>Ne primenjuje se na grešku koja bi se ponovila: neispravan zahtev, odbijena kartica, nedozvoljen pristup. Ne primenjuje se ni kad sloj iznad već ponavlja. Isti slučajan deo, međutim, vredi i bez ikakve greške: poslovi zakazani u ponoć na hiljadu računara su takođe talas.</p>`],
        ["Kako se implementira", `
          <ol><li>Izaberi <b>jedan</b> sloj koji ponavlja. Ostali grešku samo proslede. Ako u pet slojeva svaki pokuša po tri puta, do baze stigne 3⁵, dakle 243 zahteva umesto jednog.</li>
          <li>Napiši funkciju koja iz greške kaže da li se ponavlja. Neka bude <code>match</code> bez <code>_</code> nad sopstvenim tipom greške, pa nova vrsta traži odluku.</li>
          <li>Granicu računaj zasićenim operacijama, i daj joj vrh.</li>
          <li>Pauzu biraj slučajno, sa semenom različitim na svakom računaru.</li>
          <li>Pre pauze uporedi je sa preostalim vremenom. Ako ne staje, vrati grešku odmah.</li>
          <li>Broji ponavljanja posebno od prvih pokušaja. Njihov odnos je prvi znak da se nešto kvari.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> kupci se raziđu bez ikakvog dogovora i bez izmene servera.</li>
          <li><b>Za:</b> isti kod radi za kvar od sekunde i kvar od pola minuta.</li>
          <li><b>Protiv:</b> kupac čeka i kad bi drugi pokušaj uspeo odmah.</li>
          <li><b>Protiv:</b> krije kvar. Ako svaki treći zahtev uspe iz drugog pokušaja, spolja sve izgleda ispravno, a server radi trećinu posla više.</li>
          <li><b>Protiv:</b> radi samo ako ga koriste <i>svi</i> kupci. Jedan nestrpljiv program sa mnogo primeraka pravi talas i ostalima.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../idempotency/index.html"><b>Idempotency and retries</b></a>: bez ključa na serveru ponavljanje može da uradi posao dvaput.</li>
          <li><a href="../circuit_breaker/index.html"><b>Circuit breaker</b></a>: kad kvar traje, prestane da šalje umesto da šalje ređe.</li>
          <li><a href="../bulkhead/index.html"><b>Bulkhead</b></a>: ograniči koliko poziva traje odjednom, pa i ponovljenih.</li>
          <li><a href="../outbox/index.html"><b>Transactional outbox</b></a>: pošiljalac poruka ponavlja slanje, i njemu trebaju iste pauze.</li>
          <li><a href="../../patterns/strategy/index.html"><b>Strategy</b></a>: pravilo pauze se lako odvoji, pa se u testu zameni pauzom od nule.</li><li><a href="../dead_letter_queue/index.html"><b>Dead letter queue</b></a>: šta sa porukom koja ne prolazi ni posle poslednjeg pokušaja.</li></ul>`],
      ],
    },
  });
})();
