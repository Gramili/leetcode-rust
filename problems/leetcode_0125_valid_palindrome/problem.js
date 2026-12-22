// Valid Palindrome: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 22, STEP = 24, ROW = 64, LOW = 176, MAX = 30;
  const left = (i, n) => (W - (n * STEP - 2)) / 2 + i * STEP;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const chars = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  /** Prvi put vraća true, kasnije false; za objašnjenja koja se ne ponavljaju. */
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };

  // ---------- zajedničko ----------
  const isAl = (c) => /^[A-Za-z0-9]$/.test(c);
  const low = (c) => c.toLowerCase();
  const show = (c) => (c === " " ? "␣" : c);
  /** Znak za say: razmak se piše rečju, ostalo kroz LC.esc. */
  const nameOf = (c) => (c === " " ? "razmak" : code(c));
  /** Mesta znakova koji se računaju, i njihove očišćene vrednosti. */
  const keptOf = (s) => [...s].map((c, i) => (isAl(c) ? i : -1)).filter((i) => i >= 0);
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "label", size: 14 });
  const formula = (y, t) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 16 })] : []);
  /** Red polja; `state(i)` daje stanje, redni broj stoji ispod svakog petog. */
  const row = (key, items, y, state, sub = true) => items.map((c, i) => mark.cell(key + i, left(i, items.length), y, S, 34, show(c), { size: 15, sub: sub && i % 5 === 0 ? i : "", state: state(i) }));
  const pointer = (key, i, n, y, text, state = "active") => mark.pointer(key, left(i, n) + S / 2, y, text, { state });
  /** Luk iznad para koji se poredi. */
  const pair = (a, b, n, y, state) => mark.arc("pair", left(a, n) + S / 2, left(b, n) + S / 2, y, { state, lift: 26 });
  const verdict = (ok) => `Odgovor je ${code(ok)}.`;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isto spreda i otpozadi, kad se očisti", height: 280,
    lead: "Dat je tekst. Zadrže se samo slova i cifre, a velika slova postanu mala. Da li se tako dobijen niz isto čita sleva i zdesna?",
    frames({ s }) {
      const f = [], kept = keptOf(s), clean = kept.map((i) => low(s[i])), m = clean.length;
      f.push({ say: `Tekst ima ${chars(s.length)}. Razmak je na slici prikazan znakom ␣, da bi se video.` });
      const others = s.length - m;
      if (others) f.push({ ghost: true, say: `${others === 1 ? "Jedan znak se ne računa" : `${others} ${plural(others, "znak se", "znaka se", "znakova se")} ne računa`}: razmaci, zarezi, tačke i slično. Oni se pri proveri ponašaju kao da ne postoje.` });
      f.push({ ghost: true, clean: true, say: `Ostaje ${chars(m)}, i u donjem redu su napisani kao mala slova. ${/[A-Z]/.test(s) ? "Veliko i malo slovo se smatraju istim. " : ""}${/[0-9]/.test(s) ? "Cifre se računaju, kao i slova, i ne menjaju se. " : ""}Samo ovaj red se proverava.` });
      const bad = clean.findIndex((c, i) => c !== clean[m - 1 - i]), ok = bad < 0 || bad >= m / 2;
      if (!ok) f.push({ ghost: true, clean: true, bad, say: `Na mestu ${bad} je ${code(clean[bad])}, a na mestu ${m - 1 - bad} od kraja je ${code(clean[m - 1 - bad])}. Čim se jedan par razlikuje, niz nije ${concept("palindrom", "palindrom")}.${/[0-9]/.test(clean[bad] + clean[m - 1 - bad]) && /[a-z]/.test(clean[bad] + clean[m - 1 - bad]) ? " Cifra i slovo nikad nisu isto, ni kad je slovo veliko." : ""}` });
      f.push({ done: true, ghost: true, clean: true, bad: ok ? -1 : bad, answer: ok, text: ok ? (m ? `${clean.join("")} = ${[...clean].reverse().join("")}` : "nema nijednog znaka") : "", say: ok ? `${m ? `Svaki znak je jednak svom paru sa druge strane${m % 2 ? ", a srednji para nema" : ""}.` : "Nije ostao nijedan znak. Prazan niz je palindrom, jer nema para koji bi se razlikovao."} ${verdict(true)}` : verdict(false) });
      return f;
    },
    draw(f, { s }) {
      const kept = keptOf(s), clean = kept.map((i) => low(s[i])), m = clean.length, bad = f.bad ?? -1;
      const m1 = [counter(f.done ? `odgovor: ${f.answer}` : `znakova: ${s.length}`), ...row("c", [...s], ROW, (i) => (f.ghost && !isAl(s[i]) ? "ghost" : f.clean ? (bad >= 0 && (kept[bad] === i || kept[m - 1 - bad] === i) ? "compare" : f.done && bad < 0 ? "found" : "seen") : "idle"))];
      if (f.clean) m1.push(label("lclean", LOW - 12, "očišćeno"), ...row("k", clean, LOW, (i) => (bad >= 0 ? (i === bad || i === m - 1 - bad ? "compare" : "dim") : f.done ? "found" : "active")));
      if (bad >= 0) m1.push(pair(bad, m - 1 - bad, m, LOW - 4, "compare"));
      return [...m1, ...formula(258, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Tekst je ${concept("palindrom", "palindrom")} ako se isto čita sleva nadesno i zdesna nalevo. Ovde se pri tom čitanju gledaju samo slova i cifre, i to bez obzira na to da li je slovo veliko ili malo. Sve ostalo, razmaci, zarezi, dvotačke, se preskače.</p>
        <pre>"A man, a plan, a canal: Panama"  ->  true    (amanaplanacanalpanama)
"race a car"                      ->  false   (raceacar)
" "                               ->  true    (ništa ne ostaje)</pre>`],
      ["Šta se računa", `
        <p>Računaju se engleska slova A–Z i a–z, i cifre 0–9. Na engleskom se to zove <i>alphanumeric</i>, i Rust za to ima gotovu proveru ${concept("is-ascii-alphanumeric", "is_ascii_alphanumeric")}. Sve ostalo, uključujući donju crtu, apostrof i navodnike, ne postoji za proveru.</p>
        <p>Cifra se ne pretvara ni u šta: ${code("0P")} nije palindrom, iako bi neko pomislio da se cifre takođe „preskaču“.</p>`],
      ["Zamke", `
        <ul><li><b>Prazan rezultat.</b> Tekst od samih razmaka i znakova interpunkcije posle čišćenja nema ništa, i to je palindrom.</li>
        <li><b>Znakovi oko slova u ASCII tabeli.</b> ${code("@")} je odmah ispred ${code("A")}, a ${code("[")} odmah iza ${code("Z")}. Ručno napisana provera ${code("c >= 'A' && c <= 'z'")} bi propustila i ${code("[ \\ ] ^ _ `")}, koji su između velikih i malih slova.</li>
        <li><b>Veličina slova.</b> ${code("A")} i ${code("a")} imaju različite kodove, 65 i 97. Poređenje mora da ih izjednači.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 200.000 znakova.</li>
        <li>Svi znakovi su ASCII znakovi koji se mogu ispisati, kodovi od 32 do 126. Zato je svaki znak tačno jedan bajt, i rad nad bajtovima je ispravan. Vidi ${concept("as-bytes", "as_bytes")}.</li></ul>`],
      ["Šta ovde uopšte može da se uporedi", `
        <p>Svako rešenje pročita tekst bar jednom, pa je vreme uvek O(n). Razlikuju se u tome da li prave kopiju, koliko puta pročitaju isti znak, i koliko puta procesor mora da pogađa ishod nekog <code>if</code>-a. Ovo poslednje se pokazalo kao najvažnije.</p>`],
    ],
  };

  // ---------- 1. očišćena kopija ----------
  const copy = {
    id: "kopija", tab: "1. Očišćena kopija", name: "Očišćena kopija", file: "cleaned_copy", title: "Prvo očisti, pa proveri", height: 275,
    time: "O(n)", space: "O(n)",
    lead: "Napravi se nov niz samo od slova i cifara, sva mala. On se zatim poredi sa samim sobom pročitanim otpozadi.",
    pro: "Dva koraka koja se vide u kodu, i poređenje bez ijednog indeksa", con: "Kopija zauzima novu memoriju, i pravi se do kraja čak i kad se razlika vidi na prvom paru",
    why: [["Prednost", "Čišćenje i provera su odvojeni, pa se svaki lako proveri sam."], ["Mana", "eq ne zna gde je sredina, pa kod palindroma svaki par uporedi dvaput."]],
    frames({ s }) {
      const f = [], n = s.length, clean = [], first = tick();
      let compared = 0;
      const snap = (o) => f.push({ clean: [...clean], compared, ...o });
      snap({ hl: ["let clean: Vec<u8> = s"], say: `Pravi se nov niz ${code("clean")}. Čita se tekst bajt po bajt, i u niz ulazi samo ono što prođe ${code("filter")}.` });
      for (let i = 0; i < n; ) {
        if (!isAl(s[i])) {
          let j = i; while (j < n && !isAl(s[j])) j++;
          snap({ i: j - 1, from: i, hl: [".filter(u8::is_ascii_alphanumeric)"], say: `${j - i === 1 ? nameOf(s[i]) : `${j - i} znaka zaredom`} ${j - i === 1 ? "nije" : "nisu"} ni slovo ni cifra, pa ${j - i === 1 ? "ga" : "ih"} ${code("filter")} odbacuje.${first("drop") ? " U kopiju ne ulazi ništa." : ""}` });
          i = j; continue;
        }
        clean.push(low(s[i]));
        snap({ i, from: i, hl: [".map(|byte| byte.to_ascii_lowercase())"], say: `${code(s[i])} ${/[A-Z]/.test(s[i]) ? `je veliko slovo, pa u kopiju ulazi kao ${code(low(s[i]))}` : /[0-9]/.test(s[i]) ? "je cifra, i ulazi takva kakva je" : "ulazi u kopiju"}.${first("map") && !/[A-Z]/.test(s[i]) ? ` ${code("to_ascii_lowercase")} menja samo velika slova; ostale bajtove vraća iste.` : ""}` });
        i++;
      }
      const m = clean.length;
      snap({ i: n, hl: [".collect();"], say: `Kopija je gotova: ${chars(m)} od ${n}. ${m ? "Tek sada počinje provera." : "Prazna je, pa provera nema šta da uporedi."}` });
      let bad = -1;
      for (let k = 0; k < Math.ceil(m / 2); k++) {
        compared++;
        const a = clean[k], b = clean[m - 1 - k];
        if (a !== b) { bad = k; snap({ i: n, k, cmp: "compare", hl: ["clean.iter().eq(clean.iter().rev())"], say: `${code(a)} spreda i ${code(b)} otpozadi se razlikuju. ${code("eq")} staje odmah.` }); break; }
        snap({ i: n, k, cmp: "active", hl: ["clean.iter().eq(clean.iter().rev())"], say: k === 0 ? `${code("eq")} uzima po jedan element iz oba niza: ${code("clean.iter()")} kreće od početka, a ${code("rev()")} od kraja. Prvi par: ${code(a)} i ${code(b)}, isti.` : m - 1 - k === k ? `${code(a)} je srednji znak, i poredi se sam sa sobom.` : `${code(a)} i ${code(b)}, isti.` });
      }
      const ok = bad < 0;
      if (ok && m > 1) {
        const rest = m - Math.ceil(m / 2);
        compared += rest;
        snap({ i: n, k: -1, rest: true, hl: ["clean.iter().eq(clean.iter().rev())"], say: `Sredina je prođena, ali ${code("eq")} to ne zna. Poredi do kraja, i ponovi još ${rest} ${plural(rest, "par", "para", "parova")} koje je već video, samo obrnutim redom. Svaki par je tako upoređen dvaput.` });
      }
      snap({ i: n, k: ok ? -1 : bad, cmp: "compare", done: true, answer: ok, hl: ["clean.iter().eq(clean.iter().rev())"], say: `${ok ? "Svi parovi su isti." : ""} Kopija je zauzela ${m} ${plural(m, "bajt", "bajta", "bajtova")}, a poređenja je bilo ${compared}. ${verdict(ok)}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = f.clean.length, full = keptOf(s).length;
      const out = [counter(f.k == null ? `u kopiji: ${m}` : `poređenja: ${f.compared}`)];
      out.push(...row("c", [...s], ROW, (i) => (i >= f.from && i <= f.i && f.i < n ? (isAl(s[i]) ? "active" : "compare") : i < (f.from ?? 0) || f.i >= n ? (isAl(s[i]) ? "seen" : "ghost") : "idle")));
      if (f.i != null && f.i < n) out.push(pointer("read", f.i, n, ROW + 50, "čita", isAl(s[f.i]) ? "active" : "compare"));
      out.push(label("lclean", LOW - 12, `clean, ${m} od ${full}`), ...row("k", f.clean, LOW, (i) => (f.done && f.answer ? "found" : f.rest ? "seen" : f.k != null && f.k >= 0 && (i === f.k || i === m - 1 - f.k) ? f.cmp : f.k != null && f.k >= 0 && (i < f.k || i > m - 1 - f.k) ? "seen" : f.k == null && i === m - 1 && f.i < n ? "active" : "idle")));
      if (f.k != null && f.k >= 0 && m > 1 && f.k !== m - 1 - f.k) out.push(pair(f.k, m - 1 - f.k, m, LOW - 4, f.cmp));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Zadatak se podeli na dva jednostavnija. Prvo se iz teksta napravi očišćen niz, a onda se proveri da li je on ${concept("palindrom", "palindrom")}. Druga polovina je poznat zadatak, i za nju je dovoljan jedan red.</p>`],
      ["Kako radi lanac", `
        <p>${code("s.bytes()")} daje bajt po bajt. ${code("filter")} propušta samo slova i cifre, ${code("map")} pretvara velika slova u mala, a ${code("collect")} sve skupi u ${code("Vec<u8>")}. Ništa se ne radi dok ${code("collect")} ne zatraži, i onda se sve uradi u jednom prolazu.</p>
        <p>${code("clean.iter().eq(clean.iter().rev())")} poredi dva niza element po element: prvi sa prvim, drugi sa drugim. Pošto je drugi niz isti, samo obrnut, to znači: prvi sa poslednjim, drugi sa pretposlednjim, i tako dalje.</p>`],
      ["Zašto je tačno", `
        <p>Kopija je tačno onaj niz o kom zadatak govori: isti znakovi, istim redom, svi mali. Niz je palindrom ako i samo ako je jednak svom obrnutom, a ${code("eq")} upravo to proverava.</p>`],
      ["Gde se troši višak", `
        <ul><li><b>Kopija.</b> Do 200.000 bajtova nove memorije, i jedno zauzimanje i oslobađanje.</li>
        <li><b>Ceo tekst se čisti i kad nije potrebno.</b> Ako se prvi i poslednji znak razlikuju, to se sazna tek posle celog prvog prolaza.</li>
        <li><b>Dupla provera.</b> ${code("eq")} ide do kraja, pa za palindrom dužine m uradi m poređenja, a dovoljno je m/2. Ovo je jeftino, jer se porede bajtovi koji su već u kešu.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan prolaz za čišćenje i najviše m poređenja, gde je m broj slova i cifara.</p>
        <p><b>Memorija, O(n).</b> Kopija ima m bajtova. ${code("collect")} ne zna unapred koliko će ih biti, pa niz raste udvostručavanjem.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("filter(u8::is_ascii_alphanumeric)")} predaje metodu kao funkciju, bez zatvorenja. To radi jer ${code("filter")} daje ${code("&u8")}, a metoda prima baš ${code("&self")}. Vidi ${concept("is-ascii-alphanumeric", "is_ascii_alphanumeric")}.</li>
        <li>${code("to_ascii_lowercase")} na bajtu vraća nov bajt; ne postoji opasnost da se promeni nešto što nije slovo. Vidi ${concept("to-ascii-lowercase-i-eq-ignore-ascii-case", "to_ascii_lowercase i eq_ignore_ascii_case")}.</li>
        <li>${code("rev()")} na ${code("iter()")} radi jer niz zna svoj kraj. Vidi ${concept("rev", "rev")}.</li></ul>`],
    ],
  };

  // ---------- 2. lenji niz sa dva kraja ----------
  const ends = {
    id: "dva_kraja", tab: "2. Niz sa dva kraja", name: "Lenji niz sa dva kraja", file: "both_ends", title: "Isti filter, čitan spreda i otpozadi", height: 200,
    time: "O(n)", space: "O(1)",
    lead: "Isti opis „slova i cifre, mala“ čita se dvaput: jednom od početka teksta, jednom od kraja. Ništa se ne kopira.",
    pro: "Kratko kao kopija, a bez ijednog bajta nove memorije", con: "Ne staje na sredini, pa kod palindroma pročita i očisti svaki znak dvaput",
    why: [["Prednost", "Kad se razlika vidi rano, staje rano, jer ništa ne mora da se pripremi."], ["Mana", "Oba kraja prođu ceo tekst: oko 2n provera za palindrom."]],
    frames({ s }) {
      const f = [], n = s.length, kept = keptOf(s), m = kept.length, first = tick();
      let reads = 0, fr = -1, bk = n;
      const snap = (o) => f.push({ reads, fr, bk, ...o });
      snap({ hl: ["let letters = s"], say: `${code("letters")} je samo opis: koji bajtovi, kako očišćeni. Još ništa nije pročitano. ${code("clone()")} pravi drugi takav opis, i on se čita otpozadi.` });
      let bad = -1;
      for (let k = 0; k < Math.ceil(m / 2); k++) {
        const a = kept[k], b = kept[m - 1 - k], skipA = a - fr - 1, skipB = bk - b - 1;
        reads += a - fr + bk - b; fr = a; bk = b;
        const x = low(s[a]), y = low(s[b]), same = x === y;
        snap({ cmp: same ? "active" : "compare", hl: ["letters.clone().eq(letters.rev())"], say: `${skipA || skipB ? `${skipA ? `Spreda ${code("filter")} preskače ${chars(skipA)}` : "Spreda nema šta da se preskoči"}, ${skipB ? `otpozadi ${chars(skipB)}` : "otpozadi ništa"}. ` : ""}Spreda je ${code(s[a])}, otpozadi ${code(s[b])}${/[A-Z]/.test(s[a] + s[b]) ? `; posle ${code("map")} to su ${code(x)} i ${code(y)}` : ""}. ${same ? (a === b ? "To je isti znak, srednji." : "Isti su.") : `Razlikuju se, pa ${code("eq")} staje.`}${first("lazy") && same ? " Svaki kraj pročita tačno onoliko koliko mu treba za sledeći element." : ""}` });
        if (!same) { bad = k; break; }
      }
      const ok = bad < 0;
      if (ok && m > 1) {
        const rest = m - Math.ceil(m / 2);
        reads = 2 * n;
        snap({ fr: n, bk: -1, rest: true, hl: ["letters.clone().eq(letters.rev())"], say: `Dva kraja su se srela, ali nijedan to ne zna. ${code("eq")} traži sledeći par sve dok jedan niz ne ostane bez elemenata. Prednji ide do kraja teksta, zadnji do početka, i usput još ${rest} ${plural(rest, "put", "puta", "puta")} uporede isti par. Svaki znak je tako pročitan i očišćen dvaput.` });
      }
      snap({ done: true, answer: ok, cmp: "compare", fr: ok ? n : fr, bk: ok ? -1 : bk, hl: ["letters.clone().eq(letters.rev())"], say: `Pročitano je ${reads} ${plural(reads, "bajt", "bajta", "bajtova")}, a tekst ih ima ${n}. Kopije nije bilo. ${verdict(ok)}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, done = (i) => i <= f.fr || i >= f.bk;
      const out = [counter(`pročitano bajtova: ${f.reads}`)];
      out.push(...row("c", [...s], ROW, (i) => (!f.rest && !(f.done && f.answer) && (i === f.fr || i === f.bk) ? f.cmp : f.done && f.answer ? (isAl(s[i]) ? "found" : "ghost") : done(i) ? (isAl(s[i]) ? "seen" : "ghost") : "idle")));
      if (!f.rest && !(f.done && f.answer) && f.fr >= 0 && f.fr < n && f.bk >= 0 && f.bk < n) {
        out.push(pointer("front", f.fr, n, ROW + 50, "spreda", f.cmp), pointer("back", f.bk, n, ROW + 50 + (f.fr === f.bk ? 30 : 0), "otpozadi", f.cmp));
        if (f.fr !== f.bk) out.push(pair(f.fr, f.bk, n, ROW - 4, f.cmp));
      }
      if (f.rest) out.push(label("lrest", ROW + 100, "prednji je stigao do kraja, zadnji do početka"));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Rešenje sa kopijom pravi niz samo da bi ga pročitalo spreda i otpozadi. Ali i sam opis ${code("s.bytes().filter(…).map(…)")} ume da se čita sa oba kraja, jer ${code("bytes()")} zna i gde je kraj teksta. Zato kopija nije potrebna: ${code("rev()")} na istom opisu daje isti niz, obrnut.</p>`],
      ["Kako izgleda jedan korak", `
        <p>${code("eq")} traži po jedan element od oba niza. Prednji ${code("filter")} čita bajtove od mesta gde je stao, dok ne naiđe na slovo ili cifru. Zadnji radi isto otpozadi. Dobijena dva bajta se očiste i uporede.</p>
        <p>To je isti posao kao kod ${concept("dva-pokazivaca", "dva pokazivača")}, samo što su pokazivači sakriveni u iteratorima, a preskakanje radi ${code("filter")}.</p>`],
      ["Zašto je tačno", `
        <p>${code("letters.clone()")} i ${code("letters")} opisuju isti niz očišćenih znakova. ${code("rev()")} daje taj niz obrnutim redom. Dakle ovo je isto pitanje kao u prvom rešenju, „da li je niz jednak obrnutom“, samo bez pravljenja niza.</p>`],
      ["Gde se troši višak", `
        <p>Iteratori se ne vide međusobno. Kad se prednji i zadnji sretnu na sredini, niko ne kaže „dosta“, pa ${code("eq")} nastavi dok jedan ne ostane prazan. Za palindrom to znači da oba prođu ceo tekst, i svaki bajt se proveri i očisti dvaput. To je oko 2n provera, prema n kod dva pokazivača.</p>
        <p>Kad se razlika pojavi rano, ovo ne smeta: staje se odmah, i nije pročitano ništa više nego kod dva pokazivača.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Najviše 2n provera bajta.</p>
        <p><b>Memorija, O(1).</b> Dva iteratora, svaki sa dva broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("rev()")} postoji samo za iteratore koji znaju da idu i otpozadi. ${code("filter")} i ${code("map")} to svojstvo zadržavaju, pa radi ceo lanac. Vidi ${concept("rev", "rev")}.</li>
        <li>${code("clone()")} na iteratoru kopira samo njegovo stanje, dva broja i zatvorenje, a ne tekst.</li>
        <li>Kad bi se umesto ${code("eq")} napisalo ${code("zip(…).take(m / 2)")}, trebalo bi znati m, a za to bi trebalo prebrojati, dakle još jedan prolaz.</li></ul>`],
    ],
  };

  // ---------- 3. dva pokazivača ----------
  const pointers = {
    id: "pokazivaci", tab: "3. Dva pokazivača", name: "Dva pokazivača", file: "two_pointers", title: "Krajevi idu jedan ka drugom", height: 200,
    time: "O(n)", space: "O(1)",
    lead: "Jedan indeks kreće sa početka, drugi sa kraja. Znak koji se ne računa se preskoči, a dva koja se računaju se uporede bez obzira na veličinu slova.",
    pro: "Svaki znak se pročita najviše jednom, i staje na prvoj razlici ili na sredini", con: "Svaki znak je jedan if čiji ishod procesor mora da pogodi",
    why: [["Prednost", "Najmanje čitanja od svih rešenja."], ["Mana", "Kada su znakovi koji se ne računaju razbacani, procesor često pogreši pri pogađanju grane."]],
    frames({ s }) {
      const f = [], n = s.length, first = tick();
      let l = 0, r = Math.max(0, n - 1), reads = 0, bad = false;
      const snap = (o) => f.push({ l, r, reads, ...o });
      snap({ hl: ["let (mut left, mut right) = (0, bytes.len().saturating_sub(1));"], say: `${code("left")} kreće od mesta 0, a ${code("right")} od mesta ${n - 1}. ${first("sat") ? `${code("saturating_sub")} čuva od pada kod praznog teksta, gde bi 0 − 1 bilo ispod nule.` : ""}` });
      while (l < r) {
        if (!isAl(s[l])) { const a = l; while (l < r && !isAl(s[l])) l++; reads += l - a; snap({ from: a, side: "l", hl: ["left += 1;"], say: `${l - a === 1 ? `${nameOf(s[a])} se ne računa` : `${chars(l - a)} zaredom se ne računa`}, pa ${code("left")} ide napred, na ${l}. ${first("one") ? "Pomera se samo ova strana; desna čeka svoj par." : ""}` }); continue; }
        if (!isAl(s[r])) { const a = r; while (l < r && !isAl(s[r])) r--; reads += a - r; snap({ from: a, side: "r", hl: ["right -= 1;"], say: `${a - r === 1 ? `${nameOf(s[a])} se ne računa` : `${chars(a - r)} zaredom se ne računa`}, pa ${code("right")} ide nazad, na ${r}.` }); continue; }
        reads += 2;
        if (low(s[l]) !== low(s[r])) { bad = true; snap({ cmp: "compare", hl: ["} else if !bytes[left].eq_ignore_ascii_case(&bytes[right]) {"], say: `${code(s[l])} i ${code(s[r])} se razlikuju i kad se veličina zanemari.` }); break; }
        snap({ cmp: "active", hl: ["} else if !bytes[left].eq_ignore_ascii_case(&bytes[right]) {", "(left, right) = (left + 1, right - 1);"], say: `${code(s[l])} i ${code(s[r])}: ${s[l] !== s[r] ? `${code("eq_ignore_ascii_case")} ih smatra istim, iako se razlikuju u veličini.` : "isti."} Obe strane idu korak ka sredini.` });
        l++; r--;
      }
      snap({ done: true, answer: !bad, cmp: "compare", hl: bad ? ["return false;"] : ["while left < right {", "true"], say: bad ? `${code("return false")} odmah. Pročitano je ${reads} od ${chars(n)}. ${verdict(false)}` : `${l === r ? `Ostao je jedan znak, na mestu ${l}, i on nema para.` : "Indeksi su se mimoišli."} Svaki par je proveren, a svaki znak pročitan najviše jednom. ${verdict(true)}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, out = [counter(`left = ${f.l}, right = ${f.r}`)];
      const active = !(f.done && !f.cmp) && !(f.done && f.answer);
      out.push(...row("c", [...s], ROW, (i) => (f.side === "l" && i >= f.from && i < f.l ? "ghost" : f.side === "r" && i <= f.from && i > f.r ? "ghost" : f.cmp && active && (i === f.l || i === f.r) ? f.cmp : f.done && f.answer ? (isAl(s[i]) ? "found" : "ghost") : i < f.l || i > f.r ? (isAl(s[i]) ? "seen" : "ghost") : "idle")));
      if (n && !(f.done && f.answer)) {
        out.push(pointer("left", Math.min(f.l, n - 1), n, ROW + 50, "left", f.cmp ?? "active"), pointer("right", Math.max(f.r, 0), n, ROW + 50 + (f.l === f.r ? 30 : 0), "right", f.cmp ?? "active"));
        if (f.cmp && f.l !== f.r) out.push(pair(f.l, f.r, n, ROW - 4, f.cmp));
      }
      out.push(label("reads", ROW + 116, `pročitano: ${f.reads} od ${n}`));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Palindrom se proverava od krajeva ka sredini, što je klasičan posao za ${concept("dva-pokazivaca", "dva pokazivača")}. Jedina novost je preskakanje: kad jedan pokazivač stoji na znaku koji se ne računa, samo on se pomeri, a drugi čeka.</p>`],
      ["Zašto se pomera samo jedna strana", `
        <p>Parovi se prave od znakova koji se računaju. Ako je levo zarez, a desno slovo, to slovo još nema svoj par. Kad bi se pomerile obe strane, desno slovo bi bilo preskočeno bez provere.</p>
        <p>U kodu se zato u jednom krugu petlje radi tačno jedna od četiri stvari: pomeri levi, pomeri desni, prijavi razliku, ili pomeri oba.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga važi: svi znakovi levo od ${code("left")} i desno od ${code("right")} su ili preskočeni, ili upareni sa ispravnim parom. Kada se indeksi sretnu, nije ostalo ništa neupareno osim možda srednjeg znaka, koji para nema.</p>`],
      ["Gde je stvarna cena", `
        <p>Svaki znak se pročita najviše jednom, manje nego u bilo kom drugom rešenju. Ipak, merenje pokazuje da ovo nije najbrže. Na svakom znaku procesor mora unapred da pogodi da li je znak slovo. Kada se razmaci i znakovi interpunkcije javljaju bez reda, pogađa pogrešno, i svaka greška košta desetak taktova. Sledeće rešenje taj if uklanja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> ${code("left")} samo raste, ${code("right")} samo opada, i staju kad se sretnu.</p>
        <p><b>Memorija, O(1).</b> Dva indeksa. Tekst se samo čita.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("eq_ignore_ascii_case")} poredi dva bajta kao da su oba mala slova. Vidi ${concept("to-ascii-lowercase-i-eq-ignore-ascii-case", "to_ascii_lowercase i eq_ignore_ascii_case")}.</li>
        <li>${code("bytes.len().saturating_sub(1)")}: dužina je ${code("usize")}, i 0 − 1 bi u razvojnoj verziji prekinulo program. Zadatak kaže da tekst nije prazan, ali ovo ne košta ništa.</li>
        <li>${code("(left, right) = (left + 1, right - 1);")} menja oba indeksa u jednom redu.</li></ul>`],
    ],
  };

  // ---------- 4. zbijanje u mestu ----------
  const compact = {
    id: "zbijanje", tab: "4. Zbijanje u mestu", name: "Zbijanje u mestu", file: "compact_in_place", best: true, technique: ["Two pointers", "In-place modification"], title: "Prepiši očišćeno na početak, bez ijednog if-a", height: 275,
    time: "O(n)", space: "O(1)",
    lead: "Tekst je dat po vrednosti, pa sme da se menja. Svaki bajt se kroz tabelu očisti i upiše na prvo slobodno mesto. Brojač se pomeri samo kad je upisano slovo ili cifra. Na kraju se porede dve polovine.",
    pro: "Nema grananja koje procesor mora da pogađa, pa je najbrže na svakom dugom tekstu", con: "Uvek pročita ceo tekst, i kad je razlika na prvom paru",
    why: [["Prednost", "Isti rad za svaki znak, bez pogađanja."], ["Mana", "Na kratkom tekstu sa ranom razlikom dva pokazivača stanu ranije."]],
    frames({ s }) {
      const f = [], n = s.length, bytes = [...s], first = tick();
      let kept = 0;
      const snap = (o) => f.push({ bytes: [...bytes], kept, ...o });
      snap({ hl: ["let mut bytes = s.into_bytes();"], say: `${code("into_bytes")} pretvara ${code("String")} u ${code("Vec<u8>")}, bez kopiranja: isti bafer, samo drugačiji tip. Funkcija ga je dobila na korišćenje, pa sme da ga menja.` });
      for (let read = 0; read < n; read++) {
        const c = s[read], clean = isAl(c) ? low(c) : "·", was = kept;
        bytes[was] = clean;
        if (isAl(c)) kept++;
        snap({ read, wrote: was, hl: ["let clean = CLEAN[usize::from(bytes[read])];", "bytes[kept] = clean;", "kept += usize::from(clean != 0);"], say: isAl(c) ? `${first("tab") ? `Tabela ${code("CLEAN")} za ${code(c)} daje ${code(low(c))}. ` : ""}${code(low(c))} se upisuje na mesto ${was}, i ${code("kept")} raste na ${kept}.${read > was && first("over") ? " Mesto levo od čitanja je već pročitano, pa upis ne kvari ništa što još treba." : ""}` : `${nameOf(c)} u tabeli daje nulu (na slici ·). ${first("zero") ? `I ona se upisuje, na mesto ${was}, ali ${code("kept")} ostaje ${kept}, pa će je sledeći upis prekriti. Upis i brojanje se rade za svaki znak isto, i nema if-a.` : `Upis na ${was}, ${code("kept")} ostaje ${kept}.`}` });
      }
      const m = kept, half = Math.floor(m / 2);
      snap({ read: n, split: true, hl: ["let (front, back) = bytes[..kept].split_at(kept / 2);"], say: `Prvih ${m} mesta su očišćen tekst. ${code("split_at")} ih deli na ${code("front")} od ${half} i ${code("back")} od ${m - half}${m % 2 ? `; srednji znak je prvi u ${code("back")} i neće biti upoređen` : ""}. Ostatak niza se više ne gleda.` });
      let bad = -1;
      for (let k = 0; k < half; k++) {
        const a = bytes[k], b = bytes[m - 1 - k];
        if (a !== b) { bad = k; snap({ read: n, split: true, k, cmp: "compare", hl: ["front.iter().eq(back.iter().rev().take(kept / 2))"], say: `${code(a)} i ${code(b)} se razlikuju.` }); break; }
        snap({ read: n, split: true, k, cmp: "active", hl: ["front.iter().eq(back.iter().rev().take(kept / 2))"], say: k === 0 ? `${code("front")} spreda, ${code("back")} otpozadi: ${code(a)} i ${code(b)}. ${code("take(kept / 2)")} ograničava poređenje na polovinu, pa se srednji znak preskače.` : `${code(a)} i ${code(b)}.` });
      }
      const ok = bad < 0;
      snap({ read: n, split: true, k: bad, cmp: "compare", done: true, answer: ok, hl: ["front.iter().eq(back.iter().rev().take(kept / 2))"], say: `${ok ? `${half ? `Svih ${half} ${plural(half, "par", "para", "parova")} je isto.` : "Nema nijednog para."}` : ""} Pročitano je svih ${chars(n)}, i nijedan nije tražio grananje. ${verdict(ok)}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = f.kept, half = Math.floor(m / 2);
      const out = [counter(f.split ? `kept = ${m}, polovine ${half} i ${m - half}` : `kept = ${f.kept}`)];
      out.push(label("lorig", ROW - 12, "ulaz"), ...row("c", [...s], ROW, (i) => (i === f.read ? (isAl(s[i]) ? "active" : "compare") : i < (f.read ?? 0) ? (isAl(s[i]) ? "seen" : "ghost") : "idle"), false));
      out.push(label("lbytes", LOW - 12, "bytes posle upisa"), ...row("b", f.bytes, LOW, (i) => {
        if (f.split) {
          if (i >= m) return "dim";
          if (f.done && f.answer) return "found";
          if (f.k != null && f.k >= 0 && (i === f.k || i === m - 1 - f.k)) return f.cmp;
          if (f.k != null && f.k >= 0 && (i < f.k || i > m - 1 - f.k)) return "seen";
          return m % 2 && i === half ? "ghost" : "idle";
        }
        return i === f.wrote ? (isAl(s[f.read]) ? "found" : "compare") : i < m ? "seen" : f.read != null && i <= f.read ? "dim" : "idle";
      }));
      if (f.read != null && f.read < n) out.push(pointer("read", f.read, n, ROW + 50, "read", isAl(s[f.read]) ? "active" : "compare"));
      out.push(pointer("kept", Math.min(m, n - 1), n, LOW + 50, f.split ? "kept" : "kept", "compare"));
      if (f.split && f.k != null && f.k >= 0 && f.k !== m - 1 - f.k) out.push(pair(f.k, m - 1 - f.k, n, LOW - 4, f.cmp));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Treće rešenje čita najmanje, a ipak nije najbrže. Razlog je u procesoru: on ne čeka da sazna da li je znak slovo, nego pogodi i radi dalje. Kad pogreši, baci započeti posao i krene ponovo. Kad se razmaci javljaju bez reda, pogrešan pogodak je čest.</p>
        <p>Ovo rešenje ne pita ništa. Za svaki znak uradi isto: pročita tabelu, upiše rezultat, i doda 0 ili 1 brojaču. Nema šta da se pogađa. To je ista zamisao kao na stranici ${concept("pretraga-bez-grananja", "Pretraga bez grananja")}.</p>`],
      ["Tabela umesto provere", `
        <p>${code("is_ascii_alphanumeric")} je tri poređenja opsega, a ${code("to_ascii_lowercase")} još jedno. Tabela ${code("CLEAN")} ima 256 mesta, po jedno za svaki bajt, i na svakom već piše rezultat oba koraka: malo slovo ili cifra, ili nula. Pravi se pri prevođenju, u ${code("const")} bloku, pa u programu ne košta ništa. To je ${concept("direktno-adresiranje", "direktno adresiranje")}: vrednost bajta je indeks.</p>
        <p>Nula je slobodna za znak „ne računa se“, jer bajt 0 se u ulazu nikad ne javlja.</p>`],
      ["Zašto upis ne kvari ulaz", `
        <p>Upis ide na mesto ${code("kept")}, a čita se sa mesta ${code("read")}. Važi ${code("kept ≤ read")}, jer ${code("kept")} raste najviše za jedan po pročitanom znaku. Dakle upisuje se samo na mesta koja su već pročitana. To je ista podela niza kao kod ${concept("izmena-u-mestu", "izmene u mestu")} i ${code("retain")}.</p>
        <p>Nula upisana za znak koji se ne računa stoji na mestu ${code("kept")}, a ${code("kept")} se ne pomera. Sledeći upis je prekrije, a ako ga nema, ona ostane iza granice i ne gleda se.</p>`],
      ["Zašto je tačno", `
        <p>Posle petlje, prvih ${code("kept")} bajtova su tačno očišćen tekst, istim redom. Provera palindroma je onda kao u prvom rešenju, samo do polovine: ${code("front")} se poredi sa obrnutim ${code("back")}, a ${code("take(kept / 2)")} izostavlja srednji znak kad je dužina neparna.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Tačno n upisa i najviše n/2 poređenja. Ranog izlaza u prvom delu nema: i kad su prvi i poslednji znak različiti, ceo tekst se zbije.</p>
        <p><b>Memorija, O(1).</b> Koristi se bafer koji je funkcija dobila. Tabela je u programu, a ne na stack-u ni na heap-u.</p>`],
      ["Kad ovo ne bi važilo", `
        <ul><li>Kad bi potpis bio ${code("s: &str")}, tekst ne bi smeo da se menja, pa bi zbijanje tražilo kopiju. Tada bi prvo rešenje sa tabelom bilo slično brzo, uz O(n) memorije.</li>
        <li>Kad je razlika obično na samom početku (na primer, većina ulaza nije palindrom), dva pokazivača pročitaju tek nekoliko znakova.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("const CLEAN: [u8; 256] = { … }")} izvršava se pri prevođenju. U ${code("const")} kodu nema ${code("for")} petlje, pa ide ${code("while")}. Metode ${code("is_ascii_alphanumeric")} i ${code("to_ascii_lowercase")} su ${code("const fn")}, pa smeju tu. Vidi ${concept("const", "const")}.</li>
        <li>${code("usize::from(clean != 0)")} pretvara ${code("bool")} u 0 ili 1 bez grananja.</li>
        <li>${code("split_at")} deli isečak na dva pogleda, bez kopiranja. Vidi ${concept("split-at", "split_at")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 125, title: "Valid Palindrome", difficulty: "Lako", url: "https://leetcode.com/problems/valid-palindrome/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: provera palindroma se u stvarnim programima ne sreće, a čišćenje teksta od znakova koji se ne računaju je jedan red sa filter",
      summary: "Proveri da li je tekst palindrom kad se zadrže samo slova i cifre, bez obzira na veličinu slova.",
      topics: ["Palindrome", "Strings"],
      techniques: ["Direct addressing", "Two pointers", "In-place modification", "Branchless search"],
      structures: ["String", "Vec"],
      rust: ["as_bytes", "const", "is_ascii_alphanumeric", "rev", "split_at", "to_ascii_lowercase and eq_ignore_ascii_case"],
    },
    input: {
      fields: [{ id: "s", label: "tekst", size: 34 }],
      presets: [
        { label: "Ana voli Milovana", values: { s: "Ana voli, Milovana!" } },
        { label: "LeetCode 1", values: { s: "A man, a plan, a canal: Panama" } },
        { label: "LeetCode 2", values: { s: "race a car" } },
        { label: "LeetCode 3", values: { s: " " } },
        { label: "Cifra nije slovo", values: { s: "0P" } },
        { label: "Udovica baci vodu", values: { s: "Udovica baci vodu." } },
        { label: "Razlika u sredini", values: { s: "Ana voli Milana." } },
        { label: "No 'x' in Nixon", values: { s: "No 'x' in Nixon" } },
        { label: "Samo znakovi", values: { s: ".,;: !?" } },
      ],
      parse(q) {
        const s = q.s;
        if (!s.length) throw new Error("tekst: zadatak traži bar jedan znak.");
        if (s.length > MAX) throw new Error(`tekst: za prikaz treba najviše ${MAX} znakova.`);
        if (!/^[\x20-\x7e]*$/.test(s)) throw new Error("tekst: dozvoljeni su samo ASCII znakovi koji se mogu ispisati (bez č, ć, š, ž, đ).");
        return { s };
      },
      random(rnd) {
        const pool = "aAbBcC01 ,.:!", n = 1 + Math.floor(rnd() * 18), s = [...Array(n)].map(() => pool[Math.floor(rnd() * pool.length)]);
        if (rnd() < 0.6) for (let i = 0; i < n / 2; i++) { const c = s[i]; s[n - 1 - i] = rnd() < 0.5 ? c.toUpperCase() : c; }
        return { s: s.join("") };
      },
      /** Nezavisno od scena: regularni izraz izbaci sve osim slova i cifara. */
      valid({ s }, ans) {
        const t = s.replace(/[^A-Za-z0-9]/g, "").toLowerCase();
        return ans === (t === [...t].reverse().join(""));
      },
    },
    scenes: [task, copy, ends, pointers, compact],
    compare: {
      nLabel: "broj znakova", race: [10, 100, 1000, 10000, 200000],
      layouts: [["sentence", "palindrom kao rečenica"], ["differ", "jedan par se razlikuje"], ["symbols", "većinom znakovi koji se ne računaju"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi tekst. Pravljenje teksta i oslobađanje ulaza se ne mere; kopija koju rešenje samo napravi se meri. U prvom rasporedu se oko petine znakova ne računa, i nalaze se na nasumičnim mestima. U drugom je to isti palindrom sa jednim pokvarenim parom na nasumičnom mestu, a u trećem se četiri od pet znakova ne računaju. Zadatak dozvoljava do 200.000 znakova.",
      verdictTitle: "Izabrano: zbijanje u mestu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, t = (v) => (v < 10000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const a = at("sentence", 200000), b = at("differ", 200000), c = at("symbols", 200000), names = { cleaned_copy: "očišćena kopija", both_ends: "niz sa dva kraja", two_pointers: "dva pokazivača" }, kinds = { sentence: "palindrom", differ: "jedan par se razlikuje", symbols: "većinom znakovi" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.compact_in_place * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.compact_in_place)} (${Math.round((1 - r[k] / r.compact_in_place) * 100)} %)`)));
        return `<p>Sva četiri rešenja su O(n), pa odlučuje merenje. Za najduži dozvoljen palindrom, 200.000 znakova, zbijanje u mestu traje ${t(a.compact_in_place)}, a dva pokazivača ${t(a.two_pointers)}: odnos ${x(a.two_pointers, a.compact_in_place)}. Zbijanje pročita sve, ali bez ijednog pogađanja grane, i to se isplati više nego čitanje dvostruko manje.</p>
        <ul><li><b>Zašto ne dva pokazivača:</b> najmanje čitanja, ali svaki znak je jedno pogađanje. Kad se par razlikuje negde u sredini, dva pokazivača pročitaju u proseku pola teksta, a zbijanje opet celo; za 200.000 znakova je ipak odnos ${x(b.two_pointers, b.compact_in_place)} u korist zbijanja.</li>
        <li><b>Zašto ne očišćena kopija:</b> isto čišćenje, ali sa grananjem u ${code("filter")}, i sa novom memorijom. Odnos je ${x(a.cleaned_copy, a.compact_in_place)} za palindrom i ${x(b.cleaned_copy, b.compact_in_place)} kad se par razlikuje, jer kopija nema ranog izlaza.</li>
        <li><b>Zašto ne niz sa dva kraja:</b> najkraći kod bez kopije, ali za palindrom pročita sve dvaput: odnos ${x(a.both_ends, a.compact_in_place)}. Kada se četiri od pet znakova ne računaju, ${x(c.both_ends, c.compact_in_place)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 3 % ovde: ${loses.join("; ")}. To su kratki tekstovi sa razlikom negde u sredini, gde rešenja sa ranim izlazom stanu pre kraja, a zbijanje mora da pročita sve. Razlika je desetine nanosekundi.` : "ni na jednoj merenoj veličini i rasporedu nije sporije od drugih za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Šta ko radi sa svakim znakom", `
          <table><thead><tr><th>rešenje</th><th>čitanja za palindrom</th><th>nova memorija</th><th>rani izlaz</th><th>grananje po znaku</th></tr></thead><tbody>
          <tr><td>očišćena kopija</td><td>n, pa m poređenja</td><td>m bajtova</td><td>samo u poređenju</td><td>da</td></tr>
          <tr><td>niz sa dva kraja</td><td>2n</td><td>nema</td><td>da</td><td>da</td></tr>
          <tr><td>dva pokazivača</td><td>n</td><td>nema</td><td>da</td><td>da</td></tr>
          <tr><td>zbijanje u mestu</td><td>n, pa m/2 poređenja</td><td>nema</td><td>samo u poređenju</td><td>ne</td></tr></tbody></table>
          <p>m je broj slova i cifara. Po broju čitanja bi trebalo da pobede dva pokazivača. Merenje kaže drugačije, jer na savremenom procesoru pogrešno pogođena grana košta više od nekoliko čitanja iz keša.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Tekst je moj (${code("String")}), i dug je:</b> zbijanje u mestu.</li>
          <li><b>Tekst je pozajmljen (${code("&str")}):</b> dva pokazivača, bez kopije. Tabela iz četvrtog rešenja može i tu da zameni ${code("is_ascii_alphanumeric")}.</li>
          <li><b>Većina ulaza nije palindrom, a razlika je blizu krajeva:</b> dva pokazivača, jer stanu posle nekoliko znakova.</li>
          <li><b>Važno je samo da bude kratko i jasno:</b> niz sa dva kraja, jedan izraz.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva pokazivača sa tabelom.</b> Isto treće rešenje, samo što ${code("CLEAN")} zamenjuje obe metode. U probnom merenju je bilo malo brže od običnih dva pokazivača, ali i dalje ima grananje po znaku, pa je zbijanje ostalo ispred. Nije posebna ideja, pa nema svoju scenu.</li>
          <li><b>Zbijanje bez tabele.</b> Isti kod sa ${code("is_ascii_alphanumeric")} i ${code("to_ascii_lowercase")} umesto tabele. U probi je bio sporiji od verzije sa tabelom, jer su to četiri poređenja po znaku umesto jednog čitanja.</li>
          <li><b>Obrnuta kopija.</b> ${code("clean.iter().rev().collect::<Vec<_>>() == clean")}: druga kopija, bez ikakve prednosti.</li>
          <li><b>Rekurzija sa krajeva.</b> Isto što i dva pokazivača, ali sa do 200.000 poziva, što prepuni stack.</li>
          <li><b>Rad nad ${code("char")}.</b> ${code("chars()")} i ${code("char::to_lowercase")} su potrebni samo za tekst van ASCII, a zadatak to isključuje. Vidi ${concept("as-bytes", "as_bytes")}.</li></ul>`],
      ],
    },
  });
})();
