// Enum state instead of flags: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 330;

  // Ista tri ekrana kao u src/: polja, status sa poljima i enum sa podacima.
  /** Ono što ekran treba da pokaže posle događaja `e`; zavisi samo od njega. */
  const truth = (e) => !e ? { kind: "Empty", panel: "prazno", badge: "-" }
    : e.kind === "učitaj" ? { kind: "Loading", panel: "učitava se", badge: "-" }
    : e.kind === "stiglo" ? { kind: "Loaded", panel: `porudžbina: ${e.value}`, badge: String(e.value) }
    : { kind: "Failed", panel: `greška: ${e.value}`, badge: "-" };
  /** Polja posle prvih k događaja, onako kako ih menjaju metode u flags.rs i status.rs. */
  const fields = (events, k) => {
    const s = { loading: false, orders: null, error: null, status: "Empty" };
    for (const e of events.slice(0, k)) {
      s.loading = e.kind === "učitaj"; s.status = truth(e).kind;
      if (e.kind === "stiglo") s.orders = e.value;
      if (e.kind === "palo") s.error = e.value;
    }
    return s;
  };
  const badge = (s) => (s.orders == null ? "-" : String(s.orders));
  const flagsView = (events, k) => {
    const s = fields(events, k);
    return { panel: s.loading ? "učitava se" : s.error != null ? `greška: ${s.error}` : s.orders != null ? `porudžbina: ${s.orders}` : "prazno", badge: badge(s) };
  };
  const statusView = (events, k) => ({ panel: truth(events[k - 1]).panel, badge: badge(fields(events, k)) });
  const enumView = (events, k) => truth(events[k - 1]);
  const same = (a, b) => a.panel === b.panel && a.badge === b.badge;
  const wrongUpTo = (view, events, k) => { let n = 0; for (let i = 1; i <= k; i++) if (!same(view(events, i), truth(events[i - 1]))) n++; return n; };
  const answerOf = (view, events) => { const v = view(events, events.length); return `${v.panel}, značka ${v.badge}, pogrešnih prikaza: ${wrongUpTo(view, events, events.length)}`; };
  const name = (e) => (e.value == null ? e.kind : `${e.kind} ${e.value}`);

  /** Levo događaji, desno ono što korisnik vidi, i ispod toga šta je trebalo da vidi. */
  const frameOf = (f, events, view) => {
    const m = [label("le", 16, 26, "događaji"), label("ls", 480, 26, "ekran")];
    events.forEach((e, i) => m.push(mark.cell(`e${i}`, 16, 40 + i * 42, 136, 34, name(e), { size: 13, state: i === f.k - 1 ? "active" : i < f.k ? "seen" : "idle" })));
    const v = view(events, f.k), t = truth(events[f.k - 1]), okP = v.panel === t.panel, okB = v.badge === t.badge;
    const fine = (ok) => (!ok ? "compare" : f.end ? "found" : "seen");
    m.push(mark.text("hb", 480, 63, "značka", { size: 13 }), mark.cell("badge", 560, 40, 64, 36, v.badge, { size: 15, state: fine(okB) }),
      mark.cell("panel", 480, 88, 264, 52, v.panel, { size: 15, state: fine(okP) }));
    if (!okP || !okB) m.push(label("lt", 480, 172, "a treba"), mark.text("tb", 480, 203, "značka", { size: 13 }), mark.cell("tbadge", 560, 182, 64, 34, t.badge, { size: 14, state: "found" }), mark.cell("tpanel", 480, 226, 264, 40, t.panel, { size: 14, state: "found" }));
    if (f.wrong != null) m.push(mark.text("w", 480, 306, `pogrešnih prikaza: ${f.wrong}`, { size: 14, cls: "strong" }));
    return m;
  };

  // ---------- 0. zadatak ----------
  // Tri polja daju osam kombinacija: loading, orders, error.
  const COMBOS = [["- - -", "prazno", 1], ["L - -", "učitava se", 1], ["- O -", "porudžbine", 1], ["- - E", "greška", 1], ["L O -", "učitava se i ima broj", 0], ["L - E", "učitava se i palo je", 0], ["- O E", "uspelo je i palo je", 0], ["L O E", "sve odjednom", 0]];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ekran koji se učitava, prikazuje ili javlja grešku", height: H,
    lead: "Ekran sa porudžbinama je u svakom trenutku tačno jedno od četiri: prazan, u učitavanju, pun ili sa greškom. Na dva mesta se to vidi: u velikom panelu i u maloj znački sa brojem.",
    article: [
      ["Šta se tačno traži", `
        <p>Stižu tri vrste događaja: <code>učitaj</code> (korisnik je tražio podatke), <code>stiglo n</code> (server je poslao n porudžbina) i <code>palo razlog</code>. Posle svakog događaja panel i značka moraju da odgovaraju <b>poslednjem</b> od njih.</p>
        <p>Značka pokazuje broj samo dok panel pokazuje porudžbine. U svim ostalim trenucima stoji crtica. To je pravilo ovog ekrana; drugačije pravilo (zadrži stari broj dok se osvežava) obrađeno je u poređenju, jer lepo pokaže šta se menja.</p>`],
      ["Prebrojavanje, pre ijednog reda koda", `
        <p>Ekran pamti tri stvari: da li se učitava, broj porudžbina i razlog greške. Ako svaka može da postoji ili ne, nezavisno od ostalih, mogućih kombinacija ima 2 × 2 × 2 = 8. Ekran ima četiri stanja. Četiri kombinacije su, dakle, <b>višak</b>: tip ih dozvoljava, a niko ne zna šta one znače.</p>
        <p>Višak nije bezazlen. Svaki deo programa koji čita ta polja mora sam da odluči šta radi kad naiđe na besmislicu, i dva dela ne moraju da odluče isto.</p>`],
      ["Zašto se to ne vidi odmah", `
        <p>Prvo učitavanje kreće od praznih polja, pa posle jednog uspeha ili jednog pada sve izgleda ispravno. Test <code>first_load_hides_the_bug</code> to i potvrđuje: za jedno učitavanje sva tri rešenja daju isto. Razlika nastaje tek kad stari podatak dočeka novi događaj.</p>`],
    ],
    frames({ events }) {
      const n = events.length, f = [{ k: 0, say: `Ekran je na početku prazan. Slede događaji, ukupno ${code(n)}, a posle svakog mora da piše tačno ono što važi <b>u tom trenutku</b>.` }];
      events.forEach((e, i) => {
        const t = truth(e), last = i === n - 1;
        f.push({ k: i + 1, end: last, say: `${code(name(e))}: panel pokazuje ${code(t.panel)}, a značka ${code(t.badge)}. ${i === 0 ? "Ono što je bilo ranije više ne važi." : e.kind === "učitaj" && events[i - 1].kind !== "učitaj" ? "Prethodni ishod je zastareo čim je krenulo novo učitavanje." : e.kind === "stiglo" ? "Broj postoji samo zato što je odgovor stigao." : e.kind === "palo" ? "Razlog postoji samo zato što nije uspelo." : ""}` });
      });
      f.push({ grid: 1, say: `Pamte se tri podatka: učitavanje (${code("L")}), broj (${code("O")}) i greška (${code("E")}). Ako svaki postoji ili ne postoji za sebe, kombinacija ima ${code("2 × 2 × 2 = 8")}.` });
      f.push({ grid: 2, say: `Smisao imaju četiri: najviše jedan od tri podatka je prisutan. To su četiri stanja ekrana.` });
      f.push({ grid: 3, say: `Preostale četiri niko nije tražio. Šta treba da piše na ekranu koji je i uspeo i pao? Na to pitanje nema odgovora, a program će ipak nešto ispisati.` });
      f.push({ grid: 4, answer: answerOf(enumView, events), say: `Još jedan takav podatak, na primer „otkazano“, udvostruči kombinacije na ${code(16)}, a smislenih bude ${code(5)}. Tražimo oblik u kome su moguća samo smislena stanja.` });
      return f;
    },
    draw(f, { events }) {
      if (!f.grid) return frameOf(f, events, enumView);
      const m = [label("lg", 16, 26, "L = loading, O = orders, E = error")];
      COMBOS.forEach(([t, what, ok], i) => m.push(...box(`c${i}`, { x: 16 + (i % 4) * 184, y: 40 + (i > 3 ? 96 : 0), w: 176, h: 72 }, t, { lines: [what], size: 16, state: f.grid === 1 ? "idle" : ok ? "found" : f.grid === 2 ? "ghost" : "compare" })));
      if (f.grid > 1) m.push(mark.text("s1", 16, 244, "moguće: 8, sa smislom: 4", { size: 15, cls: "strong" }));
      if (f.grid > 3) m.push(mark.text("s2", 16, 274, "sa još jednim podatkom: moguće: 16, sa smislom: 5", { size: 15 }), mark.text("s3", 16, 304, "i sa još jednim: moguće: 32, sa smislom: 6", { size: 15 }));
      return m;
    },
  };

  // ---------- 1. polja ----------
  const flags = {
    id: "polja", tab: "1. Zastavica i Option", name: "bool i dva Option polja", file: "flags", title: "Svaki podatak ima svoje polje, a niko ne briše tuđe", height: H,
    lead: "Prvo što se napiše: <code>loading</code>, <code>orders</code> i <code>error</code>. Svaka metoda upiše ono što je novo, i to je na prvi pogled dovoljno.",
    pro: "Najbrže se napiše; svako polje se čita direktno, bez match-a", con: "Dozvoljava četiri kombinacije bez smisla, i svaka metoda mora da pamti šta treba obrisati",
    article: [
      ["Zašto se ovako počinje", `
        <p>Struktura raste polje po polje. Prvo postoji samo <code>orders</code>. Zatim neko zatraži poruku „učitava se“, pa stigne <code>bool</code>. Posle prvog pada mreže stigne i <code>error</code>. Svaki korak je razuman, i nijedan ne traži da se pogleda celina.</p>`],
      ["Šta je tačno zaboravljeno", `
        <p>Metoda <code>arrived</code> gasi <code>loading</code> i upisuje broj. Ne briše <code>error</code>, jer autor u tom trenutku misli na uspeh. Metoda <code>failed</code> simetrično ne briše <code>orders</code>. Svaka radi svoj posao, a zajedno ostave ekran koji je i uspeo i pao.</p>
        <p>Zatim odlučuje slučajnost: <code>panel</code> prvo pita za grešku, pa porudžbine ne prikaže, iako su stigle. <code>badge</code> gleda samo <code>orders</code>, pa ih prikaže. Dva dela istog ekrana tvrde suprotno.</p>`],
      ["Može li samo da se dopiše brisanje", `
        <p>Može, i radiće. Treba dopisati <code>self.error = None</code> i <code>self.orders = None</code> u <code>start</code>, i paziti da to uradi i svaka buduća metoda. Sa tri podatka i tri metode to je devet mesta na kojima treba doneti odluku. Prevodilac ne prati nijedno: zaboravljeno brisanje se prevodi isto kao i napisano.</p>`],
      ["Zamke", `
        <ul><li><b>Zamena redosleda pitanja u <code>panel</code> ne pomaže.</b> Ako prvo pita za porudžbine, prestaje da se vidi greška koja je stigla posle uspeha.</li>
        <li><b>Polja su javna.</b> Bilo ko može da napiše <code>screen.loading = true</code> i preskoči metode. Doktest u <code>lib.rs</code> pravi ekran u kome je sve odjednom, i on se prevodi.</li>
        <li><b>Test sa jednim učitavanjem prolazi.</b> Treba bar dva, sa različitim ishodom.</li></ul>`],
      ["Koliko zauzima", `
        <p>Struktura ima 40 bajtova (test <code>sizes</code>, na ovom računaru): mesto za broj i mesto za tekst postoje uvek, i kad nema ni jednog ni drugog.</p>`],
    ],
    frames({ events }) {
      const f = [{ k: 0, wrong: 0, hl: ["pub struct Screen {"], say: `Tri polja, i sva su prazna: ${code("Default")} daje ${code("false")}, ${code("None")} i ${code("None")}. Od osam kombinacija ovo je prva smislena.` }], seen = new Set();
      events.forEach((e, i) => {
        const k = i + 1, s = fields(events, k), v = flagsView(events, k), t = truth(e), ok = same(v, t), stale = [t.kind !== "Loaded" && s.orders != null && "orders", t.kind !== "Failed" && s.error != null && "error"].filter(Boolean);
        const hl = e.kind === "učitaj" ? "self.loading = true;" : e.kind === "stiglo" ? "self.orders = Some(orders);" : "self.error = Some(reason.to_string());";
        const did = e.kind === "učitaj" ? `${code("start")} pali ${code("loading")}.` : e.kind === "stiglo" ? `${code("arrived")} gasi ${code("loading")} i upisuje ${code(e.value)}.` : `${code("failed")} gasi ${code("loading")} i upisuje razlog.`;
        const why = v.panel !== t.panel ? ` Od ranije je ostao ${code("error")}, a ${code("panel")} za njega pita prvo. <b>Porudžbine su stigle, a na ekranu piše greška.</b>`
          : v.badge !== t.badge ? (seen.has("b") ? ` Značka i dalje pokazuje stari broj ${code(v.badge)}.` : ` Polje ${code("orders")} niko nije obrisao, pa značka i dalje tvrdi da porudžbina ima ${code(v.badge)}.`)
          : stale.length ? ` Polje ${code(stale.join(" i "))} je ostalo od ranije, ali se trenutno ne vidi.` : " Kombinacija je smislena i ekran je tačan.";
        if (v.badge !== t.badge) seen.add("b");
        f.push({ k, wrong: wrongUpTo(flagsView, events, k), hl: v.panel !== t.panel ? [hl, "} else if let Some(reason) = &self.error {"] : [hl], stale, say: did + why + (ok || !stale.length ? "" : "") });
      });
      const n = events.length, w = wrongUpTo(flagsView, events, n);
      f.push({ k: n, end: true, wrong: w, stale: f.at(-1).stale, sum: true, answer: answerOf(flagsView, events), hl: ["pub orders: Option<u32>,", "pub error: Option<String>,"], say: w
        ? `Pogrešnih prikaza: ${code(w)} od ${code(n)}. Nijedna metoda nije upisala pogrešnu vrednost. Greška je u onome što <b>nisu</b> obrisale, a to se u kodu ne vidi.`
        : `Ovaj niz događaja ne ostavlja ništa staro, pa je sve tačno. Zato ovakav kod prođe prvi test. Probaj „Ponovni pokušaj uspe“.` });
      return f;
    },
    draw(f, { events }) {
      const s = fields(events, f.k), stale = f.stale ?? [], m = frameOf(f, events, flagsView);
      const row = (key, y, t, on, old) => mark.cell(key, 184, y, 264, 40, t, { size: 14, state: old ? "compare" : on ? "active" : "idle" });
      m.push(label("lf", 184, 26, "polja"), row("f0", 40, `loading: ${s.loading}`, s.loading), row("f1", 90, `orders: ${s.orders == null ? "None" : `Some(${s.orders})`}`, s.orders != null, stale.includes("orders")), row("f2", 140, `error: ${s.error == null ? "None" : `Some("${s.error}")`}`, s.error != null, stale.includes("error")));
      const now = `${s.loading ? "L" : "-"} ${s.orders != null ? "O" : "-"} ${s.error != null ? "E" : "-"}`;
      m.push(label("lc", 184, 212, "kombinacija, od osam mogućih"));
      COMBOS.forEach(([t, , ok], i) => m.push(mark.cell(`k${i}`, 184 + (i % 4) * 67, 222 + (i > 3 ? 40 : 0), 62, 32, t, { size: 12, state: t === now ? (ok ? "found" : "compare") : ok ? "idle" : "ghost" })));
      m.push(mark.text("kn", 184, 318, COMBOS.find(([t]) => t === now)[2] ? "ova ima smisla" : "ova nema smisla", { size: 13 }));
      if (f.sum) m.push(mark.text("sum", 340, 318, "polja: 3", { size: 13 }));
      return m;
    },
  };

  // ---------- 2. status i polja ----------
  const KINDS = ["Empty", "Loading", "Loaded", "Failed"];
  const status = {
    id: "status", tab: "2. Status i polja", name: "Status enum, podaci pored", file: "status", title: "Stanje je jedno, ali podaci i dalje stoje van njega", height: H,
    lead: "Zastavicu zameni <code>enum Status</code> sa četiri vrednosti. Stanje sada ne može da bude dvostruko, i panel je uvek tačan. Ali broj i razlog su ostali u svojim poljima.",
    pro: "Stanje je uvek tačno jedno; dobro kad stanja nemaju svoje podatke", con: "Podatak nadživi stanje kome pripada, a tip o toj vezi ne zna ništa",
    article: [
      ["Šta je ovim rešeno", `
        <p>Učitavanje i greška više ne mogu da važe istovremeno, jer <code>status</code> ima jednu vrednost. <code>panel</code> gleda samo nju, pa je tačan za svaki niz događaja. To proverava test <code>only_the_last_event_matters</code>.</p>`],
      ["Šta nije", `
        <p>Veza „broj postoji samo u stanju <code>Loaded</code>“ i dalje živi u glavi autora. Tip kaže: status je jedno od četiri, broj postoji ili ne, razlog postoji ili ne. To je 4 × 2 × 2 = 16 kombinacija, dakle <b>više</b> nego sa zastavicom, a smislene su i dalje četiri.</p>
        <p>Ko piše <code>panel</code>, seti se statusa. Ko pola godine kasnije piše <code>badge</code>, vidi polje <code>orders: Option&lt;u32&gt;</code>, koje samo kaže „možda ga ima“, i pomisli da je to dovoljno.</p>`],
      ["Kako se ovaj oblik prepoznaje", `
        <p>Po rezervama koje „ne mogu da se dese“. U grani <code>Status::Loaded</code> broj sigurno postoji, ali tip to ne zna, pa mora da se napiše <code>unwrap_or(0)</code> ili <code>unwrap()</code>. Prvo jednog dana prikaže nulu umesto greške u programu, a drugo ga obori. Kad se u kodu ponavlja takva rezerva, podatak stoji na pogrešnom mestu.</p>`],
      ["Kada je ovo ipak dovoljno", `
        <p>Kad stanja nemaju svoje podatke, ili kad podatak pripada svim stanjima. Broj porudžbine i kupac postoje i dok je plaćena i dok je poslata, pa stoje u strukturi, a <code>status</code> pored njih. Tu nema šta da zastari.</p>`],
    ],
    frames({ events }) {
      const f = [{ k: 0, wrong: 0, hl: ["pub status: Status,"], say: `Status je jedan od četiri, i na početku je ${code("Empty")}. Broj i razlog imaju svoja polja, kao i pre.` }];
      let told = false;
      events.forEach((e, i) => {
        const k = i + 1, s = fields(events, k), t = truth(e), v = statusView(events, k), stale = [t.kind !== "Loaded" && s.orders != null && "orders", t.kind !== "Failed" && s.error != null && "error"].filter(Boolean);
        const hl = e.kind === "učitaj" ? "self.status = Status::Loading;" : e.kind === "stiglo" ? "self.status = Status::Loaded;" : "self.status = Status::Failed;";
        const why = v.badge !== t.badge ? (told ? ` Značka i dalje čita staro: ${code(v.badge)}.` : ` Panel je tačan. Ali ${code("badge")} ne pita za status, nego samo za broj, a on je ostao od prošlog puta: ${code(v.badge)}.`)
          : stale.length ? ` Polje ${code(stale.join(" i "))} je zastarelo, ali ga u ovom stanju niko ne čita.` : " Podaci i status se slažu.";
        if (v.badge !== t.badge) told = true;
        f.push({ k, stale, wrong: wrongUpTo(statusView, events, k), hl: v.badge !== t.badge ? [hl, 'self.orders.map_or("-".to_string(), |n| n.to_string())'] : [hl], say: `${code(name(e))} menja status u ${code(t.kind)}.${why}` });
      });
      const n = events.length, w = wrongUpTo(statusView, events, n);
      f.push({ k: n, end: true, stale: f.at(-1).stale, wrong: w, sum: true, answer: answerOf(statusView, events), hl: ['format!("porudžbina: {}", self.orders.unwrap_or(0))'], say: `Pogrešnih prikaza: ${code(w)}, a sa zastavicom ih je bilo ${code(wrongUpTo(flagsView, events, n))}. ${code("unwrap_or(0)")} otkriva šta još fali: u stanju ${code("Loaded")} broj sigurno postoji, a tip to ne ume da kaže.` });
      return f;
    },
    draw(f, { events }) {
      const s = fields(events, f.k), stale = f.stale ?? [], m = frameOf(f, events, statusView);
      m.push(label("lf", 184, 26, "status, tačno jedan"));
      KINDS.forEach((k, i) => m.push(mark.cell(`s${i}`, 184 + (i % 2) * 134, 40 + (i > 1 ? 42 : 0), 130, 36, k, { size: 14, state: k === s.status ? "active" : "ghost" })));
      m.push(label("lp", 184, 154, "podaci, pored statusa"),
        mark.cell("f1", 184, 166, 264, 40, `orders: ${s.orders == null ? "None" : `Some(${s.orders})`}`, { size: 14, state: stale.includes("orders") ? "compare" : s.orders != null ? "active" : "idle" }),
        mark.cell("f2", 184, 214, 264, 40, `error: ${s.error == null ? "None" : `Some("${s.error}")`}`, { size: 14, state: stale.includes("error") ? "compare" : s.error != null ? "active" : "idle" }));
      m.push(mark.text("cn", 184, 282, "moguće: 4 × 2 × 2 = 16", { size: 13 }));
      if (f.sum) m.push(mark.text("cs", 184, 306, "sa smislom: 4", { size: 13, cls: "strong" }));
      return m;
    },
  };

  // ---------- 3. enum sa podacima ----------
  const SET = { učitaj: "*self = Screen::Loading;", stiglo: "*self = Screen::Loaded { orders };", palo: "*self = Screen::Failed { reason };" };
  const states = {
    id: "enum", tab: "3. Enum sa podacima", name: "Enum sa podacima po varijanti", file: "states", title: "Podatak živi unutar stanja kome pripada", height: H, best: true,
    lead: "Broj se preseli u <code>Loaded</code>, a razlog u <code>Failed</code>. Ekran je sada jedna vrednost, i kad se ona zameni, sa starim stanjem nestanu i njegovi podaci.",
    pro: "Besmislena stanja ne mogu ni da se napišu; nema šta da se zaboravi pri promeni", con: "Do podatka se stiže samo kroz match, a zajednički podaci moraju u strukturu oko enuma",
    article: [
      ["Ideja", `
        <p>Struktura kaže „ovo <b>i</b> ovo <b>i</b> ovo“. Enum kaže „ovo <b>ili</b> ovo“. Ekran je po prirodi drugo, pa mu odgovara drugi oblik. Podatak koji važi samo u jednom slučaju upiše se u tu varijantu, i time pravilo „broj postoji samo kad je učitano“ prelazi iz komentara u tip.</p>`],
      ["Zašto ništa ne može da zastari", `
        <p>Metode ne menjaju deo vrednosti, nego celu: <code>*self = Screen::Loading</code>. Stara vrednost se tada oslobodi, zajedno sa tekstom greške ako ga je imala. Novo stanje zavisi samo od poslednjeg događaja, a ne od istorije. Test prolazi kroz sve nizove do pet događaja i proverava baš to.</p>
        <p>Zato metoda ne mora da zna šta je bilo pre nje. Kod polja je svaka morala da zna šta su ostale upisale.</p>`],
      ["Šta kaže prevodilac", `
        <p>Do broja mimo stanja se ne može:</p>
        <pre><code>error[E0609]: no field \`orders\` on type \`&amp;Screen\`</code></pre>
        <p>A učitavanje sa razlogom greške ne može ni da se napravi:</p>
        <pre><code>error[E0559]: variant \`Screen::Loading\` has no field named \`reason\`</code></pre>
        <p>Obe poruke su skraćene za punu putanju do tipa. Autor značke iz prethodnog rešenja ovde <i>mora</i> da napiše <code>match</code>, i pri tome odluči šta piše u ostala tri stanja.</p>`],
      ["Zamke", `
        <ul><li><b>Vraćanje <code>Option</code>-a unutar varijante.</b> <code>Loaded { orders: Option&lt;u32&gt; }</code> opet otvara pitanje šta znači učitano bez broja. Ako ima smisla, daj mu ime, na primer posebnu varijantu.</li>
        <li><b>Zajednički podaci u svakoj varijanti.</b> Ako naslov ekrana postoji uvek, ne ponavlja se četiri puta. Napravi <code>struct Page { title, state: Screen }</code>.</li>
        <li><b>Promena dok traje pogled.</b> Unutar <code>if let Screen::Failed { reason } = screen</code> ne može <code>*screen = …</code> dok se <code>reason</code> još koristi (E0506). Rešenje je na stranici <a href="../take_replace/index.html">Take and replace</a>.</li>
        <li><b>Grana <code>_</code> u značci.</b> Peto stanje bi tiho dobilo crticu. Zašto se ovde nabrajaju sva, piše na stranici <a href="../match_exhaustive/index.html">Exhaustive match</a>.</li></ul>`],
      ["Koliko zauzima", `
        <p>24 bajta, prema 40 kod oba ranija oblika (test <code>sizes</code>). U svakom trenutku postoji samo jedna varijanta, pa je dovoljno mesta za najveću, a to je tekst greške. Oznaka varijante je stala u vrednosti koje <code>String</code> nikad ne koristi. Kako prevodilac to radi, crta <a href="../../memory/enum_size/index.html">Enum size</a>.</p>`],
    ],
    frames({ events }) {
      const f = [{ k: 0, hl: ["#[default]"], say: `Ekran je jedna vrednost, i sada je ${code("Empty")}. Mesto za broj postoji samo u ${code("Loaded")}, a mesto za razlog samo u ${code("Failed")}.` }];
      events.forEach((e, i) => {
        const before = truth(events[i - 1]), t = truth(e), gone = before.kind === "Loaded" ? `broj ${code(before.badge)}` : before.kind === "Failed" ? `razlog ${code(events[i - 1].value)}` : null;
        f.push({ k: i + 1, hl: [SET[e.kind]], say: `Cela vrednost se menja u ${code(t.kind)}. ${gone ? (before.kind === t.kind ? `Stari podatak, ${gone}, zamenjen je novim.` : `Sa starim stanjem je nestao i ${gone}, a niko ga nije posebno brisao.`) : e.kind === "učitaj" ? "Ovo stanje nema podataka, pa nema ni čega da se seća." : `Podatak ${code(e.value)} je upisan u samu varijantu.`}` });
      });
      const n = events.length, w = [flagsView, statusView].map((v) => wrongUpTo(v, events, n));
      f.push({ k: n, read: true, hl: ["Screen::Loaded { orders } => orders.to_string(),"], say: `Značka do broja stiže samo kroz ${code("Loaded")}. Polja ${code("screen.orders")} nema, pa pitanje bez provere stanja ne prolazi prevođenje (${code("E0609")}).` });
      f.push({ k: n, end: true, wrong: 0, read: true, answer: answerOf(enumView, events), hl: ["pub enum Screen {"], say: `Pogrešnih prikaza: ${code(0)}. Sa zastavicom ih je bilo ${code(w[0])}, a sa statusom ${code(w[1])}. Oblika ima tačno četiri, koliko i stanja.` });
      return f;
    },
    draw(f, { events }) {
      const e = events[f.k - 1], t = truth(e), m = frameOf(f, events, enumView);
      m.push(label("lf", 184, 26, "Screen, jedna vrednost"));
      KINDS.forEach((k, i) => {
        const on = k === t.kind, data = k === "Loaded" ? `orders: ${on ? e.value : "u32"}` : k === "Failed" ? `reason: ${on ? `"${e.value}"` : "String"}` : "bez podataka";
        m.push(...box(`v${i}`, { x: 184, y: 40 + i * 62, w: 264, h: 54 }, k, { lines: [data], state: on ? (f.end ? "found" : "active") : "ghost" }));
      });
      if (f.read) m.push(mark.text("rd", 184, 306, "screen.orders: E0609", { size: 13 }));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: enum sa podacima po varijanti",
    verdict: () => `<p>Zastavica i <code>Option</code> polja prikažu grešku iako su porudžbine stigle. Status enum popravi panel, ali broj pored njega i dalje zastari. Tek kad podatak uđe u varijantu, nema više polja koje neko mora da se seti da obriše.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad su osobine zaista nezavisne. Tamna tema, zvuk i veliki font daju osam kombinacija, i svih osam ima smisla. Enum od osam varijanti bi tu bio besmislica, a tri <code>bool</code> polja su tačan opis.</li>
      <li><b>I gde još:</b> kad se podatak čita na mnogo mesta, a stanje retko zanima. Svako čitanje kroz <code>match</code> je nekoliko redova više od <code>screen.orders</code>. Tu pomaže mala metoda, kao <code>badge</code>.</li>
      <li><b>I na granici programa:</b> tabela u bazi ima kolone, a ne varijante. Red se jednom prevede u enum, pri čitanju, kao na stranici <a href="../parse_dont_validate/index.html">Parse, don't validate</a>.</li>
      <li><b>Brzina nije merena.</b> Veličina jeste potvrđena testom: 24 prema 40 bajtova.</li></ul>`,
    article: [
      ["Isti događaji, tri ekrana", `
        <table><thead><tr><th>događaji</th><th>zastavica i polja</th><th>status i polja</th><th>enum</th></tr></thead><tbody>
        <tr><td>učitaj, stiglo 3</td><td>tačno</td><td>tačno</td><td>tačno</td></tr>
        <tr><td>učitaj, stiglo 3, učitaj</td><td>stara značka 3</td><td>stara značka 3</td><td>tačno</td></tr>
        <tr><td>učitaj, palo mreža, učitaj, stiglo 5</td><td>panel javlja grešku</td><td>tačno</td><td>tačno</td></tr>
        <tr><td>mogućih kombinacija</td><td>8</td><td>16</td><td>4</td></tr></tbody></table>
        <p>„Kombinacija“ ovde broji da li podatak postoji, a ne i koliki je.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>zastavica i polja</th><th>status i polja</th><th>enum</th></tr></thead><tbody>
        <tr><td>novo stanje „otkazano“</td><td>novo polje, i brisanje u svim metodama</td><td>varijanta; <code>panel</code> se ne prevodi dok je ne obradi, <code>badge</code> ćuti</td><td>varijanta; ni <code>panel</code> ni <code>badge</code> se ne prevode dok je ne obrade</td></tr>
        <tr><td>dok se osvežava, vidi se stari broj</td><td>već se vidi, ali slučajno i uvek</td><td>isto, slučajno</td><td><code>Loading { old: Option&lt;u32&gt; }</code>, namerno</td></tr>
        <tr><td>uz grešku ide i broj pokušaja</td><td>četvrto polje</td><td>treće polje pored statusa</td><td>polje u <code>Failed</code></td></tr>
        <tr><td>naslov koji važi uvek</td><td>polje</td><td>polje</td><td>struktura oko enuma</td></tr></tbody></table>
        <p>Drugi red je najvažniji. Kombinacija „učitava se i ima broj“ nekome zaista treba. Enum je ne zabranjuje, nego traži da joj se da ime i mesto. Test <code>refresh_keeps_the_old_number</code> pokazuje taj oblik.</p>`],
      ["Iz standardne biblioteke", `
        <p><code>Result&lt;T, E&gt;</code> je isti obrazac: vrednost <b>ili</b> greška. Funkcija koja bi vratila par <code>(Option&lt;T&gt;, Option&lt;E&gt;)</code> imala bi četiri ishoda, od kojih dva niko ne ume da protumači. Slično je i <code>IpAddr</code> ili <code>V4</code> ili <code>V6</code>, svaka sa svojim podatkom, a ne struktura sa oba i zastavicom koja kaže koji važi. <code>Poll&lt;T&gt;</code> nosi vrednost samo u <code>Ready</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Zabranjeni prelazi.</b> Ovde svaki događaj sme u svakom stanju. Kad neka radnja ne sme (slanje otkazane porudžbine), to je <a href="../../patterns/state/index.html">State</a>.</li>
        <li><b>Privatna polja i metoda <code>reset</code>.</b> Sužava mesto na kome može da se pogreši na jedan modul, ali tip i dalje dozvoljava svih osam kombinacija.</li>
        <li><b>Dva enuma jedan u drugom.</b> Dobro kad se stanje i samo deli, na primer <code>Failed</code> na mrežu i dozvolu; oblik je isti.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  // Male veličine, da mogu da se prebroje: orders 0..2, dva razloga.
  const counting = {
    label: "Struktura množi, a enum sabira", height: 250,
    frames: () => [
      { n: 1, say: "Uzmimo da broj može da bude samo 0, 1 ili 2, a razlog samo jedan od dva. Tada vrednosti mogu da se prebroje. <code>loading</code> ih ima <b>2</b>." },
      { n: 3, say: "<code>Option</code> dodaje još jednu, <code>None</code>: <code>orders</code> ima 3 + 1, a <code>error</code> 2 + 1. U strukturi se to <b>množi</b>: 2 × 4 × 3 = 24." },
      { n: 3, e: 1, say: "Isti podaci u enumu. <code>Empty</code> i <code>Loading</code> su po jedna vrednost, <code>Loaded</code> ih ima 3, a <code>Failed</code> 2. Varijante se <b>sabiraju</b>: 7." },
      { n: 3, e: 2, say: "Tih 7 su tačno smislene vrednosti. Preostalih 17 u strukturi su mesta na kojima greška može da stoji, a da se ipak prevede." },
    ],
    draw(f) {
      const m = [label("a", 16, 24, "struct: sva polja odjednom"), label("b", 16, 144, "enum: jedna od varijanti")];
      [["loading", "2"], ["orders", "3 + 1"], ["error", "2 + 1"]].slice(0, f.n).forEach(([t, v], i) => { m.push(...box(`s${i}`, { x: 16 + i * 160, y: 36, w: 126, h: 58 }, v, { lines: [t], size: 16, state: f.e ? "seen" : "active" })); if (i) m.push(mark.text(`x${i}`, i * 160 - 1, 71, "×", { anchor: "middle", size: 18 })); });
      if (f.n > 1) m.push(...box("st", { x: 560, y: 36, w: 180, h: 58 }, "24", { lines: ["mogućih vrednosti"], size: 18, state: f.e === 2 ? "compare" : "seen" }), mark.text("eq", 505, 71, "=", { anchor: "middle", size: 18 }));
      if (f.e) { [["Empty", "1"], ["Loading", "1"], ["Loaded", "3"], ["Failed", "2"]].forEach(([t, v], i) => { m.push(...box(`e${i}`, { x: 16 + i * 122, y: 156, w: 92, h: 58 }, v, { lines: [t], size: 16, state: "active" })); if (i) m.push(mark.text(`p${i}`, i * 122 + 1, 191, "+", { anchor: "middle", size: 18 })); }); m.push(...box("et", { x: 560, y: 156, w: 180, h: 58 }, "7", { lines: ["mogućih vrednosti"], size: 18, state: "found" }), mark.text("eq2", 520, 191, "=", { anchor: "middle", size: 18 })); }
      if (f.e === 2) m.push(mark.text("d", 650, 129, "viška: 17", { anchor: "middle", size: 14, cls: "strong" }));
      return m;
    },
  };
  const refresh = {
    label: "Kad stari podatak zaista treba", height: 236,
    frames: () => [
      { at: 0, say: "Nov zahtev: dok se osvežava, stari broj treba da ostane na ekranu. Kreće se od <code>Loaded { orders: 3 }</code>." },
      { at: 1, say: "Varijanta <code>Loading</code> dobija polje <code>old</code>. Prelaz <b>izričito</b> prenese broj, i zove ga starim." },
      { at: 2, say: "Stigao je nov odgovor. Stari broj je nestao zajedno sa <code>Loading</code>, a niko ga nije brisao." },
      { at: 3, say: "Ako umesto toga padne, autor odlučuje da li <code>Failed</code> nosi stari broj. Ovde ne nosi. Ta odluka se vidi u tipu, a kod polja bi je donelo ono što je neko zaboravio." },
    ],
    draw(f) {
      const A = { x: 16, y: 80, w: 190, h: 60 }, B = { x: 284, y: 80, w: 190, h: 60 }, C = { x: 552, y: 20, w: 190, h: 60 }, D = { x: 552, y: 144, w: 190, h: 60 }, st = (i) => (f.at === i ? (i === 3 ? "compare" : "active") : i < f.at && i < 2 ? "seen" : "idle");
      return [...box("a", A, "Loaded", { lines: ["orders: 3"], state: st(0) }), ...box("b", B, "Loading", { lines: ["old: Some(3)"], state: st(1) }), ...box("c", C, "Loaded", { lines: ["orders: 5"], state: st(2) }), ...box("d", D, "Failed", { lines: ['reason: "mreža"'], state: st(3) }),
        ...diagram.wire("w1", A, B, { state: f.at === 1 ? "active" : "idle", label: "učitaj" }), mark.link("w2", 477, 98, 549, 56, { arrow: true, state: f.at === 2 ? "active" : "idle" }), mark.link("w3", 477, 122, 549, 168, { arrow: true, state: f.at === 3 ? "compare" : "idle" })];
    },
  };

  LC.start({
    title: "Enum state instead of flags", group: "Types as guarantees", home: "rust_patterns/index.html", strict: true,
    summary: "Polja bool i Option dozvoljavaju ekran koji je i uspeo i pao; enum sa podacima po varijanti ima samo stanja koja postoje.",
    input: {
      fields: [{ id: "events", label: "događaji", size: 62 }],
      presets: [
        { label: "Uspeh, pad, uspeh", values: { events: "učitaj, stiglo 3, učitaj, palo mreža, učitaj, stiglo 5" } },
        { label: "Ponovni pokušaj uspe", values: { events: "učitaj, palo mreža, učitaj, stiglo 4" } },
        { label: "Osvežavanje padne", values: { events: "učitaj, stiglo 7, učitaj, palo istek" } },
        { label: "Samo prvo učitavanje", values: { events: "učitaj, stiglo 3" } },
      ],
      parse({ events }) {
        const list = events.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const [kind, value, ...rest] = t.split(/\s+/);
          if (kind === "učitaj" && value == null) return { kind };
          if (kind === "stiglo" && /^\d{1,3}$/.test(value ?? "") && !rest.length) return { kind, value: Number(value) };
          if (kind === "palo" && /^[a-zčćžšđ]{1,8}$/i.test(value ?? "") && !rest.length) return { kind, value };
          throw new Error(`„${t}“ nije događaj. Dozvoljeno: učitaj, stiglo 3 (do 999), palo mreža (jedna reč, do 8 slova).`);
        });
        if (list.length < 1 || list.length > 6) throw new Error("Za prikaz od jednog do šest događaja.");
        return { events: list };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)];
        return { events: Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => pick([{ kind: "učitaj" }, { kind: "stiglo", value: Math.floor(rnd() * 1000) }, { kind: "palo", value: pick(["mreža", "istek", "dozvola"]) }])) };
      },
      // Prva dva rešenja zaista greše; od njih se traži tačno ta greška, računata nezavisno od kadrova.
      valid({ events }, answer, scene) {
        let loading = false, orders = null, error = null, wrong = 0, shown = "";
        for (const { kind, value } of events) {
          const good = kind === "učitaj" ? "učitava se, značka -" : kind === "stiglo" ? `porudžbina: ${value}, značka ${value}` : `greška: ${value}, značka -`;
          loading = kind === "učitaj";
          if (kind === "stiglo") orders = value;
          if (kind === "palo") error = value;
          const mark = `značka ${orders ?? "-"}`;
          shown = scene.id === "polja" ? `${loading ? "učitava se" : error !== null ? `greška: ${error}` : `porudžbina: ${orders}`}, ${mark}` : scene.id === "status" ? `${good.slice(0, good.indexOf(", značka"))}, ${mark}` : good;
          if (shown !== good) wrong++;
        }
        return answer === `${shown}, pogrešnih prikaza: ${wrong}`;
      },
    },
    scenes: [task, flags, status, states],
    compare,
    deep: {
      title: "Enum state instead of flags, dublje",
      figures: { "Struktura": counting, "Rešenje": refresh },
      article: [
        ["Problem", `
          <p>Tip strukture je spisak pitanja na koja se odgovara nezavisno. Kad odgovori u stvari zavise jedan od drugog („ako se učitava, broja nema“), ta zavisnost nigde ne piše. Svako mesto koje menja podatke mora da je održava, a svako mesto koje ih čita mora da veruje da je održana.</p>`],
        ["Rešenje", `
          <p>Napiši jednu varijantu za svako stanje i u nju stavi podatke koji postoje samo tada. Promena stanja je zamena cele vrednosti. Ono što je bilo zavisnost između polja sada je oblik vrednosti.</p>
          <p>Kad neka „nemoguća“ kombinacija ipak zatreba, ne vraćaš se na polja, nego je imenuješ. Slika pokazuje takav slučaj.</p>`],
        ["Analogija", `
          <p>Semafor sa tri sijalice i tri prekidača može da upali i crveno i zeleno. Semafor sa jednim obrtnim prekidačem ne može. Prvi se čuva uputstvom za rukovanje, a drugi oblikom prekidača.</p>`],
        ["Struktura", `
          <ul><li><b>Varijanta</b>: jedno stanje, sa imenom koje bi upotrebio i neko ko ne piše kod.</li>
          <li><b>Podatak u varijanti</b>: ono što postoji samo u tom stanju.</li>
          <li><b>Struktura oko enuma</b>: ono što postoji uvek.</li>
          <li><b>Metode za čitanje</b>: <code>panel</code> i <code>badge</code>, sa <code>match</code> na jednom mestu, da ga pozivaoci ne ponavljaju.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Dva polja nikad ne smeju da budu popunjena zajedno, ili bar jedno mora.</li>
          <li>U komentaru piše „važi samo ako je …“.</li>
          <li>U kodu se ponavlja <code>unwrap()</code> uz objašnjenje da tu sigurno nešto postoji.</li></ul>
          <p>Ne primenjuje se na osobine koje se slobodno kombinuju, ni na podatak koji važi u svakom stanju.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Napiši sva polja koja opisuju stanje i prebroj kombinacije. Precrtaj one koje ne umeš da objasniš.</li>
          <li>Svakoj preostaloj daj ime. To su varijante.</li>
          <li>Svako <code>Option</code> polje preseli u varijante u kojima je <code>Some</code>, i usput skini <code>Option</code>.</li>
          <li>Polja popunjena u svim varijantama ostavi u strukturi oko enuma.</li>
          <li>Obriši stara polja i prati greške prevodioca. Svako mesto koje je čitalo polje bez provere stanja sada se javi samo.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nema brisanja, pa ni zaboravljenog brisanja.</li>
          <li><b>Za:</b> spisak stanja je na jednom mestu i čita se kao rečenica.</li>
          <li><b>Protiv:</b> podatak se čita kroz <code>match</code>, i to na svakom mestu ili kroz metodu.</li>
          <li><b>Protiv:</b> prelaz koji treba da iznese stari podatak traži <code>mem::take</code> ili <code>mem::replace</code>.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../typestate/index.html"><b>Typestate</b></a> ima isti cilj, ali stanje stavlja u <i>tip</i>, pa mora da bude poznato dok se program prevodi. Ovde ga određuje mreža, i zna se tek u radu. Tada ostaje enum.</li>
          <li><a href="../../patterns/state/index.html"><b>State</b></a> se bavi <i>prelazima</i>: koja radnja sme iz kog stanja. Ova stranica se bavi <i>oblikom</i>: koje vrednosti uopšte mogu da postoje. Često idu zajedno.</li>
          <li><a href="../match_exhaustive/index.html"><b>Exhaustive match</b></a> počinje tamo gde se ova stranica završava: enum već postoji, a pitanje je da li su sva mesta obradila svaku varijantu.</li>
          <li><a href="../take_replace/index.html"><b>Take and replace</b></a>: kako se iz starog stanja iznese podatak bez kopije.</li>
          <li><a href="../../memory/enum_size/index.html"><b>Enum size</b></a>: koliko bajtova zauzima enum i zašto.</li><li><a href="../enum_not_bool/index.html"><b>Enum instead of bool arguments</b></a>: ista zamena kod argumenata, gde <code>bool</code> može da završi na pogrešnom mestu.</li><li><a href="../private_fields/index.html"><b>Private fields for invariants</b></a>: kad pravilo između polja ne može da se zapiše kao varijanta, čuva ga granica modula.</li><li><a href="../../memory/bit_flags/index.html"><b>Flags in one byte</b></a>: oznake koje jesu nezavisne: osam polja ili osam bitova.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/book/ch06-01-defining-an-enum.html" target="_blank" rel="noopener">Defining an Enum</a>, <a href="https://doc.rust-lang.org/std/net/enum.IpAddr.html" target="_blank" rel="noopener">std::net::IpAddr</a>, <a href="https://doc.rust-lang.org/std/task/enum.Poll.html" target="_blank" rel="noopener">std::task::Poll</a> i opis greške <a href="https://doc.rust-lang.org/error_codes/E0609.html" target="_blank" rel="noopener">E0609</a>.</p>`],
      ],
    },
  });
})();
