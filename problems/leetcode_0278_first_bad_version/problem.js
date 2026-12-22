// First Bad Version: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
// Na LeetCode-u pitanje `isBadVersion` daje sajt; ovde stiže kao zatvorenje.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const checks = (n) => `${n} ${plural(n, "provera", "provere", "provera")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 20;
  /** ⌈log₂ n⌉ bez decimalnih brojeva. */
  const halvings = (n) => { let k = 0; while (2 ** k < n) k++; return k; };

  // ---------- crtanje ----------
  const P = 36, C = 33, Y = 72, H = 270;
  const X = (v, n) => (W - n * P) / 2 + (v - 1) * P + 1;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18, ...o });
  /**
   * Verzije u redu. f.asked su pitane verzije, sa odgovorom ispod polja; f.lo i f.hi je opseg u kom je
   * granica, a sve van njega je zaključeno bez pitanja; f.now je verzija koja se upravo proverava.
   */
  function draw(f, { n, bad }) {
    const m = [label("cn", 24, 28, f.count == null ? `verzija: ${n}` : `provera: ${f.count}`, { size: 15 })];
    for (const v of range(n).map((i) => i + 1)) {
      const known = f.open || (f.lo != null && (v < f.lo || v >= f.hi)), broken = v >= bad;
      const state = f.done && v === bad ? "found" : v === f.now ? "active" : known ? (broken ? "compare" : "seen") : "idle";
      m.push(mark.cell("v" + v, X(v, n), Y, C, C, v, { size: 15, state, sub: f.asked?.includes(v) ? (broken ? "da" : "ne") : "" }));
    }
    if (f.lo != null && !f.done) {
      m.push(mark.cell("span", X(f.lo, n), 142, (f.hi - f.lo) * P + C, 10, "", { state: "active" }));
      m.push(center("sp", 180, f.lo === f.hi ? `ostaje samo verzija ${f.lo}` : `granica je između ${f.lo} i ${f.hi}`, { size: 16 }));
    }
    if (f.text) m.push(center("tx", 214, f.text, { size: 17 }));
    if (f.small) m.push(label("sm", W / 2, 244, f.small, { anchor: "middle" }));
    return m;
  }
  const session = (bad) => { const s = { asked: [], ask: (v) => { s.asked = [...s.asked, v]; return v >= bad; }, shot: (o) => ({ asked: s.asked, count: s.asked.length, ...o }) }; return s; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedna granica, i pitanje koje košta", height: H,
    lead: "Verzije su 1, 2, …, n. Od jedne nadalje su <b>sve neispravne</b>, jer svaka nastaje od prethodne. Funkcija <code>isBadVersion(v)</code> kaže da li je v neispravna. Nađi prvu takvu, uz što manje poziva.",
    frames({ n, bad }) {
      const f = [], m = 1 + Math.floor((n - 1) / 2), broken = m >= bad;
      f.push({ say: `Broj verzija je ${n}. Poslednja je sigurno neispravna, a ne zna se od koje je pokvareno.` });
      f.push({ open: true, say: `Kad bi se sve videlo, slika bi uvek izgledala ovako: ${bad > 1 ? "prvo ispravne, pa" : "ovde su"} neispravne do kraja. Nema povratka na ispravnu. Traži se samo <b>mesto na kom se odgovor menja</b>.` });
      f.push({ asked: [m], now: m, lo: broken ? 1 : m + 1, hi: broken ? m : n, text: `isBadVersion(${m}) = ${broken ? "da" : "ne"}`, say: `<b>Ključ:</b> jedna provera govori o mnogo verzija. ${broken ? `Verzija ${m} je neispravna, pa su takve i sve posle nje. Prva neispravna je ${m} ili neka pre nje.` : `Verzija ${m} je ispravna, pa su ispravne i sve pre nje. Prva neispravna je tek posle ${m}.`}` });
      f.push({ trap: true, say: "<b>Zamka je u računu.</b> n sme da bude i preko dve milijarde. Kad se sredina računa kao (low + high) / 2, zbir ne stane u 32 bita i postane negativan. Razlika high − low uvek staje." });
      f.push({ open: true, done: true, answer: bad, text: `prva neispravna: ${bad}`, small: `najviše provera: redom ${n - 1 || "0"}, polovljenjem ${halvings(n)}`, say: `Odgovor je <b>${bad}</b>. Ko gde pita, i koliko puta, razlikuje rešenja koja slede.` });
      return f;
    },
    draw(f, input) {
      if (!f.trap) return draw(f, input);
      const rows = [["low", "1.063.376.696"], ["high", "2.126.753.390"], ["low + high", "3.190.130.086"], ["najviše što staje u i32", "2.147.483.647"]];
      const m = rows.flatMap(([a, b], i) => [label("ta" + i, 360, 60 + i * 30, a, { anchor: "end", size: 15 }), mark.text("tb" + i, 560, 60 + i * 30, b, { anchor: "end", cls: "strong", size: 17 })]);
      return [...m, mark.cell("w", 90, 180, 280, 44, "−552.418.605", { size: 18, state: "compare" }), mark.cell("g", 390, 180, 280, 44, "1.595.065.043", { size: 18, state: "found" }),
        label("wl", 230, 246, "(low + high) / 2, u 32 bita", { anchor: "middle" }), label("gl", 530, 246, "low + (high − low) / 2", { anchor: "middle" })];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Niz odgovora na pitanje „da li je neispravna“ izgleda kao ne, ne, ne, da, da. Jednom se promeni, i više se ne vraća. Treba naći prvo „da“. Zadatak garantuje da postoji bar jedno.</p>`],
      ["Ovo je svakodnevni posao", `
        <p>Test je prošle nedelje prolazio, a danas ne prolazi, i između je dvesta izmena. Prevođenje i test traju deset minuta. Redom bi to moglo da traje i duže od jednog dana, a polovljenjem najviše osam provera, oko 80 minuta. Komanda <code>git bisect</code> radi baš to: predloži izmenu, sačeka odgovor, i prepolovi ostatak.</p>`],
      ["Cena je broj poziva", `
        <p>Sve ostalo u rešenju je nekoliko sabiranja. Zato se uz svako rešenje broji koliko je puta pozvana provera. Vreme u nanosekundama je važno samo dok je provera lažna, kao u merenju.</p>`],
      ["Zamka sa zbirom", `
        <p>Brojevi na slici su iz drugog kruga pretrage za n = 2.126.753.390. Prava sredina je 1.595.065.043. U Rustu zbir <code>low + high</code> u razvojnoj verziji prekine program, a u optimizovanoj se tiho prelije u negativan broj, i pretraga tada pita za verziju koja ne postoji. Ista greška je godinama stajala i u poznatim bibliotekama.</p>`],
      ["Potpis u Rustu", `
        <p>Na LeetCode-u proveru daje sajt, kao metodu: <code>self.isBadVersion(v)</code>. Ovde stiže kao ${concept("impl-fn", "zatvorenje")}, da rešenje može da se testira:</p>
        <pre>pub fn first_bad_version(
    n: i32,
    is_bad_version: impl Fn(i32) -&gt; bool,
) -&gt; i32</pre>
        <p>Za slanje na LeetCode treba izbaciti drugi parametar, dodati <code>&amp;self</code>, i pozive pisati kao <code>self.isBadVersion(…)</code>.</p>`],
    ],
  };

  // ---------- 1. redom ----------
  const linear = {
    id: "redom", tab: "1. Redom", name: "Redom", file: "linear_scan", technique: ["Brute force"], title: "Verzija po verzija, do prve neispravne", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Proverava se 1, pa 2, i tako redom. Prva neispravna na koju se naiđe je odgovor.",
    pro: "Kad je greška u prvih nekoliko verzija, retko šta je brže; ne pretpostavlja ni da greška ostaje zauvek", con: "Za dve milijarde verzija može da traži dve milijarde poziva",
    why: [["Prednost", "Jedino ovde odgovor ostaje tačan i kad se greška negde usput popravi, pa vrati."], ["Mana", "Svaki odgovor „ne“ isključi samo jednu verziju."]],
    frames({ n, bad }) {
      const s = session(bad), f = [s.shot({ lo: 1, hi: n, hl: ["for version in 1..n {"], say: `Kreće se od verzije 1. Poslednju, ${n}, ne treba ni pitati: ako su sve pre nje ispravne, ona mora da bude neispravna.` })];
      for (let v = 1; v < n; v++) {
        const broken = s.ask(v);
        f.push(s.shot({ now: v, lo: broken ? v : v + 1, hi: broken ? v : n, text: `is_bad_version(${v}) = ${broken ? "da" : "ne"}`, hl: broken ? ["return version;"] : ["if is_bad_version(version) {"], say: broken ? `Verzija ${v} je neispravna, a sve pre nje su proverene i ispravne. Ona je prva.` : v === 1 ? `Verzija 1 je ispravna. O ostalima to ne govori ništa, pa se ide na sledeću.` : v === 2 ? "I druga je ispravna. Svaka provera isključi po jednu verziju." : `Verzija ${v} je ispravna.` }));
        if (broken) break;
      }
      f.push(s.shot({ done: true, open: true, answer: bad, text: `prva neispravna: ${bad}`, hl: bad === n ? ["    n"] : ["return version;"], say: `Odgovor je <b>${bad}</b>, posle ${checks(s.asked.length)}.${n > 3 ? ` Polovljenju ih za ovoliko verzija treba najviše ${halvings(n)}.` : ""}` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Najkraći mogući postupak, i mera za ostale. Staje čim naiđe na „da“, pa mu cena zavisi od mesta greške, a ne od broja verzija.</p>`],
      ["Zašto je tačno", `
        <p>Do odgovora se stigne tek kad su sve ranije verzije proverene. Zato je nađena sigurno prva. Ako petlja prođe do kraja bez ijednog „da“, preostaje n, a zadatak garantuje da bar jedna neispravna postoji.</p>`],
      ["Šta se ne koristi", `
        <p>Da greška, kad jednom nastane, ostaje. Odgovor „ne“ za verziju 1.000 odmah govori i o prvih 999, a ovo rešenje je do nje došlo tek pošto ih je sve proverilo.</p>`],
      ["Kad je baš to prednost", `
        <p>Ako greška <b>ne</b> ostaje zauvek (nestane u verziji 40, pa se vrati u 60), polovljenje nađe neku od granica, ali ne mora prvu. Redom se nađe prva. Zato je pre polovljenja važno pitanje: da li je sve posle neispravne zaista neispravno?</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: najviše n − 1 provera. Najveće n je 2.147.483.647, i sa jednom nanosekundom po proveri to je preko dve sekunde. Sa stvarnom proverom nije izvodljivo. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>1..n</code> ne uključuje n, pa se poslednja verzija ne pita.</li>
        <li>I <code>1..=n</code> bi bilo bezbedno za najveći <code>i32</code>. Ručni brojač, koji se posle poslednjeg kruga poveća za jedan, ne bi.</li></ul>`],
    ],
  };

  // ---------- 2. polovljenje ----------
  const halving = {
    id: "polovljenje", tab: "2. Polovljenje", name: "Polovljenje", file: "binary_search", best: true, technique: ["Binary search"], title: "Pitaj sredinu, pa odbaci pola", height: H,
    time: "O(log n)", space: "O(1)",
    lead: "Pamti se opseg u kom je granica. Provera sredine odbaci ili sve do nje, uključujući i nju, ili sve posle nje. Sredina se računa preko razlike, da ne bi došlo do prekoračenja.",
    pro: "Najviše 31 provera za svako dozvoljeno n, ma gde bila greška", con: "Kad je greška među prvim verzijama, skokovi stignu do nje sa mnogo manje provera",
    why: [["Zašto je izabrano", "Najmanji broj provera u najgorem slučaju: od n mogućih odgovora jedno „da“ ili „ne“ može da odbaci najviše polovinu."], ["Ključ", "Neispravna sredina ostaje u opsegu, jer može baš ona da bude prva."]],
    frames({ n, bad }) {
      const s = session(bad), f = []; let lo = 1, hi = n, toldBad = false, toldGood = false;
      f.push(s.shot({ lo, hi, hl: ["let (mut low, mut high) = (1, n);"], say: `Prva neispravna je negde od 1 do ${n}. Ta rečenica, „granica je između low i high, sa oba kraja“, važiće posle svakog kruga.` }));
      while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2), from = [lo, hi], broken = s.ask(mid);
        if (broken) hi = mid; else lo = mid + 1;
        f.push(s.shot({ now: mid, lo, hi, text: `is_bad_version(${mid}) = ${broken ? "da" : "ne"}`, small: `sredina: ${from[0]} + (${from[1]} − ${from[0]}) / 2 = ${mid}`, hl: ["let middle = low + (high - low) / 2;", broken ? "high = middle;" : "low = middle + 1;"],
          say: broken ? `Verzija ${mid} je neispravna, pa su takve i sve posle nje.${toldBad ? "" : ` Ali <b>${mid} ostaje u opsegu</b>: možda je baš ona prva.`} ${lo === hi ? `Ostala je samo ${lo}.` : `Ostaje ${lo}–${hi}.`}` : `Verzija ${mid} je ispravna, pa su takve i sve pre nje.${toldGood ? "" : ` Ona sigurno nije odgovor, pa opseg počinje od <b>${mid + 1}</b>. Bez tog „+ 1“ petlja sa dve preostale verzije nikad ne bi stala.`} ${lo === hi ? `Ostala je samo ${lo}.` : `Ostaje ${lo}–${hi}.`}` }));
        if (broken) toldBad = true; else toldGood = true;
      }
      const sure = s.asked.includes(bad);
      f.push(s.shot({ done: true, open: true, answer: bad, text: `prva neispravna: ${bad}`, hl: ["while low < high {"], say: `Opseg ima jednu verziju, i to je odgovor: <b>${bad}</b>, posle ${checks(s.asked.length)}. ${sure ? "Ona je usput i proverena, pa nema potrebe pitati ponovo." : n === 1 ? "Jedina verzija mora da bude neispravna, pa nije bilo šta da se pita." : "Nju niko nije ni pitao: sve pre nje su ispravne, a zadatak garantuje da neispravna postoji."}` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>${concept("binarna-pretraga", "Binarna pretraga")} se obično uči na uređenom nizu brojeva. Ovde niza nema. Dovoljno je da odgovor na pitanje jednom pređe sa „ne“ na „da“. Opšti oblik, sa nizom, prikazan je u celini algoritama: <a href="../../algorithms/binary_search/index.html">Binary search</a>.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga važi: sve pre <code>low</code> je ispravno, a <code>high</code> i sve posle njega je neispravno.</p>
        <ul><li>Na početku važi: pre 1 nema ničega, a n je neispravna po uslovu zadatka.</li>
        <li>Neispravna sredina sme da postane novi <code>high</code>, jer je za nju to baš provereno.</li>
        <li>Ispravna sredina i sve pre nje ispadaju, pa <code>low</code> ide iza nje.</li></ul>
        <p>Kad se <code>low</code> i <code>high</code> sretnu, verzija je neispravna, a sve pre nje su ispravne.</p>`],
      ["Zašto petlja uvek stane", `
        <p>Sredina je zaokružena naniže, pa je za <code>low &lt; high</code> uvek manja od <code>high</code>. Zato <code>high = middle</code> smanji opseg, a <code>low = middle + 1</code> ga smanji sigurno. Kombinacija <code>low = middle</code> sa istom sredinom bi se na opsegu od dve verzije vrtela zauvek.</p>`],
      ["Prekoračenje", `
        <p><code>(low + high) / 2</code> je u matematici isto, a u 32 bita nije: zbir dva broja preko milijarde može da pređe 2.147.483.647. <code>high - low</code> nikad ne pređe n, a zbir <code>low</code> i polovine razlike nikad ne pređe <code>high</code>. Prekoračenja zato nema ni u jednom međukoraku.</p>
        <p>Rust ima i gotovu metodu, <code>low.midpoint(high)</code>. Za <code>i32</code> je novijeg datuma, pa na starijem prevodiocu ne radi. Rešenja na ovoj stranici je ne koriste, a test proverava da daje isti broj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: najviše ⌈log₂ n⌉ provera. Za 1.000 verzija 10, za milion 20, a za najveće n 31. <b>Memorija, O(1).</b></p>`],
      ["Kad se može pitati više verzija odjednom", `
        <p>Ako postoje tri mašine za testiranje, opseg se podeli na četiri dela i proveravaju se tri tačke istovremeno. Posle svakog kruga ostaje četvrtina, pa je krugova upola manje, iako je provera ukupno više. To je korisno kad je važno <b>čekanje</b>, a ne utrošen rad.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("partition-point", "partition_point")} radi isto, ali samo nad isečkom. Za opseg brojeva bez niza u standardnoj biblioteci nema gotove funkcije, pa se petlja piše ručno.</li>
        <li><code>is_bad_version</code> je <code>impl Fn</code>, pa prevodilac napravi posebnu verziju pretrage za svaku proveru, bez posrednog poziva.</li></ul>`],
    ],
  };

  // ---------- 3. skokovi ----------
  const jumps = {
    id: "skokovi", tab: "3. Skokovi", name: "Skokovi, pa polovljenje", file: "exponential_search", technique: ["Exponential search", "Binary search"], title: "Verzije 1, 2, 4, 8, pa polovljenje poslednjeg skoka", height: H,
    time: "O(log n)", space: "O(1)",
    lead: "Prvo se skače: 1, 2, 4, 8, dok se ne naiđe na neispravnu. Granica je tada u poslednjem skoku, i samo on se polovi. Broj provera zavisi od toga <b>gde</b> je greška, a ne od toga koliko verzija ima.",
    pro: "Nekoliko provera kad je greška rano, i radi i kad se n ne zna", con: "Kad je greška daleko, skoro dvostruko više provera nego kod polovljenja",
    why: [["Prednost", "Okrenuto unazad, od poslednje verzije, dobro je za greške koje su verovatno nove."], ["Mana", "Kad je greška bilo gde, od sto verzija naviše je u merenju sporije od polovljenja, i po broju provera i po vremenu."]],
    frames({ n, bad }) {
      const s = session(bad), f = []; let lo = 1, hi = 1, reach = n, first = true;
      const shot = (o) => s.shot({ lo, hi: reach, ...o });
      f.push(shot({ hl: ["let (mut low, mut high) = (1, 1);"], say: `Pretpostavka je da je greška blizu početka. Zato se ne kreće od sredine, nego od verzije 1.` }));
      let hit = false;
      while (hi < n) {
        const at = hi, broken = s.ask(at);
        if (broken) { reach = at; hit = true; f.push(shot({ now: at, text: `is_bad_version(${at}) = da`, hl: ["while high < n && !is_bad_version(high) {"], say: `Verzija ${at} je neispravna, i skakanje staje. ${lo === at ? "Pre nje nema nijedne nepoznate." : `Poslednja ispravna proverena je ${lo - 1}, pa je granica od ${lo} do ${at}.`}` })); break; }
        lo = at + 1; hi = Math.min(at * 2, n);
        f.push(shot({ now: at, text: `is_bad_version(${at}) = ne`, small: `sledeći skok: ${at * 2 > n ? `${at * 2} je preko kraja, pa ${n}` : hi}`, hl: ["low = high + 1;", "high = high.saturating_mul(2).min(n);"], say: first ? `Verzija ${at} je ispravna. Sledeća provera je na dvostruko većem broju. Skokovi rastu, pa se i daleka greška brzo dostigne.` : `Verzija ${at} je ispravna, a sa njom i sve pre nje.${hi === n ? ` Sledeći skok stiže do kraja, a za ${n} se ne pita: bar jedna je neispravna, pa je ona sigurno takva.` : ""}` }));
        first = false;
      }
      let told = false;
      while (lo < reach) {
        const mid = lo + Math.floor((reach - lo) / 2), broken = s.ask(mid);
        if (broken) reach = mid; else lo = mid + 1;
        f.push(shot({ now: mid, text: `is_bad_version(${mid}) = ${broken ? "da" : "ne"}`, hl: ["let middle = low + (high - low) / 2;", broken ? "high = middle;" : "low = middle + 1;"], say: `${told ? "" : "Dalje je isto kao u prethodnom rešenju, ali na manjem opsegu. "}Verzija ${mid} je ${broken ? "neispravna, pa je gornja granica sada ona" : `ispravna, pa se kreće od ${mid + 1}`}.` }));
        told = true;
      }
      f.push(s.shot({ done: true, open: true, answer: bad, text: `prva neispravna: ${bad}`, hl: ["while low < high {"], say: `Odgovor je <b>${bad}</b>, posle ${checks(s.asked.length)}.${hit || n === 1 ? "" : " Skokovi su stigli do kraja, pa ništa nisu uštedeli."}${n > 3 ? ` Za ovoliko verzija polovljenje nikad ne pita više od ${halvings(n)} puta.` : ""}` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Polovljenje prvo pita sredinu. Od milijardu verzija to je verzija 500.000.000, i kad je greška u trećoj. ${concept("eksponencijalna-pretraga", "Eksponencijalna pretraga")} prvo utvrdi red veličine odgovora, pa polovi samo tamo.</p>`],
      ["Zašto je tačno", `
        <p>Dok skokovi traju, sve do poslednje proverene verzije je ispravno, i zato <code>low</code> stoji odmah iza nje. Kad petlja stane, <code>high</code> je neispravna: ili je to baš provereno, ili je <code>high</code> jednako n, a n je neispravna po uslovu. Od tog trenutka važi ista rečenica kao kod polovljenja.</p>`],
      ["Koliko provera", `
        <p>Ako je prva neispravna verzija k, skokova ima oko log₂ k, a poslednji skok nije duži od k, pa je i polovljenja toliko. Ukupno je to <b>oko 2 · log₂ k</b>. Za k = 1 dovoljna je jedna provera, za k = 1.000 dvadeset. Najviše ih je 61, a polovljenju za isto n treba najviše 31.</p>
        <p>Uz milion verzija skokovi pitaju manje samo kad je greška otprilike među prvih hiljadu.</p>`],
      ["Zašto je unazad korisnije", `
        <p>U stvarnom projektu greška je češće nova nego stara. Tada se skače od kraja: poslednja verzija, dve pre nje, četiri, osam. To je isti postupak, samo se broji udaljenost od n. Zadatak ne kaže ništa o tome gde je greška, pa ovde nema šta da se iskoristi.</p>`],
      ["Prekoračenje na drugom mestu", `
        <p>Polovljenje ovde računa bezbedno, ali udvostručavanje ne mora. Od 2<sup>30</sup> dvostruko više ne staje u <code>i32</code>. <code>${concept("saturating-mul", "saturating_mul")}</code> tada vrati najveći mogući broj, a <code>min(n)</code> ga svede na n.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b> u najgorem slučaju, tačnije O(log k). <b>Memorija, O(1).</b></p>`],
    ],
  };

  LC.start({
    strict: true,
    number: 278, title: "First Bad Version", difficulty: "Lako", url: "https://leetcode.com/problems/first-bad-version/",
    meta: {
      date: "2026-12-22",
      card: "prva-promena-odgovora",
      summary: "Od koje verzije su sve neispravne, uz što manje provera; sredina bez prekoračenja.",
      topics: ["Binary search"],
      techniques: ["Binary search", "Brute force", "Exponential search"],
      structures: ["Array"],
      rust: ["impl Fn", "saturating_mul"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }, { id: "bad", label: "prva neispravna", size: 4 }],
      presets: [
        { label: "Osamnaest verzija", values: { n: "18", bad: "11" } },
        { label: "LeetCode 1", values: { n: "5", bad: "4" } },
        { label: "LeetCode 2", values: { n: "1", bad: "1" } },
        { label: "Greška rano: skokovi pobeđuju", values: { n: "20", bad: "2" } },
        { label: "Neispravna je samo poslednja", values: { n: "16", bad: "16" } },
        { label: "Sve su neispravne", values: { n: "9", bad: "1" } },
      ],
      parse(v) {
        const [n, bad] = [v.n, v.bad].map((t) => (/^\s*\d+\s*$/.test(t) ? Number(t) : NaN));
        if (!(n >= 1 && n <= MAX_N)) throw new Error(`n: za prikaz ceo broj od 1 do ${MAX_N}.`);
        if (!(bad >= 1 && bad <= n)) throw new Error("prva neispravna: ceo broj od 1 do n.");
        return { n, bad };
      },
      random(rnd) { const n = 1 + Math.floor(rnd() * MAX_N); return { n, bad: 1 + Math.floor(rnd() * n) }; },
      valid: ({ n, bad }, ans) => ans === range(n).map((i) => i + 1).find((v) => v >= bad),
    },
    scenes: [task, linear, halving, jumps],
    compare: {
      nLabel: "broj verzija",
      layouts: [["anywhere", "greška bilo gde"], ["early", "greška među prvih osam"], ["costly", "skupa provera"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv ima drugo mesto greške. U prva dva rasporeda je provera jedno poređenje, a u trećem namerno traje mnogo duže. Prelaz redom nije meren za više od 100.000 verzija, odnosno 1.000 kad je provera skupa.",
      verdictTitle: "Izabrano: polovljenje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), r1 = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), x = (a, b) => r1(a / b);
        const t = (v) => (v < 1e3 ? `${r1(v)} ns` : v < 1e6 ? `${r1(v / 1e3)} µs` : `${r1(v / 1e6)} ms`);
        const M = 1e6, a = at("anywhere", M), e = at("early", M), c = at("costly", M), k = at("anywhere", 1000), kc = at("costly", 1000), names = { linear_scan: "redom", exponential_search: "skokovi" }, kinds = { anywhere: "greška bilo gde", early: "greška rano", costly: "skupa provera" };
        const loses = Object.keys(kinds).filter((l) => l !== "early").flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] != null && r[s] < r.binary_search * 0.97).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[s])} prema ${t(r.binary_search)}`)));
        const row = (s, name) => `<tr><td>${name}</td><td>${k["calls_" + s] == null ? "" : r1(k["calls_" + s])}</td><td>${a["calls_" + s] == null ? "nije mereno" : r1(a["calls_" + s])}</td><td>${r1(e["calls_" + s])}</td></tr>`;
        return `<p>Prosečan broj provera, prema mestu greške:</p>
        <table><thead><tr><th>rešenje</th><th>1.000 verzija, bilo gde</th><th>milion, bilo gde</th><th>milion, među prvih osam</th></tr></thead><tbody>${row("linear_scan", "redom")}${row("binary_search", "polovljenje")}${row("exponential_search", "skokovi")}</tbody></table>
        <ul><li><b>Zašto ne redom:</b> za 1.000 verzija je sa skupom proverom ${x(kc.linear_scan, kc.binary_search)} puta sporije, i razlika raste sa brojem verzija.</li>
        <li><b>Zašto ne skokovi:</b> kad se ne zna gde je greška, za milion verzija postave ${x(a.calls_exponential_search, a.calls_binary_search)} puta više provera. Sa skupom proverom je toliko i vreme: ${t(c.exponential_search)} prema ${t(c.binary_search)}.</li>
        <li><b>Gde izabrano gubi:</b> kad je greška među prvim verzijama. Za milion verzija tada postavi ${r1(e.calls_binary_search)} provera, prema ${r1(e.calls_exponential_search)} kod skokova, i traje ${t(e.binary_search)} prema ${t(e.exponential_search)}. ${loses.length ? `Gubi i ovde: ${loses.join("; ")}.` : "Kad je greška bilo gde, ne gubi ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Koliko jedna provera isključi", `
          <table><thead><tr><th>rešenje</th><th>odgovor „ne“ isključi</th><th>najviše provera</th><th>za najveće n</th></tr></thead><tbody>
          <tr><td>redom</td><td>jednu verziju</td><td>n − 1</td><td>2.147.483.646</td></tr>
          <tr><td>polovljenje</td><td>polovinu preostalih</td><td>⌈log₂ n⌉</td><td>31</td></tr>
          <tr><td>skokovi</td><td>onoliko koliko je već isključeno</td><td>oko 2 · log₂ k</td><td>61</td></tr></tbody></table>
          <p>Bolje od polovljenja u najgorem slučaju ne može nijedan postupak sa pitanjima „da ili ne“: n mogućih odgovora traži bar log₂ n takvih pitanja.</p>`],
        ["Gde se ovo sreće", `
          <ul><li><b>Izmena koja je pokvarila program</b>: <code>git bisect run test.sh</code> polovi istoriju i sam pokreće proveru.</li>
          <li><b>Najmanji dovoljan resurs</b>: koliko memorije je najmanje potrebno da obrada prođe, ili koliko radnika da se stigne do roka. Ako prolazi sa osam, prolazi i sa devet.</li>
          <li><b>Zapis koji ruši uvoz</b>: datoteka od milion redova pada, a ne zna se zbog kog reda. Polovi se dužina početka koji se uvozi.</li></ul>
          <p>Kad provera ponekad pogreši (test koji nekad padne bez razloga), jedan pogrešan odgovor odvede pretragu u pogrešnu polovinu, i ona to ne primeti. Tada svaku proveru treba ponoviti nekoliko puta, ili na kraju proveriti obe strane nađene granice.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Bit po bit</b>: od najvećeg stepena dvojke naniže, dodaj ga ako je i tada verzija ispravna. To je polovljenje bez ijedne sredine, sa istim brojem provera.</li>
          <li><b>Sredina u širem tipu</b>: <code>(low as i64 + high as i64) / 2</code>. Tačno je, ali razlika u istom tipu je kraća.</li>
          <li><b>Rekurzija</b>: isti koraci, uz okvir na stack-u za svaki krug.</li></ul>`],
      ],
    },
  });
})();
