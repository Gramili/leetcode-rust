// Find All Numbers Disappeared in an Array: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const list = (a) => `[${a.join(", ")}]`;
  const onceOf = () => { const told = new Set(); return (k, long, short) => { const t = told.has(k) ? short : long; told.add(k); return t; }; };
  const MAX_N = 10;

  // ---------- crtanje ----------
  const S = 50, STEP = 66;
  const left = (i, n) => (W - (n * STEP - (STEP - S))) / 2 + 12 + i * STEP;
  const mid = (i, n) => left(i, n) + S / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const note = (key, y, t) => label(key, W / 2, y, t, { anchor: "middle" });
  const center = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18 });
  /** Red polja; null je prazno. `ids` čuva identitet broja kad se premešta. */
  const row = (vals, wide, y, look, { key = "a", sub = null, h = S, ids = null } = {}) => vals.map((v, i) => mark.cell(key + (ids ? ids[i] : i), left(i, wide), y, S, h, v == null ? "" : show(v), { size: 20, state: look(i, v) ?? "idle", ...(sub ? { sub: String(sub(i)) } : {}) }));
  const below = (key, i, n, y, state = "active", text = key) => mark.pointer(key, mid(i, n), y, text, { state });
  /** Odgovor do sada, uvek od leve ivice niza. */
  const result = (vals, n, y, done) => [label("lr", left(0, n), y - 8, vals.length || !done ? "odgovor" : "odgovor je prazan"), ...(vals.length ? row(vals, n, y, (i) => (done ? "found" : i === vals.length - 1 ? "active" : "seen"), { key: "r", h: 40 }) : [mark.cell("r_", left(0, n), y, S, 40, "", { state: "ghost" })])];

  // ---------- račun ----------
  const times = (a, v) => a.filter((x) => x === v).length;
  const absent = (a) => range(a.length).map((i) => i + 1).filter((v) => !a.includes(v));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Prozivka: ko se nije javio", height: 350,
    lead: "Niz ima n brojeva, svaki od 1 do n, uz <b>bilo koliko</b> ponavljanja. Vrati sve brojeve od 1 do n kojih u njemu nema. Dodatno pitanje: može li u O(n), bez dodatne memorije?",
    frames({ a }) {
      const n = a.length, f = [], miss = absent(a), half = Math.floor(n / 2), once = onceOf();
      f.push({ put: 0, say: `Dole je spisak svih brojeva od 1 do ${n}. Niz gore kaže ko je tu, neki i po nekoliko puta.` });
      a.forEach((v, i) => {
        const before = a.slice(0, i).includes(v), empty = absent(a.slice(0, i + 1).concat(Array(n - i - 1).fill(0)));
        f.push({ put: i + 1, at: i, say: (before ? once("again", `${v} se javlja ponovo. Za ovaj zadatak to ne menja ništa: tu je, i to je sve.`, `Opet ${v}, bez promene.`) : `${v} je tu.`) + (i + 1 === half && empty.length ? ` Zasad se ${plural(empty.length, "nije javio", "nisu javila", "nije javilo")} ${empty.join(", ")}, ali <b>još ne sme ništa da se zaključi</b>: ostatak niza nije pročitan.` : "") });
      });
      f.push({ put: n, done: true, answer: miss, say: miss.length ? `Niz je pročitan, pa prazno polje sada zaista znači „nema ga“. Odgovor je <b>${list(miss)}</b>. Različitih je ${n - miss.length}, dakle nedostaje ${n} − ${n - miss.length} = ${miss.length}.` : `Svi od 1 do ${n} su tu, pa je odgovor prazan niz.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, seen = a.slice(0, f.put);
      return [label("la", left(0, n), 32, "nums"), ...row(a, n, 40, (i) => (f.done ? "seen" : i === f.at ? "active" : i < f.put ? "seen" : "idle")),
        label("lb", left(0, n), 132, "ko je tu"), ...row(range(n).map((i) => (seen.includes(i + 1) ? "da" : null)), n, 140, (i, c) => (f.done ? (c ? "seen" : "compare") : f.at != null && a[f.at] === i + 1 ? "active" : c ? "seen" : "ghost"), { key: "b", sub: (i) => i + 1 }),
        ...result(f.done ? absent(a) : [], n, 262, f.done)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("[4,3,2,7,8,2,3,1]")} nedostaju 5 i 6. Za ${code("[1,1]")} nedostaje 2. Zamisli prozivku: spisak imena je od 1 do n, a niz je lista onih koji su se javili, sa ponovljenim javljanjima.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>n je od 1 do 100.000, i svaki broj je od 1 do n.</li>
        <li><b>Ponavljanja nisu ograničena.</b> Isti broj može da popuni ceo niz, i tada nedostaje svih ostalih n − 1.</li>
        <li>Niz odgovora se u dodatnom pitanju ne računa u memoriju.</li></ul>`],
      ["Zašto mora ceo niz", `
        <p>Da broj postoji, dovoljan je jedan pogodak. Da ne postoji, dokaz je tek ceo pročitan niz: poslednji element uvek može da bude baš onaj koji se čeka. Zato svako rešenje ima dva dela, prvo beleženje, pa prozivku.</p>
        <p>U tome je razlika prema ${problem("0442_find_all_duplicates_in_an_array", "zadatku 442")}. Tamo se pita ko se javlja dvaput, a to se zna istog trenutka, pa je prolaz jedan.</p>`],
      ["Koliko ih nedostaje", `
        <p>Od n mogućih vrednosti nedostaje n minus broj različitih u nizu. Svako ponavljanje pravi tačno jednu prazninu. Ako su brojevi slučajni, nedostaje ih oko 37 %. To se koristi i u merenju, jer dužina odgovora utiče na vreme.</p>`],
      ["Srodni zadaci", `
        <ul><li>${problem("0268_missing_number", "Missing Number")}: nedostaje tačno jedan i ponavljanja nema, pa je dovoljan zbir. Ovde zbir ne pomaže, jer je nepoznatih više, i pomešane su sa ponavljanjima.</li>
        <li>${problem("0041_first_missing_positive", "First Missing Positive")}: traži se samo prvi koji nedostaje, ali brojevi mogu da budu i van opsega.</li>
        <li>${problem("0442_find_all_duplicates_in_an_array", "Find All Duplicates in an Array")}: suprotno pitanje nad istim nizom.</li></ul>`],
    ],
  };

  // ---------- 1. skup ----------
  const hash = {
    id: "skup", tab: "1. Skup", name: "Skup", file: "hash_set", technique: [], title: "Stavi sve u skup, pa prozovi redom", height: 340,
    time: "O(n)", space: "O(n)",
    lead: "Svi brojevi iz niza se stave u skup. Zatim se za svaki broj od 1 do n pita da li je u njemu.",
    pro: "Dva reda, i radi za bilo koje vrednosti, ne samo za brojeve od 1 do n", con: "Za svaki upis i svako pitanje se računa heš; u merenju daleko najsporije",
    why: [["Prednost", "Kad su ključevi tekst ili veliki brojevi, ovo je pravi oblik."], ["Mana", "Heš ovde ništa ne donosi: broj već jeste redni broj mesta."]],
    frames({ a }) {
      const n = a.length, set = [], out = [], f = [], once = onceOf(), FILL = "let present: HashSet<i32> = nums.into_iter().collect();", ASK = "(1..=n).filter(|v| !present.contains(v)).collect()";
      const snap = (o) => f.push({ set: [...set], out: [...out], ...o });
      snap({ hl: ["let n = nums.len() as i32;"], say: `Dužina se pamti pre nego što se niz potroši. Skup je prazan.` });
      a.forEach((v, i) => { const had = set.includes(v); if (!had) set.push(v); snap({ i, hit: v, had, hl: [FILL], say: had ? once("had", `${v} je već u skupu, pa se skup ne menja. Koliko puta se broj javlja, ovim je zaboravljeno, i ne smeta.`, `${v} je već u skupu.`) : once("new", `${v} ulazi u skup.`, `Ulazi ${v}.`) }); });
      for (let v = 1; v <= n; v++) { const there = set.includes(v); if (!there) out.push(v); snap({ v, hit: v, there, hl: [ASK], say: there ? `Prozivka: ${v} je u skupu.` : `Prozivka: ${v} nije u skupu, pa ide u odgovor.` }); }
      snap({ done: true, answer: [...out], hl: ["pub fn find_disappeared_numbers"], say: `Odgovor je <b>${list(out)}</b>. Prozivka ide od 1 naviše, pa je i uređen.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length;
      return [label("la", left(0, n), 32, "nums"), ...row(a, n, 40, (i) => (i === f.i ? "active" : f.i == null && !f.v && !f.done ? "idle" : f.i != null && i > f.i ? "idle" : "seen")),
        label("ls", left(0, n), 132, `present: ${f.set.length} različitih`), ...(f.set.length ? row(f.set, n, 140, (i, v) => (v === f.hit ? (f.had ? "compare" : "found") : "seen"), { key: "s" }) : [mark.cell("s_", left(0, n), 140, S, S, "", { state: "ghost" })]),
        ...(f.v ? [center("ask", 222, `${f.v}: ${f.there ? "tu je" : "nema ga"}`)] : []), ...result(f.out, n, 262, f.done)];
    },
    article: [
      ["Ideja", `
        <p>Zadatak je razlika dva skupa: svi brojevi od 1 do n, bez onih iz niza. ${concept("hashset", "HashSet")} odgovara na pitanje „da li je tu“ u proseku za stalno vreme, pa je ukupno linearno.</p>`],
      ["Zašto je tačno", `
        <p>Kad prozivka počne, u skupu su svi brojevi iz niza i nijedan drugi. Svaki od 1 do n se pita tačno jednom, pa u odgovor uđu baš oni kojih nema, i svaki jednom.</p>`],
      ["Zašto je sporo iako je O(n)", `
        <p>Podrazumevani heš u Rustu je napravljen da odoli namerno loše izabranim ključevima, i zato nije najbrži. Uz to se ovde heš računa po jednom za svaki broj niza i još jednom za svaku prozivku. Polja skupa su razbacana po memoriji, pa je na velikom nizu svako traženje i čekanje na nju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u proseku. <b>Memorija, O(n)</b>: ključ, bajt oznake i prazna mesta, dakle više nego sam niz kad su brojevi različiti.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>collect</code> u <code>HashSet&lt;i32&gt;</code> preskače ponovljene bez ikakvog uslova. Tip mora da se napiše, jer <code>collect</code> ume da napravi mnogo različitih zbirki.</li>
        <li><code>into_iter</code> troši niz, zato je dužina pročitana pre toga.</li></ul>`],
    ],
  };

  // ---------- 2. tabela ----------
  const table = {
    id: "tabela", tab: "2. Tabela viđenih", name: "Tabela viđenih", file: "seen_table", technique: ["Direct addressing"], title: "Spisak za prozivku, sa kvačicama", height: 340,
    time: "O(n)", space: "O(n)",
    lead: "Napravi se spisak od 1 do n i uz svaki broj na koji se naiđe stavi „da“. Na kraju se prepišu oni bez kvačice.",
    pro: "Jednostavno, bez heša, i ulaz ostaje nedirnut", con: "Spisak je još jedan niz dužine n",
    why: [["Prednost", "Kad ulaz treba i posle, a memorija nije uslov, ovo je najbolji izbor."], ["Mana", "Ne odgovara na dodatno pitanje, jer memorija raste sa n."]],
    frames({ a }) {
      const n = a.length, seen = Array(n + 1).fill(false), out = [], f = [], once = onceOf(), READ = "let missing = (1..seen.len()).filter(|&v| !seen[v]);";
      const snap = (o) => f.push({ seen: [...seen], out: [...out], ...o });
      snap({ hl: ["let mut seen = vec![false; nums.len() + 1];"], say: `Spisak ima polja od 0 do ${n}. Polje 0 ne pripada nikome, ali bez njega bi se od svakog broja oduzimala jedinica.` });
      a.forEach((v, i) => { const had = seen[v]; seen[v] = true; snap({ i, v, had, hl: ["seen[x as usize] = true;"], say: had ? once("had", `Broj ${v} opet upisuje „da“ preko „da“. Provera pre upisa nije potrebna: ishod je isti.`, `Polje ${v} već ima „da“.`) : once("new", `Broj ${v} upisuje „da“ u polje ${v}.`, `„Da“ u polje ${v}.`) }); });
      for (let v = 1; v <= n; v++) { if (!seen[v]) out.push(v); snap({ v, ask: true, hl: [READ], say: seen[v] ? `Polje ${v} ima „da“.` : `Polje ${v} je prazno: ${v} nedostaje.` }); }
      snap({ done: true, answer: [...out], hl: ["missing.map(|v| v as i32).collect()"], say: `Odgovor je <b>${list(out)}</b>. Prolaza je bilo dva: jedan kroz niz i jedan kroz spisak.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, w = n + 1, X = (i) => Math.min(62, 700 / w) * (i - (w - 1) / 2) + W / 2 - 23;
      return [label("la", left(0, n), 32, "nums"), ...row(a, n, 40, (i) => (i === f.i ? "active" : f.ask || f.done || i < f.i ? "seen" : "idle")),
        label("ls", X(0), 132, "seen"), ...f.seen.map((s, v) => mark.cell("s" + v, X(v), 140, 46, 46, s ? "da" : "", { sub: String(v), size: 17, state: v === 0 ? "dim" : f.done ? (s ? "seen" : "compare") : v === f.v ? (f.ask ? (s ? "active" : "compare") : f.had ? "compare" : "found") : s ? "seen" : "ghost" })), ...result(f.out, n, 262, f.done)];
    },
    article: [
      ["Ideja", `
        <p>Isto što i skup, samo što je broj ujedno i redni broj polja. To je ${concept("direktno-adresiranje", "direktno adresiranje")}: nema heša, nema traženja, a spisak je već uređen.</p>`],
      ["Zašto je tačno", `
        <p>Posle prvog prolaza je „da“ tačno u poljima brojeva koji postoje. Drugi prolaz pročita svako polje od 1 do n jednom. Polje 0 se preskače, jer bi inače 0 uvek ušla u odgovor.</p>`],
      ["Dva prolaza umesto grananja", `
        <p>Prvi prolaz samo upisuje i nema nijednu odluku, pa ga procesor izvodi bez zastoja. Odluka je tek u drugom, gde se broj ili prepiše ili ne. Kad ih nedostaje oko trećina bez ikakvog pravila, te odluke su nepredvidive, i one čine veći deo vremena.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>. <b>Memorija, O(n)</b>: bajt po broju, dakle četvrtina ulaznog niza.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>for &amp;x in &amp;nums</code> pozajmljuje niz, a uzorak <code>&amp;x</code> odmah daje broj umesto veze.</li>
        <li>U <code>filter</code> stoji <code>|&amp;v|</code>, jer on dobija vezu na element, a kao indeks je potrebna sama vrednost.</li></ul>`],
    ],
  };

  // ---------- 3. svoje mesto ----------
  const place = {
    id: "svoje_mesto", tab: "3. Svoje mesto", name: "Svaki na svoje mesto", file: "own_place", technique: ["Cyclic sort"], title: "Prazna kuća otkriva ko nedostaje", height: 350,
    time: "O(n)", space: "O(1)",
    lead: "Svaki broj se zamenama odvede kući, na mesto v − 1. Posle toga se obiđu sve kuće: gde stoji neko drugi, vlasnik ne postoji.",
    pro: "Bez dodatne memorije, i vidi se i koji su brojevi višak", con: "Svaka zamena čeka prethodnu, pa je na izmešanom nizu sporije od oznaka",
    why: [["Prednost", "Ne koristi znak, pa radi i za brojeve bez znaka."], ["Zamka", "Dva ista broja bi se bez provere menjala zauvek."]],
    frames({ a: input }) {
      const a = [...input], n = a.length, ids = range(n), out = [], f = [], once = onceOf(); let swaps = 0;
      const snap = (o) => f.push({ a: [...a], ids: [...ids], swaps, out: [...out], ...o });
      const READ = "let pairs = wanted.zip(&nums).filter(|(v, x)| v != *x);";
      snap({ hl: ["for i in 0..nums.len() {"], say: `Ispod svakog mesta je broj koji tu stanuje. Kuća ima ${n}, po jedna za svaki broj od 1 do ${n}.` });
      for (let i = 0; i < n; i++) for (;;) {
        const v = a[i], h = v - 1;
        if (a[h] === v) { snap({ i, home: h, stop: true, hl: ["if nums[home] == nums[i] {"], say: h === i ? once("self", `${v} je kod kuće, pa se ide na sledeće mesto.`, `${v} je kod kuće.`) : once("twin", `Kuća broja ${v} je zauzeta istim takvim. Ovaj primerak je višak i ostaje tu, a zamena bi se bez ove provere ponavljala bez kraja.`, `Kuća broja ${v} je zauzeta, pa ovaj ostaje.`) }); break; }
        const other = a[h]; [a[i], a[h]] = [a[h], a[i]]; [ids[i], ids[h]] = [ids[h], ids[i]]; swaps++;
        snap({ i, home: h, hl: ["nums.swap(i, home);"], say: once("swap", `${v} ide kući, a ${other}, koji je tamo stajao, dolazi ovamo. Zatim se i za ${other} pita isto.`, `${v} ide kući, a ovamo dolazi ${other}.`) });
      }
      for (let i = 0; i < n; i++) { const ok = a[i] === i + 1; if (!ok) out.push(i + 1); snap({ look: i, ok, hl: [READ], say: ok ? `Obilazak: u kući ${i + 1} je baš ${i + 1}.` : once("gone", `Obilazak: u kući ${i + 1} stoji ${a[i]}, broj koji već ima svoju. Da ${i + 1} postoji, bio bi ovde. Dakle, nedostaje.`, `U kući ${i + 1} stoji ${a[i]}, pa ${i + 1} nedostaje.`) }); }
      snap({ done: true, answer: [...out], hl: ["pairs.map(|(v, _)| v).collect()"], say: `Odgovor je <b>${list(out)}</b>. ${out.length ? `Čita se <b>čija je kuća</b>, a ne ko u njoj stoji.` : "Svako je kod svoje kuće."} Zamena je bilo ${swaps}.` });
      return f;
    },
    draw(f) {
      const n = f.a.length, swap = f.home != null && !f.stop;
      const m = row(f.a, n, 90, (i, v) => (f.done ? (v === i + 1 ? "seen" : "compare") : f.look != null ? (i === f.look ? (f.ok ? "active" : "compare") : v === i + 1 ? "seen" : "idle") : i === f.home && f.home !== f.i ? (f.stop ? "compare" : "found") : i === f.i ? (f.stop && f.home === f.i ? "found" : "active") : v === i + 1 ? "seen" : "idle"), { key: "n", ids: f.ids });
      range(n).forEach((i) => m.push(label("w" + i, mid(i, n), 160, i + 1, { anchor: "middle", size: 15 })));
      m.push(note("lw", 184, `ispod mesta: ko tu stanuje; zamena do sada: ${f.swaps}`));
      if (f.home != null && f.home !== f.i) m.push(mark.arc("go", mid(f.i, n), mid(f.home, n), 84, { state: swap ? "found" : "compare" }));
      if (f.i != null || f.look != null) m.push(below("i", f.i ?? f.look, n, 196));
      return [...m, ...result(f.out, n, 280, f.done)];
    },
    article: [
      ["Ideja", `
        <p>${concept("ciklicna-zamena", "Ciklična zamena")} dovede svaki broj koji postoji na njegovo mesto. Ostala mesta popune viškovi. Prozivka je tada obilazak: na mestu i treba da stoji i + 1.</p>`],
      ["Zašto je tačno", `
        <p>Petlja napušta mesto i tek kad je broj sa njega kod kuće, ili kad mu je kuća zauzeta istim takvim. U oba slučaja je kuća tog broja popunjena kako treba, i više se ne kvari. Zato na kraju svaki broj koji postoji stoji na svom mestu, a pogrešno mesto znači da vlasnika nema.</p>`],
      ["Šta se čita na kraju", `
        <p>Lako se pogreši pa se vrati broj koji na pogrešnom mestu stoji. To je višak, dakle odgovor na ${problem("0442_find_all_duplicates_in_an_array", "zadatak 442")}. Ovde se vraća redni broj mesta. Zato završni red spaja 1, 2, 3… sa nizom i zadržava prvi član para.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: zamena je najviše onoliko koliko ima različitih brojeva. <b>Memorija, O(1)</b> pored odgovora. Prvobitni raspored je izgubljen.</p>`],
      ["Kad je brže nego što izgleda", `
        <p>Ako je ceo niz isti broj, posle prve zamene više nema šta da se premešta, i ostaje samo poređenje. Najsporije je na velikom izmešanom nizu, gde svaka zamena skoči na drugi kraj memorije.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("zip", "zip")} spaja opseg i niz bez indeksa, a <code>filter</code> dobija par <code>(v, x)</code> kroz vezu. Zato je sa jedne strane <code>v</code>, a sa druge <code>*x</code>.</li>
        <li><code>loop</code> sa <code>break</code> čita mesto <code>home</code> jednom po krugu, a <code>while</code> bi ga računao i u uslovu i u telu.</li></ul>`],
    ],
  };

  // ---------- 4. znak ----------
  const signs = {
    id: "oznake", tab: "4. Oznaka u znaku", name: "Oznaka u znaku broja", file: "sign_marks", best: true, technique: ["In-place modification", "Read and write pointers", "Sign as a marker"], title: "Bez minusa ostaje mesto onog kojeg nema", height: 350,
    time: "O(n)", space: "O(1)",
    lead: "Svaki broj stavi minus na mesto koje mu pripada. Posle celog prolaza, mesta koja su ostala pozitivna pripadaju brojevima kojih nema. I odgovor se piše u isti niz.",
    pro: "Ne zauzima nikakvu novu memoriju, ni za odgovor, a na slučajnim brojevima je u merenju najbrže od četiri", con: "Ulazni niz je potrošen; kad ništa ne nedostaje, tabela ume da bude brža",
    why: [["Zašto je izabrano", "Jedino uz premeštanje odgovara na dodatno pitanje, a od njega je brže."], ["Zamka", "Ponovljen broj ne sme da vrati znak na plus."]],
    frames({ a: input }) {
      const a = [...input], n = a.length, f = [], once = onceOf();
      const snap = (o) => f.push({ a: [...a], ...o });
      const READ = "let place = nums[i].unsigned_abs() as usize - 1;", PUT = "nums[place] = -nums[place].abs();", WRITE = "nums[count] = i as i32 + 1;", GROW = "count += usize::from(missing);";
      snap({ hl: ["pub fn find_disappeared_numbers"], say: `Svi su pozitivni: još niko nije označen. Ispod svakog mesta je broj čiju oznaku ono čuva.` });
      for (let i = 0; i < n; i++) {
        const raw = a[i], v = Math.abs(raw), p = v - 1, was = a[p] < 0; a[p] = -Math.abs(a[p]);
        const read = raw < 0 ? once("hidden", `Na redu je ${show(raw)}. Minus je tuđa oznaka, pa se čita bez njega: <b>${v}</b>. `, `${show(raw)} se čita kao ${v}. `) : `Na redu je ${v}. `;
        snap({ i, p, was, hl: [READ, PUT], say: read + (was ? once("again", `Njegovo mesto već ima minus. Zato se prvo uzima ${code("abs")}, pa minus: ostaje ${show(a[p])}. <b>Samo okretanje znaka bi dalo ${-a[p]}</b>, i ${v} bi izgledao kao da ga nema${times(input, v) % 2 ? "" : ", a tako bi i ostalo do kraja"}.`, `Minus je već tu, i ostaje.`) : `Mesto broja ${v} dobija minus${p === i ? ", i to je baš ovo mesto" : ""}.`) });
      }
      const miss = absent(input); let count = 0;
      snap({ turn: true, count, hl: ["let mut count = 0;"], say: `Niz je pročitan, i tek sada plus nešto znači. ${miss.length ? `Bez minusa ${plural(miss.length, "je mesto", "su mesta", "su mesta")} ${miss.join(", ")}.` : "Takvih mesta nema."} Drugi prolaz ih prepisuje na <b>početak istog niza</b>, a ${code("count")} kaže koliko ih je.` });
      for (let i = 0; i < n; i++) {
        const raw = a[i], missing = raw > 0, at = count; a[at] = i + 1; if (missing) count++;
        snap({ look: i, at, missing, count, hl: [WRITE, GROW], say: missing ? once("gone", `Na mestu broja ${i + 1} je bilo ${raw}, bez minusa: ${i + 1} nedostaje. Upisuje se na početak, i brojač raste na ${count}.`, `Na mestu broja ${i + 1} je bilo ${raw}: nedostaje, i brojač raste na ${count}.`) : once("there", `Na mestu broja ${i + 1} je bilo ${show(raw)}, dakle ${i + 1} postoji. Broj se ipak upiše, ali brojač ostaje ${count}, pa će ga sledeći upis pregaziti. Tako nema grananja.`, `Na mestu broja ${i + 1} je bilo ${show(raw)}: postoji, i brojač ostaje ${count}.`) });
      }
      snap({ count, done: true, answer: a.slice(0, count), hl: ["nums.truncate(count);"], say: `Niz se skrati na ${count}: odgovor je <b>${list(a.slice(0, count))}</b>. Nijedan nov niz nije napravljen.` });
      return f;
    },
    draw(f) {
      const n = f.a.length, second = f.count != null, vals = f.done ? f.a.slice(0, f.count) : f.a;
      const m = vals.map((v, i) => mark.cell("n" + i, left(i, n), 90, S, S, show(v), { size: 20, state: f.done ? "found" : f.look != null ? (i < f.count ? "found" : i === f.at ? "compare" : i <= f.look ? "dim" : v < 0 ? "seen" : "idle") : f.turn ? (v > 0 ? "compare" : "seen") : i === f.p ? (f.was ? "compare" : "found") : i === f.i ? "active" : v < 0 ? "seen" : "idle" }));
      if (!f.done) { range(n).forEach((i) => m.push(label("w" + i, mid(i, n), 160, i + 1, { anchor: "middle", size: 15 }))); m.push(note("lw", 184, "ispod mesta: broj čiju oznaku ono čuva")); }
      if (f.i != null) { if (f.p !== f.i) m.push(mark.arc("go", mid(f.i, n), mid(f.p, n), 84, { state: f.was ? "compare" : "found" })); m.push(below("i", f.i, n, 196)); }
      if (f.look != null) { if (f.at !== f.look) m.push(mark.arc("go", mid(f.look, n), mid(f.at, n), 84, { state: f.missing ? "found" : "ghost" })); m.push(below("i", f.look, n, 196)); }
      m.push(center("cap", 290, f.done ? (f.count ? "ostao je samo odgovor" : "odgovor je prazan") : second ? `count = ${f.count}` : "prvi prolaz: označavanje"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Spisak za prozivku ne mora da bude poseban. Mesta u nizu ima tačno koliko i brojeva od 1 do n, a znak svakog mesta je slobodan. ${concept("oznaka-u-znaku", "Minus na mestu v − 1")} znači „v postoji“.</p>`],
      ["Zašto je znak dovoljan", `
        <p>Za svaku vrednost treba zapamtiti samo jedno: javila se ili nije. To je jedan bit, i ne zavisi od toga koliko se puta javila. Posle prvog prolaza važi:</p>
        <ul><li>ako v postoji, bar jednom je njegovo mesto dobilo minus, i nijedan kasniji korak ga ne skida;</li>
        <li>ako v ne postoji, niko nije pisao na to mesto, i ono je ostalo pozitivno.</li></ul>
        <p>Vrednosti bez znaka se pri tom ne menjaju, pa se svaki broj pročita ispravno i posle tuđe oznake.</p>`],
      ["Zamka: okretanje umesto postavljanja", `
        <p>Oblik <code>nums[place] = -nums[place]</code> deluje isto, ali okreće znak. Broj koji se javi dvaput vrati se na plus i pogrešno prijavi da nedostaje, a onaj koji se javi triput ispadne ispravan. Za prvi primer sa LeetCode-a bi rezultat bio ${code("[2, 3, 5, 6]")} umesto ${code("[5, 6]")}.</p>
        <p>U ${problem("0442_find_all_duplicates_in_an_array", "zadatku 442")} je okretanje dozvoljeno, jer se odluka donosi pri samom susretu, a trećeg javljanja nema.</p>`],
      ["Zašto odgovor sme u isti niz", `
        <p>U drugom prolazu <code>i</code> čita, a <code>count</code> piše (${concept("citanje-i-pisanje", "Read and write pointers")}). Brojač poraste najviše za jedan po koraku, pa nikad nije ispred čitača. Znak na mestu i se pročita pre upisa, a mesta desno od njega ostaju netaknuta.</p>
        <p>U zadatku 442 to ne bi radilo u istom prolazu: tamo se oznake na početku niza još čitaju kad se nađe prvi odgovor.</p>`],
      ["Kad niz treba i posle", `
        <p>Ovo rešenje ulaz potroši i vrati ga kao odgovor. Ako se niz samo pozajmljuje, odgovor mora u nov <code>Vec</code>, a oznake se na kraju obrišu:</p>
        <pre>for x in nums.iter_mut() {
    *x = x.abs();
}</pre>
        <p>Time se tačno vrati prvobitno stanje, jer su svi brojevi bili pozitivni. To je i dalje O(n) i bez dodatne memorije. Testovi proveravaju da je niz posle toga isti kao na početku.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: dva prolaza. <b>Memorija, O(1)</b>, čak i kad se odgovor računa. Cena je što vraćeni <code>Vec</code> i dalje drži prostor za n brojeva; ako dugo živi, <code>shrink_to_fit</code> ga smanji.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("unsigned-abs", "unsigned_abs")} odmah daje <code>u32</code>, pa pretvaranje u <code>usize</code> ne može da dobije negativan broj.</li>
        <li><code>usize::from(missing)</code> pretvara <code>bool</code> u 0 ili 1.</li>
        <li>${concept("truncate", "truncate")} samo smanji dužinu. Ništa se ne kopira.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 448, title: "Find All Numbers Disappeared in an Array", difficulty: "Lako", url: "https://leetcode.com/problems/find-all-numbers-disappeared-in-an-array/",
    meta: {
      date: "2026-12-30",
      card: "slobodan-broj",
      summary: "U nizu od n brojeva od 1 do n, sa ponavljanjima, nađi sve brojeve kojih nema, bez dodatne memorije.",
      topics: ["Array", "Hash table"],
      techniques: ["Cyclic sort", "Direct addressing", "In-place modification", "Read and write pointers", "Sign as a marker"],
      structures: ["HashSet", "Vec"],
      rust: ["truncate", "unsigned_abs", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "nums", size: 30 }],
      presets: [
        { label: "Dvaput i triput", values: { a: "6, 3, 1, 6, 3, 7, 3" } },
        { label: "LeetCode 1", values: { a: "4, 3, 2, 7, 8, 2, 3, 1" } },
        { label: "LeetCode 2", values: { a: "1, 1" } },
        { label: "Svi isti", values: { a: "4, 4, 4, 4, 4" } },
        { label: "Ništa ne nedostaje", values: { a: "3, 1, 5, 2, 4" } },
        { label: "Jedan broj", values: { a: "1" } },
      ],
      parse(q) {
        const a = q.a.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj od 1 naviše.`); return +t; });
        if (!a.length || a.length > MAX_N) throw new Error(`nums: za prikaz treba od 1 do ${MAX_N} brojeva.`);
        const bad = a.find((v) => v < 1 || v > a.length);
        if (bad != null) throw new Error(`nums: niz ima ${numbers(a.length)}, pa ${bad} nije u opsegu od 1 do ${a.length}.`);
        return { a };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = 1 + Math.floor(rnd() * n);
        return { a: rnd() < 0.2 ? range(n).map((i) => n - i) : Array.from({ length: n }, () => 1 + Math.floor(rnd() * top)) };
      },
      /** Nezavisno od scena: rastući, nijedan nije u nizu, a zajedno sa nizom daju sve od 1 do n. */
      valid: ({ a }, ans) => ans.every((v, i) => !a.includes(v) && (i === 0 || ans[i - 1] < v)) && new Set([...a, ...ans]).size === a.length && ans.every((v) => v >= 1 && v <= a.length),
    },
    scenes: [task, hash, table, place, signs],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "slučajni brojevi"], ["full", "ništa ne nedostaje"], ["same", "svi isti"], ["sorted", "slučajni, uređeni"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Pravljenje ulaza i oslobađanje memorije se ne mere.",
      verdictTitle: "Izabrano: oznaka u znaku broja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const N = 100000, m = at("random", N), k = at("random", 1000), z = at("full", N), names = { hash_set: "skup", seen_table: "tabela", own_place: "svoje mesto" }, kinds = { random: "slučajni brojevi", full: "ništa ne nedostaje", same: "svi isti", sorted: "uređeni" };
        const loses = Object.keys(names).flatMap((q) => Object.keys(kinds).flatMap((l) => {
          const rows = bench[l].filter((r) => r[q] < r.sign_marks * 0.97); if (!rows.length) return [];
          const worst = rows.reduce((a, b) => (b.sign_marks / b[q] > a.sign_marks / a[q] ? b : a));
          return [`od rešenja „${names[q]}“ kad je ulaz „${kinds[l]}“, za n = ${rows.map((r) => num(r.n)).join(", ")} (najviše ${x(worst.sign_marks, worst[q])} puta: ${t(worst.sign_marks)} prema ${t(worst[q])})`];
        }));
        return `<p>O(n) vremena, a nova memorija se ne zauzima ni za odgovor. Za ${num(N)} slučajnih brojeva traje ${t(m.sign_marks)}, a za 1.000 ${t(k.sign_marks)}.</p>
        <ul><li><b>Zašto ne svaki na svoje mesto:</b> ista složenost, a za ${num(N)} slučajnih brojeva ${x(m.own_place, m.sign_marks)} puta sporije.</li>
        <li><b>Zašto ne tabela:</b> traži još jedan niz, a za 1.000 slučajnih brojeva traje ${t(k.seen_table)}, ${x(k.seen_table, k.sign_marks)} puta duže. Razlog nije sama tabela, nego nov niz za odgovor i nepredvidivo grananje pri čitanju.</li>
        <li><b>Zašto ne skup:</b> za ${num(N)} slučajnih brojeva ${t(m.hash_set)}, ${x(m.hash_set, m.sign_marks)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice nigde na merenim veličinama."}</li>
        <li><b>Koliko donosi pisanje u isti niz:</b> iste oznake, a odgovor u novom <code>Vec</code>, za 1.000 slučajnih brojeva traju ${t(k.push)} umesto ${t(k.sign_marks)}. Kad se isto uradi sa tabelom, ona za ${num(N)} slučajnih brojeva traje ${t(m.table_reuse)}, a kad ništa ne nedostaje ${t(z.table_reuse)} prema ${t(z.sign_marks)} za izabrano. Ko ima memoriju za tabelu, na velikim nizovima dobija i na vremenu.</li></ul>`;
      },
      article: [
        ["Dva odvojena dobitka", `
          <p>Izabrano rešenje spaja dve stvari koje nemaju veze jedna sa drugom.</p>
          <ul><li><b>Oznake u znaku</b> štede memoriju. Same po sebi uglavnom ne ubrzavaju: svaki korak mora da pročita staru vrednost sa tuđeg mesta, pa da je vrati sa minusom, a tabela samo upisuje.</li>
          <li><b>Odgovor u istom nizu, bez grananja</b>, štedi vreme. Ne raste nov <code>Vec</code>, i procesor ne pogađa da li broj nedostaje.</li></ul>
          <p>Drugi dobitak važi i za tabelu, i zato je u merenju posebno prikazana tabela koja odgovor piše u ulazni niz.</p>`],
        ["Šta ostane od ulaza", `
          <table><thead><tr><th>rešenje</th><th>dodatna memorija</th><th>ulaz posle poziva</th></tr></thead><tbody>
          <tr><td>skup</td><td>O(n), najviše</td><td>nedirnut</td></tr>
          <tr><td>tabela</td><td>O(n), bajt po broju</td><td>nedirnut</td></tr>
          <tr><td>svoje mesto</td><td>O(1)</td><td>premešten, bez povratka</td></tr>
          <tr><td>oznaka u znaku</td><td>O(1)</td><td>pretvoren u odgovor; oblik sa novim nizom može da se vrati</td></tr></tbody></table>`],
        ["Isto u stvarnom programu", `
          <p>Brojevi stolova, sedišta ili licenci idu od 1 do n, a u spisku su zauzeti. Slobodni su baš oni koji u spisku nedostaju, a isti broj može greškom da bude upisan dvaput. Tu je tabela pravi izbor: spisak je potreban i posle, a n je malo.</p>
          <p>Kad je opseg ogroman, na primer brojevi računa od milion naviše, a u njemu je malo rupa, bolje je urediti i ispisati <b>raspone</b> koji nedostaju, kao u ${problem("0163_missing_ranges", "zadatku 163")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gruba sila.</b> Za svaki broj od 1 do n pretražiti niz, O(n²). U testovima služi kao merilo.</li>
          <li><b>Sortiranje.</b> Uredi, pa čitaj rupe između suseda, O(n log n). Sporije od traženog, a ništa novo u odnosu na ${problem("0442_find_all_duplicates_in_an_array", "zadatak 442")}, gde je prikazano.</li>
          <li><b>Dodavanje broja n</b> na mesto v − 1 umesto minusa. Mesta koja ostanu do n pripadaju brojevima kojih nema. Radi, ali se kod mnogo ponavljanja prelije: 100.000 puta po 100.000 ne staje u <code>i32</code>.</li>
          <li><b>Jedan bit po broju</b> umesto bajta. Ista tabela, osam puta manja, uz pomeranje bitova pri svakom upisu.</li></ul>`],
      ],
    },
  });
})();
