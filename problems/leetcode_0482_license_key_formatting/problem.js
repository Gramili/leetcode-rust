// License Key Formatting: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const signs = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const MAX = 16, MAX_OUT = 17;

  // ---------- račun ----------
  const lettersOf = (s) => s.map((c, at) => ({ c: c.toUpperCase(), at })).filter((x) => x.c !== "-");
  const firstOf = (count, k) => (count ? ((count - 1) % k) + 1 : 0);
  /** Grupe znakova: prva ima ostatak, sve ostale po k. */
  const groupsOf = (s, k) => { const l = lettersOf(s), g = []; for (let i = 0, len = firstOf(l.length, k); i < l.length; i += len, len = g.length ? k : len) g.push(l.slice(i, i + len)); return g; };
  const join = (g) => g.map((r) => r.map((x) => x.c).join("")).join("-");
  const outSize = (s, k) => { const n = lettersOf(s).length; return n ? n + Math.floor((n - 1) / k) : 0; };

  // ---------- crtanje ----------
  const CW = 40, X0 = 20, X = (i) => X0 + i * CW, mid = (i) => X(i) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  const box = (key, i, y, c, state) => mark.cell(key, X(i), y, CW - 4, 38, c, { size: 18, state });
  const input = (s, y, look) => s.map((c, i) => box("s" + i, i, y, c, look(i, c)));
  const side = (key, x, y, w, name, v, state) => [label(key + "l", x, y - 8, name), mark.cell(key, x, y, w, 38, v, { size: 17, state })];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Stare crtice napolje, nove na svakih k", height: 330,
    lead: "Ključ je tekst od slova, cifara i crtica. Treba ga ispisati velikim slovima, u grupama od po <b>k</b> znakova. Samo <b>prva</b> grupa sme da bude kraća.",
    frames({ s, k }) {
      const l = lettersOf(s), g = groupsOf(s, k), f = [], out = join(g), dashes = s.length - l.length;
      f.push({ stage: 0, say: `Zadat je ključ ${code(s.join(""))} i k = ${k}. Crtice u njemu stoje bilo gde, i ne znače ništa.` });
      f.push({ stage: 1, say: `${dashes ? `Stare crtice se ne prenose, ma koliko ih bilo; ovde ih je ${dashes}.` : "Ovaj ključ nema crtica."} ${l.length ? `${plural(l.length, "Ostaje", "Ostaju", "Ostaje")} ${signs(l.length)}, u istom redosledu, a mala slova postaju velika.` : "Ne ostaje nijedan znak."}` });
      if (l.length) {
        const r = firstOf(l.length, k), rest = l.length % k;
        if (l.length > k) f.push({ stage: 2, last: true, say: `Samo prva grupa sme da bude kraća, pa se odmerava <b>od kraja</b>: ${k === 1 ? "poslednji znak je" : `poslednjih ${k} znakova su`} sigurno jedna cela grupa.` });
        f.push({ stage: 2, say: `${l.length <= k ? "Znakova je najviše k, pa je grupa jedna i crtice nema." : rest ? `Isto se nastavi ulevo. ${l.length} = ${g.length - 1} · ${k} + ${rest}, pa prva grupa ima ${rest}.` : `Isto se nastavi ulevo. ${l.length} je deljivo sa ${k}, pa su sve grupe pune, i prva ima ${r}.`}` });
      }
      f.push({ stage: 3, answer: out, say: l.length ? `Između grupa ide po jedna crtica, a na krajevima nijedna: ${code(out)}.` : "Bez znakova nema ni grupa, pa je odgovor prazan tekst." });
      return f;
    },
    draw(f, { s, k }) {
      const l = lettersOf(s), g = groupsOf(s, k), m = [label("a", X0, 28, "s"), label("k", W - X0, 28, `k = ${k}`, { anchor: "end" }), ...input(s, 40, (i, c) => (f.stage && c === "-" ? "ghost" : f.stage ? "seen" : "idle"))];
      if (f.stage && !l.length) m.push(mark.cell("none", X(0), 140, 90, 38, "prazno", { size: 14, state: f.stage === 3 ? "found" : "ghost" }));
      if (f.stage) m.push(label("b", X0, 124, f.stage === 3 ? "odgovor" : "bez crtica, velika slova"));
      let at = 0;
      if (f.stage) g.forEach((r, q) => {
        if (q && f.stage === 3) m.push(box("d" + q, at++, 140, "-", "found"));
        r.forEach((x) => m.push(box("c" + x.at, at++, 140, x.c, f.stage === 3 ? "found" : f.stage === 2 ? (f.last && q < g.length - 1 ? "idle" : q % 2 ? "compare" : "active") : "idle")));
      });
      m.push(center("c", 240, f.stage === 0 ? "gde su crtice, nije važno" : f.stage === 1 ? `znakova: ${l.length}` : f.last ? `poslednja grupa: ${k}` : f.stage === 2 ? `grupe: ${g.map((r) => r.length).join(" + ")}` : `grupa: ${g.length}`));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Ključevi za aktivaciju programa se lakše prepisuju kad su podeljeni na jednake delove. Korisnik ga unese kako stigne, a program treba da ga dovede u jedan oblik.</p>
        <pre>5F3Z-2e-9-w, k = 4   ->  5F3Z-2E9W
2-5g-3-J,    k = 2   ->  2-5G-3J</pre>
        <p>U drugom primeru ima pet znakova, pa prva grupa ima samo jedan.</p>`],
      ["Sve zavisi od prve grupe", `
        <p>Kad bi kraća smela da bude poslednja, radilo bi se od početka: k znakova, crtica, k znakova. Ovde početak zavisi od <b>ukupnog</b> broja znakova, a on se ne zna dok se ne pročita ceo ključ. Tri rešenja su tri odgovora na to: prvo sve skupi, prvo prebroj, ili kreni od kraja.</p>`],
      ["Kolika je prva grupa", `
        <p>Ostatak pri deljenju broja znakova sa k, ali ako je ostatak nula, onda celih k. Prazna prva grupa nije dozvoljena, jer bi odgovor počeo crticom. Oba slučaja daje jedan izraz: ${code("(broj − 1) % k + 1")}.</p>`],
      ["Zamke", `
        <ul><li><b>Same crtice.</b> Ne ostane nijedan znak, i odgovor je prazan tekst.</li>
        <li><b>Broj deljiv sa k.</b> Najlakše se pogreši tu: dobije se crtica na početku ili na kraju.</li>
        <li><b>k veće od broja znakova.</b> Jedna grupa, bez crtice.</li>
        <li><b>Crtice na krajevima i više njih zaredom.</b> Sve se preskaču isto.</li></ul>`],
      ["Šta zadatak garantuje", `
        <p>Ključ ima od 1 do 100.000 znakova: slova engleske abecede, cifre i crtice. Broj k je od 1 do 10.000. Pošto je svaki znak jedan bajt, sme da se radi nad bajtovima.</p>`],
    ],
  };

  // ---------- 1. skupljanje ----------
  const collect = {
    id: "skupljanje", tab: "1. Skupljanje", name: "Skupljanje pa sečenje", file: "collect_groups", technique: ["Auxiliary array"], title: "Očisti, iseci, spoji", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "Prvo se napravi čist tekst, bez crtica i sa velikim slovima. Tada se zna njegova dužina, pa se iseče prva grupa, zatim ostale, i sve se spoji crticama.",
    pro: "Četiri koraka sa gotovim funkcijama; svaki se proverava posebno", con: "Isti znakovi se kopiraju dvaput, a uz njih ide i spisak grupa",
    why: [["Prednost", "Čita se kao opis zadatka, i nema nijednog brojača."], ["Mana", "Za malo k spisak grupa zauzme više memorije od samog ključa."]],
    frames({ s, k }) {
      const f = [], l = lettersOf(s), g = groupsOf(s, k), rest = l.length % k, low = s.some((c) => c !== c.toUpperCase());
      f.push({ stage: 0, hl: ["pub fn license_key_formatting"], say: `Ključ ima ${signs(s.length)}, zajedno sa crticama.` });
      f.push({ stage: 1, hl: ["let mut clean = s.replace('-', \"\");"], say: `${code("replace")} pravi nov tekst bez crtica. ${l.length ? `U njemu ${plural(l.length, "je", "su", "je")} ${signs(l.length)}.` : "Ovde ne ostaje ništa."}` });
      if (low) f.push({ stage: 1, upper: true, hl: ["clean.make_ascii_uppercase();"], say: "Mala slova postaju velika, na istom mestu, bez novog teksta. Cifre se ne menjaju." });
      if (l.length) f.push({ stage: 2, upper: true, cut: 0, hl: ["let (first, rest) = clean.as_bytes().split_at(clean.len() % k);"], say: `${l.length} % ${k} = ${rest}. ${rest ? `${rest === 1 ? "Prvi znak ide" : plural(rest, `Prvi ${rest} znak ide`, `Prva ${rest} znaka idu`, `Prvih ${rest} znakova ide`)} u prvu grupu, a ostatak je deljiv sa ${k}.` : "Višak je nula, pa je prvi isečak prazan i ne ulazi u spisak. Bez te provere bi odgovor počeo crticom."}` });
      const parts = rest ? g.slice(1) : g;
      if (rest) f.push({ stage: 3, upper: true, cut: 1, hl: ["groups.push(first);"], say: `Prva grupa je ${code(g[0].map((x) => x.c).join(""))}. Upisuje se samo isečak, dakle gde počinje i koliko je dugačka.` });
      if (parts.length) f.push({ stage: 3, upper: true, cut: g.length, hl: ["groups.extend(rest.chunks(k));"], say: `Ostatak se seče na po ${k}: ${parts.map((r) => code(r.map((x) => x.c).join(""))).join(", ")}. Nijedan nije kraći.` });
      f.push({ stage: 4, answer: join(g), hl: ["String::from_utf8(groups.join(&b'-')).unwrap()"], say: l.length ? `${code("join")} stavlja crticu samo između grupa. Odgovor je ${code(join(g))}.` : "Spisak grupa je prazan, pa je i spojen tekst prazan. Poseban slučaj nije bio potreban." });
      return f;
    },
    draw(f, { s, k }) {
      const l = lettersOf(s), g = groupsOf(s, k), m = [label("a", X0, 28, "s"), label("k", W - X0, 28, `k = ${k}`, { anchor: "end" }), ...input(s, 40, (i, c) => (f.stage && c === "-" ? "ghost" : f.stage ? "seen" : "idle"))];
      if (f.stage) {
        m.push(label("b", X0, 124, f.stage === 4 ? "spojeno" : "clean"));
        if (!l.length) m.push(mark.cell("none", X(0), 140, 90, 38, "prazan", { size: 14, state: f.stage === 4 ? "found" : "ghost" }));
        let at = 0;
        g.forEach((r, q) => {
          if (q && f.stage === 4) m.push(box("d" + q, at++, 140, "-", "found"));
          r.forEach((x) => m.push(box("c" + x.at, at++, 140, f.upper ? x.c : s[x.at], f.stage === 4 ? "found" : f.stage === 3 && q < f.cut ? (q % 2 ? "compare" : "active") : f.stage === 2 && q === 0 && l.length % k ? "active" : "idle")));
        });
      }
      m.push(center("c", 240, f.stage < 2 ? (f.stage ? `clean.len() = ${l.length}` : "čita se ceo ključ") : f.stage === 2 ? `višak: ${l.length % k}` : f.stage === 3 ? `isečaka u spisku: ${f.cut}` : `grupa: ${g.length}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Teškoća je što se dužina bez crtica ne zna unapred. Najkraći izlaz je napraviti baš taj tekst. Posle toga je sve obično sečenje na jednake delove.</p>`],
      ["Zašto je tačno", `
        <p>Posle ${code("split_at")} ostatak ima dužinu deljivu sa k, pa ga ${concept("chunks", "chunks")} iseče na pune grupe. Prvi deo je kraći od k. Ako je prazan, izostavi se. Dakle svaka grupa osim prve ima tačno k znakova, i nijedna nije prazna.</p>`],
      ["Zamka: sečenje od početka", `
        <p>Kad bi se ceo čist tekst dao funkciji ${code("chunks")}, kraća bi bila poslednja grupa: od ${code("25G3J")} za k = 2 nastalo bi ${code("25-G3-J")}. Postoji i ${code("rchunks")}, koji seče od kraja. On daje prave grupe, ali obrnutim redom, pa ih pre spajanja treba okrenuti.</p>`],
      ["Šta se troši", `
        <p>Čist tekst ima do n bajtova. Svaki isečak u spisku je pokazivač i dužina, 16 bajtova. Za k = 1 na svaki znak ključa dođe jedan takav par, pa je spisak šesnaest puta veći od teksta. Na kraju se sve još jednom prekopira u odgovor.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: stalan broj prolaza. <b>Memorija, O(n)</b>, pored odgovora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Grupe su isečci bajtova, a ne teksta. Sečenje <code>String</code>-a na proizvoljnom mestu bi proveravalo da li je to granica znaka; ovde je svaki znak jedan bajt.</li>
        <li>${concept("join-i-concat", "join")} radi i nad isečcima bajtova; tada je razdvajač <code>&amp;b'-'</code>.</li>
        <li><code>make_ascii_uppercase</code> menja tekst u mestu. <code>to_uppercase</code> bi pravio nov, i poznaje sva pisma, što ovde ne treba.</li></ul>`],
    ],
  };

  // ---------- zajedničko crtanje dva prolaza ----------
  const pass = (f, s, k, name) => {
    const m = [label("a", X0, 28, "s"), label("kk", W - X0, 28, `k = ${k}`, { anchor: "end" }), ...input(s, 40, (i, c) => (i === f.at ? "active" : f.seen(i) ? (c === "-" ? "ghost" : "seen") : "idle"))];
    if (f.at != null) m.push(mark.pointer("c", mid(f.at), 86, "c", { state: "active" }));
    m.push(label("b", X0, 164, name));
    f.key.forEach((x, i) => m.push(box(x.id, i, 176, x.c, f.done ? "found" : i >= f.key.length - f.fresh ? "found" : "seen")));
    if (f.probe) m.push(box("probe", f.key.length, 176, "-", "ghost"));
    if (!f.key.length && !f.probe) m.push(mark.cell("none", X(0), 176, 90, 38, "prazan", { size: 14, state: f.done ? "found" : "ghost" }));
    return m;
  };
  /** Kadrovi jednog prolaza; order su mesta ulaza redom, room je mesto u prvoj grupi. */
  const walk = (s, order, room, k, snap) => {
    const key = []; let dashes = 0, skipped = false, wrote = false;
    order.forEach((at) => {
      const c = s[at], C = c.toUpperCase();
      if (c === "-") {
        snap({ at, key: [...key], fresh: 0, room, probe: true, hl: ["key[at] = c.to_ascii_uppercase();", "at += usize::from(real);"], say: skipped ? "Opet crtica iz ulaza: mesto ostaje slobodno." : `Crtica iz ulaza. Upiše se kao i svaki drugi znak, ali se ${code("at")} ne pomera, pa mesto ostaje slobodno i sledeći upis je briše.` });
        skipped = true;
        return;
      }
      const opens = room === 0;
      if (opens) { key.push({ id: "d" + dashes++, c: "-" }); room = k; }
      key.push({ id: "c" + at, c: C }); room--;
      const low = c !== C ? `Od ${code(c)} nastaje ${code(C)}` : `Upisuje se ${code(C)}`;
      const left = room ? `u grupu staje još ${room}` : "grupa je puna";
      snap({ at, key: [...key], fresh: opens ? 2 : 1, room, hl: opens ? ["let next_group = real & (room == 0);", "room = if next_group { k } else { room };"] : ["key[at] = c.to_ascii_uppercase();", "room -= usize::from(real);"], say: opens ? `Grupa je puna, a stigao je još jedan znak. Zato ide prvo crtica, pa ${code(C)}; ${left}.` : `${low}; ${left}.${!room && !wrote ? " Crtica se još ne piše, jer možda više nema znakova." : ""}` });
      if (!room) wrote = true;
    });
    return key;
  };

  // ---------- 2. prva grupa ----------
  const first = {
    id: "prva_grupa", tab: "2. Prva grupa", name: "Prva grupa unapred", file: "first_group", technique: ["Counting"], title: "Prebroj, pa piši od početka", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Jedan prolaz samo broji znakove. Iz tog broja se izračuna prva grupa i tačna dužina odgovora, pa drugi prolaz piše redom, bez ispravki.",
    pro: "Odgovor se piše redom i zauzme tačno koliko treba; može da ide pravo u fajl", con: "Ulaz se čita dvaput, pa mora da bude ceo pri ruci",
    why: [["Prednost", "Redosled pisanja je i redosled čitanja, i ništa se ne okreće."], ["Mana", "Prolaz za brojanje je dodatni posao, a izraz za prvu grupu ume da zavara."]],
    frames({ s, k }) {
      const f = [], count = lettersOf(s).length, room = firstOf(count, k), all = new Set(), snap = (o) => { if (o.at != null) all.add(o.at); const now = new Set(all); f.push({ seen: (i) => now.has(i), ...o }); };
      snap({ key: [], fresh: 0, hl: ["pub fn license_key_formatting"], say: `Ključ ima ${signs(s.length)}. Da bi se znalo gde ide prva crtica, treba znati koliko ih nisu crtice.` });
      snap({ key: [], fresh: 0, count, hl: ["let letters = s.bytes().filter(|&c| c != b'-').count();"], say: `Prvi prolaz samo broji: ${signs(count)}.` });
      if (!count) { snap({ key: [], fresh: 0, count, done: true, answer: "", hl: ["return String::new();"], say: "Nema nijednog znaka, pa je odgovor prazan. Bez ovog izlaza bi se računalo 0 − 1, a to u celim brojevima bez znaka nije moguće." }); return f; }
      snap({ key: [], fresh: 0, count, room, hl: ["let mut room = (letters - 1) % k + 1;", "let length = letters + (letters - 1) / k;"], say: `Prva grupa ima (${count} − 1) % ${k} + 1 = <b>${room}</b>${count % k ? "" : ", dakle celih k, a ne nula"}. Crtica će biti (${count} − 1) / ${k} = ${Math.floor((count - 1) / k)}, pa odgovor ima tačno ${count + Math.floor((count - 1) / k)}.` });
      const key = walk(s, s.map((_, i) => i), room, k, (o) => snap({ ...o, count }));
      snap({ key, fresh: 0, count, room: 0, done: true, answer: key.map((x) => x.c).join(""), hl: ["String::from_utf8(key).unwrap()"], say: `Odgovor je ${code(key.map((x) => x.c).join(""))}. Poslednja grupa se završila baš kad i ulaz, jer je prva odmerena tako.` });
      return f;
    },
    draw(f, { s, k }) {
      return [...pass(f, s, k, "key"), ...side("n", 150, 272, 200, "znakova bez crtica", f.count ?? "?", f.count == null ? "ghost" : f.at == null && f.room == null ? "active" : "idle"), ...side("r", 410, 272, 200, "još staje u grupu", f.room ?? "?", f.room == null ? "ghost" : f.room === 0 && !f.done ? "compare" : "idle")];
    },
    article: [
      ["Ideja", `
        <p>Od celog čistog teksta je za početak dovoljna samo njegova <b>dužina</b>. A dužina se dobija brojanjem, bez ijednog kopiranja. Posle toga jedan brojač kaže kada je red na crticu.</p>`],
      ["Zašto (broj − 1) % k + 1", `
        <p>Običan ostatak daje 0 kad je broj deljiv sa k, a tada treba k. Kad se pre deljenja oduzme 1, a posle doda 1, ostaci 0, 1, …, k − 1 postanu 1, 2, …, k. Isto pomeranje se sreće kod ${concept("bijektivni-brojni-sistem", "brojanja bez nule")}, na primer kod naziva kolona u tabeli.</p>`],
      ["Zašto se crtica piše tek kad stigne znak", `
        <p>Kad se grupa napuni, još se ne zna ima li iza nje išta: u ulazu mogu da ostanu samo crtice. Zato brojač ostane na nuli, a crtica se upiše zajedno sa prvim sledećim znakom. Tako nema šta da se briše sa kraja.</p>`],
      ["Upis koji se uvek izvrši", `
        <p>Crtice u ulazu su razbacane, pa procesor ne može da pogodi ishod uslova „da li je ovo crtica“, i svaki promašaj košta. Ovde se zato upisuje uvek, i crtica i znak, a <b>pomeranje</b> ${code("at")} odlučuje da li upis važi. Isti razlog ima i ${concept("pretraga-bez-grananja", "pretraga bez grananja")}. Koliko to vredi, piše u poređenju. Animacija ne crta probnu crticu ispred svakog znaka, jer je znak odmah prepiše.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: dva prolaza kroz ulaz. <b>Memorija, O(1)</b> pored odgovora, a on se zauzme odjednom, sa jednim bajtom viška za probni upis.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>real &amp; (room == 0)</code> sa jednim znakom &amp; izračuna obe strane, bez skoka. Dva znaka bi preskočila drugu.</li>
        <li><code>usize::from(bool)</code> daje 0 ili 1.</li>
        <li><code>s.bytes()</code> može da se pozove dvaput, jer samo pozajmljuje tekst.</li></ul>`],
    ],
  };

  // ---------- 3. od kraja ----------
  const back = {
    id: "od_kraja", tab: "3. Od kraja", name: "Od kraja", file: "from_end", best: true, technique: [], title: "Od kraja su sve grupe pune", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Kad se ključ čita unazad, crtica ide posle svakih k znakova, bez izuzetka. Kraća grupa ispadne poslednja, sama od sebe, a na kraju se sve okrene.",
    pro: "Bez brojanja unapred i bez posebnog slučaja; u merenju uglavnom najbrže", con: "Odgovor je do poslednjeg koraka naopako, i za malo k zauzme više mesta nego što treba",
    why: [["Zašto je izabrano", "Prva grupa se ne računa, pa nema ni gde da se pogreši, a jedan prolaz je manje."], ["Ključ", "Pravilo „samo prva sme da bude kraća“ je od kraja obično pravilo „samo poslednja“."]],
    frames({ s, k }) {
      const f = [], all = new Set(), snap = (o) => { if (o.at != null) all.add(o.at); const now = new Set(all); f.push({ seen: (i) => now.has(i), ...o }); };
      snap({ key: [], fresh: 0, room: k, hl: ["let (mut at, mut room) = (0, k);"], say: `Prazna grupa prima ${k}. Broj znakova se ne računa, jer od kraja svaka grupa ima k dok znakova ima.` });
      const key = walk(s, s.map((_, i) => i).reverse(), k, k, snap);
      const n = key.length;
      if (n) snap({ key, fresh: 0, room: null, hl: ["key.truncate(at);"], say: `Ulaz je pročitan. ${plural(n, "Zauzeto je", "Zauzeta su", "Zauzeto je")} ${n} ${plural(n, "mesto", "mesta", "mesta")}, a ostalo se odseca. Poslednja upisana grupa je jedina koja sme da bude kraća.` });
      const out = [...key].reverse();
      snap({ key: out, fresh: 0, room: null, done: true, answer: out.map((x) => x.c).join(""), hl: ["key.reverse();"], say: n ? `Kad se sve okrene, kraća grupa je prva: ${code(out.map((x) => x.c).join(""))}.` : "Nijedno mesto nije zauzeto, pa je odgovor prazan tekst. Same crtice nisu bile poseban slučaj." });
      return f;
    },
    draw(f, { s, k }) {
      return [...pass(f, s, k, f.done ? "key, okrenut" : "key, naopako"), ...side("r", 280, 272, 200, "još staje u grupu", f.room ?? "-", f.room == null ? "ghost" : f.room === 0 ? "compare" : "idle")];
    },
    article: [
      ["Ideja", `
        <p>Početak ključa zavisi od svega iza njega, a kraj ne zavisi ni od čega. Poslednjih k znakova je uvek jedna grupa, pretposlednjih k druga. Zato se kreće odatle. Isto se radi kad se veliki broj piše sa tačkama: 1.234.567 se deli po tri zdesna.</p>`],
      ["Zašto je tačno", `
        <p>Crtica se upiše samo kad je prethodnih k mesta popunjeno, i kad iza nje sigurno ide znak. Zato u naopakom tekstu svaka grupa osim poslednje ima tačno k znakova, i nijedna nije prazna. Okretanjem poslednja postane prva, a to je baš uslov zadatka.</p>`],
      ["Same crtice", `
        <p>Nijedan znak ne stigne, ${code("at")} ostane 0, i odgovor je prazan. Nema posebnog izlaza, za razliku od prethodnog rešenja.</p>`],
      ["Koliko mesta zauzeti", `
        <p>Pošto se znakovi ne broje, uzima se najgori slučaj, kao da crtica u ulazu nema: n znakova i n / k novih crtica, i jedno mesto za probni upis. Za k = 1 je to dvaput više od ulaza. Višak se na kraju samo ne računa u dužinu; memorija ostane zauzeta dok odgovor postoji.</p>`],
      ["Upis koji se uvek izvrši", `
        <p>Kao i u prethodnom rešenju, i crtica i znak se upišu svaki put, a pomeranje indeksa odluči šta važi. Oblik sa običnim <code>if</code> i <code>push</code> je kraći i jednako tačan. U poređenju je izmeren i on.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan prolaz i okretanje, koje zameni po dva bajta sa krajeva. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>s.bytes().rev()</code> ide unazad bez kopiranja. Nad <code>chars()</code> bi radilo isto, uz raspoznavanje znakova, koje ovde ne treba.</li>
        <li>${concept("swap-i-reverse", "reverse")} okreće bajtove. Kad bi u ključu bilo naših slova, okrenuli bi se i bajtovi unutar jednog slova, i tekst bi bio pokvaren.</li>
        <li>${concept("from-utf8", "String::from_utf8")} proveri da su bajtovi ispravan tekst i preuzme niz bez kopiranja.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 482, title: "License Key Formatting", difficulty: "Lako", url: "https://leetcode.com/problems/license-key-formatting/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: ključ, IBAN i broj kartice su kratki, a grupisanje je red ili dva (chunks ili rchunks, pa join); svaki oblik je dovoljno brz, pa nema metode koju bi trebalo birati",
      summary: "Zapiši ključ velikim slovima u grupama od po k znakova; samo prva sme da bude kraća.",
      topics: ["Strings"],
      techniques: ["Auxiliary array", "Counting"],
      structures: ["String", "Vec"],
      rust: ["String::from_utf8", "chunks", "extend", "join and concat", "rev", "split_at", "swap and reverse", "to_ascii_lowercase and eq_ignore_ascii_case", "truncate"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 22 }, { id: "k", label: "k", size: 5 }],
      presets: [
        { label: "Kraća prva grupa", values: { s: "-a5F-3z-2e-9w", k: "4" } },
        { label: "LeetCode 1: deljivo sa k", values: { s: "5F3Z-2e-9-w", k: "4" } },
        { label: "LeetCode 2", values: { s: "2-5g-3-J", k: "2" } },
        { label: "Same crtice", values: { s: "---", k: "3" } },
        { label: "k veće od dužine", values: { s: "a-b-c", k: "8" } },
        { label: "k = 1", values: { s: "ab--cd", k: "1" } },
        { label: "Crtice na kraju", values: { s: "abcd--", k: "2" } },
      ],
      parse(q) {
        const s = [...q.s.trim().replace(/^["']|["']$/g, "")], t = q.k.trim();
        if (!s.length || s.length > MAX) throw new Error(`s: za prikaz treba od 1 do ${MAX} znakova.`);
        if (s.some((c) => !/^[A-Za-z0-9-]$/.test(c))) throw new Error("s: dozvoljena su slova engleske abecede, cifre i crtice.");
        if (!/^\d+$/.test(t) || +t < 1 || +t > 10000) throw new Error("k: ceo broj od 1 do 10.000.");
        if (outSize(s, +t) > MAX_OUT) throw new Error(`Odgovor bi bio duži od ${MAX_OUT} znakova; za prikaz uzmi kraći ključ ili veće k.`);
        return { s, k: +t };
      },
      random(rnd) {
        const pick = (t) => t[Math.floor(rnd() * t.length)], k = 1 + Math.floor(rnd() * 7), many = rnd(), size = 1 + Math.floor(rnd() * MAX), s = [];
        while (s.length < size && outSize([...s, "a"], k) <= MAX_OUT) s.push(rnd() < many ? "-" : pick("abxzABXZ0189"));
        return { s, k };
      },
      /** Nezavisno od scena: oblik proverava regularni izraz, a znakove poređenje bez crtica. */
      valid: ({ s, k }, answer) => (answer === "" || new RegExp(`^[A-Z0-9]{1,${k}}(-[A-Z0-9]{${k}})*$`).test(answer)) && answer.replaceAll("-", "") === s.join("").replaceAll("-", "").toUpperCase(),
    },
    scenes: [task, collect, first, back],
    compare: {
      nLabel: "dužina ključa",
      layouts: [["tidy", "uredne crtice, k = 4"], ["messy", "razbacane crtice, k = 4"], ["ones", "razbacane, k = 1"], ["long", "razbacane, k = 1.000"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji ključ, a u vreme ulazi i oslobađanje ulaza i odgovora, jednako za sva rešenja. „Uredne“ znači crtica posle svakih pet znakova, a „razbacane“ crtica na slučajnoj trećini mesta. Najveća veličina, 100.000, je i granica iz zadatka.",
      verdictTitle: "Izabrano: od kraja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 100) / 100);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const names = { collect_groups: "skupljanje", first_group: "prva grupa" }, kinds = { tidy: "uredne crtice", messy: "razbacane, k = 4", ones: "k = 1", long: "k = 1.000" }, N = 100000;
        const span = (a, b, n) => { const v = Object.keys(kinds).map((l) => at(l, n)[a] / at(l, n)[b]); return `od ${x(Math.min(...v), 1)} do ${x(Math.max(...v), 1)}`; };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((q) => r[q] < r.from_end * 0.97).map((q) => `${names[q]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[q])} prema ${t(r.from_end)}`)));
        const g = at("messy", N), u = at("tidy", N);
        return `<p>Sva tri su O(n), pa odlučuju merenje i jednostavnost. Za ${num(N)} znakova sa razbacanim crticama izabranom treba ${t(g.from_end)}.</p>
        <ul><li><b>Zašto ne skupljanje:</b> za ${num(N)} znakova je odnos ${span("collect_groups", "from_end", N)}, zavisno od rasporeda. Pravi još jedan tekst i spisak grupa.</li>
        <li><b>Zašto ne prva grupa:</b> razlika je mala. Za 1.000 znakova je odnos ${span("first_group", "from_end", 1000)}, a za ${num(N)} ${span("first_group", "from_end", N)}. Računa prvu grupu i mora posebno da pazi na same crtice, a dobija tačno odmeren odgovor.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije više od 3 % sporije od drugih."}</li>
        <li><b>Koliko vredi upis bez uslova:</b> isti prolaz od kraja sa <code>if</code> i <code>push</code> za ${num(N)} znakova traje ${t(g.end_branches)} prema ${t(g.from_end)} kad su crtice razbacane, a ${t(u.end_branches)} prema ${t(u.from_end)} kad su uredne.</li></ul>`;
      },
      article: [
        ["Tri odgovora na isto pitanje", `
          <table><thead><tr><th>rešenje</th><th>kako sazna prvu grupu</th><th>prolaza kroz znakove</th><th>poseban slučaj</th></tr></thead><tbody>
          <tr><td>skupljanje</td><td>iz dužine čistog teksta</td><td>kopiranje, velika slova, spajanje</td><td>prazan prvi isečak</td></tr>
          <tr><td>prva grupa</td><td>prebroji znakove</td><td>brojanje, pa pisanje</td><td>same crtice</td></tr>
          <tr><td>od kraja</td><td>ne treba da zna</td><td>pisanje, pa okretanje</td><td>nema ga</td></tr></tbody></table>`],
        ["Isti posao u stvarnim programima", `
          <ul><li><b>IBAN i broj kartice</b> se dele po četiri, ali <b>od početka</b>, i kraća je poslednja grupa. Tada je dovoljan ${code("chunks(4)")} i spajanje.</li>
          <li><b>Hiljade u broju</b> se dele od kraja, kao ovde.</li>
          <li><b>Čuvanje i poređenje.</b> Bolje je čuvati ključ bez crtica i sa velikim slovima, a grupe praviti samo za prikaz. Dva različito uneta ista ključa se tada i porede kao isti.</li></ul>
          <p>Takav tekst ima nekoliko desetina znakova, pa brzina nije važna, i tada je skupljanje najbolji izbor: najlakše se čita.</p>`],
        ["Šta je slično u drugim zadacima", `
          <p>${problem("0443", "string_compression", "citanje_i_pisanje", "String Compression")} takođe piše preko privremenog i odvaja mesto čitanja od mesta pisanja. Tamo rezultat nikad nije duži od ulaza, pa može u istom nizu. Ovde može da bude duži: ${code("abc")} za k = 1 postaje ${code("a-b-c")}. ${problem("0068", "text_justification", "", "Text Justification")} deli višak razmaka između reči, i tamo je takođe najvažnije kome pripada ostatak pri deljenju.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Umetanje crtica u gotov tekst</b> sa ${code("insert")}. Svako umetanje pomera rep, pa je za malo k vreme O(n²).</li>
          <li><b>Dodavanje na početak teksta.</b> Isto kao od kraja, bez okretanja, ali se za svaki znak pomera sve napisano. Opet O(n²).</li>
          <li><b>Prolaz preko ${code("chars()")} i ${code("push")}.</b> Isti postupak kao prva grupa, sa ostatkom pri deljenju za svaki znak. Merenje ga ima kao dodatno, i od 100 znakova naviše je bio sporiji od oba prolaza sa stranice.</li></ul>`],
      ],
    },
  });
})();
