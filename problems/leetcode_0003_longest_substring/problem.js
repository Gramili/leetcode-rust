// Longest Substring Without Repeating Characters: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const S = 56, GAP = 10, Y = 96;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const show = (c) => (c === " " ? "␣" : c);
  const ch = (c) => `<code>${esc(show(c))}</code>`;
  const str = (s) => `<code>${esc([...s].map(show).join("")) || "prazno"}</code>`;
  const LONGEST = (s) => {
    let best = [0, 0];
    for (let from = 0; from < s.length; from++) {
      let to = from;
      while (to < s.length && !s.slice(from, to).includes(s[to])) to++;
      if (to - from > best[1]) best = [from, to - from];
    }
    return best;
  };
  const part = (s, [from, len]) => s.slice(from, from + len);
  const EMPTY = "Tekst je prazan, pa petlja nema nijedan krug. Najduža podniska je prazna i rezultat je 0. Nikakva posebna provera na početku nije potrebna.";

  // ---------- zajedničko crtanje ----------
  const counter = (text) => mark.text("count", 24, 30, text, { cls: "label", size: 15 });
  const bestMark = (s, best) => mark.text("best", W - 24, 30, best[1] ? `najduže do sada: ${best[1]}` : "najduže do sada: 0", { anchor: "end", cls: "strong", size: 16 });

  /** Tekst kao red polja. Prozor [l, r] je okvir iza polja; state(i) daje stanje polja. */
  function row(s, f, state) {
    const n = s.length, m = [];
    if (!n) return [mark.text("empty", W / 2, Y + 34, "prazan tekst", { anchor: "middle", cls: "label", size: 18 })];
    if (f.l != null && f.r >= f.l) m.push(mark.cell("window", left(f.l, n) - 4, Y - 4, (f.r - f.l + 1) * (S + GAP) - GAP + 8, S + 8, "", { state: f.answer != null ? "found" : "active" }));
    [...s].forEach((c, i) => m.push(mark.cell("c" + i, left(i, n), Y, S, S, show(c), { sub: i, size: 22, state: state(i) })));
    return m;
  }
  /** Oznake iznad polja; L je uz levu ivicu, a R uz desnu, da se ne preklope kad su na istom polju. */
  const ends = (s, f) => (!s.length ? [] : [
    ...(f.l != null && f.l < s.length ? [mark.pointer("L", left(f.l, s.length) + 14, Y - 12, "L", { down: true, state: "active" })] : []),
    ...(f.r != null && f.r >= 0 ? [mark.pointer("R", left(f.r, s.length) + S - 14, Y - 12, "R", { down: true, state: f.hit != null ? "compare" : "active" })] : []),
  ]);
  /** Sadržaj skupa; svaki znak ima ključ po mestu u tekstu, pa se vidi ko ulazi i ko izlazi. */
  const bag = (s, from, to, y) => [
    mark.text("bag", 24, y + 27, "skup", { cls: "label", size: 15 }),
    ...Array.from({ length: Math.max(0, to - from) }, (_, k) => mark.cell("b" + (from + k), 96 + k * 52, y, 44, 40, show(s[from + k]), { size: 18, state: "seen" })),
    ...(to - from > 0 ? [] : [mark.text("bagempty", 96, y + 27, "prazan", { cls: "label", size: 15 })]),
  ];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 250,
    lead: "Dat je tekst <code>s</code>. Vrati <b>dužinu</b> najduže podniske u kojoj se nijedan znak ne ponavlja.",
    frames({ s }) {
      const n = s.length, best = LONGEST(s), f = [];
      f.push({ say: n ? `Ulaz je tekst od ${n} ${n < 5 ? "znaka" : "znakova"}. U poljima su znakovi, a ispod njih indeksi. Podniska je <b>neprekidan</b> deo teksta: dobija se kad se izaberu početak i kraj i uzme sve između.` : "Ulaz može da bude i prazan tekst. Tada jedina podniska nema nijedan znak, pa je odgovor 0." });
      if (!n) { f[0].answer = 0; return f; }
      // Prvo ponavljanje: najmanji desni kraj čiji se znak već pojavio.
      const j = [...s].findIndex((c, k) => s.indexOf(c) < k), i = j < 0 ? -1 : s.lastIndexOf(s[j], j - 1);
      if (j > 0) {
        f.push({ l: 0, r: j, hit: [i, j], say: `Ova podniska, ${str(s.slice(0, j + 1))}, ne valja. Znak ${ch(s[j])} se u njoj pojavljuje dvaput, na indeksima ${i} i ${j}. Nijedna podniska koja sadrži oba mesta ne može da valja, koliko god da je duga ili kratka.` });
        if (i !== j - 1) f.push({ l: 0, r: j, hit: [i, j], say: `Ne može ni da se preskoči jedno ${ch(s[j])} i uzme ostalo. Tada deo više ne bi bio neprekidan, i to bi bio drugi zadatak: podniz umesto podniske.` });
      }
      f.push({ l: best[0], r: best[0] + best[1] - 1, good: true, say: `Najduži deo bez ponavljanja je ${str(part(s, best))}, od indeksa ${best[0]} do ${best[0] + best[1] - 1}. Vraća se samo njegova dužina, ${best[1]}. Ako ima više delova iste dužine, svejedno je koji je pronađen.` });
      f.push({ l: best[0], r: best[0] + best[1] - 1, good: true, answer: best[1], say: "Zapažanje na kom se zasnivaju brza rešenja: ako deo teksta nema ponavljanja, nema ga ni nijedan njegov kraći deo. A ako ponavljanje postoji, svako produžavanje ga zadržava. Zato nikad nije potrebno proveravati sve podniske." });
      return f;
    },
    draw(f, { s }) {
      return row(s, { l: f.l, r: f.r, answer: f.good ? 1 : null }, (i) => (f.hit?.includes(i) ? "compare" : f.good && i >= f.l && i <= f.r ? "found" : "idle"))
        .concat(f.l != null ? [mark.text("len", W / 2, 218, `dužina ${f.r - f.l + 1}${f.hit ? ", ali sa ponavljanjem" : ""}`, { anchor: "middle", cls: "strong", size: 18 })] : []);
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli da čitaš tekst slovo po slovo i da smeš da nastaviš samo dok ne naiđeš na slovo koje se već pojavilo od mesta sa kog je čitanje počelo. Početak biraš slobodno. Koliko najviše slova možeš da pročitaš u jednom potezu?</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>"abcabcbb"  ->  3    ("abc")
"bbbbb"     ->  1    ("b")
"pwwkew"    ->  3    ("wke")</pre>
        <p>Vraća se broj, a ne sama podniska. U trećem primeru i <code>kew</code> ima dužinu 3, pa je svejedno na koju se misli.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Dužina teksta je od 0 do 50.000 znakova.</b> Prazan tekst je dozvoljen, i za njega je odgovor 0.</li>
        <li><b>Znakovi su engleska slova, cifre, simboli i razmaci.</b> Svi imaju kod manji od 128. Razmak je znak kao i svaki drugi.</li>
        <li><b>Velika i mala slova se razlikuju.</b> U tekstu <code>aA</code> nema ponavljanja.</li></ul>
        <p>Druga tačka je vrednija nego što izgleda. Podniska bez ponavljanja ne može da bude duža od broja različitih znakova. Koliko god tekst bio dug, odgovor nikad nije veći od 128. Taj broj različitih znakova u opisu složenosti označavamo slovom k.</p>`],
      ["Podniska nije podniz", `
        <p>U tekstu <code>pwwkew</code> bi se preskakanjem moglo izdvojiti <code>pwke</code>, sa četiri različita znaka. To se ne računa, jer slova nisu jedno do drugog. Podniska (engleski: <i>substring</i>) je uvek neprekidna, a podniz (<i>subsequence</i>) ne mora da bude.</p>`],
      ["Od svih podniski do jednog prozora", `
        <p>Tekst dužine n ima n · (n + 1) / 2 podniski. Za 50.000 znakova to je oko 1,25 milijardi, i svaku bi trebalo još i proveriti.</p>
        <p>Većina tih provera je suvišna. Ako <code>abc</code> nema ponavljanja, nemaju ga ni <code>ab</code> ni <code>bc</code>. Ako <code>abca</code> ima, ima ga i svako njegovo produženje. Rešenja ovu osobinu koriste u sve većoj meri:</p>
        <ol><li>Gruba sila iz svakog početka ide dok može, pa za sledeći početak kreće ispočetka.</li>
        <li>Klizni prozor zadržava ono što je već pročitano i samo skraćuje levi kraj.</li>
        <li>Prozor sa mapom položaja odmah zna gde levi kraj treba da bude.</li>
        <li>Prozor sa tabelom radi isto to, ali bez heširanja, jer je znakova malo.</li></ol>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Ceo prozor se odbaci kad naiđe ponavljanje.</b> Za <code>dvdf</code> bi to dalo 2, a odgovor je 3 (<code>vdf</code>). Odbaciti treba samo deo do ranijeg primerka.</li>
        <li><b>Levi kraj se vrati unazad.</b> Kad se pamti poslednji položaj znaka, taj položaj može da bude levo od prozora. Primer je <code>abba</code>.</li>
        <li><b>Prazan tekst.</b> Rešenje koje najbolju dužinu na početku postavi na 1 ovde greši.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Iz svakog početka idi dok se znak ne ponovi", height: 300,
    time: "O(n²)", space: "O(k)",
    lead: "Svaki položaj se isprobava kao početak. Znakovi se dodaju u skup sve dok skup ne prijavi da je neki već unutra.",
    pro: "Kratko i očigledno tačno", con: "Za svaki početak iznova čita iste znakove",
    why: [["Prednost", "Nema nikakvog stanja koje se prenosi između početaka, pa nema ni gde da se pogreši."], ["Mana", "Sve što se sazna za jedan početak zaboravi se pre sledećeg."]],
    frames({ s }) {
      const n = s.length, f = [];
      if (!n) return [{ best: [0, 0], answer: 0, hl: ["for start in"], say: EMPTY }];
      let best = [0, 0];
      f.push({ best, l: 0, r: -1, hl: ["for start in"], say: `Spoljna petlja bira početak podniske, redom od 0 do ${n - 1}. Za svaki početak se pravi nov, prazan skup, i u njega se dodaju znakovi sleva nadesno.` });
      for (let start = 0; start < n; start++) {
        let to = start;
        const fits = () => to < n && !s.slice(start, to).includes(s[to]);
        while (fits()) {
          to++;
          if (start === 0) f.push({ best, l: 0, r: to - 1, hl: ["if !seen.insert(byte)"], say: to === 1 ? `Početak je 0. Prvi znak, ${ch(s[0])}, sigurno ne može da se ponovi, pa ulazi u skup. <code>insert</code> vraća <code>true</code>.` : `Znak ${ch(s[to - 1])} nije u skupu, pa je i podniska ${str(s.slice(0, to))} ispravna.` });
        }
        const old = best, len = to - start;
        if (len > best[1]) best = [start, len];
        const earlier = to < n ? s.lastIndexOf(s[to], to - 1) : -1;
        const why = to < n ? `Znak ${ch(s[to])} na indeksu ${to} je već u skupu, od indeksa ${earlier}, pa se staje.` : "Stiglo se do kraja teksta.";
        const score = len > old[1] ? `Dužina ${len} je najveća do sada.` : `Dužina ${len} nije veća od ${old[1]}, pa se ništa ne menja.`;
        f.push({ best, l: start, r: to - 1, hit: to < n ? [earlier, to] : null, hl: [to < n ? "break;" : "best = best.max"],
          say: start === 0 ? `${why} ${to < n ? "Svaka duža podniska sa ovim početkom sadržala bi oba primerka, pa nema svrhe ići dalje. " : ""}${score}`
            : `Početak ${start}, sa praznim skupom: ${str(s.slice(start, to))}. ${why} ${score}${start === 1 && len > 1 ? ` Primeti da su ${len === 2 ? "oba znaka" : "svi ovi znakovi"} već jednom pročitani, u prethodnom krugu.` : ""}` });
      }
      f.push({ best, l: best[0], r: best[0] + best[1] - 1, answer: best[1], hl: ["best as i32"], say: `Isprobani su svi počeci. Najduža podniska bez ponavljanja je ${str(part(s, best))}, dužine ${best[1]}.` });
      return f;
    },
    draw(f, { s }) {
      const end = f.answer != null;
      const st = (i) => (end ? (i >= f.l && i <= f.r ? "found" : "dim") : f.hit?.includes(i) ? "compare" : i < f.l ? "dim" : "idle");
      return [counter(end || !s.length ? "gotovo" : `početak: ${f.l}`), bestMark(s, f.best), ...row(s, f, st), ...(end ? [] : ends(s, { l: f.l })), ...(s.length ? bag(s, f.l, f.r + 1, 220) : [])];
    },
    article: [
      ["Ideja", `
        <p>Najdirektniji pristup bi bio da se nabroje sve podniske i da se za svaku proveri ima li ponavljanja. Ovo rešenje je već malo bolje od toga. Za svaki početak ide udesno i staje na prvom ponavljanju, jer bi svaka duža podniska sa istim početkom imala to isto ponavljanje.</p>`],
      ["Zašto je tačno", `
        <p>Najduža podniska bez ponavljanja negde počinje. Kad spoljna petlja stigne do tog mesta, unutrašnja dodaje znakove dok god može, pa stigne tačno do njenog kraja. Pošto se probaju svi počeci, najbolja ne može da se preskoči.</p>`],
      ["Gde je rasipanje", `
        <p>Recimo da je od početka 0 pročitano <code>abcd</code> i da je stalo na drugom <code>c</code>. Za početak 1 se ponovo čita <code>bcd</code>, iako se već zna da je taj deo ispravan: on je deo ispravne podniske.</p>
        <p>Štaviše, početak 1 ne može da prođe dalje od istog tog <code>c</code>, jer je raniji primerak i dalje unutra. Ni početak 1 ni početak 2 ne mogu da daju bolji rezultat, a ipak se proveravaju. Sledeće rešenje uklanja baš to.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u opštem slučaju, kad različitih znakova može da bude koliko i samih mesta. Za svaki od n početaka se pročita do n znakova.</p>
        <p>Ovde, međutim, unutrašnja petlja ne može da bude duža od broja različitih znakova, k. Tačnija granica je zato O(n · min(n, k)). Za ASCII tekst je k najviše 128, pa na dugim tekstovima vreme raste linearno, ali sa velikim množiocem. To se vidi i na grafikonu u poređenju.</p>
        <p><b>Memorija, O(k).</b> U skupu nikad nema više od k znakova.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>insert</code> kod skupa vraća <code>bool</code>: <code>true</code> ako je element nov, a <code>false</code> ako je već bio unutra. Zato je jedan poziv i provera i upis.</li>
        <li><code>&bytes[start..]</code> je isečak od početka do kraja teksta. Ništa se ne kopira.</li>
        <li><code>as_bytes</code> sme da se koristi jer zadatak garantuje ASCII znakove. Kod teksta sa slovima kao što je č jedan znak zauzima više bajtova.</li></ul>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad je tekst kratak, razlika se ne oseća. Pored toga, ovo rešenje je korisno kao provera: u testovima se brža rešenja porede sa rezultatom koji se dobija po samoj definiciji.</p>`],
    ],
  };

  // ---------- 2. prozor sa skupom ----------
  const windowSet = {
    id: "prozor_skup", tab: "2. Prozor sa skupom", name: "Klizni prozor, skup", file: "window_set", title: "Ne kreći ispočetka, nego skrati prozor sleva", height: 300,
    time: "O(n)", space: "O(k)",
    lead: "Prozor je deo teksta između L i R, u kom se ništa ne ponavlja. Desni kraj ide napred, a levi ga prati samo kad mora.",
    pro: "Svaki znak uđe u prozor jednom i izađe najviše jednom", con: "Levi kraj se pomera po jedno mesto, uz brisanje iz skupa",
    why: [["Prednost", "Već pročitan deo se zadržava, pa se nijedan znak ne čita iznova."], ["Mana", "Da bi se stiglo do ranijeg primerka, mora da se izbaci sve ispred njega, jedno po jedno."]],
    frames({ s }) {
      const n = s.length, f = [];
      if (!n) return [{ best: [0, 0], answer: 0, hl: ["for (right, &byte)"], say: EMPTY }];
      let l = 0, best = [0, 0], first = true;
      for (let r = 0; r < n; r++) {
        const at = s.slice(l, r).indexOf(s[r]);
        if (at >= 0) {
          const old = l + at;
          f.push({ best, l, r, hit: [old, r], hl: ["while window.contains(&byte)"], say: `R stiže na ${ch(s[r])}, ali taj znak je već u prozoru, na indeksu ${old}. ${first ? `Prozor ${str(s.slice(l, r))} je bio ispravan, pa ne treba krenuti ispočetka. Dovoljno je skraćivati ga sleva dok stari primerak ne ispadne.` : "Levi kraj mora da pređe preko njega."}` });
          while (l <= old) {
            const gone = s[l]; l++;
            f.push({ best, l, r, hit: l <= old ? [old, r] : [r], hl: ["window.remove"], say: l <= old ? `Iz skupa izlazi ${ch(gone)}, a L prelazi na ${l}. To nije znak koji smeta, ali mora da izađe, jer prozor mora da ostane neprekidan.` : `Izlazi i stari primerak znaka ${ch(gone)}, pa L prelazi na ${l}. Prozor više nema ponavljanja i petlja <code>while</code> staje.` });
          }
          first = false;
        }
        const len = r + 1 - l, better = len > best[1];
        if (better) best = [l, len];
        f.push({ best, l, r, inside: true, hl: ["window.insert(byte)", "best = best.max"],
          say: r === 0 ? `Prozor kreće sa jednim znakom, ${ch(s[0])}. L i R su na istom mestu, a dužina je <code>R + 1 − L = 1</code>.`
            : `Znak ${ch(s[r])} ${at >= 0 ? "sada može da uđe" : "nije u skupu, pa ulazi"}. Prozor je ${str(s.slice(l, r + 1))}, dužine ${len}${better ? ", i to je najviše do sada" : `. Najduže ostaje ${best[1]}`}.` });
      }
      f.push({ best, l: best[0], r: best[0] + best[1] - 1, inside: true, answer: best[1], hl: ["best as i32"], say: `R je prošao ceo tekst. Najduži prozor je bio ${str(part(s, best))}, dužine ${best[1]}. Desni kraj je napravio ${n} ${n === 1 ? "korak" : "koraka"}, a levi ${l}, i nijedan se nije vraćao.` });
      return f;
    },
    draw(f, { s }) {
      const end = f.answer != null;
      const st = (i) => (end ? (i >= f.l && i <= f.r ? "found" : "dim") : f.hit?.includes(i) ? "compare" : i < f.l ? "dim" : "idle");
      return [counter(end || !s.length ? "gotovo" : `prozor: ${f.l} do ${f.r}`), bestMark(s, f.best), ...row(s, f, st), ...(end ? [] : ends(s, f)), ...(s.length ? bag(s, f.l, f.inside ? f.r + 1 : f.r, 220) : [])];
    },
    article: [
      ["Ideja", `
        <p>Umesto da se za svaki početak kreće od nule, pamti se jedan ispravan deo teksta: <b>prozor</b>. Desni kraj se pomera po jedno mesto. Ako novi znak već postoji u prozoru, levi kraj se pomera dok stari primerak ne ispadne. Posle toga je prozor opet ispravan i ide se dalje.</p>
        <p>Skup u svakom trenutku sadrži tačno znakove iz prozora. To pravilo važi pre i posle svakog kruga, i na njemu počiva cela tačnost.</p>`],
      ["Zašto se ništa ne preskoči", `
        <p>Za svaki desni kraj R prozor je <b>najduži</b> ispravan deo koji se tu završava. Levi kraj se pomera samo kad mora: dok je stari primerak unutra, nijedan raniji početak ne valja.</p>
        <p>A kad neki početak jednom postane neispravan, ostaje neispravan i za sve veće R, jer se ponavljanje produžavanjem ne gubi. Zato L nikad ne mora da se vraća. Najduža podniska se negde završava, pa se pronađe kad R stigne na taj kraj.</p>`],
      ["Zašto je linearno iako ima dve petlje", `
        <p>Petlja unutar petlje obično znači O(n²), ali ovde nije tako. Ne treba brojati krugove po petljama, nego ukupne pomeraje. R se pomeri tačno n puta. L se pomeri najviše n puta <b>za ceo tekst</b>, jer nikad ne ide nazad i ne prelazi R.</p>
        <p>Zajedno je to najviše 2n pomeraja. Neki krug može da izbaci mnogo znakova, ali onda sledeći krugovi imaju šta manje da izbacuju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n) u proseku.</b> Svaki znak se najviše jednom doda i najviše jednom izbaci iz skupa. „U proseku“ stoji zbog heš tabele. Za 50.000 znakova to je najviše 100.000 izmena skupa.</p>
        <p><b>Memorija, O(k)</b>, jer u prozoru nema više od k različitih znakova.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>window.contains(&byte)</code> prima referencu, dok <code>insert(byte)</code> prima samu vrednost, jer je skup preuzima.</li>
        <li><code>right + 1 - left</code> je napisano tim redom namerno. Izraz <code>right - left + 1</code> daje isti broj, ali kod tipa <code>usize</code> treba paziti da međurezultat ne bude negativan, pa je dobra navika prvo sabirati.</li>
        <li>Petlja <code>while</code> sigurno staje: kad se izbaci sve do ranijeg primerka, uslov prestaje da važi. Zato nije potrebna provera da li je <code>left</code> prešao <code>right</code>.</li></ul>`],
      ["Kada je baš ovaj oblik koristan", `
        <p>Skup je prirodan izbor kad znakovi nisu ograničeni na mali opseg. Isti kostur važi i za druge zadatke sa prozorom: menja se samo pitanje „da li je prozor ispravan“, recimo „zbir nije veći od K“ ili „ima najviše dva različita znaka“.</p>`],
    ],
  };

  // ---------- 3. mapa poslednjih položaja ----------
  const lastSeenMap = {
    id: "mapa", tab: "3. Prozor sa mapom", name: "Klizni prozor, mapa", file: "last_seen_map", title: "Zapamti položaje u heš mapi, za bilo koje znakove", height: 330,
    time: "O(n)", space: "O(k)",
    lead: "Umesto skupa se vodi mapa: za svaki znak piše gde prozor sme da počne posle njega. Levi kraj zato skače, a znakovi ne moraju da budu ASCII.",
    pro: "Jedan prolaz bez skraćivanja korak po korak; radi za svaki znak", con: "Svaki znak i dalje prolazi kroz heš funkciju",
    why: [["Prednost", "Mapa zauzima mesto samo za znakove koji se stvarno pojave, kojih god da ima."], ["Mana", "Za običan engleski tekst se heš računa bez potrebe, jer bi znak mogao odmah da bude indeks."]],
    frames({ s }) {
      const n = s.length, f = [];
      if (!n) return [{ best: [0, 0], table: {}, answer: 0, hl: ["for (right, c) in"], say: EMPTY }];
      const table = {};
      let l = 0, best = [0, 0], jumped = false, stale = false, fresh = false;
      f.push({ best, table: {}, l: 0, r: -1, hl: ["let mut next_start = HashMap::new()"], say: "Mapa je na početku prazna. Ključ će biti znak, a vrednost mesto odmah <b>iza</b> njegovog poslednjeg pojavljivanja: odatle prozor sme da počne ako se taj znak ponovi." });
      for (let r = 0; r < n; r++) {
        const c = s[r], old = table[c], from = l;
        table[c] = r + 1;
        if (old != null) {
          l = Math.max(l, old);
          const base = { best, table: { ...table }, l, r, look: c };
          if (old > from) {
            f.push({ ...base, hit: [old - 1, r], hl: ["next_start.insert(c, right + 1)", "left = left.max(old)"], say: `<code>insert</code> za ${ch(c)} upisuje ${r + 1}, a vraća staru vrednost, <code>Some(${old})</code>. ${jumped ? `L prelazi na ${l}.` : `Znak je dakle već viđen, na indeksu ${old - 1}, i bio je u prozoru. L skače sa ${from} na ${l}. Upis i pretraga su jedan poziv, pa se heš računa jednom, a ne tri puta kao kod skupa.`}` });
            jumped = true;
          } else {
            f.push({ ...base, old: old - 1, hl: ["next_start.insert(c, right + 1)", "left = left.max(old)"], say: `Za ${ch(c)} mapa vraća <code>Some(${old})</code>, ali je L već na ${l}. ${stale ? "Zapis je zastareo, pa <code>max</code> ostavlja L gde jeste." : "Iz mape se ništa ne briše, pa u njoj ostaju i položaji levo od prozora. <code>max</code> sprečava da se L zbog njih vrati unazad."}` });
            stale = true;
          }
        }
        const len = r + 1 - l, better = len > best[1];
        if (better) best = [l, len];
        f.push({ best, table: { ...table }, l, r, look: c, wrote: true, hl: old == null ? ["next_start.insert(c, right + 1)", "best = best.max"] : ["best = best.max"],
          say: `${old != null ? "" : fresh ? `Znak ${ch(c)} je nov, pa L ostaje na ${l}. ` : `Znak ${ch(c)} nije bio u mapi, pa <code>insert</code> vraća <code>None</code>. Telo uslova <code>if let</code> se preskače i L ostaje na ${l}. `}Prozor ${str(s.slice(l, r + 1))} ima dužinu ${len}${better ? ", najveću do sada" : ""}.` });
        if (old == null) fresh = true;
      }
      f.push({ best, table: { ...table }, l: best[0], r: best[0] + best[1] - 1, answer: best[1], hl: ["best as i32"], say: `Kraj teksta. Najduža podniska je ${str(part(s, best))}, dužine ${best[1]}. Upisa u mapu je bilo ${n}, koliko i znakova, a ključeva na kraju ima ${Object.keys(table).length}.` });
      return f;
    },
    draw(f, { s }) {
      const end = f.answer != null, n = s.length;
      const st = (i) => (end ? (i >= f.l && i <= f.r ? "found" : "dim") : f.hit?.includes(i) || f.old === i || (f.old != null && i === f.r) ? "compare" : i < f.l ? "dim" : "idle");
      const m = [counter(end || !n ? "gotovo" : f.r < 0 ? "početak" : `prozor: ${f.l} do ${f.r}`), bestMark(s, f.best), ...row(s, f, st), ...(end ? [] : ends(s, f))];
      if (!n) return m;
      m.push(mark.text("tl", 24, 247, "mapa", { cls: "label", size: 15 }));
      const chars = [...new Set(s)].filter((c) => f.table[c] != null);
      if (!chars.length) m.push(mark.text("tnone", 96, 247, "prazna", { cls: "label", size: 15 }));
      chars.forEach((c, k) => m.push(mark.cell("t" + c.charCodeAt(0), 96 + k * 62, 220, 52, 42, f.table[c], { size: 18, sub: show(c), state: !end && f.look === c ? (f.wrote ? "found" : "compare") : "seen" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prozor sa skupom zna <b>da li</b> je znak unutra, ali ne i <b>gde</b>. Zato levi kraj mora da ga traži korak po korak. Ako se umesto skupa vodi mapa „znak → mesto iza njega“, novi početak se odmah pročita.</p>
        <p>Ovo je isti algoritam kao u sledećem rešenju. Razlikuje se samo gde su položaji zapisani, i baš to ga čini opštijim.</p>`],
      ["Jedan poziv umesto tri", `
        <p><code>insert</code> u mapi upisuje novu vrednost i <b>vraća staru</b>, ako je postojala. Time se u jednom koraku sazna raniji položaj i zapamti novi:</p>
        <pre>next_start.insert('a', 5)  ->  None      // prvi put
next_start.insert('a', 9)  ->  Some(5)   // ranije je pisalo 5</pre>
        <p>Kod skupa se za isti znak heš računao za proveru, za upis i kasnije za brisanje. Iz mape se ništa ne briše.</p>`],
      ["Zašto i ovde treba max", `
        <p>Pošto se ništa ne briše, mapa pamti i položaje koji su već iza prozora. Za tekst <code>abba</code> drugo <code>a</code> vraća <code>Some(1)</code>, a prozor je tada već počeo od 2. Bez <code>max</code> bi se levi kraj vratio unazad, i u prozoru bi se našla dva slova b.</p>`],
      ["Zašto chars, a ne bytes", `
        <p>U zapisu UTF-8 slovo <code>č</code> zauzima dva bajta, a kineski znak tri. Kad bi se brojali bajtovi, <code>čaša</code> bi izgledala kao tekst od šest delova, pa bi za odgovor ispalo 5. Moglo bi da se prijavi i ponavljanje kog nema: <code>č</code> i <code>ć</code> počinju istim bajtom.</p>
        <p><code>s.chars()</code> daje cele znakove, pa je odgovor za <code>čaša</code> tačan: 3. To proverava i poseban test. Ostala rešenja na ovoj stranici rade nad bajtovima i van ASCII ne važe. Zadatak na LeetCode-u to ne traži, ali stvaran program često hoće.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n) u proseku.</b> Po jedan upis u mapu za svaki znak. „U proseku“ stoji zbog heš tabele.</p>
        <p><b>Memorija, O(k)</b>, gde je k broj različitih znakova koji su se pojavili. Tabela po kodu znaka bi za ceo Unicode morala da ima preko milion mesta, a mapa ih ima samo koliko treba.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>if let Some(old) = ...</code> ulazi u telo samo ako je stara vrednost postojala, i odmah je imenuje. Nula kao posebna oznaka nije potrebna.</li>
        <li>Tip mape se nigde ne piše. Kompajler ga zaključi iz prvog upisa: <code>HashMap&lt;char, usize&gt;</code>.</li>
        <li><code>chars().enumerate()</code> broji znakove. Slična metoda <code>char_indices()</code> daje položaj u bajtovima, pa bi razlika dva položaja bila pogrešna dužina.</li></ul>`],
    ],
  };

  // ---------- 4. tabela poslednjih položaja ----------
  const lastSeen = {
    id: "poslednji_polozaj", tab: "4. Poslednji položaj", name: "Klizni prozor, tabela", file: "last_seen", best: true, technique: ["Sliding window", "Direct addressing"], title: "Zapamti gde je znak bio, pa skoči pravo iza njega", height: 330,
    time: "O(n)", space: "O(k)",
    lead: "Levi kraj ne mora da se pomera korak po korak. Tabela za svaki znak čuva mesto odmah iza njegovog poslednjeg pojavljivanja, i to je novi početak prozora.",
    pro: "Jedan prolaz bez unutrašnje petlje i bez heširanja", con: "Veličina tabele zavisi od skupa dozvoljenih znakova",
    why: [["Prednost", "Svaki znak traži jedno čitanje i jedan upis u mali niz."], ["Zamka", "U tabeli ostaju i položaji koji su već iza prozora, pa levi kraj mora da se računa sa max."]],
    frames({ s }) {
      const n = s.length, f = [];
      if (!n) return [{ best: [0, 0], table: {}, answer: 0, hl: ["for (right, byte)"], say: EMPTY }];
      const table = {};
      let l = 0, best = [0, 0], jumped = false, stale = false;
      f.push({ best, table: {}, l: 0, r: -1, hl: ["let mut next_start"], say: "Tabela ima po jedno mesto za svaki ASCII znak, ukupno 128, a na slici su samo znakovi iz ovog teksta. Broj u njoj je indeks <b>iza</b> poslednjeg pojavljivanja, dakle mesto odakle prozor sme da počne. Na početku su svuda nule: nijedan znak ne postavlja nikakav uslov." });
      for (let r = 0; r < n; r++) {
        const c = s[r], slot = table[c] ?? 0, from = l;
        l = Math.max(l, slot);
        if (slot) {
          if (slot > from) {
            f.push({ best, table: { ...table }, l, r, hit: [slot - 1, r], look: c, hl: ["left = left.max(*slot)"], say: `Znak ${ch(c)} je već viđen na indeksu ${slot - 1}, i u tabeli za njega piše ${slot}. ${jumped ? `L prelazi sa ${from} na ${l}.` : `L zato odmah skače sa ${from} na ${l}${l - from > 1 ? `, umesto da pređe ${l - from} mesta jedno po jedno` : ""}. Sve levo od toga sadrži stari primerak, pa ne može da valja.`}` });
            jumped = true;
          } else {
            f.push({ best, table: { ...table }, l, r, old: slot - 1, look: c, hl: ["left = left.max(*slot)"], say: stale ? `I za ${ch(c)} je zapis zastareo: ${slot}, a L je na ${l}. <code>max</code> ostavlja L gde jeste.` : `Zamka: u tabeli za ${ch(c)} piše ${slot}, ali je L već na ${l}. Stari primerak je levo od prozora i više ne smeta. Da je ovde pisalo samo <code>left = *slot</code>, L bi se ${slot === l ? "našao na istom mestu samo slučajno" : `vratio na ${slot} i u prozor bi ponovo ušlo ponavljanje`}. Zato se uzima veći od ta dva broja: <code>max(${l}, ${slot}) = ${l}</code>.` });
            stale = true;
          }
        }
        table[c] = r + 1;
        const len = r + 1 - l, better = len > best[1];
        if (better) best = [l, len];
        f.push({ best, table: { ...table }, l, r, look: c, wrote: true, hl: ["*slot = right + 1", "best = best.max"],
          say: `${slot ? "" : `Znak ${ch(c)} se do sada nije pojavio, pa L ostaje na ${l}. `}U tabelu se za ${ch(c)} upisuje ${r + 1}${r === 0 ? `: ako se ${ch(c)} ponovi, prozor mora da počne tek od indeksa 1` : ""}. Prozor ${str(s.slice(l, r + 1))} ima dužinu ${len}${better ? ", najveću do sada" : ""}.` });
      }
      f.push({ best, table: { ...table }, l: best[0], r: best[0] + best[1] - 1, answer: best[1], hl: ["best as i32"], say: `Kraj teksta. Najduža podniska je ${str(part(s, best))}, pa se vraća ${best[1]}. Za svaki znak je bilo potrebno samo jedno čitanje i jedan upis u tabelu.` });
      return f;
    },
    draw(f, { s }) {
      const end = f.answer != null, chars = [...new Set(s)], n = s.length;
      const st = (i) => (end ? (i >= f.l && i <= f.r ? "found" : "dim") : f.hit?.includes(i) || f.old === i || (f.old != null && i === f.r) ? "compare" : i < f.l ? "dim" : "idle");
      const m = [counter(end || !n ? "gotovo" : f.r < 0 ? "početak" : `prozor: ${f.l} do ${f.r}`), bestMark(s, f.best), ...row(s, f, st), ...(end ? [] : ends(s, f))];
      if (!n) return m;
      m.push(mark.text("tl", 24, 247, "next_start", { cls: "label", size: 15 }));
      chars.forEach((c, k) => {
        const v = f.table[c] ?? 0;
        m.push(mark.cell("t" + c.charCodeAt(0), 124 + k * 58, 220, 48, 42, v, { size: 18, sub: show(c), state: !end && f.look === c ? (f.wrote ? "found" : "compare") : v ? "seen" : "ghost" }));
      });
      return m;
    },
    article: [
      ["Ideja", `
        <p>Kod prozora sa skupom levi kraj ide korak po korak dok ne pređe stari primerak. Ali ako se zna <b>gde</b> je taj primerak, novi početak je odmah iza njega. Mapa iz prethodnog rešenja to već koristi. Ovde se ona zamenjuje običnim nizom, jer zadatak dozvoljava samo 128 različitih znakova.</p>
        <p>Tabela čuva položaj uvećan za jedan. To je praktično iz dva razloga. Prvo, upravo je to broj koji L treba da dobije. Drugo, nula tada znači „znak još nije viđen“, pa ne treba posebna oznaka za prazno mesto.</p>`],
      ["Zašto je potreban max", `
        <p>Iz skupa su se znakovi koji izađu iz prozora brisali. Ovde se ništa ne briše, pa u tabeli ostaju i položaji levo od prozora. Pogledaj tekst <code>abba</code>:</p>
        <pre>R = 2, znak b:  L skače na 2, prozor je "b"
R = 3, znak a:  u tabeli piše 1, jer je a bilo na indeksu 0</pre>
        <p>Bez poređenja bi L sa 2 skočio <b>unazad</b> na 1. Prozor bi postao <code>bba</code>, dužine 3, a on ima dva slova b. Tačan odgovor je 2. <code>left.max(*slot)</code> to sprečava: stari položaj važi samo ako je unutar prozora.</p>
        <p>Ovo je najčešća greška u ovom zadatku, a primeri iz opisa je ne otkrivaju, jer se u njima to ne dešava.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga važi isto pravilo kao kod skupa: prozor od L do R je najduži deo bez ponavljanja koji se završava na R. Za novi znak postoje samo dve mogućnosti. Ako je njegov prethodni primerak u prozoru, svaki ispravan početak mora da bude iza njega, i L ide tačno tu. Ako nije, prozor ostaje ispravan i bez pomeranja.</p>`],
      ["Niz umesto heš tabele", `
        <p>Kod znaka je broj od 0 do 127, pa može direktno da bude indeks u niz. To je direktno adresiranje: nema heš funkcije, nema kolizija i nema zauzimanja memorije na heap-u. Cela tabela je 128 brojeva na steku.</p>
        <p>Kad znakovi nisu ograničeni, isti algoritam radi sa mapom, kao u <a href="#mapa">prethodnom rešenju</a>. Menja se samo mesto gde se položaji čuvaju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Tačno jedan krug po znaku, bez unutrašnje petlje. Za 50.000 znakova to je 50.000 kratkih koraka.</p>
        <p><b>Memorija, O(k)</b>, gde je k veličina skupa dozvoljenih znakova. Ovde je to uvek 128 brojeva, bez obzira na dužinu teksta. Pošto je k ovde stalno, neki bi to zapisali i kao O(1).</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>s.bytes().enumerate()</code> daje indeks i bajt. Pošto se tekst samo čita redom, pristup po indeksu nije ni potreban.</li>
        <li><code>usize::from(byte)</code> pretvara bajt u tip koji sme da bude indeks. Pretvaranje uvek uspeva, jer svaki <code>u8</code> staje u <code>usize</code>.</li>
        <li><code>let slot = &mut next_start[...]</code> uzima promenljivu referencu na jedno mesto u tabeli. Kroz nju se prvo pročita stara vrednost, pa upiše nova, a indeks se računa samo jednom.</li>
        <li>Znak sa kodom 128 ili većim bi bio van niza i prekinuo bi program. Zadatak garantuje da ga nema.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Kad god se traži najduži ili najkraći <b>neprekidan</b> deo sa nekom osobinom, vredi probati prozor sa dva kraja koji idu samo napred. Isti obrazac rešava zadatke 209, 424, 567 i 76.</p>
        <p>Drugi deo je opštiji: ako petlja korak po korak traži mesto koje je već jednom viđeno, zapamti to mesto.</p>`],
    ],
  };

  LC.start({
    number: 3, title: "Longest Substring Without Repeating Characters", difficulty: "Srednje", url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
    meta: {
      date: "2026-12-13",
      card: "najduzi-deo",
      summary: "Nađi dužinu najduže podniske bez ponovljenih znakova.",
      topics: ["Strings", "Hash table"],
      techniques: ["Brute force", "Sliding window", "Direct addressing"],
      structures: ["HashMap", "HashSet", "Array"],
      rust: ["as_bytes", "enumerate", "if let"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 18 }],
      presets: [
        { label: "Skok i zamka", values: { s: "abcdcbae" } },
        { label: "LeetCode 1", values: { s: "abcabcbb" } },
        { label: "LeetCode 2: isti znak", values: { s: "bbbbb" } },
        { label: "LeetCode 3", values: { s: "pwwkew" } },
        { label: "Najkraća zamka", values: { s: "abba" } },
        { label: "Delimično skraćivanje", values: { s: "dvdf" } },
        { label: "Sve različito", values: { s: "klupa 7" } },
        { label: "Prazan tekst", values: { s: "" } },
      ],
      parse(v) {
        if (v.s.length > 10) throw new Error("Za prikaz je dozvoljeno najviše 10 znakova.");
        const bad = [...v.s].find((c) => c < " " || c > "~");
        if (bad) throw new Error(`Znak „${bad}“ nije ASCII. Zadatak dozvoljava engleska slova, cifre, simbole i razmak.`);
        return { s: v.s };
      },
      random(rnd) {
        const n = Math.floor(rnd() * 11), k = 1 + Math.floor(rnd() * 7);
        return { s: Array.from({ length: n }, () => "abcx 7!"[Math.floor(rnd() * k)]).join("") };
      },
      /** Nezavisno od scena: proverava svaku podnisku preko broja različitih znakova. */
      valid({ s }, [ans]) {
        let best = 0;
        for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) if (new Set(s.slice(i, j)).size === j - i) best = Math.max(best, j - i);
        return ans === best;
      },
    },
    // Provera u build.mjs traži da odgovor bude „istinit“, a 0 nije, pa se broj umotava u niz.
    scenes: [task, brute, windowSet, lastSeenMap, lastSeen].map((s) => ({ ...s, frames: (input) => s.frames(input).map((f) => (f.answer == null ? f : { ...f, answer: [f.answer] })) })),
    compare: {
      nLabel: "broj znakova",
      layouts: [["random", "nasumični znakovi"], ["cycle", "95 znakova ukrug"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Znakovi su vidljivi ASCII znakovi, njih 95. Kod nasumičnog teksta se ponavljanje pojavi brzo, a u drugom rasporedu su podniske najduže moguće, 95 znakova. Zadatak dozvoljava do 50.000 znakova.",
      verdictTitle: "Izabrano: prozor sa tabelom poslednjih položaja",
      verdict(bench, num) {
        const x = (layout, n, f) => { const r = bench[layout].find((q) => q.n === n), v = r[f] / r.last_seen; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        return `<p>Jedan prolaz, bez unutrašnje petlje, bez heširanja i bez zauzimanja memorije na heap-u. Na 10.000 nasumičnih znakova izmereno je ${x("random", 10000, "window_set")} puta brže od prozora sa skupom, ${x("random", 10000, "last_seen_map")} puta brže od istog algoritma sa mapom i ${x("random", 10000, "brute_force")} puta brže od grube sile.</p>
        <ul><li><b>Zašto ne gruba sila:</b> za svaki početak iznova čita iste znakove. Kad su podniske bez ponavljanja duge, izmereno je ${x("cycle", 10000, "brute_force")} puta sporije.</li>
        <li><b>Zašto ne prozor sa skupom:</b> složenost je ista, ali svaki znak prolazi kroz heš funkciju više puta: za proveru, za upis i za brisanje.</li>
        <li><b>Zašto ne prozor sa mapom:</b> koraci su isti, ali se za svaki znak računa heš. Zadatak garantuje ASCII, pa to nije potrebno.</li>
        <li><b>Gde izbor nije očigledan:</b> ako tekst sadrži bilo koje znakove, a ne samo ASCII, tabela po kodu znaka bi bila ogromna. Tada je pravi izbor prozor sa mapom, koji jedini od ovih rešenja broji cele znakove.</li></ul>`;
      },
      article: [
        ["Kako čitati ova četiri rešenja", `
          <p>Sva četiri traže najduži ispravan deo za određeni kraj ili početak. Razlikuju se po tome koliko zaborave. Gruba sila posle svakog početka zaboravi sve. Prozor sa skupom pamti šta je trenutno unutra, ali ne i gde. Prozor sa mapom pamti i gde, pa ne mora da traži. Prozor sa tabelom pamti isto to, samo na jeftinijem mestu.</p>`],
        ["Dve odvojene uštede", `
          <p>Od prvog do drugog rešenja menja se <b>broj koraka</b>: umesto novog čitanja za svaki početak, svaki znak se obradi najviše dvaput.</p>
          <p>Od skupa do mape broj koraka se smanji najviše na pola, a heš se po znaku računa jednom umesto do tri puta. Od mape do tabele broj koraka ostaje <b>isti</b>, i cela razlika dolazi iz <b>cene koraka</b>: mapa mora da izračuna heš i potraži mesto, a kod niza je znak već indeks. Zato linije na dugim tekstovima idu skoro uporedo, samo na različitoj visini.</p>`],
        ["Zašto gruba sila ovde nije katastrofa", `
          <p>Na grafikonu se O(n²) vidi samo na početku, i to najbolje u rasporedu „95 znakova ukrug“. Linija je tu strma, a posle se nagib izjednači sa ostalima. Razlog je to što unutrašnja petlja staje najkasnije kad se potroše svi različiti znakovi. Posle 95 znakova mora da naiđe ponavljanje.</p>
          <p>U tom rasporedu skoro svaki početak zaista pročita svih 95 znakova, pa gruba sila radi višestruko više posla nego na nasumičnom tekstu. Rešenje sa tabelom razliku skoro i ne primećuje: njegov broj koraka zavisi samo od dužine teksta.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>ASCII ili drugi mali skup vrednosti:</b> niz poslednjih položaja.</li>
          <li><b>Proizvoljni znakovi ili druge vrednosti:</b> prozor sa mapom.</li>
          <li><b>Uslov nije ponavljanje, nego zbir ili broj različitih:</b> prozor koji se skraćuje korak po korak, jer tada ne postoji jedno mesto na koje treba skočiti.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Binarna pretraga dužine.</b> Za svaku dužinu se proveri da li postoji podniska bez ponavljanja, pa se dužina traži polovljenjem. Tačno je, ali O(n log n), i složenije od prozora.</li>
          <li><b>Prozor sa nizom od 128 vrednosti <code>bool</code>.</b> To je drugo rešenje sa jeftinijim skupom, bez nove ideje.</li></ul>`],
      ],
    },
  });
})();
