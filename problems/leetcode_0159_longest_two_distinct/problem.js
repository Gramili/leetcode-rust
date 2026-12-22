// Longest Substring with At Most Two Distinct Characters: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const S = 52, GAP = 8, Y = 96;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const ch = (c) => `<code>${esc(c)}</code>`;
  const str = (s) => `<code>${esc(s)}</code>`;
  /** Najduži deo sa najviše dva različita znaka, po definiciji: [početak, dužina]. */
  const LONGEST = (s) => {
    let best = [0, 0];
    for (let from = 0; from < s.length; from++) for (let to = from + 1; to <= s.length; to++) if (new Set(s.slice(from, to)).size <= 2 && to - from > best[1]) best = [from, to - from];
    return best;
  };
  const part = (s, [from, len]) => s.slice(from, from + len);

  // ---------- zajedničko crtanje ----------
  // Natpisi stoje u sredini, iznad teksta, da se vide i na telefonu.
  const counter = (text) => mark.text("count", W / 2 - 12, 30, text, { anchor: "end", cls: "label", size: 15 });
  const bestMark = (best) => mark.text("best", W / 2 + 12, 30, `najduže do sada: ${best}`, { cls: "strong", size: 16 });

  /** Tekst kao red polja. Prozor [l, r] je okvir iza polja; state(i) daje stanje polja. */
  function row(s, f, state) {
    const n = s.length, m = [];
    if (f.l != null && f.r >= f.l) m.push(mark.cell("window", left(f.l, n) - 4, Y - 4, (f.r - f.l + 1) * (S + GAP) - GAP + 8, S + 8, "", { state: f.answer != null ? "found" : "active" }));
    [...s].forEach((c, i) => m.push(mark.cell("c" + i, left(i, n), Y, S, S, c, { sub: i, size: 22, state: state(i) })));
    return m;
  }
  /** Oznake iznad polja; L je uz levu ivicu, a R uz desnu, da se ne preklope kad su na istom polju. */
  const ends = (s, f) => [
    ...(f.l != null && f.l < s.length ? [mark.pointer("L", left(f.l, s.length) + 14, Y - 12, "L", { down: true, state: "active" })] : []),
    ...(f.r != null && f.r >= 0 ? [mark.pointer("R", left(f.r, s.length) + S - 14, Y - 12, "R", { down: true, state: f.third ? "compare" : "active" })] : []),
  ];
  const winState = (f) => (i) => (f.answer != null ? (i >= f.l && i <= f.r ? "found" : "dim") : i === f.third ? "compare" : i === f.gone ? "compare" : f.l != null && i < f.l ? "dim" : "idle");
  /** Brojači znakova u prozoru: po jedno polje za svaki znak iz teksta, redom prvog pojavljivanja. */
  const countRow = (s, counts, y, look, title) => {
    const chars = [...new Set(s)], m = [mark.text("cl", 130, y - 10, title, { cls: "label", size: 15 })];
    chars.forEach((c, k) => m.push(mark.cell("k" + c, 130 + k * 58, y, 48, 42, counts[c] ?? 0, { size: 18, sub: c, ...look(c) })));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 250,
    lead: "Dat je tekst <code>s</code>. Vrati <b>dužinu</b> najduže podniske u kojoj su <b>najviše dva različita znaka</b>. Zadatak je na LeetCode-u premium (za pretplatnike).",
    frames({ s }) {
      const n = s.length, best = LONGEST(s), f = [];
      f.push({ say: `Ulaz je tekst od ${n} ${n < 5 ? "znaka" : "znakova"}. Podniska je <b>neprekidan</b> deo teksta. Traži se najduži deo u kom se javljaju najviše dva različita znaka; svaki od njih sme da se ponavlja koliko god puta.` });
      // Prvi deo od početka koji ima tri različita znaka.
      let j = -1;
      for (let k = 0; k < n; k++) if (new Set(s.slice(0, k + 1)).size > 2) { j = k; break; }
      if (j > 0) f.push({ l: 0, r: j, bad: true, third: j, say: `Deo ${str(s.slice(0, j + 1))} ne valja: znak ${ch(s[j])} je treći različit, posle ${[...new Set(s.slice(0, j))].map(ch).join(" i ")}. Svaki duži deo sa istim početkom ga sadrži, pa ne valja ni on.` });
      f.push({ l: best[0], r: best[0] + best[1] - 1, good: true, say: `Najduži ispravan deo je ${str(part(s, best))}, od indeksa ${best[0]} do ${best[0] + best[1] - 1}, sa znakovima ${[...new Set(part(s, best))].map(ch).join(" i ")}. Vraća se samo dužina, ${best[1]}.` });
      f.push({ l: best[0], r: best[0] + best[1] - 1, good: true, answer: best[1], say: "Isto zapažanje kao u zadatku 3: ako deo ima najviše dva različita znaka, ima ih i svaki njegov kraći deo, a ako ima tri, ima ih i svako produženje. Zato prozor sa dva kraja koji idu samo napred ne propušta nijedan kandidat." });
      return f;
    },
    draw(f, { s }) {
      return row(s, { l: f.l, r: f.r, answer: f.good ? 1 : null }, (i) => (i === f.third ? "compare" : f.good && i >= f.l && i <= f.r ? "found" : "idle"))
        .concat(f.l != null ? [mark.text("len", W / 2, 218, `dužina ${f.r - f.l + 1}${f.bad ? ", ali tri različita znaka" : ""}`, { anchor: "middle", cls: "strong", size: 18 })] : []);
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Iz teksta treba izdvojiti što duži neprekidan deo u kom se javljaju najviše dva različita znaka. Koja su to dva znaka, bira se slobodno; ponavljanja nisu ograničena.</p>
        <pre>"eceba"    ->  3    ("ece")
"ccaabbb"  ->  5    ("aabbb")</pre>
        <p>Zadatak je na LeetCode-u <b>premium</b>, pa je tekst ovde napisan po sećanju. Ista ideja, sa k umesto dva, je zadatak 340 (takođe premium), a sa dva znaka i drugom pričom zadatak 904, „Fruit Into Baskets“.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Dužina teksta je od 1 do 10<sup>5</sup> znakova.</b> Prazan tekst se ne javlja.</li>
        <li><b>Znakovi su engleska slova</b>, mala i velika, i razlikuju se: u <code>aA</code> su dva različita znaka.</li></ul>
        <p>Pošto su sva slova ASCII, znak može da bude indeks u tabeli od 128 mesta (${concept("direktno-adresiranje", "direktno adresiranje")}). A pošto nijedan znak nije nula, nula može da znači „još nema znaka“.</p>`],
      ["Veza sa zadatkom 3", `
        <p>Zadatak 3 traži najduži deo <b>bez ponavljanja</b>, a ovaj najduži deo sa <b>najviše dve vrste</b> znakova. Oba su ${concept("klizni-prozor", "klizni prozor")}: desni kraj dodaje znak, levi izbacuje dok deo ne postane ispravan. Razlika je u tome šta prozor mora da zna: tamo je dovoljno gde se znak poslednji put pojavio, a ovde koliko je primeraka svakog znaka unutra, jer znak napušta prozor tek kad ode njegov poslednji primerak.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Kad naiđe treći znak, ne odbacuje se ceo prozor.</b> Za <code>abaccc</code> bi to dalo 3 (<code>ccc</code>), a tačno je 4 (<code>accc</code>): ostaje sve od poslednjeg niza istih.</li>
        <li><b>Ne izbacuje se uvek prvi od dva znaka.</b> U <code>abbbcbbba</code> pri prvom <code>c</code> izlazi <code>a</code>, a ostaju <code>bbb</code>; izlazi onaj znak čije je poslednje pojavljivanje ranije, ne onaj koji je prvi ušao.</li>
        <li><b>Brojač ne sme da padne ispod nule</b>, a znak „nestaje“ tek kad mu brojač padne na nulu, ne pri prvom izbacivanju.</li></ul>`],
      ["Četiri rešenja", `
        <ol><li>Gruba sila: iz svakog početka idi dok ne naiđe treći znak.</li>
        <li>Klizni prozor sa <code>HashMap</code> brojača.</li>
        <li>Isti prozor sa tabelom od 128 brojača.</li>
        <li>Jedan prolaz bez levog kraja: dva poslednja znaka i dužina poslednjeg niza istih.</li></ol>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Iz svakog početka idi dok ne naiđe treći znak", height: 300,
    time: "O(n²)", space: "O(1)",
    lead: "Svaki položaj se isprobava kao početak. Znakovi se dodaju dok ne naiđe treći različit, a tabela viđenih se pravi iznova za svaki početak.",
    pro: "Kratko i očigledno tačno; na tekstu sa kratkim delovima nije sporo", con: "Za tekst od samo dva znaka O(n²): 5 · 10⁹ koraka za 10⁵ znakova",
    why: [["Prednost", "Nema stanja koje se prenosi između početaka, pa nema ni gde da se pogreši."], ["Mana", "Dug ispravan deo se pročita jednom za svaki svoj početak."]],
    frames({ s }) {
      const n = s.length, f = [];
      let best = 0;
      f.push({ best, l: 0, r: -1, hl: ["for start in 0..bytes.len()"], say: `Spoljna petlja bira početak, redom od 0 do ${n - 1}. Za svaki početak se pravi nova tabela <code>seen</code> i brojač različitih <code>distinct</code>.` });
      for (let start = 0; start < n; start++) {
        let to = start;
        const kinds = new Set();
        while (to < n && (kinds.has(s[to]) || kinds.size < 2)) { kinds.add(s[to]); to++; }
        const len = to - start, better = len > best;
        if (better) best = len;
        if (start < 3 || better || start === n - 1) {
          f.push({ best, l: start, r: to - 1, third: to < n ? to : null, hl: to < n ? ["if distinct == 2", "best = best.max(len)"] : ["best = best.max(len)"],
            say: `Početak ${start}: ${str(s.slice(start, to))}, znakovi ${[...kinds].map(ch).join(" i ")}. ${to < n ? `Na indeksu ${to} je ${ch(s[to])}, treći različit, pa se staje.` : "Stiglo se do kraja teksta."} Dužina ${len}${better ? ", najveća do sada" : `, a najduže je i dalje ${best}`}.${start === 1 && len > 1 ? " Primeti da je skoro ceo ovaj deo već pročitan u prethodnom krugu." : ""}` });
        }
      }
      f.push({ best, ...(() => { const b = LONGEST(s); return { l: b[0], r: b[0] + b[1] - 1 }; })(), answer: best, hl: ["best as i32"], say: `Isprobani su svi početci${n > 4 ? " (na slici samo prvi i oni koji su popravili rezultat)" : ""}. Najduže je ${best}.` });
      return f;
    },
    draw(f, { s }) {
      return [counter(f.answer != null ? "gotovo" : `početak: ${Math.max(f.l, 0)}`), bestMark(f.best), ...row(s, f, winState(f)), ...(f.answer != null ? [] : ends(s, { l: f.l }))];
    },
    article: [
      ["Ideja", `
        <p>Za svaki početak se ide udesno dok deo ima najviše dva različita znaka. Prvi treći znak zaustavlja taj početak, jer bi ga sadržao i svaki duži deo. Tabela <code>seen</code> od 128 vrednosti <code>bool</code> zna koji su znakovi već viđeni, a <code>distinct</code> koliko ih je.</p>`],
      ["Zašto je tačno", `
        <p>Najduži ispravan deo negde počinje. Kad spoljna petlja stigne do tog početka, unutrašnja ide sve do prvog trećeg znaka, dakle tačno do kraja tog dela ili dalje, ako je deo mogao da se produži. Pošto se probaju svi počeci, najbolji ne može da promakne.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju. Za tekst od samo dva znaka (<code>abab...</code>) svaki početak pročita ceo ostatak teksta: za 10<sup>5</sup> znakova oko 5 · 10<sup>9</sup> koraka. To je predugo za LeetCode.</p>
        <p>Tačnije, vreme je O(n · L), gde je L dužina najdužeg ispravnog dela. Na nasumičnim slovima je L malo, pa je gruba sila tu brza, u merenju čak brža od prozora sa mapom. Kad je treći znak redak (raspored „retko treće slovo“), za 10<sup>5</sup> znakova traje desetine milisekundi.</p>
        <p><b>Memorija, O(1)</b>: tabela od 128 vrednosti, ista za svaki tekst.</p>`],
      ["Zamke", `
        <ul><li><b>Tabela se pravi iznova za svaki početak.</b> Ako bi se zadržala, znakovi iz prethodnog kruga bi se računali kao viđeni.</li>
        <li><b>Prvi i drugi znak uvek prolaze.</b> Provera <code>distinct == 2</code> se radi samo za nov znak, pa ponavljanje već viđenog nikad ne zaustavlja.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>let slot = &amp;mut seen[usize::from(byte)]</code> uzima promenljivu referencu na jedno mesto u tabeli, pa se kroz nju i čita i upisuje.</li>
        <li><code>&amp;bytes[start..]</code> je isečak bez kopiranja.</li>
        <li><code>len</code> je <code>usize</code>, a rezultat se pretvara u <code>i32</code> tek na kraju.</li></ul>`],
      ["Kada je ovo dobar izbor", `
        <p>Kao provera u testovima, i kad se zna da su ispravni delovi kratki. Za ulaz koji bira korisnik (pa i za ovaj zadatak) najgori slučaj je prespor.</p>`],
    ],
  };

  // ---------- 2. i 3. prozor sa brojačima ----------
  /** Kadrovi prozora sa brojačima; map određuje da li ključ nestaje iz mape (true) ili brojač ostaje na nuli. */
  function windowFrames(s, map) {
    const n = s.length, f = [], counts = {};
    let l = 0, best = 0, distinct = 0, shrinkSaid = false;
    const snap = (o) => ({ best, l, counts: { ...counts }, distinct, ...o });
    f.push(snap({ r: -1, hl: [map ? "let mut counts: HashMap<u8, usize>" : "let mut counts = [0u32; 128]"], say: map ? "Mapa <code>counts</code> kaže koliko je puta koji znak u prozoru. Ključ postoji samo dok je broj veći od nule, pa je <code>len()</code> mape broj različitih znakova." : "Tabela ima po jedan brojač za svaki ASCII znak, ukupno 128; na slici su samo znakovi iz teksta. <code>distinct</code> broji koliko brojača nije nula." }));
    for (let r = 0; r < n; r++) {
      const c = s[r], fresh = !counts[c];
      counts[c] = (counts[c] ?? 0) + 1;
      if (fresh) distinct++;
      if (distinct > 2) {
        f.push(snap({ r, third: r, look: c, hl: map ? ["*counts.entry(byte).or_insert(0) += 1", "while counts.len() > 2"] : ["if *slot == 0", "while distinct > 2"], say: `R stiže na ${ch(c)}, treći različit znak u prozoru. ${shrinkSaid ? "Levi kraj kreće napred." : "Prozor se ne odbacuje ceo: levi kraj ide napred, znak po znak, dok jedan od tri znaka ne nestane iz prozora."}` }));
        while (distinct > 2) {
          const g = s[l];
          counts[g]--;
          if (!counts[g]) { distinct--; if (map) delete counts[g]; }
          l++;
          if (!shrinkSaid || !counts[g]) f.push(snap({ r, gone: l - 1, look: g, hl: map ? (counts[g] ? ["*count -= 1"] : ["*count -= 1", "counts.remove(&gone)"]) : (counts[g] ? ["*gone -= 1"] : ["*gone -= 1", "distinct -= 1"]), say: counts[g] ? `Izlazi ${ch(g)}, ali ${counts[g] === 1 ? "još jedan primerak" : `još ${counts[g]} primerka`} ostaje u prozoru, pa je i dalje tri različita.` : `Izlazi poslednji primerak znaka ${ch(g)}: brojač pada na nulu${map ? " i ključ se briše" : ", a <code>distinct</code> na 2"}. L je sada ${l}.` }));
        }
        shrinkSaid = true;
      }
      const len = r + 1 - l, better = len > best;
      if (better) best = len;
      f.push(snap({ r, look: c, wrote: true, hl: ["best = best.max(right + 1 - left)"], say: `${fresh && distinct <= 2 && r > 0 && f[f.length - 1].third == null ? `${ch(c)} je nov znak, ali ih je sada ${distinct}, što je dozvoljeno. ` : ""}Prozor ${str(s.slice(l, r + 1))} ima dužinu ${len}${better ? ", najveću do sada" : ""}.` }));
    }
    const b = LONGEST(s);
    f.push(snap({ l: b[0], r: b[0] + b[1] - 1, answer: best, hl: ["best as i32"], say: `R je prošao ceo tekst. Najduže je ${best}. Svaki znak je jednom ušao u prozor i najviše jednom izašao, pa je ukupno najviše ${2 * n} koraka.` }));
    return f;
  }
  const windowDraw = (title) => (f, { s }) => [
    counter(f.answer != null ? "gotovo" : f.r < 0 ? "početak" : `prozor: ${f.l} do ${f.r}`), bestMark(f.best), ...row(s, f, winState(f)), ...(f.answer != null ? [] : ends(s, f)),
    ...countRow(s, f.counts, 200, (c) => ({ state: f.answer == null && f.look === c ? (f.gone != null ? "compare" : "active") : f.counts[c] ? "seen" : "ghost" }), title),
    mark.text("dist", 130 + [...new Set(s)].length * 58 + 10, 227, `različitih: ${f.distinct}`, { cls: f.distinct > 2 ? "strong" : "label", size: 15 }),
  ];

  const winMap = {
    id: "prozor_mapa", tab: "2. Prozor sa mapom", name: "Klizni prozor, HashMap", file: "window_map", title: "Prozor sa brojem primeraka svakog znaka u mapi", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Desni kraj dodaje znak i povećava mu brojač u mapi. Kad mapa ima tri ključa, levi kraj ide napred i smanjuje brojače dok jedan ne padne na nulu i ključ se obriše.",
    pro: "Radi za bilo koje znakove i bilo koje k", con: "Heš za svaki znak, i dvaput za znak koji izlazi: najsporije u merenju",
    why: [["Prednost", "Broj ključeva u mapi je baš broj različitih znakova, bez posebnog brojača."], ["Mana", "Svaki korak prolazi kroz heš funkciju, a ključ se stalno briše i ubacuje iznova."]],
    frames: ({ s }) => windowFrames(s, true),
    draw: windowDraw("counts"),
    article: [
      ["Ideja", `
        <p>Prozor je deo teksta od L do R sa najviše dva različita znaka. Desni kraj ide po jedno mesto. Ako novi znak napravi treći različit, levi kraj ide napred dok jedan od tri znaka potpuno ne izađe.</p>
        <p>Da bi se znalo kad znak potpuno izađe, nije dovoljno znati da li je u prozoru (kao skup u zadatku 3), nego <b>koliko puta</b>. To je ${concept("prebrojavanje", "prebrojavanje")} u ${concept("hashmap", "HashMap")}.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga prozor je najduži ispravan deo koji se završava na R. Levi kraj se pomera samo dok deo nije ispravan, a deo koji jednom ima tri različita znaka ima ih i za svako veće R. Zato L nikad ne mora nazad, a najduži deo se pronađe kad R stigne na njegov kraj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u proseku: R se pomeri n puta, L najviše n puta za ceo tekst. Za 10<sup>5</sup> znakova najviše 2 · 10<sup>5</sup> izmena mape.</p>
        <p><b>Memorija, O(1)</b>: u mapi su najviše tri ključa.</p>`],
      ["Gde se gubi vreme", `
        <p>Svaki korak računa heš znaka (podrazumevani heš u Rustu je SipHash, otporan na napade, ali spor za jedan bajt). Kod nasumičnih slova, gde se treći znak javlja na svakih par mesta, ključ se briše i ubacuje skoro u svakom koraku. U merenju je zato ovo rešenje sporije i od grube sile na nasumičnim slovima.</p>`],
      ["Zamke", `
        <ul><li><b>Ključ sa nulom mora iz mape.</b> Inače <code>len()</code> broji i znakove kojih više nema u prozoru, pa petlja nikad ne staje.</li>
        <li><b>Izbacuje se znak sa levog kraja, ne treći.</b> Novi znak ostaje; izlaze oni levo od njega.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>*counts.entry(byte).or_insert(0) += 1</code> je jedan pristup mapi i kad ključ postoji i kad ne postoji. Vidi ${concept("entry", "entry")}.</li>
        <li><code>get_mut</code> daje <code>&amp;mut usize</code> u mapi, pa se broj smanji na mestu.</li>
        <li>Tip mape je zapisan, <code>HashMap&lt;u8, usize&gt;</code>, da bude jasno da su ključevi bajtovi, a ne znakovi.</li></ul>`],
    ],
  };

  const winTable = {
    id: "prozor_tabela", tab: "3. Prozor sa tabelom", name: "Klizni prozor, tabela brojača", file: "window_counts", title: "Isti prozor, a brojači u nizu po kodu znaka", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Isti prozor kao sa mapom, ali brojači su niz od 128 mesta, a znak je indeks. Broj različitih se vodi posebno: raste kad brojač pređe sa 0 na 1, a pada kad padne na 0.",
    pro: "Bez heširanja i bez brisanja; isti kod za bilo koje k", con: "Levi kraj i dalje ide znak po znak, sa grananjem u svakom koraku",
    why: [["Prednost", "Svaki korak je jedno čitanje i jedan upis u mali niz na stack-u."], ["Mana", "Dve petlje i uslovi u svakoj, pa procesor često pogađa pogrešnu granu."]],
    frames: ({ s }) => windowFrames(s, false),
    draw: windowDraw("counts"),
    article: [
      ["Ideja", `
        <p>Algoritam je isti kao kod mape. Menja se samo mesto gde su brojači: ${concept("direktno-adresiranje", "niz po kodu znaka")}. Pošto niz uvek ima 128 mesta, „broj ključeva“ ne postoji, pa se broj različitih znakova vodi u posebnoj promenljivoj <code>distinct</code>.</p>`],
      ["Zašto je tačno", `
        <p>Pravilo: <code>counts[c]</code> je broj primeraka znaka c u prozoru, a <code>distinct</code> broj mesta koja nisu nula. Oba se menjaju zajedno: brojač koji pređe sa 0 na 1 povećava <code>distinct</code>, a onaj koji padne na 0 ga smanjuje. Ostalo je isto kao kod mape.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, bez „u proseku“: nema heš tabele. <b>Memorija, O(1)</b>: 128 brojača po 4 bajta, 512 bajtova na steku.</p>`],
      ["Gde je ovo dobro", `
        <p>Kad je k veće od 2 (zadatak 340), ovo je pravi izbor: kod se ne menja osim broja u <code>while distinct &gt; k</code>. Rešenje sa dva poslednja znaka ne može tako lako da se uopšti.</p>
        <p>U merenju je 10 do 16 puta brže od mape i stabilno na oba rasporeda ulaza, ali sporije od jednog prolaza bez levog kraja.</p>`],
      ["Zamke", `
        <ul><li><b><code>distinct</code> se menja samo na prelazu kroz nulu.</b> Ako bi se povećavao pri svakom ulasku znaka, brojao bi primerke, a ne vrste.</li>
        <li><b>Znak van ASCII</b> bi bio van niza. Zadatak garantuje engleska slova.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>[0u32; 128]</code> je niz na stack-u, bez zauzimanja memorije na heap-u.</li>
        <li><code>usize::from(byte)</code> pretvara bajt u indeks; uvek uspeva.</li>
        <li><code>let gone = &amp;mut counts[...]</code> uzima referencu na jedno mesto, pa se indeks računa jednom.</li></ul>`],
    ],
  };

  // ---------- 4. poslednji niz istih ----------
  const lastRun = {
    id: "poslednji_niz", tab: "4. Poslednji niz istih", name: "Dva znaka i poslednji niz", file: "last_run", best: true, technique: ["Sliding window", "Grouping consecutive runs"], title: "Bez levog kraja: dva poslednja znaka i dužina poslednjeg niza istih", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Kad naiđe treći znak, od prozora uvek ostaje tačno poslednji niz istih znakova. Zato je dovoljno pamtiti dva poslednja različita znaka, dužinu prozora i dužinu tog poslednjeg niza.",
    pro: "Jedan prolaz, pet promenljivih, bez grananja koje procesor mora da pogađa", con: "Važi samo za k = 2; za veće k treba prozor sa brojačima",
    why: [["Prednost", "Nema levog kraja koji se pomera, ni brojača, ni tabele."], ["Mana", "Ideja je vezana za dva znaka; zapažanje „ostaje poslednji niz“ ne važi za k = 3."]],
    frames({ s }) {
      const n = s.length, f = [];
      let last = null, other = null, win = 0, run = 0, best = 0, saidThird = false, saidOther = false;
      const snap = (o) => ({ last, other, win, run, best, ...o });
      f.push(snap({ r: -1, hl: ["let (mut last, mut other) = (0u8, 0u8)"], say: "Nema levog kraja. Pamte se <code>last</code> (poslednji znak), <code>other</code> (drugi znak u prozoru), <code>window</code> (dužina najdužeg ispravnog dela koji se završava ovde) i <code>run</code> (koliko se puta <code>last</code> ponovio zaredom na kraju). Na početku su znakovi nula, „nema ga“." }));
      for (let r = 0; r < n; r++) {
        const c = s[r], same = c === last, known = c === other;
        const pre = { last, other, run };
        win = same || known ? win + 1 : run + 1;
        run = same ? run + 1 : 1;
        other = same ? other : last;
        last = c;
        const better = win > best;
        if (better) best = win;
        let say;
        if (same) say = `${ch(c)} je isti kao poslednji: prozor raste na ${win}, a niz istih na ${run}.`;
        else if (known) { say = `${ch(c)} je onaj drugi znak, pa je i dalje dva različita i prozor raste na ${win}. Ali poslednji niz istih se prekida: <code>run</code> je 1, a ${pre.last != null ? ch(pre.last) : ""} postaje <code>other</code>.${saidOther ? "" : " Ovo je razlog zašto se pamti baš poslednji niz: kad bi sad došao treći znak, ostao bi samo ovaj jedan znak."}`; saidOther = true; }
        else if (pre.last == null) say = `Prvi znak, ${ch(c)}: prozor ima dužinu 1.`;
        else if (pre.other == null) say = `${ch(c)} je drugi različit znak; to je dozvoljeno, prozor raste na ${win}. ${ch(pre.last)} postaje <code>other</code>.`;
        else { say = `${ch(c)} je treći znak. ${saidThird ? `Ostaje poslednji niz, ${pre.run} × ${ch(pre.last)}, plus ${ch(c)}: dužina ${win}.` : `Ispravan deo koji se ovde završava ne sme da sadrži ${ch(pre.other)}. Najduži takav deo je poslednji niz istih, ${pre.run} × ${ch(pre.last)}, jer je ispred njega neki ${ch(pre.other)}. Zato <code>window = run + 1 = ${win}</code>, bez ikakvog pomeranja levog kraja.`}`; saidThird = true; }
        f.push(snap({ r, l: r - win + 1, runFrom: r - run + 1, third: !same && !known && pre.other != null ? r : null, hl: same ? ["let same = byte == last", "run = if same { run + 1 } else { 1 }"] : ["window = if same || byte == other", "other = if same { other } else { last }"], say: say + (better ? ` Najduže do sada: ${best}.` : "") }));
      }
      const b = LONGEST(s);
      f.push(snap({ r: n - 1, l: b[0], r2: b[0] + b[1] - 1, answer: best, hl: ["best = best.max(window)"], say: `Kraj teksta. Najduže je ${best}. Svaki znak je obrađen jednom, sa nekoliko poređenja i nijednim pristupom memoriji osim samog teksta.` }));
      return f;
    },
    draw(f, { s }) {
      const end = f.answer != null, n = s.length, fr = end ? { l: f.l, r: f.r2, answer: 1 } : { l: f.l, r: f.r };
      const st = (i) => (end ? (i >= f.l && i <= f.r2 ? "found" : "dim") : i === f.third ? "compare" : f.r >= 0 && i <= f.r && i >= f.runFrom ? "seen" : f.l != null && i < f.l ? "dim" : "idle");
      const m = [counter(end ? "gotovo" : f.r < 0 ? "početak" : `znak ${f.r}`), bestMark(f.best), ...row(s, fr, st)];
      if (!end && f.r >= 0) m.push(mark.pointer("R", left(f.r, n) + S / 2, Y - 12, "R", { down: true, state: f.third != null ? "compare" : "active" }));
      const vars = [["last", f.last ?? "—"], ["other", f.other ?? "—"], ["window", f.win], ["run", f.run]];
      vars.forEach(([k, v], j) => m.push(mark.cell("v" + k, 130 + j * 130, 196, 90, 42, v, { size: 18, sub: k, state: "seen" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prozor sa brojačima pomera levi kraj znak po znak, i za to mu trebaju brojači. Ali za k = 2 se unapred zna gde levi kraj staje. Kad naiđe treći znak <code>c</code>, prozor je imao dva znaka, <code>x</code> i <code>y</code>, gde je <code>y</code> poslednji. Ispravan deo koji se završava na <code>c</code> ne sme da sadrži <code>x</code>. Najbliži <code>x</code> sleva je odmah ispred poslednjeg niza istih <code>y</code>. Zato novi prozor je tačno taj niz plus <code>c</code>: <code>window = run + 1</code>.</p>
        <p>Zapažanje je ono iz ${concept("grupisanje-uzastopnih", "grupisanja uzastopnih")}: tekst se gleda kao nizovi istih znakova, a pamti se samo dužina poslednjeg.</p>`],
      ["Tri slučaja", `
        <ul><li><b>Isti kao poslednji:</b> prozor i niz istih rastu za jedan.</li>
        <li><b>Onaj drugi:</b> prozor raste za jedan, ali niz istih počinje iznova (<code>run = 1</code>), a dva znaka menjaju uloge.</li>
        <li><b>Treći:</b> prozor je <code>run + 1</code>, niz je 1, a dosadašnji poslednji postaje drugi.</li></ul>
        <p>Prvi znak teksta je „treći“ u odnosu na dve nule, pa ga isti kod obradi bez posebnog slučaja: <code>run = 0</code>, pa je prozor 1. Drugi različit znak je takođe „treći“, i prozor je <code>run + 1</code>, što je ceo dosadašnji tekst plus on. To je tačno, jer je ceo dosadašnji tekst bio samo jedan niz istih.</p>`],
      ["Zašto je tačno", `
        <p>Pravilo posle svakog znaka: <code>window</code> je dužina najdužeg ispravnog dela koji se završava na tom znaku, <code>last</code> i <code>other</code> su dva različita znaka u tom delu (<code>other</code> može da bude nula), a <code>run</code> je dužina niza istih <code>last</code> na kraju. Za svaki od tri slučaja gore, nove vrednosti zadovoljavaju isto pravilo. Odgovor je najveći <code>window</code> preko svih krajeva, jer se najduži ispravan deo negde završava.</p>`],
      ["Bez grananja", `
        <p>Prva verzija je imala <code>if</code> sa tri grane. Na tekstu od dva nasumična slova (<code>abba...</code>) procesor nije mogao da pogodi koja grana sledi, pa je pola koraka gubio na pogrešno pogođenim granama, i u merenju je bila sporija od prozora sa tabelom. Ova verzija računa sve četiri promenljive izrazima <code>if ... { } else { }</code> sa jednostavnim vrednostima, koje prevodilac pretvara u uslovne upise (<code>cmov</code>) bez skokova. Vreme po znaku je sada isto na svakom rasporedu.</p>
        <p>Pomaže i trik da je <code>last = byte</code> uvek tačno: ako je znak isti, upis ne menja ništa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan prolaz, nekoliko poređenja po znaku. Za 10<sup>5</sup> znakova oko 0,2 ms u merenju.</p>
        <p><b>Memorija, O(1)</b>: pet promenljivih.</p>`],
      ["Kada ne važi", `
        <p>Za k = 3 ne ostaje poslednji niz istih, nego poslednja dva „niza“ sa međusobno izmešanim znakovima, i pamćenje više nije prosto. Tada je pravi izbor ${concept("klizni-prozor", "prozor")} sa tabelom brojača. Isto važi ako uslov nije broj različitih znakova nego, recimo, zbir.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(0u8, 0u8)</code> sa raspakivanjem pravi dve promenljive u jednom redu.</li>
        <li><code>window</code>, <code>run</code> i <code>best</code> nemaju zapisan tip; prevodilac ga zaključi iz povratne vrednosti funkcije, <code>i32</code>.</li>
        <li><code>s.bytes()</code> čita tekst bajt po bajt, bez indeksa i bez provera granica.</li></ul>`],
    ],
  };

  LC.start({
    number: 159, title: "Longest Substring with At Most Two Distinct Characters", difficulty: "Srednje", url: "https://leetcode.com/problems/longest-substring-with-at-most-two-distinct-characters/",
    meta: {
      date: "2026-12-17",
      card: "najduzi-deo",
      summary: "Nađi dužinu najduže podniske sa najviše dva različita znaka (premium).",
      topics: ["Hash table", "Strings"],
      techniques: ["Direct addressing", "Brute force", "Grouping consecutive runs", "Sliding window", "Counting"],
      structures: ["HashMap", "Array"],
      rust: ["as_bytes", "entry", "enumerate"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 18 }],
      presets: [
        { label: "Treći znak i povratak", values: { s: "abbbcbbaca" } },
        { label: "LeetCode 1", values: { s: "eceba" } },
        { label: "LeetCode 2", values: { s: "ccaabbb" } },
        { label: "Ostaje poslednji niz", values: { s: "abaccc" } },
        { label: "Samo dva znaka", values: { s: "abbaab" } },
        { label: "Svaki znak nov", values: { s: "abcdef" } },
      ],
      parse(v) {
        if (!v.s.length) throw new Error("Tekst ima bar jedan znak.");
        if (v.s.length > 12) throw new Error("Za prikaz je dozvoljeno najviše 12 znakova.");
        if (!/^[A-Za-z]+$/.test(v.s)) throw new Error("Zadatak dozvoljava samo engleska slova.");
        return { s: v.s };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 12), k = 1 + Math.floor(rnd() * 4);
        return { s: Array.from({ length: n }, () => "abcA"[Math.floor(rnd() * k)]).join("") };
      },
      /** Nezavisno od scena: proverava svaku podnisku preko broja različitih znakova. */
      valid({ s }, [ans]) {
        let best = 0;
        for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) if (new Set(s.slice(i, j)).size <= 2) best = Math.max(best, j - i);
        return ans === best;
      },
    },
    // Provera u build.mjs traži da odgovor bude „istinit“, pa se broj umotava u niz.
    scenes: [task, brute, winMap, winTable, lastRun].map((s) => ({ ...s, frames: (input) => s.frames(input).map((f) => (f.answer == null ? f : { ...f, answer: [f.answer] })) })),
    compare: {
      nLabel: "broj znakova", race: [1000, 10000, 100000],
      layouts: [["random", "nasumična slova (52)"], ["rare", "a i b, retko c"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Kod nasumičnih slova (mala i velika, 52) treći znak dolazi skoro odmah, pa su ispravni delovi kratki. U drugom rasporedu su a i b nasumično izmešani, a c se javlja u proseku na svakih 500 mesta, pa su delovi dugi stotinama znakova. Zadatak dozvoljava do 10<sup>5</sup> znakova.",
      verdictTitle: "Izabrano: dva znaka i poslednji niz istih",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (r, k) => { const v = r[k] / r.last_run; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const rnd = at("random", 100000), rare = at("rare", 100000);
        const loses = ["random", "rare"].flatMap((l) => bench[l].flatMap((r) => { const other = Math.min(r.brute_force, r.window_map, r.window_counts); return other < r.last_run * 0.97 ? [`${l === "random" ? "nasumično" : "retko c"}, n = ${r.n} (${Math.round((1 - other / r.last_run) * 100)} %)`] : []; }));
        return `<p>Jedan prolaz bez levog kraja, bez brojača i bez grananja koje procesor mora da pogađa. Za 10<sup>5</sup> znakova ${num(Math.round(rnd.last_run / 1000))} µs na nasumičnim slovima i ${num(Math.round(rare.last_run / 1000))} µs kad je c retko: vreme ne zavisi od rasporeda.</p>
        <ul><li><b>Zašto ne prozor sa tabelom:</b> ista složenost, ali levi kraj ide znak po znak; za 10<sup>5</sup> znakova ${x(rnd, "window_counts")} puta sporije na nasumičnim slovima i ${x(rare, "window_counts")} puta kad je c retko. Ostaje pravi izbor za k veće od 2.</li>
        <li><b>Zašto ne prozor sa mapom:</b> isti koraci, ali heš za svaki znak; ${x(rnd, "window_map")} puta sporije na nasumičnim slovima.</li>
        <li><b>Zašto ne gruba sila:</b> O(n²) u najgorem slučaju. Kad je c retko, ${x(rare, "brute_force")} puta sporije; na nasumičnim slovima je čak brža od mape, ali ${x(rnd, "brute_force")} puta sporija od izabranog.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `drugo rešenje je brže za više od 3 % na: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije sporije za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Šta se pamti", `
          <table><thead><tr><th>rešenje</th><th>pamti</th><th>levi kraj</th><th>vreme</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>viđene znakove, za svaki početak iznova</td><td>svaki početak posebno</td><td>O(n²)</td></tr>
          <tr><td>prozor, mapa</td><td>broj primeraka u heš mapi</td><td>znak po znak</td><td>O(n) u proseku</td></tr>
          <tr><td>prozor, tabela</td><td>broj primeraka u nizu od 128</td><td>znak po znak</td><td>O(n)</td></tr>
          <tr><td>poslednji niz</td><td>dva znaka i dužinu poslednjeg niza</td><td>ne postoji</td><td>O(n)</td></tr></tbody></table>`],
        ["Grananje je bilo presudno", `
          <p>Prva verzija izabranog rešenja imala je <code>if</code> sa tri grane i bila je najbrža na nasumičnim slovima, ali sporija od prozora sa tabelom na tekstu od a i b: tamo je svaki znak sa verovatnoćom 1/2 isti kao prethodni, pa procesor pogađa granu kao bacanje novčića. Verzija bez skokova, sa uslovnim upisima, ima isto vreme po znaku na oba rasporeda i najbrža je svuda. Na nasumičnim slovima je nešto sporija od prve verzije, jer uvek računa sve izraze.</p>`],
        ["Kako izabrati u praksi", `
          <ul><li><b>Tačno dve vrste</b> (dva proizvoda, dve zone, dva stanja): poslednji niz istih.</li>
          <li><b>Najviše k vrsta:</b> prozor sa brojačima, u nizu kad su vrednosti mali brojevi, a u mapi kad nisu.</li>
          <li><b>Vrednosti nisu ograničene, a tekst nije ASCII:</b> prozor sa mapom nad <code>chars()</code>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prozor sa poslednjim položajem svakog znaka.</b> Kad naiđe treći, levi kraj skače iza najmanjeg poslednjeg položaja među dva stara znaka. To je isto zapažanje kao „ostaje poslednji niz“, zapisano preko položaja; za veće k traži traženje najmanjeg položaja (ili uređenu mapu, O(n log k)).</li>
          <li><b>Prozor koji se ne skuplja.</b> Levi kraj se pomera najviše za jedan po koraku, pa prozor nikad ne postane kraći od najboljeg do sada; odgovor je njegova konačna dužina. Varijanta prozora sa tabelom, bez nove ideje.</li>
          <li><b>Binarna pretraga dužine.</b> Za svaku dužinu se prozorom proveri postoji li ispravan deo. O(n log n), sporije od prozora.</li></ul>`],
      ],
    },
  });
})();
