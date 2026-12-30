// Magical String: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const digits = (n) => `${n} ${plural(n, "cifra", "cifre", "cifara")}`;
  const units = (n) => `${n} ${plural(n, "jedinica", "jedinice", "jedinica")}`;
  const kind = (d) => (d === 1 ? "jedinica" : "dvojki");
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX = 14;

  // ---------- račun ----------
  /** Grupe teksta dok se ne pokrije n cifara: { digit, len, at }. Dužina grupe k je k-ta cifra teksta. */
  const groupsOf = (n) => {
    const text = [1, 2, 2], g = [{ digit: 1, len: 1, at: 0 }, { digit: 2, len: 2, at: 1 }];
    while (text.length < n) { const len = text[g.length], digit = 3 - g.at(-1).digit; g.push({ digit, len, at: text.length }); for (let i = 0; i < len; i++) text.push(digit); }
    return { g, text };
  };
  const ones = (t) => t.filter((d) => d === 1).length;

  // ---------- crtanje ----------
  const CW = 42, X0 = 20, X = (i) => X0 + i * CW, mid = (i) => X(i) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  const box = (key, i, y, d, state) => mark.cell(key, X(i), y, CW - 4, 38, d, { size: 18, state });
  const index = (n, y) => range(n).map((i) => label("ix" + i, mid(i), y, i, { anchor: "middle", size: 11 }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tekst koji opisuje sam sebe", height: 290,
    lead: "Tekst ima samo cifre 1 i 2. Kad se zapiše kolika je svaka grupa istih cifara, dobije se <b>taj isti tekst</b>. Koliko jedinica ima među prvih n cifara?",
    frames({ n }) {
      const { g, text } = groupsOf(Math.max(n, 7)), f = [], a = text.slice(0, n), cut = groupsOf(n).text.length > n;
      f.push({ stage: 0, say: `Ovo je početak teksta. Beskonačan je, i samo je jedan takav koji počinje sa ${code("122")}. Zadat je samo broj n, ovde ${n}.` });
      f.push({ stage: 1, say: "Podeli ga na grupe istih susednih cifara. Pošto cifre ima samo dve, grupe se smenjuju: jedinice, dvojke, jedinice, dvojke." });
      f.push({ stage: 2, say: "Ispod svake grupe upiši njenu dužinu. Grupa ima jednu ili dve cifre, pa su i dužine samo 1 i 2." });
      f.push({ stage: 3, say: `Sada sastavi dužine jednu do druge: ${code(g.map((r) => r.len).join(""))}. To je opet početak istog teksta. Zato se iz početka zna ostatak: <b>cifra na mestu k kaže kolika je grupa broj k</b>, i obe se broje od nule.` });
      f.push({ stage: 4, answer: ones(a), say: `Broji se samo do n = ${n}: ${code(a.join(""))}. Odgovor je <b>${ones(a)}</b>.${cut ? " Poslednja grupa je presečena: druga njena cifra je iza granice, i ne sme da se broji." : ""}` });
      return f;
    },
    draw(f, { n }) {
      const { g, text } = groupsOf(Math.max(n, 7)), m = [label("a", X0, 28, f.stage === 4 ? `prvih n = ${n}` : "tekst"), ...index(text.length, 94)];
      g.forEach((r, k) => { for (const j of range(r.len)) { const i = r.at + j; m.push(box("a" + i, i, 40, r.digit, f.stage === 4 ? (i >= n ? "ghost" : r.digit === 1 ? "found" : "seen") : f.stage ? (k % 2 ? "compare" : "active") : "idle")); } });
      if (f.stage === 2) { m.push(label("b", X0, 130, "dužina grupe")); g.forEach((r, k) => m.push(box("l" + k, r.at, 142, r.len, k % 2 ? "compare" : "active"))); }
      if (f.stage === 3) { m.push(label("b", X0, 130, "dužine, sastavljene")); g.forEach((r, k) => m.push(box("l" + k, k, 142, r.len, "found"))); m.push(center("c", 232, "isti brojevi kao na početku prvog reda")); }
      if (f.stage === 4) m.push(center("c", 170, `jedinica: ${ones(text.slice(0, n))}`, 20));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Tekst počinje ovako, sa razmacima između grupa:</p>
        <pre>1 22 11 2 1 22 1 22 11 2 11 22 ...
1  2  2 1 1  2 1  2  2 1  2  2 ...   dužine grupa</pre>
        <p>Drugi red bez razmaka je prvi red bez razmaka. Za n = 6 je početak ${code("122112")}, u njemu su tri jedinice, i vraća se 3.</p>`],
      ["Kako iz početka nastaje sve ostalo", `
        <p>Znaju se dve stvari. Cifre grupa se smenjuju, pa je unapred jasno <b>šta</b> se piše u sledećoj grupi. A <b>koliko</b> puta piše u samom tekstu, na mestu čiji je broj jednak rednom broju grupe. Grupa broj 2 je prva koju treba dopisati, i njena dužina je na mestu 2. Taj znak je već tu, kao poslednji u ${code("122")}.</p>`],
      ["Zašto se počinje od 122, a ne od 1", `
        <p>Od same jedinice se zna: grupa broj 0 je ${code("1")}. Grupa broj 1 su dvojke, a njenu dužinu kaže cifra na mestu 1, dakle baš prva cifra te grupe, koje još nema. Kako grupa ima samo dvojke, i ta cifra je dvojka, pa je grupa ${code("22")}. Taj jedini slučaj „cifra opisuje sopstvenu grupu“ se reši rukom, i dobije se ${code("122")}. Dalje je opis uvek ispred.</p>`],
      ["Rubovi", `
        <ul><li><b>n = 1, 2 i 3:</b> ${code("1")}, ${code("12")} i ${code("122")} imaju po jednu jedinicu. Ništa se ne dopisuje.</li>
        <li><b>Presečena grupa.</b> Grupa se dodaje cela, a n može da padne u njenu sredinu. Početni primer, n = 13, je takav: poslednja grupa ${code("11")} zauzima mesta 12 i 13, a broji se samo mesto 12.</li></ul>`],
      ["Šta je ovo u matematici", `
        <p>Niz je poznat kao niz Kolakoskog. Izgleda kao da jedinica i dvojki ima podjednako, i za svako izmereno n je udeo jedinica blizu polovine, ali to niko nije dokazao. Zato nema ni formule: da bi se prebrojale jedinice, tekst mora na neki način da se prođe.</p>`],
      ["Srodni zadaci", `
        <p>${problem("0038", "count_and_say", "", "Count and Say")} takođe čita grupe i piše njihove dužine, ali uz svaku dužinu piše i cifru, pa se tekst stalno menja. ${problem("0443", "string_compression", "", "String Compression")} ide od teksta ka dužinama. Ovde se ide obrnuto, <b>od dužina ka tekstu</b>.</p>`],
    ],
  };

  // ---------- 1. širenje ----------
  const expand = {
    id: "sirenje", tab: "1. Širenje", name: "Širenje u krugovima", file: "expand", technique: ["Repeated passes"], title: "Pročitaj sve kao dužine i napiši ponovo", height: 270,
    time: "O(n)", space: "O(n)",
    lead: "Ceo poznati početak se pročita kao spisak dužina, i iz njega se napiše nov, duži početak. To se ponavlja dok ne bude dovoljno dug, pa se na kraju broje jedinice.",
    pro: "Pravilo iz zadatka, prevedeno reč po reč; bez ijednog indeksa", con: "Svaki krug ispočetka piše i ono što se već zna",
    why: [["Prednost", "Nema pokazivača ni presečene grupe: višak odseče <code>take(n)</code>."], ["Mana", "Početak se piše u svakom krugu, a pre toga se svaki put traži nova memorija."]],
    frames({ n }) {
      const f = [], LOOP = "while text.len() < n {", ONE = "longer.push(*digit);";
      let text = [1, 2, 2], round = 0;
      f.push({ old: text, now: [], hl: ['let mut text = String::from("122");'], say: `Poznat je početak ${code("122")}.${n > 3 ? ` Treba ${digits(n)}, pa nije dovoljan.` : " Za ovo n je to već dovoljno."}` });
      while (text.length < n) {
        round++;
        const now = [], slow = round <= 2;
        if (slow) f.push({ old: text, now: [], round, hl: ["let mut longer = String::new();"], say: round === 1 ? "Prvi krug. Gornji red se čita kao spisak dužina, a donji, nov tekst, kreće od praznog." : `Drugi krug, opet od početka. Gornji red je sada duži: ${digits(text.length)}.` });
        text.forEach((len, k) => {
          const digit = k % 2 ? 2 : 1;
          for (let j = 0; j < len; j++) now.push(digit);
          if (slow) f.push({ old: text, now: [...now], at: k, fresh: len, round, hl: len === 2 ? ["for (length, digit) in", "if length == '2' {"] : ["for (length, digit) in"], say: `${k === 0 ? "Prva cifra je 1, a prva grupa su jedinice: piše se jedna." : `Cifra na mestu ${k} je ${len}, a na redu su ${digit === 1 ? "jedinice" : "dvojke"}: ${len === 1 ? "piše se jedna" : "pišu se dve"}.`}${round === 1 && k === 1 ? " Do sada je sve isto kao gore." : round === 1 && k === 2 ? " Ovo su prve nove cifre." : ""}` });
        });
        const grown = now.length;
        f.push({ old: now, now: [], round, joined: text.length, hl: ["text = longer;"], say: `${slow ? "" : `Krug ${round}, po istom pravilu. `}Nov tekst ima ${digits(grown)}, umesto ${text.length}. Počinje baš starim tekstom, pa je samo produžen. ${grown < n ? `Treba ${n}, dakle još jedan krug.` : "Sada ih ima dovoljno."}` });
        text = now;
      }
      const a = text.slice(0, n), extra = text.length - n;
      f.push({ old: text, now: [], done: true, answer: ones(a), n, hl: ["let ones = text.chars().take(n)"], say: `Uzima se prvih ${n}${extra ? `, a ${extra === 1 ? "poslednja cifra je višak" : `poslednjih ${extra} su višak`}` : ""}. Jedinica je <b>${ones(a)}</b>. ${round ? `Krugova je bilo ${round}, i svaki je krenuo od prve cifre.` : "Nijedan krug nije bio potreban."}` });
      return f;
    },
    draw(f) {
      const m = [label("t", X0, 28, "text, čita se kao dužine"), ...f.old.map((d, i) => box("a" + i, i, 40, d, f.done ? (i >= f.n ? "ghost" : d === 1 ? "found" : "dim") : f.joined != null ? (i < f.joined ? "seen" : "found") : i === f.at ? "active" : f.at != null && i < f.at ? "seen" : "idle")), ...index(f.old.length, 94)];
      if (!f.done && f.joined == null) {
        m.push(label("l", X0, 136, "longer, piše se"));
        if (!f.now.length) m.push(mark.cell("none", X(0), 148, 80, 38, "prazan", { size: 14, state: "ghost" }));
        f.now.forEach((d, i) => m.push(box("b" + i, i, 148, d, i >= f.now.length - f.fresh ? "found" : "seen")));
      }
      m.push(center("c", 238, f.done ? `jedinica među prvih ${f.n}: ${ones(f.old.slice(0, f.n))}` : f.joined != null ? `krug ${f.round}: ${f.joined} → ${f.old.length}` : f.round ? `krug ${f.round}` : "početak"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pravilo kaže: dužine grupa su sam tekst. Ko zna početak teksta, zna dužine isto toliko prvih grupa, a cifre se smenjuju. Zato se iz svake cifre napiše cela grupa. Od t cifara nastane t grupa, a to je više od t cifara, jer su neke grupe dvojne.</p>`],
      ["Zašto se stari tekst ne pokvari", `
        <p>Prvi krug pretvori ${code("122")} u ${code("12211")}: isti početak, i nastavak. Dalje ide indukcija. Ako je novi tekst počinjao starim, onda se u sledećem krugu prvo čitaju iste cifre kao u prethodnom, pa se i napiše isto, i tek onda nešto novo. Tekst se dakle samo produžava, i nikad ne protivreči sam sebi.</p>`],
      ["Koliko krugova", `
        <p>Jedinica i dvojki ima otprilike podjednako, pa je prosečna grupa dugačka oko 1,5. Dužine idu 3, 5, 7, 10, 14, 21 i tako dalje, svaki put oko 1,5 puta više. Za 100.000 cifara je to 26 krugova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>. Krugova ima više, ali su prethodni kraći: n + n / 1,5 + n / 2,25 + … je ukupno oko 3n. To je ${concept("geometrijski-zbir", "geometrijski zbir")}. <b>Memorija, O(n)</b>: stari i novi tekst postoje u isto vreme.</p>`],
      ["Veza sa zadatkom 38", `
        <p>${problem("0038", "count_and_say", "rekurzija", "Count and Say")} isto pravi tekst iz teksta, krug po krug. Tamo je svaki krug drugačiji član niza, i traži se baš n-ti. Ovde krugovi teže istom tekstu, pa je ponavljanje početka čist gubitak. Sledeće rešenje ga izbacuje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("cycle", "cycle")} od dve cifre pravi beskonačno smenjivanje, a ${concept("zip", "zip")} stane kad se potroši tekst.</li>
        <li><code>text = longer</code> premesti nov tekst, a stari se odmah oslobodi. Kopiranja nema.</li>
        <li>Cifre su <code>char</code>, kao u zadatku, i porede se kao ${code("'1'")} i ${code("'2'")}, a ne kao brojevi.</li></ul>`],
    ],
  };

  // ---------- 2. čitanje i pisanje ----------
  const pointers = {
    id: "citanje_i_pisanje", tab: "2. Čitanje i pisanje", name: "Čitanje i pisanje", file: "two_pointers", best: true, technique: ["Read and write pointers", "Two pointers"], title: "Jedan čita dužinu, drugi piše grupu", height: 290,
    time: "O(n)", space: "O(n)",
    lead: "Isti niz se u isto vreme i čita i piše. Pročitana cifra kaže koliko cifara ide na kraj. Jedinice se broje usput, pa drugog prolaza nema.",
    pro: "Svaka cifra se napiše jednom; od 1.000 cifara naviše najbrže u merenju", con: "Traži niz od n bajtova, pa za prvih nekoliko desetina cifara gubi od rešenja bez niza",
    why: [["Zašto je izabrano", "Jedan prolaz, i najmanje posla po grupi."], ["Ključ", "Razmak između pisanja i čitanja nikad ne opada, pa se čita samo ono što je već napisano."]],
    frames({ n }) {
      const f = [], text = [1, 2, 2]; let read = 2, write = 3, digit = 1, count = 1, told = false;
      const snap = (o) => f.push({ text: [...text], read, write, digit, count, ...o });
      if (n <= 3) {
        snap({ short: true, small: true, hl: ["if n <= 3 {"], say: `Za n = ${n} se ništa ne dopisuje: traženi deo je već u ${code("122")}.` });
        snap({ short: true, small: true, done: true, answer: 1, hl: ["return 1;"], say: `Od prve tri cifre je samo prva jedinica, pa je odgovor <b>1</b> i za n = 1, i za n = 2, i za n = 3.` });
        return f;
      }
      snap({ hl: ["text[..3].copy_from_slice(&[1, 2, 2]);", "let (mut read, mut write) = (2, 3);"], say: `Početak je upisan, sa jednom jedinicom. ${code("read")} je na mestu 2, jer sledeća grupa ima redni broj 2. ${code("write")} je na prvom praznom mestu, a na redu su jedinice.` });
      let round = 0;
      while (write < n) {
        const len = text[read], from = write; round++;
        snap({ look: true, hl: ["let length = usize::from(text[read]);"], say: `Na mestu ${read} piše ${len}, dakle sledeća grupa ima ${len === 1 ? "jednu cifru" : "dve cifre"}.${round === 1 ? " Koja je to cifra, kaže smenjivanje." : ""}` });
        const d = digit;
        for (let j = 0; j < len; j++) text.push(digit);
        if (digit === 1) count += len;
        read++; write += len; digit = 3 - digit;
        snap({ wrote: [from, write], hl: d === 1 ? ["text[write] = digit;", "ones += length * usize::from(digit & 1);"] : ["text[write] = digit;", "write += length;"], say: `${len === 1 ? `Upisuje se jedna ${d === 1 ? "jedinica" : "dvojka"}` : `Upisuju se dve ${d === 1 ? "jedinice" : "dvojke"}`}${d === 1 ? `, i brojač je ${count}` : ", a brojač se ne menja"}. ${len === 2 && !told ? `Pročitana je jedna cifra, a napisane su dve, pa je razmak porastao na ${write - read}.` : `Razmak je ${write - read}.`}` });
        if (len === 2) told = true;
      }
      const over = write > n, lost = over && digit === 2;
      if (over) { if (lost) count--; snap({ over: true, hl: lost ? ["if write > n && digit == 2 {", "ones -= 1;"] : ["if write > n && digit == 2 {"], say: `${code("write")} je stigao na ${write}, a n je ${n}: poslednja cifra je iza granice. ${lost ? `To je jedinica, i već je ubrojana, pa se oduzima. Ostaje ${count}.` : "To je dvojka, pa brojač ne treba dirati."}` }); }
      snap({ done: true, answer: count, hl: ["ones as i32"], say: `Odgovor je <b>${count}</b>. ${over ? "" : `Granica je pala tačno na kraj grupe. `}Čitanje je stalo na mestu ${read}: cifre od tog mesta nadalje su napisane, a niko ih nije pročitao.` });
      return f;
    },
    draw(f, { n }) {
      const m = [label("t", X0, 28, "text"), label("n", W - X0, 28, `n = ${n}`, { anchor: "end" })];
      f.text.forEach((d, i) => m.push(box("a" + i, i, 78, d, f.done ? (i >= n ? "ghost" : d === 1 ? "found" : "seen") : i >= n && f.over ? "ghost" : f.wrote && i >= f.wrote[0] && i < f.wrote[1] ? "found" : f.look && i === f.read ? "active" : i < f.read ? "seen" : "idle")));
      m.push(...index(f.text.length, 132));
      if (!f.small) m.push(mark.pointer("w", mid(f.write), 72, "write", { down: true, state: "found" }), mark.pointer("r", mid(f.read), 140, "read", { state: "active" }));
      m.push(center("c", 220, `jedinica: ${f.count}`), label("d", W / 2, 258, f.small || f.done || f.over ? "isprekidano: iza granice n" : `na redu: grupa ${kind(f.digit)}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Širenje u krugovima iznova piše početak samo zato što čita staru kopiju. A nova kopija počinje istim ciframa. Zato može da se čita <b>iz istog niza u koji se piše</b>, i sve ostaje jedan prolaz. To je ${concept("citanje-i-pisanje", "čitanje i pisanje")} sa obrnutim ulogama: obično je pisanje iza čitanja, a ovde mora da bude <b>ispred</b>.</p>`],
      ["Zašto čitanje nikad ne sustigne pisanje", `
        <p>Na početku je ${code("read")} na 2, a ${code("write")} na 3. Razmak je 1, dakle cifra na mestu ${code("read")} postoji. U svakom krugu ${code("read")} poraste za tačno 1, a ${code("write")} za dužinu grupe, a ona je bar 1. Zato razmak <b>nikad ne opada</b>, i svaka cifra je napisana pre nego što se pročita.</p>
        <p>Kad se pročita dvojka, razmak poraste za 1. Zato je on jednak broju do sada pročitanih dvojki, od mesta 2 nadalje, uvećanom za 1. Za 100.000 cifara naraste na oko 33.000.</p>
        <p>Da se krenulo od ${code("12")}, čitanje bi trebalo da počne na mestu 1, a ono je u grupi koja se tek piše. Zato je početak baš ${code("122")}.</p>`],
      ["Zašto se uvek upišu dve cifre", `
        <p>Obična petlja bi napisala jednu ili dve, i procesor bi za svaku grupu pogađao koliko. Ovde se uvek upišu dve iste, a ${code("write")} se pomeri za pravu dužinu. Kad je grupa od jedne cifre, druga je pogrešna, ali ostaje iza ${code("write")}, pa je prvi upis sledeće grupe prepiše. Ne čita se pre toga, jer je ${code("read")} uvek levo od ${code("write")}. Animacija taj probni upis ne crta.</p>
        <p>Zbog njega niz ima jedno mesto više od n.</p>`],
      ["Presečena grupa", `
        <p>Petlja staje čim je napisano bar n cifara. Pošto je grupa najviše dvojna, prelazi se za najviše jednu. Ako je to jedinica, ubrojana je greškom. Koja je cifra bila poslednja vidi se iz ${code("digit")}, koji je već okrenut na sledeću: ako je sada na redu dvojka, poslednje su bile jedinice.</p>`],
      ["Rubovi", `
        <p>Za n od 1 do 3 petlja ne bi radila ništa, ali bi upis početka od tri cifre u niz od n + 1 mesta za n = 1 pukao. Zato se ti slučajevi odmah vraćaju. Odgovor je u sva tri 1.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: krugova je koliko i grupa, oko dve trećine od n. <b>Memorija, O(n)</b>: n + 1 bajtova. Čitanje stane na oko dve trećine, pa poslednja trećina niza služi samo da se prebroji; o tome je reč u poređenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("copy-from-slice", "copy_from_slice")} upiše početak odjednom. Dužine oba isečka moraju da budu iste.</li>
        <li>Cifre su <code>u8</code>, pa 100.000 cifara staje u 100 KB. Kao <code>i32</code> bi zauzele četiri puta više.</li>
        <li>${code("digit & 1")} je 1 za jedinicu i 0 za dvojku, pa množenje zameni <code>if</code>.</li></ul>`],
    ],
  };

  // ---------- 3. stepenice ----------
  const LEVELS = 6, LY = (i) => 48 + (LEVELS - 1 - i) * 38;
  const levels = {
    id: "stepenice", tab: "3. Stepenice", name: "Stepenice bez teksta", file: "levels", technique: ["Bit packing", "Clearing the lowest set bit", "Lazy evaluation"], title: "Čitaču diktira drugi čitač, a njemu treći", height: 400,
    time: "O(n)", space: "O(1)",
    lead: "Čitač ne mora da čita iz niza: ono što čita je opet isti tekst, pa ga može praviti drugi, sporiji čitač. Njega pravi treći, i tako naviše. Od svakog se pamte dva bita.",
    pro: "Dva broja od 64 bita umesto niza, i najbrže za 10 i 30 cifara", con: "Od 1.000 cifara naviše sporije od čitanja iz niza, i mnogo teže za objašnjenje",
    why: [["Prednost", "Memorija ne raste: za 100.000 cifara radi samo 26 stepenica."], ["Mana", "Za svaku grupu ima nekoliko računskih koraka koji čekaju jedan drugog."]],
    frames({ n }) {
      const f = [], lv = range(LEVELS).map(() => ({ d: 2, more: true, at: 1 })), text = [1, 2, 2];
      let digit = 1, count = 1, round = 0;
      const snap = (o) => f.push({ lv: lv.map((l) => ({ ...l })), text: [...text], count, ...o });
      snap({ hl: ["let mut twos = u64::MAX;", "let mut more = u64::MAX;"], say: `Svaka stepenica čita isti tekst, i svaka je prešla prvu dvojku iz ${code("122")}. Zna dve stvari: u kojoj je grupi, i ima li u njoj još jedna cifra. Ovde je svuda isto: dvojke, i ostala je još jedna. Zato su svi bitovi 1.` });
      while (text.length < n) {
        round++;
        const k = lv.findIndex((l) => l.more);
        if (k > 0) snap({ empty: k, hl: ["let empty = (more - 1) & !more;"], say: `Stepenica 0 treba da da sledeću cifru, ali je njena grupa potrošena. ${k > 1 ? `Dužinu nove grupe bi rekla stepenica 1, ali ${k > 2 ? `su prazne i ona i sve do stepenice ${k - 1}` : "je i ona prazna"}. Prva koja ima šta da izda je stepenica ${k}.` : "Dužinu nove grupe kaže stepenica 1, a ona ima šta da izda."}` });
        lv[k].more = false; lv[k].at++;
        for (let i = k - 1; i >= 0; i--) { lv[i].d = 3 - lv[i].d; lv[i].at++; lv[i].more = lv[i + 1].d === 2; }
        const len = lv[0].d, d = digit, from = text.length;
        for (let j = 0; j < len; j++) text.push(digit);
        if (digit === 1) count += len;
        digit = 3 - digit;
        const down = k === 0 ? `Stepenica 0 izdaje drugu cifru svoje grupe, ${len}.` : `${k > 1 ? "Izdaje se naniže. " : ""}Stepenica ${k} daje ${lv[k].d}, pa stepenica ${k - 1} počinje grupu od ${lv[k].d === 1 ? "jedne cifre" : "dve cifre"}, i to ${lv[k - 1].d === 1 ? "jedinica" : "dvojki"}.${k > 1 ? ` I tako do stepenice 0, koja daje ${len}.` : ""}`;
        snap({ touched: k, wrote: from, hl: k === 0 ? ["more &= more - 1;", "let length = 1 + (twos & 1) as i32;"] : ["twos ^= empty;", "more |= (twos >> 1) & empty;"], say: `${down} Tekst zato dobija ${len === 1 ? "jednu" : "dve"} ${d === 1 ? (len === 1 ? "jedinicu" : "jedinice") : len === 1 ? "dvojku" : "dvojke"}${round === 1 ? ", ali se nigde ne zapisuje: samo se broji" : ""}.` });
      }
      const over = text.length > n, lost = over && digit === 2;
      if (over) { if (lost) count--; snap({ over: true, hl: lost ? ["if written > n && digit == 2 {", "ones -= 1;"] : ["if written > n && digit == 2 {"], say: `Izbrojano je ${text.length} umesto ${n}. ${lost ? `Cifra viška je jedinica, pa se oduzima: ${count}.` : "Cifra viška je dvojka, pa brojač ostaje isti."}` }); }
      const used = lv.filter((l) => l.at > 1).length;
      snap({ done: true, answer: count, hl: ["pub fn magical_string(n: i32) -> i32 {"], say: `Odgovor je <b>${count}</b>. ${used ? `${plural(used, "Radila je", "Radile su", "Radilo je")} samo ${used} ${plural(used, "stepenica", "stepenice", "stepenica")}, a ostale se nisu pomerile. Svaka viša se pomera ređe od one ispod nje.` : "Nijedna stepenica nije morala da se pomeri."}` });
      return f;
    },
    draw(f, { n }) {
      const m = [label("h1", 170, 32, "cifra", { anchor: "middle" }), label("h2", 290, 32, "u grupi", { anchor: "middle" }), label("h3", 420, 32, "mesto u tekstu", { anchor: "middle" })];
      f.lv.forEach((l, i) => {
        const y = LY(i), state = f.touched != null ? (i === f.touched ? "active" : i < f.touched ? "found" : "idle") : f.empty != null ? (i < f.empty ? "compare" : i === f.empty ? "active" : "idle") : f.done && l.at > 1 ? "seen" : "idle";
        m.push(label("n" + i, X0, y + 21, `stepenica ${i}`), mark.cell("d" + i, 148, y, 44, 32, l.d, { size: 17, state }), mark.cell("g" + i, 220, y, 140, 32, l.more ? "ima još jedna" : "potrošena", { size: 14, state: l.more ? state : state === "idle" ? "dim" : state }), label("p" + i, 420, y + 21, l.at, { anchor: "middle" }));
      });
      m.push(mark.cell("cnt", 540, 100, 180, 60, `jedinica: ${f.count}`, { size: 17, state: f.done ? "found" : "idle" }));
      m.push(label("t", X0, 304, "tekst: crta se samo radi provere, u memoriji ga nema"));
      f.text.forEach((d, i) => m.push(box("a" + i, i, 316, d, (f.done || f.over) && i >= n ? "dim" : f.wrote != null && i >= f.wrote ? "found" : "ghost")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>U prethodnom rešenju se niz čuva samo zato da bi čitač imao šta da čita. Ali to što on čita, cifra po cifra, je sam tekst. A kako nastaje tekst, već se zna: treba neko ko diktira dužine grupa. Dakle čitaču može da diktira <b>drugi čitač</b>, koji čita isti tekst, samo sporije. Drugom diktira treći. Svaki sledeći se pomera oko 1,5 puta ređe.</p>`],
      ["Šta jedna stepenica pamti", `
        <p>Samo dva bita: da li je u grupi jedinica ili dvojki, i ima li u toj grupi još jedna neizdata cifra. Kad se od nje traži cifra:</p>
        <ul><li>ako ima još jedna, izda je, i grupa je potrošena;</li>
        <li>ako nema, pređe na drugu cifru, od stepenice iznad zatraži dužinu nove grupe, i odmah izda prvu.</li></ul>
        <p>To je ${concept("lenjo-izracunavanje", "lenjo računanje")}: stepenica iznad radi tek kad je neko pita.</p>`],
      ["Zašto svaka počinje isto", `
        <p>Stepenica koju još niko nije pitao prešla je ${code("12")}: prva grupa ima dužinu 1, a druga, dvojke, dužinu 2. Te dve grupe su zadate početkom, pa za njih ne treba pitati nikog iznad. Ostala je druga dvojka. Zato je početno stanje svih stepenica isto, i zapisuje se kao broj od samih jedinica.</p>`],
      ["Od petlje do nekoliko operacija", `
        <p>Po jedan bit od svake stepenice stane u jedan broj. Stepenice koje nemaju šta da izdaju su nule na dnu broja ${code("more")}, sve do prve jedinice.</p>
        <ul><li><code>(more - 1) &amp; !more</code> daje baš te nule, kao jedinice.</li>
        <li><code>twos ^= empty</code> svim tim stepenicama okrene cifru.</li>
        <li><code>more &amp;= more - 1</code> je ${concept("brisanje-najnizeg-bita", "brisanje najnižeg bita")}: stepenica koja je izdala je potrošena.</li>
        <li><code>twos &gt;&gt; 1</code> svakoj stepenici donese cifru one iznad. Ako je dvojka, nova grupa ima još jednu, pa se bit u ${code("more")} upali.</li></ul>
        <p>Ceo lanac se tako pomeri odjednom, ma koliko stepenica učestvovalo.</p>`],
      ["Koliko stepenica treba", `
        <p>Za 100.000 cifara se pomeri 26 stepenica, i to je provereno testom. Svaka nova pokriva oko 1,5 puta duži tekst, pa bi 64 bita bila dovoljna za tekst od stotina milijardi cifara. Dalje bi trebao širi broj. Strogo gledano memorija je dakle O(log n) bitova, a za ovaj zadatak je to stalno.</p>`],
      ["Veza sa zadatkom 38", `
        <p>Isti trik ima ${problem("0038", "count_and_say", "lanac", "Count and Say")}: lanac brojača, od kojih svaki izgovara ono što prethodni pošalje, a nijedan član se ne čuva. Tamo se cifre guraju od prvog ka poslednjem, a ovde se traže od poslednjeg ka prvom.</p>`],
      ["Složenost i detalji u Rustu", `
        <p><b>Vreme, O(n)</b>: stalan broj operacija po grupi. <b>Memorija, O(1)</b>.</p>
        <ul><li>${code("more")} nikad nije nula, jer gornji bitovi ostaju 1. Zato <code>more - 1</code> ne može da se prelije.</li>
        <li>Operacije nad bitovima ne zavise od toga koliko je stepenica prazno, pa procesor nema šta da pogađa.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 481, title: "Magical String", difficulty: "Srednje", url: "https://leetcode.com/problems/magical-string/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: tekst koji opisuje sam sebe je zagonetka; čitanje i pisanje po istom nizu i pakovanje stanja u bitove su na stranicama pojmova",
      summary: "Koliko jedinica ima među prvih n cifara teksta čije dužine grupa daju njega samog.",
      topics: ["Strings"],
      techniques: ["Bit packing", "Clearing the lowest set bit", "Lazy evaluation", "Read and write pointers", "Repeated passes", "Two pointers"],
      structures: ["String", "Vec"],
      rust: ["Bit shifts", "copy_from_slice", "cycle", "take", "zip"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 6 }],
      presets: [
        { label: "Presečena grupa jedinica", values: { n: "13" } },
        { label: "LeetCode 1", values: { n: "6" } },
        { label: "LeetCode 2: jedna cifra", values: { n: "1" } },
        { label: "Rub: samo početak", values: { n: "3" } },
        { label: "Prva dopisana cifra", values: { n: "4" } },
        { label: "Presečena grupa dvojki", values: { n: "8" } },
        { label: "Granica na kraju grupe", values: { n: "14" } },
      ],
      parse(v) {
        const t = v.n.trim();
        if (!/^\d+$/.test(t) || +t < 1 || +t > MAX) throw new Error(`n: za prikaz ceo broj od 1 do ${MAX}.`);
        return { n: +t };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * MAX) }),
      /** Nezavisno od scena: prepisan početak niza. */
      valid: ({ n }, answer) => answer === [..."1221121221221121122".slice(0, n)].filter((c) => c === "1").length,
    },
    scenes: [task, expand, pointers, levels],
    compare: {
      nLabel: "broj cifara n",
      layouts: [["text", "svako n"]],
      benchNote: "Medijana 25 merenja, <code>cargo run --release</code>, Intel i7-3930K. Tekst je uvek isti, pa ulaz nema raspored. Svaki poziv dobija drugo n, između 0,9 n i n. Najveća veličina, 100.000, je i granica iz zadatka.",
      verdictTitle: "Izabrano: čitanje i pisanje",
      verdict(bench, num) {
        const rows = bench.text, at = (n) => rows.find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const g = at(100000), k = at(1000), names = { expand: "širenje", levels: "stepenice" };
        const loses = rows.flatMap((r) => Object.keys(names).filter((q) => r[q] < r.two_pointers * 0.97).map((q) => `${names[q]}, n = ${num(r.n)}: ${t(r[q])} prema ${t(r.two_pointers)}`));
        return `<p>Sva tri rešenja su O(n), pa odlučuje merenje. Za 100.000 cifara izabranom treba ${t(g.two_pointers)}.</p>
        <ul><li><b>Zašto ne širenje:</b> za 100.000 cifara ${t(g.expand)}, ${x(g.expand, g.two_pointers)} puta duže. Isti početak se piše u svakom krugu, a jedinice se broje tek na kraju.</li>
        <li><b>Zašto ne stepenice:</b> za 1.000 cifara traju ${x(k.levels, k.two_pointers)} puta duže, a za 100.000 ${x(g.levels, g.two_pointers)} puta. Zauzvrat ne traže niz, a izabrano za najveće n drži 100 KB.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Kod tako malog n veći deo vremena ode na zauzimanje niza.` : "ni na jednoj merenoj veličini."}</li>
        <li><b>Manji niz ili red:</b> niz sa sedam desetina cifara za 100.000 traje ${t(g.front)}, a red (${code("VecDeque")}) samo sa nepročitanim ciframa ${t(g.queue)}, prema ${t(g.two_pointers)}.</li></ul>`;
      },
      article: [
        ["Isto pravilo, tri načina da se čita", `
          <table><thead><tr><th>rešenje</th><th>odakle stiže dužina grupe</th><th>šta se čuva</th></tr></thead><tbody>
          <tr><td>širenje</td><td>iz stare kopije teksta</td><td>dva teksta</td></tr>
          <tr><td>čitanje i pisanje</td><td>iz istog niza, sa ranijeg mesta</td><td>ceo tekst, jednom</td></tr>
          <tr><td>stepenice</td><td>od drugog čitača</td><td>dva broja</td></tr></tbody></table>`],
        ["Koliko teksta zaista mora da se čuva", `
          <p>Čitanje stane na oko dve trećine, pa poslednju trećinu niko ne pročita: dovoljno je prebrojati je. Uz to, ono što je pročitano više ne treba. Odatle dva oblika sa manje memorije:</p>
          <ul><li><b>Samo prednji deo.</b> Niz ima oko 0,7 n mesta, a cifre iza toga se broje bez upisa. Štedi trećinu, uz jedno poređenje više po grupi.</li>
          <li><b>Red nepročitanih.</b> U ${concept("vecdeque", "VecDeque")} stoje samo cifre između čitanja i pisanja, najviše oko trećine od n.</li></ul>
          <p>Cifra ima samo dve vrednosti, pa može da stane i u jedan bit, i tada je ceo tekst osam puta manji. Sve to smanjuje istu stvar za stalan broj puta. Stepenice menjaju način, i zato samo one imaju svoju scenu.</p>`],
        ["Kad bi stepenice bile pravi izbor", `
          <p>Kad je n u milijardama. Niz bi tada tražio gigabajte, a stepenicama je i dalje dovoljan par brojeva. Za 100.000 cifara niz od 100 KB nije problem, i jednostavnije rešenje je i brže.</p>`],
        ["Kad se pita mnogo puta", `
          <p>Tekst ne zavisi od ulaza. Ako program odgovara na mnogo pitanja, vredi ga jednom izgraditi do najveće granice i uz njega ${concept("prefiksni-zbirovi", "prefiksne zbirove")}: koliko je jedinica do svakog mesta. Svaki odgovor je onda jedno čitanje.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Grupa po grupu sa petljom</b> umesto dva upisa. Ista ideja; razlika je samo u tome da procesor mora da pogodi dužinu.</li>
          <li><b>Brojanje na kraju</b> umesto usput. Jedan prolaz više kroz gotov niz, ali bez posebnog slučaja za presečenu grupu.</li>
          <li><b>Formula.</b> Nije poznata. „Otprilike n / 2“ je tačno, ali zadatak traži tačan broj: za 100.000 je 49.972.</li></ul>`],
      ],
    },
  });
})();
