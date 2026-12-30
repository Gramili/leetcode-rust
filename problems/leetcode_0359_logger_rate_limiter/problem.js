// Logger Rate Limiter: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const records = (n) => `${n} ${plural(n, "zapis", "zapisa", "zapisa")}`;
  const MAX_N = 9, WAIT = 10;

  // ---------- račun ----------
  /** Za svaki poziv: da li se ispisuje, i kada je ista poruka poslednji put ispisana. */
  function play(calls) {
    const last = new Map();
    return calls.map(({ t, m }, i) => {
      const before = last.get(m) ?? null, ok = before == null || t - before >= WAIT;
      if (ok) last.set(m, t);
      return { t, m, i, before, ok };
    });
  }
  const yes = (v) => (v ? "true" : "false");

  // ---------- crtanje ----------
  const CW = 80, X = (i, n) => (W - n * CW) / 2 + 2 + i * CW;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /** Tok na vrhu, sa vremenom ispod poruke, i odgovori ispod toga. */
  const stream = (f, { calls }) => {
    const n = calls.length;
    return [label("st", X(0, n), 22, "tok poruka, ispod je sekunda"),
      ...calls.map(({ t, m }, i) => mark.cell("s" + i, X(i, n), 32, CW - 4, 34, m, { size: 15, sub: String(t), state: f.at == null ? (f.done ? "seen" : "ghost") : i === f.at ? "active" : i > f.at ? "ghost" : "seen" })),
      ...calls.map((_, i) => mark.cell("r" + i, X(i, n), 94, CW - 4, 28, i < f.out.length ? yes(f.out[i]) : "", { size: 14, state: i >= f.out.length ? "ghost" : f.out[i] ? "found" : "compare" }))];
  };
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 16, ...o });
  /** Red zapisa { m, v, state }: poruka i ispod nje broj. */
  const shelf = (key, y, name, list) => [label(key + "l", 22, y, name), ...(list.length ? [] : [label(key + "e", 22, y + 32, "prazno", { size: 13 })]), ...list.map((e, i) => mark.cell(key + (e.key ?? e.m), 22 + i * CW, y + 10, CW - 4, 34, e.m, { size: 15, sub: String(e.v), state: e.state ?? "idle" }))];

  const intro = (say, hl, o = {}) => ({ out: [], line: "…", say, hl, ...o });
  const why = (s) => (s.before == null ? `Poruka „${s.m}“ još nije ispisana.` : `„${s.m}“ je ispisana u ${s.before}. sekundi, pre ${s.t - s.before}.`);
  const summary = (steps) => { const n = steps.filter((s) => s.ok).length; return `Od ${steps.length} ${plural(steps.length, "poruke", "poruke", "poruka")} ${plural(n, "ispisana je", "ispisane su", "ispisano je")} ${n}.`; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ista poruka najviše jednom u deset sekundi", height: 210,
    lead: "Program stalno šalje poruke u dnevnik, i mnoge se ponavljaju. Ista poruka sme da se ispiše tek kad od njenog prethodnog ispisa prođe <b>deset sekundi</b>. Za svaku poruku odmah reci da li se ispisuje.",
    frames(input) {
      const steps = play(input.calls), out = [], told = {}, f = [intro("Poruke stižu redom, a ispod svake je sekunda. Vremena se ne smanjuju, ali više poruka može da stigne u istoj sekundi. Različite poruke ne smetaju jedna drugoj.")];
      for (const s of steps) {
        out.push(s.ok);
        const gap = s.t - s.before, say = s.before == null ? `${why(s)} Ispisuje se, i sledeći put sme tek u ${s.t + WAIT}. sekundi.`
          : s.ok ? `${why(s)} ${gap === WAIT ? "Tačno deset je dovoljno" : "Prošlo je dovoljno"}, pa se ispisuje ponovo.`
          : `${why(s)} To je manje od deset, pa se odbija.${told.no ? "" : ` <b>Odbijena poruka ne produžava čekanje</b>: „${s.m}“ i dalje sme od ${s.before + WAIT}. sekunde.`}`;
        if (!s.ok) told.no = true;
        f.push({ at: s.i, out: [...out], line: s.before == null ? `„${s.m}“: prvi put` : `„${s.m}“: ${s.t} − ${s.before} = ${gap}, ${s.ok ? "dovoljno" : "manje od 10"}`, say });
      }
      f.push({ done: true, out, answer: out, line: "tok je završen", say: `${summary(steps)} Za svaku poruku je bio važan samo jedan podatak: kada je <b>poslednji put ispisana</b>. Pitanje je koliko dugo taj podatak treba čuvati.` });
      return f;
    },
    draw: (f, input) => [...stream(f, input), center("c", 166, f.line)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Klasa ${code("Logger")} ima jednu funkciju. Dobija sekundu i tekst, a vraća ${code("true")} ako tekst treba ispisati:</p>
        <pre>1  foo -> true     sledeći put od 11
2  bar -> true     sledeći put od 12
3  foo -> false    3 je pre 11
8  bar -> false    8 je pre 12
10 foo -> false    10 je pre 11
11 foo -> true     sledeći put od 21</pre>
        <p>To se u praksi zove ograničavanje učestalosti: kad baza padne, ista greška ne treba da napuni dnevnik hiljadu puta u sekundi.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Vremena stižu redom, nijedno nije manje od prethodnog. Idu od 0 do milijardu.</li>
        <li>Poruka ima najviše 30 znakova.</li>
        <li>Poziva je najviše 10.000.</li></ul>
        <p>Prva garancija je najvrednija. Zbog nje ono što je jednom zastarelo ostaje zastarelo, pa sme da se zaboravi.</p>`],
      ["Zamka: granica je uključena", `<p>Poruka ispisana u sekundi 1 sme ponovo u sekundi 11, a ne tek u 12. Uslov za odbijanje je ${code("razlika < 10")}. Sa ${code("<= 10")} svaka poruka kasni za jednu sekundu, a primer iz zadatka to odmah pokaže na poslednjem redu.</p>`],
      ["Zamka: odbijena poruka se ne pamti", `<p>Ako se vreme upiše i kad je poruka odbijena, čekanje počinje iznova. Poruka koja stiže svake sekunde tada bi bila ispisana samo jednom i nikad više, umesto svakih deset sekundi.</p>`],
      ["Šta zadatak ne pita", `<p>Traži se samo tačan odgovor, a ne koliko se pamti. Zato i mapa koja se nikad ne čisti prolazi. U programu koji radi mesecima razlika je velika, i ovde se prati uz svako rešenje.</p>`],
    ],
  };

  // ---------- 1. dnevnik unazad ----------
  const scan = {
    id: "dnevnik_unazad", tab: "1. Dnevnik unazad", name: "Dnevnik unazad", file: "scan_log", technique: [], title: "Pročitaj poslednjih deset sekundi dnevnika", height: 296,
    time: "O(k)", space: "O(n)",
    lead: "Pamti se niz ispisanih poruka sa vremenima. Za novu poruku se ide od kraja niza dok je zapis mlađi od deset sekundi, i traži se isti tekst.",
    pro: "Najprostije što radi, a kad je poruka malo i najbrže", con: "Kad ih je mnogo u istih deset sekundi, svaka se poredi sa svima; niz se nikad ne smanjuje",
    why: [["Prednost", "Bez ijednog heša. Uz nekoliko poruka u deset sekundi je to dovoljno."], ["Mana", "Kad greška izazove lavinu poruka, baš tada postaje spor."]],
    frames(input) {
      const steps = play(input.calls), out = [], log = [], told = {}, f = [intro("Niz ispisanih je prazan. U njega ulaze samo poruke koje su stvarno ispisane.", ["printed: Vec<(i32, String)>,"], { log: [] })];
      let sum = 0;
      for (const s of steps) {
        const recent = log.filter((e) => s.t - e.v < WAIT).reverse(), hit = recent.findIndex((e) => e.m === s.m), read = recent.slice(0, hit < 0 ? recent.length : hit + 1), old = log.length - recent.length;
        sum += read.length;
        const seen = log.map((e) => ({ ...e, state: hit >= 0 && e === read.at(-1) ? "active" : read.includes(e) ? "compare" : "dim" }));
        out.push(s.ok);
        if (s.ok) log.push({ key: s.i, m: s.m, v: s.t });
        const checked = read.length ? `Od kraja ${plural(read.length, "je proveren", "su proverena", "je provereno")} ${records(read.length)}` : "Nijedan zapis nije mlađi od deset sekundi";
        const stop = old && !told.old && hit < 0 ? " Prvi prestareo zapis prekida prolaz, jer su svi pre njega još stariji." : "";
        if (stop) told.old = true;
        f.push({ at: s.i, out: [...out], log: [...seen, ...(s.ok ? [{ ...log.at(-1), state: "found" }] : [])], line: `poređenja: ${read.length}, ukupno ${sum}`, hl: s.ok ? [".take_while(|(time, _)| timestamp - time < 10)", "self.printed.push((timestamp, message));"] : [".any(|(_, text)| *text == message);"], say: s.ok ? `${checked}${read.length ? `, ${read.length === 1 ? `i to nije „${s.m}“` : `i „${s.m}“ nije među njima`}` : ""}. Poruka se ispisuje i dopisuje na kraj.${stop}` : `${checked}. Poslednji je baš „${s.m}“, iz ${s.before}. sekunde, pa se poruka odbija i ne upisuje.` });
      }
      f.push({ done: true, out, answer: out, log: log.map((e) => ({ ...e })), line: `ostalo u nizu: ${log.length}`, hl: [".rev()"], say: `${summary(steps)} Poređenja je bilo ${sum}. U nizu je ostalo sve što je ikad ispisano, ${records(log.length)}, iako se čita samo kraj.` });
      return f;
    },
    draw: (f, input) => [...stream(f, input), center("c", 164, f.line), ...shelf("e", 200, "printed: ispisane poruke, najnovija je desno", f.log)],
    article: [
      ["Ideja", `<p>Pravilo kaže „da li je ova poruka ispisana u poslednjih deset sekundi“. Ispisane poruke su već poređane po vremenu, pa je taj deo uvek na kraju niza. Dovoljno je pročitati ga.</p>`],
      ["Zašto je tačno", `<p>Vremena ne opadaju, pa čim se naiđe na zapis star deset ili više sekundi, i svi pre njega su takvi. Prolaz može da stane. Ista poruka ne može da bude u tom delu dvaput, jer se drugi put ne bi ni ispisala.</p>`],
      ["Složenost", `<p><b>Vreme, O(k)</b> po pozivu, gde je k broj poruka ispisanih u poslednjih deset sekundi. Ako svih 10.000 različitih poruka stigne odjednom, to je oko 50 miliona poređenja ukupno. <b>Memorija, O(n)</b> za sve ispisane.</p>`],
      ["Kada je dovoljno", `<p>Kad poruka ima malo. Nekoliko poređenja kratkih tekstova traje kraće nego jedno heširanje, pa je na retkom toku ovo i izmereno kao najbrže.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("take-while", "take_while")} prekida prolaz na prvom prestarelom zapisu, a ${concept("any-i-all", "any")} čim nađe isti tekst.</li><li>Poruka se u niz premešta, bez kopiranja: posle upisa više nije potrebna.</li></ul>`],
    ],
  };

  // ---------- 2. mapa ----------
  const map = {
    id: "mapa", tab: "2. Mapa", name: "Mapa sledećeg dozvoljenog", file: "next_allowed", technique: ["Hash table"], title: "Uz svaku poruku piše od kada sme ponovo", height: 296,
    time: "O(1)", space: "O(n)",
    lead: "Mapa čuva za svaku poruku prvu sekundu u kojoj sme ponovo da se ispiše. Jedno traženje, jedno poređenje, i po potrebi jedan upis.",
    pro: "Najkraće brzo rešenje; kad se iste poruke stalno vraćaju, mapa prestane da raste", con: "Poruka koja se javi jednom ostaje u memoriji zauvek",
    why: [["Prednost", "Mali spisak poruka koje se ponavljaju: ništa brže i kraće ne treba."], ["Mana", "Poruke sa promenljivim delom, na primer brojem zahteva, napune memoriju."]],
    frames(input) {
      const steps = play(input.calls), out = [], next = new Map(), told = {}, f = [intro("Mapa je prazna. Uz poruku se neće pamtiti kada je ispisana, nego odmah od kada sme ponovo, pa kasnije nema računanja.", ["next_allowed: HashMap<String, i32>,"], { map: [] })];
      const snap = (m, state, t) => [...next].map(([k, v]) => ({ m: k, v, state: k === m ? state : v <= t ? "ghost" : "idle" }));
      for (const s of steps) {
        const until = next.get(s.m);
        out.push(s.ok);
        if (s.ok) next.set(s.m, s.t + WAIT);
        const stale = [...next].filter(([, v]) => v <= s.t).length, note = stale && !told.stale ? ` ${stale === 1 ? "Bledi zapis je istekao: ne utiče ni na šta, a i dalje zauzima mesto." : "Bledi zapisi su istekli: ne utiču ni na šta, a i dalje zauzimaju mesto."}` : "";
        if (note) told.stale = true;
        f.push({ at: s.i, out: [...out], map: snap(s.m, s.ok ? "found" : "compare", s.t), line: until == null ? `„${s.m}“ nije u mapi` : `${s.t} ${s.ok ? "≥" : "<"} ${until}`, hl: s.ok ? ["*allowed_from = timestamp + 10;"] : ["if timestamp < *allowed_from {"], say: `${until == null ? `Poruke „${s.m}“ nema u mapi, pa sme. Upisuje se ${s.t} + 10 = ${s.t + WAIT}.` : s.ok ? `Uz „${s.m}“ piše ${until}, a sada je ${s.t}. Sme, i broj se menja u ${s.t + WAIT}.` : `Uz „${s.m}“ piše ${until}, a sada je ${s.t}. Još je rano, pa se odbija, i <b>broj ostaje isti</b>.`}${note}` });
      }
      const end = steps.at(-1).t, live = [...next.values()].filter((v) => v > end).length;
      f.push({ done: true, out, answer: out, map: snap(null, "", end), line: `u mapi: ${next.size}, a važi još: ${live}`, hl: ["let allowed_from = self.next_allowed.entry(message).or_default();"], say: `${summary(steps)} Svaki poziv je bio jedno traženje. U mapi ${plural(next.size, "je ostao", "su ostala", "je ostalo")} ${records(next.size)}, a od toga ${live} još nešto znači. Posle 10.000 različitih poruka mapa drži oko 860 KB, a posle 100.000 oko 7,5 MB.` });
      return f;
    },
    draw: (f, input) => [...stream(f, input), center("c", 164, f.line), ...shelf("e", 200, "next_allowed: poruka, a ispod je prva dozvoljena sekunda", f.map)],
    article: [
      ["Ideja", `<p>Za odluku je važan samo poslednji ispis iste poruke. ${concept("hashmap", "HashMap")} ga nalazi po tekstu u jednom koraku. Umesto vremena ispisa pamti se zbir sa deset, pa provera postaje jedno poređenje.</p>`],
      ["Zašto je tačno", `<p>Broj uz poruku se menja samo kad se ona ispiše, i tada postaje tačno deset sekundi kasniji. Zato je u svakom trenutku jednak prvoj dozvoljenoj sekundi. Poruka koje nema nije nikad ispisana, i podrazumevana nula je pušta odmah, jer nijedno vreme nije manje od nule.</p>`],
      ["Koliko memorije ostaje zauzeto", `
        <p>U testu uz ovaj zadatak poruke od 30 znakova stižu po jedna u sekundi, i sve su različite. Izmereno je koliko bajtova struktura drži na kraju:</p>
        <table><thead><tr><th>rešenje</th><th>posle 10.000</th><th>posle 100.000</th></tr></thead><tbody>
        <tr><td>dnevnik unazad</td><td>844.288</td><td>7.394.304</td></tr>
        <tr><td>mapa</td><td>860.688</td><td>7.525.392</td></tr>
        <tr><td>red i skup</td><td>1.152</td><td>1.152</td></tr>
        <tr><td>dve mape</td><td>1.728</td><td>1.728</td></tr></tbody></table>
        <p>U svakom trenutku važi samo poslednjih deset poruka. Sve ostalo u mapi je zauzeto bez razloga, i raste dok program radi.</p>`],
      ["Kada to nije problem", `<p>Kad su poruke stalan spisak iz koda, na primer „veza sa bazom je prekinuta“. Takvih je nekoliko desetina, i mapa posle prvih sati više ne raste. Problem počinje kad u tekst uđe nešto promenljivo: adresa, broj porudžbine, vreme. Tada je skoro svaka poruka nova.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> po pozivu u proseku, uz heširanje teksta od najviše 30 znakova. Kad se mapa napuni, svi zapisi se presele u veću, i taj poziv traje mnogo duže od ostalih. <b>Memorija, O(n)</b>, n je broj različitih poruka od početka rada.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("entry", "entry")} nalazi mesto jednom, i isti pristup služi i za čitanje i za izmenu. Vidi i ${concept("or-default", "or_default")}.</li><li>Ključ je ${code("String")}, koji je funkcija ionako dobila, pa nema kopiranja teksta.</li><li>${code("timestamp + 10")} je najviše milijardu i deset, i staje u ${code("i32")}.</li></ul>`],
    ],
  };

  // ---------- 3. red i skup ----------
  const queue = {
    id: "red_i_skup", tab: "3. Red i skup", name: "Red i skup", file: "queue_window", technique: ["Hash table", "Sliding window"], title: "Šta je starije od deset sekundi, izlazi", height: 376,
    time: "O(1)", space: "O(k)",
    lead: "U redu su ispisane poruke po vremenu, a u skupu iste te poruke. Pre svake provere se sa početka reda skida sve što je prestarelo. Ko je u skupu, taj je sigurno mlađi od deset sekundi.",
    pro: "U memoriji je tačno ono što još važi, ni zapis više", con: "Svaka ispisana poruka se dvaput upiše i dvaput izbriše, a dve strukture moraju da se slažu",
    why: [["Prednost", "Isto čišćenje radi i za prozor od sat vremena i za milion poruka."], ["Mana", "Poruke odlaze jedna po jedna, i svaka se pri odlasku ponovo hešira."]],
    frames(input) {
      const steps = play(input.calls), out = [], told = {}, f = [intro("Red i skup su prazni. Red pamti redosled, da bi se znalo ko prvi ističe, a skup odgovara da li je poruka među skorašnjim.", ["order: VecDeque<(i32, Rc<str>)>,", "recent: HashSet<Rc<str>>,"], { q: [], left: [] })];
      let q = [];
      for (const s of steps) {
        const gone = q.filter((e) => s.t - e.v >= WAIT);
        if (gone.length) {
          f.push({ at: s.i, out: [...out], q: q.map((e) => ({ ...e, state: gone.includes(e) ? "ghost" : "idle" })), left: q.filter((e) => !gone.includes(e)), line: `prag: ${s.t} − 10 = ${s.t - WAIT}`, hl: ["if let Some((_, old)) = self.order.pop_front() {", "self.recent.remove(&old);"], say: `Sada je ${s.t}. Ko je ispisan u ${s.t - WAIT}. sekundi ili ranije, više nikoga ne sprečava: ${gone.map((e) => `„${e.m}“ (${e.v})`).join(", ")}. ${plural(gone.length, "Izlazi", "Izlaze", "Izlazi")} i iz reda i iz skupa.${told.gone ? "" : " Staje se na prvom koji još važi, jer su iza njega samo noviji."}` });
          told.gone = true;
          q = q.filter((e) => !gone.includes(e));
        }
        const old = q;
        out.push(s.ok);
        if (s.ok) q = [...q, { key: s.i, m: s.m, v: s.t }];
        const look = (e) => ({ ...e, state: e.m === s.m ? (s.ok ? "found" : "compare") : "idle" });
        f.push({ at: s.i, out: [...out], q: q.map(look), left: q.map(look), line: s.ok ? `„${s.m}“ nije u skupu` : `„${s.m}“ je u skupu`, hl: s.ok ? ["self.order.push_back((timestamp, Rc::clone(&message)));", "self.recent.insert(message);"] : ["if self.recent.contains(message.as_str()) {"], say: s.ok ? `„${s.m}“ nije u skupu${old.length ? "" : ", jer je on prazan"}, pa se ispisuje i upisuje na oba mesta.${gone.length || told.clean || !old.length ? "" : " Čišćenje ovaj put nije imalo šta da skine."}` : `„${s.m}“ je u skupu. Vreme ne treba ni gledati: da je starija od deset sekundi, već bi bila izbačena. Odbija se.` });
        if (s.ok && !gone.length && old.length) told.clean = true;
      }
      f.push({ done: true, out, answer: out, q: q.map((e) => ({ ...e })), left: q, line: `u redu: ${q.length}`, hl: ["while let Some((time, _)) = self.order.front() {"], say: `${summary(steps)} Na kraju ${plural(q.length, "je ostao", "su ostala", "je ostalo")} ${records(q.length)}, samo iz poslednjih deset sekundi. Toliko bi ih bilo i posle godinu dana rada.` });
      return f;
    },
    draw: (f, input) => [...stream(f, input), center("c", 164, f.line), ...shelf("e", 200, "order: red, najstarija je levo, a ispod je vreme ispisa", f.q),
      label("sl", 22, 290, "recent: skup istih poruka, bez vremena"), ...(f.left.length ? [] : [label("se", 22, 322, "prazno", { size: 13 })]), ...[...f.left].sort((a, b) => (a.m < b.m ? -1 : 1)).map((e, i) => mark.cell("k" + e.m, 22 + i * CW, 300, CW - 4, 34, e.m, { size: 15, state: e.state ?? "idle" }))],
    article: [
      ["Ideja", `<p>Ovo je ${concept("klizni-prozor", "klizni prozor")} po vremenu: važi samo ono što je ispisano u poslednjih deset sekundi. Pošto vremena ne opadaju, najstariji je uvek na početku ${concept("vecdeque", "reda")}, i odatle se skida. Isto radi i ${`<a href="../../architecture/rate_limiter/index.html#klizni">klizni prozor</a>`} na stranici Rate limiter, samo što se tamo broje zahtevi, a ovde se traži ista poruka.</p>`],
      ["Zašto je tačno", `<p>Posle čišćenja su u redu i u skupu tačno poruke ispisane pre manje od deset sekundi. Zato je pitanje „da li sme“ isto što i „da li je nema u skupu“. Nijedna poruka nije u redu dvaput, jer se drugi put ne bi ispisala dok prvi zapis stoji. Zato izbacivanje iz skupa nikad ne skine poruku koja još važi.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> po pozivu u proseku. Jedan poziv može da skine i hiljadu poruka, ali svaka se skida samo jednom, pa je ukupno skidanja najviše koliko i upisa. <b>Memorija, O(k)</b>, gde je k broj poruka ispisanih u deset sekundi.</p>`],
      ["Zašto Rc", `<p>Isti tekst treba i redu i skupu. Dve kopije bi značile dva zauzimanja memorije po poruci. ${concept("rc-i-refcell", "Rc")} dozvoljava da oba drže isti tekst: ${code("Rc::clone")} samo poveća brojač. Kad poruka izađe i iz reda i iz skupa, tekst se oslobodi.</p>`],
      ["Zašto ne samo mapa i red", `<p>Umesto skupa može da stoji mapa poruka → vreme, a red da služi samo za čišćenje. Rezultat je isti. Skup je dovoljan zato što čišćenje dolazi <b>pre</b> provere, pa vreme više nije potrebno.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("contains(message.as_str())")} radi iako su u skupu ${code("Rc<str>")}, jer se i on može pozajmiti kao ${code("str")}. Tekst se zato premešta u ${code("Rc")} tek kad se stvarno upisuje.</li><li>${concept("while-let", "while let")} gleda početak reda, a skida ga tek kad je siguran da je prestareo.</li></ul>`],
    ],
  };

  // ---------- 4. dve mape ----------
  const twoMaps = {
    id: "dve_mape", tab: "4. Dve mape", name: "Dve mape koje se smenjuju", file: "two_maps", best: true, technique: ["Hash table"], title: "Kad razdoblje istekne, cela stara mapa odlazi", height: 376,
    time: "O(1)", space: "O(k)",
    lead: "Vreme se deli na razdoblja od bar deset sekundi. Jedna mapa je za tekuće, druga za prethodno. Kad počne novo, tekuća postaje prethodna, a ono što je bilo pre nje se odbaci odjednom.",
    pro: "Memorija ne raste, a zastarele poruke se ne traže jedna po jedna", con: "Zapis ostane duže nego što mora, a poruka se ponekad traži u obe mape",
    why: [["Zašto ovo", "O(1) po pozivu i memorija koja ne raste, a kad su poruke različite, u merenju je uglavnom brže i od mape i od reda."], ["Ključ", "Što je starije od dva razdoblja, sigurno je prestarelo, pa ne mora ni da se gleda."]],
    frames(input) {
      const steps = play(input.calls), out = [], told = {}, f = [intro("Obe mape su prazne, a tekuće razdoblje počinje u nultoj sekundi. Uz poruku se pamti vreme ispisa.", ["current: HashMap<String, i32>,", "previous: HashMap<String, i32>,"], { cur: [], prev: [], from: 0 })];
      let cur = [], prev = [], from = 0;
      for (const s of steps) {
        if (s.t - from >= WAIT) {
          const lost = [...prev, ...(s.t - from >= 2 * WAIT ? cur : [])], long = s.t - from >= 2 * WAIT, had = from;
          prev = long ? [] : cur; cur = []; from = s.t;
          f.push({ at: s.i, out: [...out], cur: [], prev: prev.map((e) => ({ ...e, state: "seen" })), from, line: `${s.t} − ${had} = ${s.t - had}: novo razdoblje`, hl: long ? ["std::mem::swap(&mut self.current, &mut self.previous);", "self.previous.clear();"] : ["std::mem::swap(&mut self.current, &mut self.previous);", "self.current.clear();"], say: `Od početka razdoblja je prošlo ${s.t - had} sekundi, pa počinje novo, od ${s.t}. ${long ? "Prošlo je bar dvadeset, pa je i tekuća mapa prestarela: <b>prazne se obe</b>." : "Tekuća mapa postaje prethodna, a nova tekuća je prazna."}${lost.length ? ` ${plural(lost.length, "Odbačen je", "Odbačena su", "Odbačeno je")} ${records(lost.length)}, bez gledanja vremena.` : told.swap ? "" : " Nijedna poruka se pri tome ne prepisuje, mape samo zamene mesta."}` });
          told.swap = true;
        }
        const inCur = cur.find((e) => e.m === s.m), inPrev = prev.find((e) => e.m === s.m);
        out.push(s.ok);
        if (s.ok) cur = [...cur, { m: s.m, v: s.t }];
        const say = inCur ? `„${s.m}“ je u tekućoj mapi. Sve u njoj je mlađe od deset sekundi, pa se odbija bez gledanja vremena.`
          : inPrev ? `Nema je u tekućoj, a u prethodnoj piše ${inPrev.v}: ${s.t} − ${inPrev.v} = ${s.t - inPrev.v}. ${s.ok ? `Dovoljno je, pa se ispisuje, i upisuje u tekuću.${told.both ? "" : " Stari zapis može da ostane u prethodnoj, jer se tekuća gleda prva."}` : "Manje je od deset, pa se odbija. <b>Zato prethodna mapa još mora da postoji.</b>"}`
          : `„${s.m}“ nije ni u jednoj mapi, pa se ispisuje i upisuje u tekuću.`;
        if (inPrev && s.ok) told.both = true;
        f.push({ at: s.i, out: [...out], cur: cur.map((e) => ({ ...e, state: e.m === s.m ? (s.ok ? "found" : "compare") : "idle" })), prev: prev.map((e) => ({ ...e, state: e === inPrev && !inCur ? "compare" : "seen" })), from, line: inCur ? "nađeno u current" : inPrev ? `previous: ${s.t} − ${inPrev.v} = ${s.t - inPrev.v}` : "nije ni u jednoj", hl: inCur ? ["let Entry::Vacant(place) = self.current.entry(message) else {"] : s.ok ? ["place.insert(timestamp);"] : ["if before.is_some_and(|time| timestamp - time < 10) {"], say });
      }
      f.push({ done: true, out, answer: out, cur: cur.map((e) => ({ ...e })), prev: prev.map((e) => ({ ...e, state: "seen" })), from, line: `u obe mape: ${cur.length + prev.length}`, hl: ["if timestamp - self.start >= 10 {"], say: `${summary(steps)} U obe mape ${plural(cur.length + prev.length, "je ostao", "su ostala", "je ostalo")} ${records(cur.length + prev.length)}. Starije od dva razdoblja ne može da ostane ništa.` });
      return f;
    },
    draw: (f, input) => [...stream(f, input), center("c", 164, f.line), ...shelf("c", 200, `current: od ${f.from}. sekunde, ispod je vreme ispisa`, f.cur), ...shelf("o", 290, "previous: prethodno razdoblje", f.prev)],
    article: [
      ["Ideja", `<p>Red i skup zapise izbacuju jedan po jedan, i za svaki moraju ponovo da nađu mesto u skupu. Ovde se izbacuje cela mapa odjednom. Cena je što se ne izbacuje tačno na vreme: zapis može da ostane duže nego što važi, ali najviše do kraja sledećeg razdoblja.</p>`],
      ["Zašto su dovoljne dve mape", `<p>Neka tekuće razdoblje počinje u sekundi s. Prethodna mapa sadrži poruke ispisane pre s, a ono pre nje je odbačeno. Odbačeno je bilo upisano pre početka prethodnog razdoblja, a od tada je do s prošlo bar deset sekundi. Takav zapis više nikoga ne sprečava, dakle ništa važno nije izgubljeno.</p>`],
      ["Zašto se u tekućoj ne gleda vreme", `<p>Čim od početka razdoblja prođe deset sekundi, počinje novo. Zato je sve u tekućoj mapi upisano pre najviše devet sekundi. Ko je u njoj, taj je zabranjen. Vreme je potrebno samo za prethodnu, gde neki zapisi još važe, a neki ne.</p>`],
      ["Zamka: duga tišina", `<p>Ako između dve poruke prođe dvadeset ili više sekundi, ni tekuća mapa više ne važi. Kod bi i bez posebnog uslova bio tačan, jer se u prethodnoj gleda vreme. Uslov postoji da ne bi čuvao zapise koji sigurno ne trebaju.</p>`],
      ["Zašto se ne pravi nova mapa", `<p>${concept("mem-swap", "mem::swap")} zameni mape bez prepisivanja, a ${code("clear")} isprazni staru i <b>zadrži njenu memoriju</b>. Posle prvih nekoliko razdoblja mape zato više ne traže novu. Mana je što posle jedne velike navale memorija ostane zauzeta; tada pomaže ${code("shrink_to")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> po pozivu u proseku. Pražnjenje mape košta koliko i zapisa u njoj, ali svaki se briše jednom. <b>Memorija, O(k)</b>, gde je k broj poruka ispisanih u dva razdoblja. U testu sa 100.000 različitih poruka je to 1.728 bajtova, prema 7,5 MB za običnu mapu.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("Entry::Vacant(place)")} znači da poruke nema, i odmah čuva mesto na koje bi došla. Provera i upis tako dele jedno heširanje.</li><li>${code("place.key()")} daje poruku za traženje u drugoj mapi, jer je ona već premeštena u ${code("entry")}.</li><li>${concept("let-else", "let else")} vraća ${code("false")} kad je mesto zauzeto.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 359, title: "Logger Rate Limiter", difficulty: "Lako", url: "https://leetcode.com/problems/logger-rate-limiter/",
    meta: {
      date: "2026-12-29",
      card: "bez-duplikata",
      summary: "Tok poruka sa vremenima: ista poruka sme da se ispiše najviše jednom u deset sekundi.",
      topics: ["Hash table", "Queue", "Sliding window"],
      techniques: ["Hash table", "Sliding window"],
      structures: ["HashMap", "HashSet", "Vec", "VecDeque"],
      rust: ["any and all", "entry", "impl and methods", "let else", "mem::swap", "or_default", "Rc and RefCell", "take_while", "while let"],
    },
    input: {
      fields: [{ id: "calls", label: "sekunda i poruka", size: 60 }],
      presets: [
        { label: "Ponavljanje, granica i čišćenje", values: { calls: "1 foo, 2 bar, 4 foo, 9 foo, 11 foo, 11 bar, 12 disk, 21 foo, 35 bar" } },
        { label: "LeetCode primer", values: { calls: "1 foo, 2 bar, 3 foo, 8 bar, 10 foo, 11 foo" } },
        { label: "Sve različite", values: { calls: "0 a, 3 b, 6 c, 9 d, 12 e, 15 f, 18 g, 21 h" } },
        { label: "Svake dve sekunde ista", values: { calls: "0 foo, 2 foo, 4 foo, 6 foo, 8 foo, 10 foo, 12 foo, 20 foo" } },
        { label: "Ista sekunda", values: { calls: "5 foo, 5 bar, 5 foo, 15 foo, 15 bar, 15 foo" } },
        { label: "Duga tišina", values: { calls: "1 foo, 8 bar, 14 foo, 90 foo, 91 bar, 99 foo" } },
      ],
      parse(q) {
        const items = q.calls.split(",").map((t) => t.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`tok: za prikaz treba od 1 do ${MAX_N} poruka, razdvojenih zarezom.`);
        const calls = items.map((t) => {
          const m = /^(\d{1,5})\s+([\p{L}\d_-]{1,7})$/u.exec(t);
          if (!m) throw new Error(`tok: „${LC.esc(t)}“ nije sekunda (do 5 cifara) i jedna reč do 7 znakova.`);
          return { t: +m[1], m: m[2] };
        });
        if (calls.some((c, i) => i && c.t < calls[i - 1].t)) throw new Error("tok: vremena ne smeju da se smanjuju.");
        return { calls };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), words = ["foo", "bar", "disk", "mreza"].slice(0, 1 + r(4)), step = [3, 6, 12, 30][r(4)];
        let t = r(12);
        return { calls: Array.from({ length: 3 + r(MAX_N - 2) }, () => ({ t: (t += r(step)), m: words[r(words.length)] })) };
      },
      /** Nezavisno od scena: za svaku sekundu se zna ko je u njoj ispisan, i gleda se poslednjih deset sekundi. */
      valid({ calls }, got) {
        const printed = new Set();
        const want = calls.map(({ t, m }) => { for (let k = 0; k < 10; k++) if (printed.has(`${t - k}|${m}`)) return false; printed.add(`${t}|${m}`); return true; });
        return JSON.stringify(got) === JSON.stringify(want);
      },
    },
    scenes: [task, scan, map, queue, twoMaps],
    compare: {
      nLabel: "poziva u deset sekundi", race: [10, 100, 1000],
      layouts: [["unique", "svaka poruka je drugačija"], ["repeat", "100 poruka koje se vraćaju"]],
      benchNote: "Vreme je <b>po pozivu</b>: 10.000 poziva, najviše što zadatak dozvoljava, zajedno sa pravljenjem i odbacivanjem strukture. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu. Poruke imaju 20 znakova. U drugom rasporedu se od 100 poruka svaki put bira slučajna.",
      verdictTitle: "Izabrano: dve mape koje se smenjuju",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { scan_log: "dnevnik unazad", next_allowed: "mapa", queue_window: "red i skup" }, kinds = { unique: "sve različite", repeat: "poruke se vraćaju" };
        const loses = Object.keys(kinds).flatMap((k) => Object.keys(names).flatMap((v) => { const rows = bench[k].filter((o) => o[v] < o.two_maps * 0.95); if (!rows.length) return []; const w = rows.reduce((a, b) => (b.two_maps / b[v] > a.two_maps / a[v] ? b : a)); return [`${names[v]}, ${kinds[k]}, za ${rows.length === bench[k].length ? "svaku merenu gustinu" : `${rows.map((o) => num(o.n)).join(", ")} u deset sekundi`} (najviše ${x(w.two_maps, w[v])} puta, kod ${num(w.n)}: ${t(w[v])} prema ${t(w.two_maps)})`]; }));
        const u = at("unique", 100), r = at("repeat", 100), many = at("unique", 10000);
        return `<p>O(1) po pozivu i memorija koja ne raste. Kad je svaka poruka drugačija, sa 100 poziva u deset sekundi jedan traje ${t(u.two_maps)}, a kad se 100 poruka vraća, ${t(r.two_maps)}.</p>
        <ul><li><b>Zašto ne dnevnik unazad:</b> radi dok je tok redak. Kad svih 10.000 različitih stigne u istih deset sekundi, jedan poziv traje ${t(many.scan_log)}, prema ${t(many.two_maps)}.</li>
        <li><b>Zašto ne obična mapa:</b> kad se iste poruke vraćaju, brža je: ${t(r.next_allowed)} prema ${t(r.two_maps)}. Kad su različite, stalno raste i seli se, i tada je ${t(u.next_allowed)} prema ${t(u.two_maps)}. Odlučuje memorija: posle 100.000 različitih poruka mapa drži 7,5 MB, a dve mape 1,7 KB.</li>
        <li><b>Zašto ne red i skup:</b> iste je složenosti i čuva još manje, ali svaku poruku upisuje i briše na dva mesta: ${t(u.queue_window)} za različite i ${t(r.queue_window)} za one koje se vraćaju.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}.</li></ul>
        <p>Za sam zadatak, sa najviše 10.000 poziva, i obična mapa je sasvim dobra i najkraća. Dve mape su izabrane zato što dnevnik po prirodi radi dugo, a ne zna se kakve će poruke stizati.</p>`;
      },
      article: [
        ["Ko šta pamti i kada zaboravlja", `
          <table><thead><tr><th>rešenje</th><th>pamti</th><th>zaboravlja</th></tr></thead><tbody>
          <tr><td>dnevnik unazad</td><td>sve ispisano</td><td>nikad</td></tr>
          <tr><td>mapa</td><td>svaku različitu poruku</td><td>nikad</td></tr>
          <tr><td>red i skup</td><td>poslednjih deset sekundi</td><td>jednu po jednu, tačno na vreme</td></tr>
          <tr><td>dve mape</td><td>najviše dva razdoblja</td><td>sve odjednom, malo kasnije</td></tr></tbody></table>`],
        ["Tačno ili otprilike na vreme", `<p>Odgovor je u svim rešenjima isti. Razlikuje se samo kada se memorija oslobađa. Kad se dozvoli da zapis ostane malo duže, čišćenje postaje mnogo prostije. Isti kompromis prave i keševi sa rokom trajanja: provera roka pri čitanju daje tačnost, a čišćenje može da bude i ređe.</p>`],
        ["Povremeno čišćenje obične mape", `<p>Mapa može da se spase i jednim redom: kad broj zapisa pređe neku granicu, ${code("retain")} izbaci sve što je isteklo. Vidi ${concept("retain", "retain")}. Taj poziv obiđe celu mapu, pa granicu treba posle toga udvostručiti u odnosu na ono što je ostalo. Inače se, kad ništa nije isteklo, cela mapa obilazi iznova pri svakom pozivu.</p>`],
        ["Kad poruke stižu iz više niti", `<p>Pravi dnevnik zovu mnoge niti, pa ovakva struktura stoji iza brave. Vremena tada ne moraju da stižu baš redom, a sva rešenja osim obične mape na to računaju. Rešenje je da se vreme pročita dok je brava zaključana.</p>`],
        ["Srodni oblici", `<p>Stranica <a href="../../architecture/rate_limiter/index.html#zadatak">Rate limiter</a> obrađuje opštiji slučaj: ne jednom, nego najviše N puta u datom vremenu. Prozor koji klizi po vremenu, ali sa zbirom, je u zadatku ${problem("0346", "moving_average_from_data_stream", "red", "Moving Average from Data Stream")}. Mapa ograničena brojem, a ne vremenom, je ${problem("0146", "lru_cache", "lista", "LRU Cache")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Vreme ispisa umesto sledećeg dozvoljenog.</b> Ista mapa, samo je oduzimanje na drugom mestu.</li>
          <li><b>Deset skupova, po jedan za svaku sekundu.</b> Briše tačno na vreme i odjednom, ali se poruka traži na deset mesta.</li>
          <li><b>Pamćenje heša umesto teksta.</b> Manje memorije, ali dve poruke sa istim hešom bi jedna drugu sakrile.</li></ul>`],
      ],
    },
  });
})();
