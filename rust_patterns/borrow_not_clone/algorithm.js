// Borrow instead of clone: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const CW = 108, X0 = 190;
  /** Mesto najdužeg imena; od jednako dugih poslednje, kao max_by_key. */
  const longestAt = (names) => names.reduce((b, n, i) => (n.length >= names[b].length ? i : b), 0);
  const count = ({ names, first }) => names.filter((n) => n.startsWith(first)).length;
  const report = (input) => `ukupno ${input.names.length}, najduže ${input.names[longestAt(input.names)]}, na ${input.first}: ${count(input)}`;

  /**
   * Jedan spisak u memoriji: vlasnik na stack-u, a desno niz zaglavlja i pod njim tekstovi.
   * `look(i)` daje stanje imena, `state` stanje cele grupe.
   */
  const list = (key, y, owner, names, { state = "idle", look = () => null, sub = "ptr, len, cap" } = {}) => {
    const own = { x: 16, y: y + 4, w: 128, h: 46 }, m = [...box(`${key}o`, own, owner, { lines: [sub], state })];
    names.forEach((n, i) => {
      const x = X0 + i * (CW + 4);
      m.push(mark.cell(`${key}h${i}`, x, y, CW, 22, "•", { size: 12, state }), mark.cell(`${key}t${i}`, x, y + 32, CW, 28, n, { size: 14, state: look(i) ?? state }), mark.link(`${key}l${i}`, x + CW / 2, y + 23, x + CW / 2, y + 30, { state }));
    });
    m.push(mark.link(`${key}p`, 146, y + 11, X0 - 3, y + 11, { arrow: true, state }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dva pitanja o istom spisku", height: 320,
    lead: "Imamo spisak imena i dva pitanja: koje je najduže, i koliko ih počinje datim slovom. Posle odgovora spisak nam i dalje treba.",
    article: [
      ["Šta se tačno traži", `
        <p>Izveštaj sa tri podatka: koliko imena ima, koje je najduže (od jednako dugih poslednje) i koliko ih počinje zadatim slovom. Za najduže i za brojanje postoje posebne funkcije, jer se koriste i na drugim mestima.</p>`],
      ["Pitanje koje Rust postavlja, a drugi jezici prećute", `
        <p>Funkciji treba spisak. Ali <b>na koji način</b>? Da ga pogleda, da ga izmeni, ili da ga zadrži? U mnogim jezicima potpis funkcije to ne kaže, pa se zapisuje u komentar ili se sazna kad nešto pukne. U Rustu je to deo tipa: <code>&amp;T</code>, <code>&amp;mut T</code> ili <code>T</code>.</p>
        <p>Obe naše funkcije samo gledaju. Sve ostalo na ovoj stranici je posledica toga da li potpis to kaže.</p>`],
    ],
    frames(input) {
      const { names, first } = input, b = longestAt(names), f = [];
      f.push({ step: 0, say: `Spisak ima imena: ${code(names.length)}. Svako je poseban tekst u memoriji, a spisak drži pokazivače na njih.` });
      f.push({ step: 1, say: `Prvo pitanje: koje je najduže? Pogledaju se sve dužine, i odgovor je ${code(names[b])}.` });
      f.push({ step: 2, say: `Drugo pitanje: koliko ih počinje na ${code(first)}? Ponovo se gleda isti spisak. Odgovor: ${code(count(input))}.` });
      f.push({ step: 3, say: `Posle oba pitanja spisak je isti kao na početku: promenjeno 0, zadržano 0. Obe funkcije su ga samo <b>čitale</b>.` });
      f.push({ step: 4, answer: report(input), say: `U Rustu ta razlika stoji u potpisu. Ko čita, traži pozajmicu. Šta se desi kad umesto toga zatraži ceo spisak, pokazuje prvo rešenje.` });
      return f;
    },
    draw(f, input) {
      const { names, first } = input, b = longestAt(names);
      const m = list("a", 40, "names", names, { look: (i) => (f.step === 1 ? (i === b ? "found" : "active") : f.step === 2 ? (names[i].startsWith(first) ? "found" : "active") : null) });
      m.push(label("s", 16, 30, "spisak"));
      if (f.step === 1) names.forEach((n, i) => m.push(mark.text(`n${i}`, X0 + i * (CW + 4) + CW / 2, 122, n.length, { anchor: "middle", size: 15, cls: i === b ? "strong" : "" })));
      if (f.step >= 1) m.push(mark.text("r1", 16, 160, `najduže: ${names[b]}`, { size: 15 }));
      if (f.step >= 2) m.push(mark.text("r2", 300, 160, `na ${first}: ${count(input)}`, { size: 15 }));
      if (f.step >= 3) {
        const rows = [["samo čita", "&T", "vlasnik ostaje isti"], ["menja na mestu", "&mut T", "vlasnik ostaje isti"], ["zadržava", "T", "vlasnik postaje funkcija"]];
        rows.forEach((r, i) => {
          const state = i ? "idle" : "found";
          m.push(...box(`w${i}`, { x: 16, y: 188 + i * 42, w: 170, h: 34 }, r[0], { state }));
          if (f.step >= 4) m.push(...box(`k${i}`, { x: 210, y: 188 + i * 42, w: 100, h: 34 }, r[1], { state }), mark.text(`v${i}`, 330, 210 + i * 42, r[2], { size: 14 }));
        });
      }
      return m;
    },
  };

  // ---------- 1. kopija ----------
  const clone = {
    id: "kopija", tab: "1. Kopija", name: "clone() pre poziva", file: "by_clone", title: "Funkcija traži ceo spisak, pa joj dajemo kopiju", height: 340,
    time: "O(n)", space: "O(n)",
    lead: "Potpis <code>names: Vec&lt;String&gt;</code> uzima spisak zauvek. Prevodilac se pobuni na drugom pozivu, i najkraći put do tišine je <code>.clone()</code>.",
    pro: "Radi odmah i ne traži razmišljanje o životnim vekovima", con: "Za svako pitanje novo mesto za svako ime, i isto toliko oslobađanja",
    article: [
      ["Kako se dođe ovde", `
        <p>Prva verzija je bila <code>longest(names)</code>. Sledeći red, <code>starting(names, first)</code>, ne prolazi: <i>use of moved value</i>. Spisak je otišao u prvu funkciju i tamo nestao. Poruka prevodioca čak i predloži <code>.clone()</code>, i program proradi.</p>
        <p>Poruka je tačna, ali leči posledicu. Uzrok je potpis koji traži više nego što funkciji treba.</p>`],
      ["Šta kopija zaista radi", `
        <p><code>Vec&lt;String&gt;</code> nije jedan komad memorije. Kopija od n imena je <b>n + 1</b> novo mesto: jedno za niz zaglavlja i po jedno za svaki tekst. Test u <code>lib.rs</code> to broji stvarnim alokatorom: za četiri imena tačno pet, a izveštaj ih sa dva <code>clone</code> traži deset.</p>
        <p>Kad se funkcija završi, sva ta mesta se jedno po jedno oslobađaju. Tekstovi su tu bili samo da se pogleda njihova dužina.</p>`],
      ["Kada je clone u redu", `
        <ul><li>Kad ti zaista treba još jedan primerak koji će živeti svojim životom, na primer u drugoj niti.</li>
        <li>Kad je tip jeftin za kopiranje: <code>Rc::clone</code> i <code>Arc::clone</code> samo povećaju brojač.</li>
        <li>Dok istražuješ. Bolje program sa suvišnim <code>clone</code> koji radi, nego sat borbe sa životnim vekovima. Samo ga posle potraži.</li></ul>`],
      ["Složenost", `
        <p>Svako pitanje je O(n) i bez kopije, jer se sva imena gledaju. Kopija ne menja rast, nego ono što se radi po imenu: umesto jednog čitanja idu traženje mesta, prepis i oslobađanje.</p>`],
    ],
    frames(input) {
      const { names, first } = input, k = names.length, one = k + 1, b = longestAt(names), f = [];
      f.push({ n: 0, hl: ["pub fn report(names: Vec<String>, first: char) -> String {"], say: `${code("report")} ima spisak. Da se naprave njegova imena, zauzeto je mesta: ${code(one)}. To je ulaz i ne broji se.` });
      f.push({ n: one, a: "active", hl: ["let top = longest(names.clone());"], say: `${code("longest")} traži spisak za sebe, pa se pravi kopija. Nov niz zaglavlja i nov tekst za <b>svako</b> ime: ${code(`1 + ${k}`)} novih mesta.` });
      f.push({ n: one, a: "compare", pick: b, hl: ["names.into_iter().max_by_key(|name| name.len())"], say: `Od cele kopije trebaju samo dužine, i jedno ime na kraju: ${code(names[b])}.` });
      f.push({ n: one, a: "ghost", top: true, hl: ["best.unwrap_or_default()"], say: `Ime ${code(names[b])} izlazi iz kopije, a sve ostalo se oslobađa. Mesta vraćenih odmah posle pravljenja: ${code(one - 1)}.` });
      f.push({ n: 2 * one, a: "ghost", c: "active", top: true, hl: ["let count = starting(names.clone(), first);"], say: `Drugo pitanje, druga kopija. Ista imena se prepisuju po treći put u memoriju. Novih mesta do sada: ${code(2 * one)}.` });
      f.push({ n: 2 * one, a: "ghost", c: "compare", top: true, starts: true, hl: ["names.iter().filter(|name| name.starts_with(first)).count()"], say: `Gleda se samo <b>prvo slovo</b> svakog imena. Na ${code(first)} ih počinje ${code(count(input))}, i kopija se baca.` });
      f.push({ n: 2 * one, a: "ghost", c: "ghost", top: true, done: true, answer: report(input), hl: ['format!("ukupno {}, najduže'], say: `Odgovor je tačan: „${LC.esc(report(input))}“. Novih mesta: ${code(2 * one)}, a nijedno nije bilo potrebno.` });
      return f;
    },
    draw(f, input) {
      const { names, first } = input, m = [label("l", 16, 22, "stack"), label("h", X0, 22, "heap")];
      m.push(...list("a", 32, "names", names, { state: "seen" }));
      if (f.a) m.push(...list("b", 122, "kopija 1", names, { state: f.a, sub: "u longest", look: (i) => (i === f.pick || (f.top && i === longestAt(names)) ? "found" : null) }));
      if (f.c) m.push(...list("c", 212, "kopija 2", names, { state: f.c, sub: "u starting", look: (i) => (f.starts && names[i].startsWith(first) ? "found" : null) }));
      m.push(mark.text("n", 16, 314, `novih mesta u memoriji: ${f.n}`, { size: 16, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. pozajmica ----------
  const borrow = {
    id: "pozajmica", tab: "2. Pozajmica", name: "Pozajmica &[String]", file: "by_borrow", title: "Funkcija traži pogled, a spisak ostaje gde jeste", height: 340,
    time: "O(n)", space: "O(1)", best: true,
    lead: "Potpis <code>names: &amp;[String]</code> kaže: samo gledam. Pozivalac daje adresu i dužinu, i posle poziva i dalje ima svoj spisak.",
    pro: "Nijedna alokacija; isti spisak mogu da gledaju više funkcija odjednom", con: "Dok pogled traje, spisak ne sme da se menja, pa nekad treba drugačije rasporediti kod",
    article: [
      ["Ideja", `
        <p>Pozajmica je adresa na kojoj podaci stoje, uz obećanje koje prevodilac proverava: dok je neko gleda, niko je ne menja i niko je ne oslobađa. Zato ne treba ni kopija „za svaki slučaj“.</p>
        <p><code>&amp;[String]</code> je isečak: adresa prvog i broj elemenata, ukupno 16 bajtova, bilo da je imena pet ili pet miliona.</p>`],
      ["I odgovor može da bude pogled", `
        <p><code>longest</code> vraća <code>&amp;str</code>, a ne <code>String</code>. To je pogled na tekst koji već stoji u spisku. U potpisu se to vidi po izostavljenom životnom veku: pun oblik je <code>fn longest&lt;'a&gt;(names: &amp;'a [String]) -&gt; &amp;'a str</code>, dakle „odgovor važi dok važi spisak“.</p>`],
      ["Zašto &amp;[String], a ne &amp;Vec&lt;String&gt;", `
        <p>Oba rade, ali isečak prima i <code>Vec</code>, i niz na stack-u, i deo spiska (<code>&amp;names[1..3]</code>). Isto važi za <code>&amp;str</code> umesto <code>&amp;String</code>. Pretvaranje iz <code>&amp;Vec&lt;T&gt;</code> u <code>&amp;[T]</code> Rust radi sam. Clippy za suprotno ima upozorenje <code>ptr_arg</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Pogled drži spisak zauzetim.</b> Dok je <code>top</code> u upotrebi, <code>names.push(…)</code> ne prolazi (E0502). Razlog je stvaran: dodavanje može da preseli niz, pa bi adresa pokazivala u prazno.</li>
        <li><b>Pogled ne može da nadživi vlasnika.</b> Funkcija koja spisak sama pravi ne može da vrati <code>&amp;str</code> u njega. Tada se vraća <code>String</code>.</li>
        <li><b>Struktura sa pozajmicom</b> dobija životni vek u tip i širi ga dalje. Za podatke koji dugo žive obično je jednostavnije da ih struktura poseduje.</li></ul>`],
      ["Složenost", `
        <p>Vreme je i dalje O(n) po pitanju. Dodatna memorija je O(1): nekoliko adresa na stack-u.</p>`],
    ],
    frames(input) {
      const { names, first } = input, b = longestAt(names), f = [];
      f.push({ hl: ["pub fn report(names: &[String], first: char) -> String {"], say: `${code("report")} i sam dobija samo pogled: adresu prvog imena i broj ${code(names.length)}. Vlasnik je onaj ko ga je pozvao.` });
      f.push({ l: "active", hl: ["let top = longest(names);"], say: `${code("longest")} dobija istu adresu. Ništa nije prepisano; i dalje postoji samo jedan spisak.` });
      f.push({ l: "active", scan: true, hl: ["names.iter().max_by_key(|name| name.len())"], say: `Dužine se čitaju tamo gde već stoje.` });
      f.push({ l: "seen", top: true, hl: ['best.map_or("", |name| name)'], say: `Odgovor nije nov tekst nego <b>pogled</b> na ${code(names[b])} u istom spisku.` });
      f.push({ l: "seen", s: "active", top: true, starts: true, hl: ["let count = starting(names, first);"], say: `${code("starting")} gleda isti spisak, dok ${code("top")} i dalje pokazuje u njega. Čitalaca sme da bude koliko god. Na ${code(first)}: ${code(count(input))}.` });
      f.push({ l: "seen", s: "seen", top: true, push: true, hl: ["pub fn longest(names: &[String]) -> &str {"], say: `Ono što <b>ne</b> sme: da neko u ovom trenutku menja spisak. ${code("names.push(…)")} ovde ne prolazi prevođenje, jer bi ${code("top")} mogao da pokazuje u oslobođenu memoriju.` });
      f.push({ l: "seen", s: "seen", top: true, done: true, answer: report(input), hl: ['format!("ukupno {}, najduže'], say: `Isti odgovor: „${LC.esc(report(input))}“. Novih mesta za spisak: ${code(0)}, a kod kopije ${code(2 * (names.length + 1))}.` });
      return f;
    },
    draw(f, input) {
      const { names, first } = input, b = longestAt(names), m = [label("l", 16, 22, "stack"), label("h", X0, 22, "heap")];
      m.push(...list("a", 32, "names", names, { state: "idle", sub: "vlasnik", look: (i) => (f.scan ? "active" : f.starts && names[i].startsWith(first) && !f.push ? "found" : f.top && i === b ? "found" : null) }));
      const L = { x: 16, y: 176, w: 160, h: 48 }, S = { x: 16, y: 244, w: 160, h: 48 };
      m.push(...box("bl", L, "longest", { lines: ["&[String]"], state: f.l ?? "ghost" }), ...box("bs", S, "starting", { lines: ["&[String]"], state: f.s ?? "ghost" }));
      if (f.l === "active") m.push(...wire("wl", L, { x: 16, y: 36, w: 128, h: 46 }, { state: "active" }));
      if (f.s === "active") m.push(mark.link("ws1", 178, 268, 184, 268, { state: "active" }), mark.link("ws2", 184, 268, 184, 64, { state: "active" }), mark.link("ws3", 184, 64, 148, 64, { arrow: true, state: "active" }));
      if (f.top) {
        const T = { x: 300, y: 176, w: 130, h: 48 }, tx = X0 + b * (CW + 4) + CW / 2;
        m.push(...box("top", T, "top", { lines: ["&str"], state: "found" }), mark.link("wt", Math.min(Math.max(tx, 312), 418), 174, tx, 95, { arrow: true, state: "found" }));
      }
      if (f.push) m.push(...box("pu", { x: 480, y: 176, w: 260, h: 48 }, "names.push(...)", { lines: ["E0502: spisak je pozajmljen"], state: "compare" }));
      m.push(mark.text("n", 300, 274, "novih mesta u memoriji: 0", { size: 16, cls: "strong" }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj imena", layouts: [["imena", "imena od 5 do 13 slova"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, mereno dvaput. Nanosekunde važe za ovaj računar; bitni su odnosi. Mere se oba pitanja zajedno, sa kopijama kod prvog rešenja, a bez sastavljanja rečenice izveštaja.",
    verdictTitle: "Izabrano: pozajmica",
    verdict(bench, num) {
      const small = at(bench.imena, 10), big = at(bench.imena, 10000);
      return `<p>Za 10.000 imena dva pitanja sa kopijama traju ${num(Math.round(big.by_clone / 10000) / 100)} ms, a sa pozajmicom ${num(Math.round(big.by_borrow / 1000))} µs, oko <b>${num(Math.round(big.by_clone / big.by_borrow))} puta</b> manje. Već za deset imena odnos je ${num(Math.round(small.by_clone / small.by_borrow))} puta.</p>
        <ul><li><b>Gde izabrano gubi:</b> nigde u brzini. Cena je u pravilima: dok neko gleda, niko ne menja, i to nekad traži drugačiji raspored koda.</li>
        <li><b>Kada ipak uzeti vlasništvo:</b> kad funkcija podatak <i>zadržava</i>, na primer <code>User::new(name: String)</code>. Tada je <code>String</code> u potpisu pošten, a pozivalac bira da li će dati svoj ili kopiju.</li>
        <li><b>Složenost je ista,</b> O(n). Sva razlika je u traženju i vraćanju memorije.</li></ul>`;
    },
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>kopija</th><th>pozajmica</th></tr></thead><tbody>
        <tr><td>treće pitanje o spisku</td><td>još jedan <code>clone</code></td><td>još jedan poziv</td></tr>
        <tr><td>pitanje o delu spiska</td><td>kopija dela, <code>to_vec()</code></td><td><code>&amp;names[1..3]</code></td></tr>
        <tr><td>spisak je stalan niz, a ne <code>Vec</code></td><td>pravljenje novog <code>Vec</code></td><td>radi bez izmene</td></tr>
        <tr><td>odgovor da se čuva posle spiska</td><td>radi bez izmene</td><td><code>longest(&amp;names).to_string()</code> na tom mestu</td></tr>
        <tr><td>obrada u drugoj niti</td><td>radi bez izmene</td><td><code>thread::scope</code>, ili <code>Arc</code></td></tr></tbody></table>`],
      ["Kako naći suvišan clone", `
        <p>Pogledaj šta se sa kopijom dešava posle. Ako se samo čita i baci, funkcija ispod nje traži previše. Clippy ima dva korisna upozorenja u grupi <code>pedantic</code> i <code>nursery</code>: <code>needless_pass_by_value</code> za potpis koji uzima, a ne troši, i <code>redundant_clone</code> za kopiju čiji original više niko ne koristi.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Predaj pa vrati,</b> <code>fn longest(names: Vec&lt;String&gt;) -&gt; (Vec&lt;String&gt;, String)</code>. Nema kopije, ali svaki pozivalac mora da prihvata spisak nazad. Tako je izgledalo pre pozajmica.</li>
        <li><b><code>Rc&lt;[String]&gt;</code>.</b> Više vlasnika istog spiska. Treba kad se ne zna ko će ga poslednji koristiti, a ovde se zna.</li>
        <li><b><code>Cow</code>.</b> Pozajmica koja postane kopija samo ako mora. Prikazan je u tabu „Dublje“.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const ways = {
    label: "Tri načina da se preda podatak", height: 220,
    frames: () => [
      { sig: "f(names)", who: "T", owner: 1, say: "<b>Predaja.</b> Vlasnik postaje funkcija. Pozivalac spisak više nema, a kad se funkcija završi, spisak nestaje." },
      { sig: "f(&names)", who: "&T", owner: 0, say: "<b>Pozajmica za čitanje.</b> Vlasnik je i dalje pozivalac. Ovakvih pogleda sme da bude više u isto vreme." },
      { sig: "f(&mut names)", who: "&mut T", owner: 0, write: true, say: "<b>Pozajmica za izmenu.</b> Vlasnik je i dalje pozivalac, ali dok ona traje niko drugi ne sme ni da gleda." },
      { sig: "f(names.clone())", who: "T", owner: 0, copy: true, say: "<b>Kopija.</b> Dva nezavisna spiska, svaki sa svojim vlasnikom. Ima smisla samo ako će oba zaista živeti." },
    ],
    draw(f) {
      const C = { x: 40, y: 40, w: 170, h: 60 }, F = { x: 550, y: 40, w: 170, h: 60 }, D = { x: f.owner ? 550 : 40, y: 140, w: 170, h: 44 };
      const m = [...box("c", C, "pozivalac", { state: f.owner ? "ghost" : "idle" }), ...box("f", F, "funkcija", { lines: [f.who], state: "active" }), ...box("d", D, "spisak", { state: f.write ? "compare" : "found" }),
        mark.text("s", 380, 58, f.sig, { anchor: "middle", size: 15, cls: "strong" }), mark.link("a", 213, 72, 546, 72, { arrow: true, state: "active" })];
      m.push(...wire("o", f.owner ? F : C, D, {}));
      if (f.copy) m.push(...box("e", { x: 550, y: 140, w: 170, h: 44 }, "kopija", { state: "compare" }), ...wire("oe", F, { x: 550, y: 140, w: 170, h: 44 }));
      else if (!f.owner) m.push(mark.link("b", 560, 103, 214, 160, { arrow: true, state: f.write ? "compare" : "active" }));
      return m;
    },
  };
  const RAW = ["Ana", "Mar ko", "Petar", "Iva"];
  const cow = {
    label: "Cow: kopija samo kad mora", height: 230,
    frames() {
      let copies = 0;
      const out = [{ at: -1, copies, say: "Treba izbaciti razmake iz imena. Većina ih i nema. <code>fn clean(name: &amp;str) -> Cow&lt;str&gt;</code> obećava: vratiću pogled ako mogu, a nov tekst ako moram." }];
      RAW.forEach((n, i) => {
        const bad = n.includes(" ");
        if (bad) copies++;
        out.push({ at: i, copies, say: bad ? `<code>„${n}“</code> ima razmak. Izmenjen tekst nigde ne postoji, pa se pravi nov: <code>Cow::Owned</code>.` : `<code>„${n}“</code> je već čisto. Vraća se pogled na isti tekst, <code>Cow::Borrowed</code>, bez novog mesta.` });
      });
      return out;
    },
    draw(f) {
      const m = [label("a", 20, 30, "ulaz"), label("b", 20, 120, "clean(name)")];
      RAW.forEach((n, i) => {
        const bad = n.includes(" "), x = 140 + i * 150, done = i <= f.at;
        m.push(mark.cell(`r${i}`, x, 12, 130, 32, n, { size: 15, state: i === f.at ? "active" : "idle" }));
        m.push(...box(`o${i}`, { x, y: 94, w: 130, h: 50 }, done ? (bad ? "Marko" : "pogled") : "?", { lines: done ? [bad ? "Owned" : "Borrowed"] : [], state: done ? (bad ? "compare" : "found") : "ghost" }));
        if (done) m.push(mark.link(`w${i}`, x + 65, bad ? 46 : 92, x + 65, bad ? 91 : 47, { arrow: true, state: bad ? "compare" : "found" }));
      });
      m.push(mark.text("n", 380, 196, `novih tekstova: ${f.copies}`, { anchor: "middle", size: 16, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Borrow instead of clone", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true,
    summary: "Funkcija koja samo čita traži pozajmicu, pa pozivalac ne mora da pravi kopiju da bi zadržao svoje podatke.",
    input: {
      fields: [{ id: "names", label: "imena", size: 34 }, { id: "first", label: "slovo", size: 2 }],
      presets: [
        { label: "Četiri imena", values: { names: "Ana, Marko, Aleksandra, Petar", first: "A" } },
        { label: "Pet imena", values: { names: "Mina, Iva, Marija, Jovan, Milica", first: "M" } },
        { label: "Jednako duga", values: { names: "Iva, Eva, Ana", first: "E" } },
        { label: "Nijedno na to slovo", values: { names: "Petar, Pavle", first: "Z" } },
        { label: "Jedno ime", values: { names: "Ana", first: "A" } },
      ],
      parse({ names, first }) {
        const list = names.split(/[\s,]+/).filter(Boolean);
        if (!list.length || list.length > 5) throw new Error("Za prikaz treba od 1 do 5 imena.");
        const bad = list.find((n) => !/^[A-Za-z]{1,10}$/.test(n));
        if (bad) throw new Error(`„${bad}“: ime ima od 1 do 10 slova engleske abecede.`);
        if (!/^[A-Za-z]$/.test(first.trim())) throw new Error("Slovo je tačno jedno, od A do Z.");
        return { names: list, first: first.trim() };
      },
      random(rnd) {
        const word = () => "ABMPZ"[Math.floor(rnd() * 5)] + Array.from({ length: Math.floor(rnd() * 10) }, () => "aeiknrst"[Math.floor(rnd() * 8)]).join("");
        return { names: Array.from({ length: 1 + Math.floor(rnd() * 5) }, word), first: "ABMPZ"[Math.floor(rnd() * 5)] };
      },
      valid({ names, first }, answer) {
        const most = Math.max(...names.map((n) => n.length)), top = names.filter((n) => n.length === most).at(-1);
        return answer === `ukupno ${names.length}, najduže ${top}, na ${first}: ${names.filter((n) => n[0] === first).length}`;
      },
    },
    scenes: [task, clone, borrow],
    compare,
    deep: {
      title: "Borrow instead of clone, dublje",
      figures: { "Struktura": ways, "Rešenje": cow },
      article: [
        ["Problem", `
          <p>Svaka vrednost u Rustu ima jednog vlasnika, i kad on nestane, nestaje i ona. Ko napiše potpis sa golim <code>Vec</code> ili <code>String</code>, traži vlasništvo, obično nesvesno. Pozivalac tada bira: da ostane bez podatka, ili da plati kopiju.</p>
          <p>Kopije se retko vide pojedinačno. Nakupe se po programu, svaka „mala“, i svaka traži memoriju za svaki tekst posebno.</p>`],
        ["Rešenje", `
          <p>Traži samo ono što ti treba: pogled ako čitaš, pogled za izmenu ako menjaš, a vlasništvo samo ako zadržavaš. Kad <i>ponekad</i> moraš da izmeniš, postoji i srednji put, <code>Cow</code>: vrati pogled kad se ništa nije promenilo, a nov tekst samo kad jeste.</p>`],
        ["Analogija", `
          <p>Knjiga u čitaonici. Ko hoće da pročita jednu stranu, sedne i čita; može ih biti više za istim stolom. Da bi pročitao stranu, niko ne fotokopira celu knjigu i posle je baci. A ispravke olovkom sme da unosi samo jedan, i to dok niko drugi ne čita.</p>`],
        ["Struktura", `
          <ul><li><code>T</code>: predaja. Funkcija podatak troši ili čuva.</li>
          <li><code>&amp;T</code>: čitanje. Bilo koliko čitalaca odjednom.</li>
          <li><code>&amp;mut T</code>: izmena. Tačno jedan, i niko drugi ne gleda.</li>
          <li><code>T: Clone</code> i <code>.clone()</code>: još jedan primerak, vidljivo napisan. Rust nikad ne pravi skupu kopiju prećutno.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Funkcija računa, traži, broji, proverava ili ispisuje.</li>
          <li>Isti podatak koristi više funkcija, jedna za drugom.</li>
          <li>Rezultat je deo ulaza: najduže ime, prvi red, isečak.</li></ul>
          <p>Ne primenjuje se kad podatak ide u strukturu koja živi duže, u drugu nit ili u red poruka.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi <code>.clone()</code> i pogledaj funkciju kojoj kopija ide.</li>
          <li>Ako ona podatak samo čita, promeni parametar: <code>Vec&lt;T&gt;</code> u <code>&amp;[T]</code>, <code>String</code> u <code>&amp;str</code>, ostalo u <code>&amp;T</code>.</li>
          <li>Ako je rezultat deo ulaza, vrati pogled umesto novog teksta.</li>
          <li>Obriši <code>clone</code> kod pozivaoca. Ako se prevodilac pobuni, pročitaj <b>ko</b> još drži pozajmicu; često je dovoljno da se rezultat iskoristi red ranije.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> potpis govori šta funkcija radi sa podatkom, i to prevodilac proverava.</li>
          <li><b>Za:</b> nema skrivenih alokacija na putu koji se često prolazi.</li>
          <li><b>Protiv:</b> pozajmica u rezultatu veže pozivaoca za vek ulaza.</li>
          <li><b>Protiv:</b> strukture koje pozajmljuju brzo postanu naporne. Tu je kopija pri pravljenju često bolji izbor.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../string_capacity/index.html"><b>Reserve String capacity</b></a>: kad tekst zaista mora da se pravi, kako ga napraviti jednom.</li>
          <li><a href="../../patterns/prototype/index.html"><b>Prototype</b></a>: slučaj u kome je kopija upravo ono što se traži.</li>
          <li><a href="../../patterns/flyweight/index.html"><b>Flyweight</b></a>: jedan primerak i mnogo onih koji ga gledaju.</li><li><a href="../return_input_on_error/index.html"><b>Return the input on failure</b></a>: kako izbeći kopiju kad vrednost mora da se preda, a poziv može da ne uspe.</li><li><a href="../scoped_threads/index.html"><b>Scoped threads instead of Arc</b></a>: ista pozajmica umesto kopije, preko granice niti.</li><li><a href="../owned_struct/index.html"><b>Owned struct instead of a lifetime parameter</b></a>: obrnut slučaj: polje koje se čuva, pa kopija na granici vredi.</li><li><a href="../manual_clone/index.html"><b>Manual Clone instead of derive</b></a>: kad kopija ipak treba, ali samo kopija ručke, a ne sadržaja.</li><li><a href="../char_boundaries/index.html"><b>Char boundaries instead of byte indices</b></a>: skraćen tekst kao pogled na original, bez kopije.</li><li><a href="../conversion_names/index.html"><b>as_, to_ and into_ conversions</b></a>: kopija sakrivena iza imena metode, i prefiksi koji je otkriju.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html" target="_blank" rel="noopener">References and Borrowing</a> u knjizi o Rustu, i <a href="https://doc.rust-lang.org/std/borrow/enum.Cow.html" target="_blank" rel="noopener">std::borrow::Cow</a>.</p>`],
      ],
    },
  });
})();
