// Nested and flat Vec: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(rows: usize) -> ", W = 3;
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const begin = (say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say });
  // Broj 23 je u drugom redu i trećoj koloni, pa se po samom broju vidi odakle je.
  const line = (r) => [1, 2, 3].map((c) => 10 * r + c), upto = (n) => Array.from({ length: n }, (_, i) => i + 1), numbers = (n) => upto(n).flatMap(line);
  const lit = (...at) => ({ on: Object.fromEntries(at.map((i) => [i, "active"])) });
  const vec = (len, cap, o = {}) => v("table", `ptr, len ${len}, cap ${cap}`, { to: "t", ...o });

  // ---------- ugnježđen oblik ----------
  /** Zapisi o redovima; `who` su brojevi redova, redom kojim stoje u nizu. */
  const records = (who, n, o = {}) => ({ id: "t", title: `zapisi: ${n} × 24 bajta`, cells: who.map((r) => `r${r}`), cap: n, to: who.map((r) => `r${r}`), ...o });
  const row = (r, o = {}) => ({ id: `r${r}`, title: `r${r}: 12 bajtova`, cells: line(r), ...o });
  const rowsOf = (n, o = () => ({})) => upto(n).map((r) => row(r, o(r)));
  const whole = (n, o = {}, each) => [records(o.who ?? upto(n), n, o), ...rowsOf(n, each)];

  const nested = {
    id: "ugnjezden", tab: "1. Vec<Vec<T>>", name: "Niz nizova", file: "nested", title: "Svaki red je na svom mestu", ...pic(410),
    lead: "Spoljni niz ne sadrži brojeve. U njemu je za svaki red po jedan zapis od tri reči, <code>ptr</code>, <code>len</code> i <code>cap</code>, a brojevi su negde drugde.",
    pro: "Redovi smeju da budu različite dužine, i svaki raste za sebe", con: "Traženja memorije ima koliko i redova, plus jedno, a do broja su dva skoka",
    article: [
      ["Zašto spoljni niz ne sadrži brojeve", `<p>Element niza je ceo <code>Vec&lt;i32&gt;</code>, a on je uvek 24 bajta, ma koliko brojeva imao. Zato svi elementi mogu da budu iste veličine i kad redovi nisu iste dužine. Isto je sa rečima na stranici <a href="../vec_of_strings/index.html">Vec of Strings</a>; razlika je samo u tome šta je na kraju drugog skoka.</p>`],
      ["Koliko to košta", `<p>Za r redova po 3 broja: r + 1 blokova, i 24 · r + 12 · r bajtova. Zapisi su ovde dvaput veći od samih brojeva. Kad su redovi dugački, to se ne primećuje: tabela od 1000 × 1000 brojeva <code>i32</code> ima 4.000.000 bajtova brojeva i 24.000 bajtova zapisa. Ali blokova je i tada 1001. Test: <code>blocks_and_bytes</code>.</p><p>Dodeljivač memorije uz svaki blok vodi i svoju evidenciju. Koliko, zavisi od njega, i ovde nije računato.</p>`],
      ["Dužina se pamti u svakom redu", `<p>Ništa ne garantuje da su svi redovi iste širine. Ako tabela to mora da bude, proveri pri pravljenju ili uzmi drugi oblik.</p>`],
      ["Nisu isti red više puta", `<p><code>vec![vec![0; 3]; 2]</code> kopira unutrašnji niz za svaki red, pa su to dva posebna bloka. Izmena u jednom se u drugom ne vidi. Test: <code>vec_macro_makes_separate_rows</code>.</p>`],
    ],
    number: true,
    frames({ rows: n }) {
      const f = [begin(`Tabela ima redova: ${code(n)}, a kolona 3. Broj ${code(23)} znači: drugi red, treća kolona.`),
        { stack: [run(vec(0, n, ON))], heap: [records([], n)], count: [1, 0], hl: ["Vec::with_capacity(rows);"], say: `Traži se mesto za ${code(n)} zapisa po 24 bajta. To je mesto za podatke <b>o redovima</b>. Za same brojeve još nema mesta nigde.` }];
      for (const r of upto(n)) f.push({ stack: [run(vec(r, n, ON))], heap: [records(upto(r), n, lit(r - 1)), ...rowsOf(r, (k) => (k === r ? ON : {}))], count: [r + 1, 0], hl: ["table.push("], say: r === 1 ? `${code("vec!")} traži poseban blok za tri broja, a ${code("push")} u spoljni niz upisuje samo zapis o njemu. Strelica sada polazi sa heap-a na heap.` : `Red ${code(r)} opet traži svoje mesto. Na slici su redovi jedan ispod drugog, ali ništa ne obećava da su u memoriji susedni.` });
      const R = (o) => v("row", "adresa", { to: "t", borrow: true, ...o });
      f.push({ stack: [run(vec(n, n), R(ON))], heap: whole(n, lit(1)), count: [n + 1, 0], hl: ["let row: &Vec<i32> = &table[1];"], say: `Prvi skok: od ${code("table")} do zapisa o drugom redu. ${code("row")} pokazuje na zapis, a ne na brojeve.` });
      f.push({ stack: [run(vec(n, n), R())], heap: whole(n, lit(1), (r) => (r === 2 ? lit(2) : {})), count: [n + 1, 0], hl: ["row[2]"], say: `Drugi skok: iz zapisa se čita adresa reda, pa treći broj u njemu, ${code(23)}. Obe granice se proveravaju: ima li reda 1, i ima li u njemu kolone 2.` });
      f.push({ stack: [], heap: [records([], n, FREED), ...rowsOf(n, () => FREED)], count: [n + 1, n + 1], answer: "23", hl: ["row[2]"], say: `Na kraju se svaki red oslobađa posebno, pa zapisi. Oslobađanja: ${code(n + 1)}, isto koliko i traženja.` });
      return f;
    },
  };

  // ---------- jedan blok ----------
  const block = (n, k = n, o = {}) => ({ id: "t", title: `${n * W} brojeva, ${n * W * 4} bajtova`, cells: numbers(k), cap: n * W, ...o });
  const span = (r) => [0, 1, 2].map((c) => (r - 1) * W + c);
  const flat = {
    id: "jedan_blok", tab: "2. Vec<T>", name: "Jedan niz", file: "flat", title: "Tabela je dogovor o računanju mesta", ...pic(230),
    lead: "Svi brojevi su u jednom bloku, red za redom. Da je to tabela, ne piše nigde: zna se samo po tome kako se računa mesto.",
    pro: "Jedno traženje memorije, bez ijednog zapisa o redovima", con: "Širinu moraš da nosiš sa sobom, a pogrešna kolona ne mora da se primeti",
    article: [
      ["Odakle red · širina + kolona", `<p>Pre reda sa brojem <i>red</i> stoji tačno toliko celih redova, i svaki ima <i>širina</i> brojeva. Zatim se u samom redu preskoči još <i>kolona</i> brojeva. Za drugi red i treću kolonu, brojano od nule: 1 · 3 + 2 = 5.</p><p>Česta greška je množenje <b>brojem redova</b>. Na kvadratnoj tabeli se ne vidi, jer su ta dva broja ista. Zato probaj i na tabeli koja nije kvadratna.</p>`],
      ["Nazad od mesta do reda i kolone", `<p>Red je <code>at / width</code>, a kolona <code>at % width</code>.</p>`],
      ["Ceo red kao pogled", `<p><code>&amp;table[r * width..(r + 1) * width]</code> daje jedan red, a <code>table.chunks_exact(width)</code> sve redom. Ni jedno ni drugo ništa ne prepisuje. Više o drugom: <a href="../../concepts/chunks-exact.html">chunks_exact</a>.</p>`],
      ["Šta je teže nego kod niza nizova", `<ul><li>Dodavanje <b>kolone</b> pomera sve brojeve iza nje. Dodavanje reda na kraj je lako.</li><li>Zamena dva reda prepisuje sve njihove brojeve, umesto dva zapisa.</li><li>Redovi različite dužine ne mogu, osim uz poseban spisak početaka.</li></ul>`],
      ["Gde staviti širinu", `<p>U strukturu, zajedno sa brojevima: <code>struct Grid { width: usize, cells: Vec&lt;i32&gt; }</code>, sa metodom koja računa mesto. Tada se račun piše jednom, a provera kolone ima gde da stoji.</p>`],
    ],
    number: true,
    frames({ rows: n }) {
      const w = (o) => v("width", W, o), at = (o) => v("at", 5, o), rc = (o) => v("row, col", "1, 2", o), T = (k, o) => vec(k * W, n * W, o);
      const f = [begin("Ista tabela, isti brojevi, a cilj je da se memorija traži samo jednom."),
        { stack: [run(w(ON), T(0, ON))], heap: [block(n, 0)], count: [1, 0], hl: ["let width = 3;", "Vec::with_capacity(rows * width);"], say: `Mesto za svih ${code(`${n} · 3 = ${n * W}`)} brojeva, odjednom. Širina je u posebnoj promenljivoj, jer je niz ne zna.` }];
      for (const r of upto(n)) f.push({ stack: [run(w(), T(r, ON))], heap: [block(n, r, lit(...span(r)))], count: [1, 0], hl: ["table.extend("], say: r === 1 ? `Prvi red ide na početak. Nema zapisa o redu i nema novog bloka.` : `Red ${code(r)} počinje na mestu ${code((r - 1) * W)}, odmah iza kraja prethodnog.` });
      f.push({ stack: [run(w(ON), T(n), rc(ON), at(ON))], heap: [block(n, n, lit(...span(2)))], count: [1, 0], hl: ["let (row, col) = (1, 2);", "let at = row * width + col;"], say: `Preskače se jedan ceo red, dakle 3 broja, pa još 2 broja u drugom redu. Mesto je ${code(5)}. Ovo je običan račun, bez ijednog čitanja sa heap-a.` });
      f.push({ stack: [run(w(), T(n), rc(), at())], heap: [block(n, n, lit(5))], count: [1, 0], hl: ["table[at]"], say: `Jedan skok, pravo do broja ${code(23)}. Proverava se samo jedna granica: da li je 5 manje od ${code(n * W)}.` });
      f.push({ stack: [], heap: [block(n, n, FREED)], count: [1, 1], answer: "23", hl: ["table[at]"], say: `Jedno oslobađanje za celu tabelu, i sa ${code(n)} reda i sa hiljadu.` });
      return f;
    },
  };

  const arrays = {
    id: "nizovi", tab: "3. Vec<[T; N]>", name: "Niz redova stalne širine", file: "arrays", title: "Jedan blok, a širinu zna prevodilac", ...pic(230),
    lead: "Kad se širina zna pri pisanju programa, red može da bude <code>[i32; 3]</code>. Takav red nema svoj zapis: element niza su sami brojevi.",
    pro: "Jedan blok i zapis <code>table[1][2]</code>, uz proverenu kolonu", con: "Širina mora da bude stalna, poznata pri prevođenju",
    article: [
      ["Ista memorija, drugi tip", `<p>Bajtovi na heap-u su isti kao u prethodnom programu: 12 po redu, red za redom, bez praznog između. Test <code>rows_of_arrays_touch</code> proverava da kraj prvog reda i početak drugog imaju istu adresu. Razlika je u tome što <code>len</code> sada broji redove, a množenje sa 3 piše prevodilac.</p>`],
      ["Šta se dobija", `<ul><li>Red pogrešne dužine ne prolazi: <code>table.push([11, 12])</code> daje <code>E0308</code>.</li><li><code>table[0][3]</code> ne može da pređe u sledeći red. Kad je indeks napisan kao broj, prevodilac odbije već i program; inače stiže panika.</li><li><code>table.as_flattened()</code> daje isti blok kao <code>&amp;[i32]</code>, bez prepisivanja.</li></ul>`],
      ["Pazi na prepisivanje", `<p><code>let row = table[1];</code> prepisuje ceo red, jer je niz brojeva <code>Copy</code>. Za 12 bajtova je to nevažno, za <code>[f64; 1000]</code> je 8000 bajtova. Tada piši <code>&amp;table[1]</code>.</p>`],
      ["Kada ga uzeti", `<p>Tačke u prostoru, boje sa tri dela, polje šaha, matrica 4 × 4. Kad širina stiže iz datoteke ili od korisnika, ostaje jedan <code>Vec</code> sa računanjem mesta.</p>`],
    ],
    number: true,
    frames({ rows: n }) {
      const b = (k, o) => block(n, k, { title: `${n} × [i32; 3], ${n * 12} bajtova`, ...o }), T = (k, o) => vec(k, n, o), R = (o) => v("row", "[21, 22, 23]", { size: 12, ...o });
      const f = [begin("Širina je uvek 3, pa može da se upiše u tip."),
        { stack: [run(T(0, ON))], heap: [b(0)], count: [1, 0], hl: ["Vec::with_capacity(rows);"], say: `Kapacitet je ${code(n)}, a mesta ima za ${code(n * W)} brojeva: jedan element niza je ceo red od 12 bajtova.` }];
      for (const r of upto(n)) f.push({ stack: [run(T(r, ON))], heap: [b(r, lit(...span(r)))], count: [1, 0], hl: ["table.push("], say: r === 1 ? `Isti ${code("push")} kao u prvom programu, a drugačija slika. Upisuju se sami brojevi, pa novog bloka nema.` : `Red ${code(r)} staje odmah iza prethodnog. ${code("len")} broji redove, a ne brojeve.` });
      f.push({ stack: [run(T(n), R(ON))], heap: [b(n, lit(...span(2)))], count: [1, 0], hl: ["let row = table[1];"], say: `Drugi red se prepisuje na stack, svih 12 bajtova. Kod niza nizova bi ovakav red bio greška, jer ${code("Vec")} nije ${code("Copy")}.` });
      f.push({ stack: [run(T(n), R(ON))], heap: [b(n)], count: [1, 0], hl: ["row[2]"], say: `Treći broj se čita iz kopije, sa stack-a. Kolona se proverava prema dužini reda, 3.` });
      f.push({ stack: [], heap: [b(n, FREED)], count: [1, 1], answer: "23", hl: ["row[2]"], say: `Jedan blok, jedno oslobađanje.` });
      return f;
    },
  };

  const wrongColumn = {
    id: "kolona", tab: "4. Pogrešna kolona", name: "Kolona koje nema", file: "wrong_column", title: "Jedan oblik kaže None, drugi vrati tuđ broj", ...pic(480),
    lead: "Traži se četvrta kolona prvog reda, a kolone su tri. Isti pogrešan zahtev ide u oba oblika tabele.",
    pro: "Niz nizova zna gde je kraj svakog reda", con: "U jednom bloku kraj reda ne postoji, pa ni upozorenja",
    article: [
      ["Zašto nema greške", `<p>Mesto 0 · 3 + 3 = 3 postoji u nizu. Rust proverava ono što zna, a to je dužina celog niza. Da je to početak drugog reda, zna samo onaj ko je smislio račun. Memorija nije ugrožena, ali je rezultat pogrešan, i to bez ikakvog traga.</p>`],
      ["Kada se ipak primeti", `<p>Samo u poslednjem redu, jer iza njega nema ničega. Tada stiže <code>None</code> ili panika. Test koji proba samo donji desni ugao zato stvori utisak da se kolona proverava.</p>`],
      ["Kako se popravlja", `<ul><li>Proveri kolonu na jednom mestu, u metodi: <code>if col &lt; self.width { self.cells.get(row * self.width + col) } else { None }</code>.</li><li>Uzmi prvo red kao pogled, pa u njemu kolonu: <code>table[r * width..][..width][col]</code>. Drugi isečak vraća granicu reda.</li><li>Ako je širina stalna, uzmi <code>Vec&lt;[T; N]&gt;</code>.</li></ul>`],
      ["Šta nije nacrtano", `<p><code>line</code> je zatvorenje koje pravi jedan red, a <code>concat</code> prepisuje sve redove u nov, jedan blok. <code>width</code> je 3.</p>`],
    ],
    frames({ rows: n }) {
      const N = (o) => v("nested", `ptr, len ${n}, cap ${n}`, { to: "t", ...o }), F = (o) => v("flat", `ptr, len ${n * W}, cap ${n * W}`, { to: "f", ...o }), big = (o) => ({ ...block(n), id: "f", title: `flat: ${n * W} brojeva`, ...o });
      const safe = (o) => v("safe", "None", o), idx = (o) => v("row, col", "0, 3", o);
      const f = [begin("Kolone su 0, 1 i 2. Neko je pogrešio i traži kolonu 3."),
        { stack: [run(N(ON))], heap: whole(n), count: [n + 1, 0], hl: ["let nested: Vec<_> ="], say: `Prvi oblik: svaki red je u svom bloku, i svaki zna svoju dužinu.` },
        { stack: [run(N(), F(ON))], heap: [...whole(n), big()], count: [n + 2, 0], hl: ["nested.concat();"], say: `Drugi oblik: isti brojevi prepisani u jedan blok.` },
        { stack: [run(N(), F(), idx(ON), safe(ON))], heap: [...whole(n, lit(0), (r) => (r === 1 ? { on: { 0: "compare", 1: "compare", 2: "compare" } } : {})), big()], count: [n + 2, 0], hl: ["let safe = nested[row].get(col);"], say: `Red 0 postoji. U njegovom zapisu piše ${code("len 3")}, pa kolone 3 nema: ${code("None")}. Da je umesto ${code("get")} pisalo ${code("[col]")}, program bi stao uz paniku.` },
        { stack: [run(N(), F(), idx(), safe(), v("silent", "Some(adresa)", { to: "f", borrow: true, ...BAD }))], heap: [...whole(n), big({ on: { 3: "compare" } })], count: [n + 2, 0], hl: ["let silent = flat.get(row * width + col);"], say: `Mesto je ${code("0 · 3 + 3 = 3")}. Ono postoji, pa stiže broj ${code(21)}. A to je <b>prvi broj sledećeg reda</b>.` },
        { stack: [], heap: [records([], n, FREED), ...rowsOf(n, () => FREED), big(FREED)], count: [n + 2, n + 2], answer: "None Some(21)", hl: ["format!("], say: `Isto pitanje, dva odgovora. Prvi priznaje da kolone nema, a drugi izgleda kao ispravan rezultat.` }];
      return f;
    },
  };

  const ERR = "E0499: table je već pozajmljen za izmenu, kroz a";
  const LINES = ".map(line).collect();";
  const twoRows = {
    id: "greska", tab: "5. E0499", name: "Dva reda odjednom", file: "two_rows", fails: "E0499", title: "Dva različita reda, a jedna ista pozajmica", ...pic(480),
    lead: "Prvi i drugi red su na različitim mestima, pa se izmene ne bi sudarile. Prevodilac to ipak ne može da zaključi iz <code>table[0]</code> i <code>table[1]</code>.",
    pro: "Ista provera hvata i slučaj kad su oba indeksa ista", con: "Odbija i program koji bi radio ispravno",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0499]: cannot borrow \`table\` as mutable more than once at a time</code>. Odmah nudi i rešenje: <code>use \`.split_at_mut(position)\` to obtain two mutable non-overlapping sub-slices</code>.</p>`],
      ["Zašto pozajmi ceo niz", `<p><code>table[0]</code> na <code>Vec</code>-u je poziv <code>index_mut(&amp;mut table, 0)</code>. Iz potpisa se vidi samo da rezultat dolazi iz cele tabele. Broj 0 je vrednost, a ne deo tipa, pa ga provera pozajmica ne gleda. Da piše <code>table[i]</code> i <code>table[j]</code>, ni čovek ne bi znao da li su različiti.</p>`],
      ["Kod polja strukture prolazi", `<p><code>&amp;mut s.a</code> i <code>&amp;mut s.b</code> smeju zajedno, jer su imena polja poznata pri prevođenju. O tome je stranica <a href="../../rust_patterns/split_borrows/index.html">Split borrows</a>.</p>`],
      ["Drugi oblici tabele ne pomažu", `<p>Isto se dobija i za <code>Vec&lt;[i32; 3]&gt;</code>. Problem nije u tome gde su brojevi, nego u tome kako se do njih dolazi.</p>`],
    ],
    frames({ rows: n }) {
      const a = (o) => v("a", "adresa", { to: "t", borrow: true, ...o }), b = (o) => v("b", "adresa", { to: "t", ...o });
      return [begin("Treba zameniti prva dva reda. Za to su potrebna oba, i oba za izmenu."),
        { stack: [run(vec(n, n, ON))], heap: whole(n), count: [n + 1, 0], hl: [LINES], say: `Tabela kao u prvom programu.` },
        { stack: [run(vec(n, n), a(ON))], heap: whole(n, lit(0)), count: [n + 1, 0], hl: ["let a = &mut table[0];"], say: `${code("a")} dobija pravo izmene. Za prevodioca je pozajmljena <b>cela</b> ${code("table")}, a ne samo prvi zapis.` },
        { stack: [run(vec(n, n, BAD), a())], heap: whole(n, lit(0)), count: [n + 1, 0], error: ERR, hl: ["let b = &mut table[1];"], say: `Za ${code("b")} bi ${code("table")} morala da se pozajmi još jednom, dok se ${code("a")} koristi u redu ispod. Tu staje.` },
        { stack: [run(vec(n, n), a(), b({ bad: true, ...BAD }))], heap: whole(n, { on: { 0: "active", 1: "compare" } }), count: [n + 1, 0], error: ERR, answer: "ne prevodi se: E0499", hl: ["std::mem::swap(a, b);"], say: `Da se prevede, ovog puta bi sve bilo u redu: zapisi su različiti. Ali sa dva ista indeksa ${code("a")} i ${code("b")} bi bili dva prava izmene nad istim mestom, a potpis bi bio isti. Zato to mora da se kaže drugačije.` },
      ];
    },
  };

  const split = {
    id: "podela", tab: "6. split_at_mut", name: "Dva dela bez preklapanja", file: "split", number: true, title: "Tabela se podeli, i zameni se 48 bajtova", ...pic(410),
    lead: "<code>split_at_mut(1)</code> uzme pozajmicu jednom i vrati dva pogleda: pre reda 1 i od njega. Pošto se delovi ne preklapaju, iz svakog sme da se uzme po jedan red.",
    pro: "Dva reda za izmenu, bez kopiranja i bez <code>unsafe</code> u tvom kodu", con: "Indeksi u drugom delu počinju iznova od nule",
    article: [
      ["Šta se zameni", `<p><code>mem::swap</code> zameni dva zapisa od po 24 bajta. Brojevi ostaju na svojim adresama, ma koliko red bio dugačak; test: <code>swapping_rows_leaves_the_numbers</code>. To je ono u čemu je niz nizova bolji od jednog bloka.</p>`],
      ["Ista stvar u jednom bloku", `<p>Tamo se deli na mestu gde počinje drugi red: <code>table.split_at_mut(width)</code>, pa <code>top.swap_with_slice(&amp;mut rest[..width])</code>. Prepisuju se svi brojevi oba reda, jer drugog traga o redu nema. Test: <code>swapping_rows_in_one_block</code>.</p>`],
      ["Kraći putevi", `<ul><li>Samo zamena: <code>table.swap(0, 1)</code>. Za ovaj program je to dovoljno; duži oblik treba kad se sa redovima radi nešto drugo.</li><li>Prva dva elementa: <code>if let [a, b, ..] = &amp;mut table[..]</code>.</li><li>Bilo koja dva: <code>table.get_disjoint_mut([i, j])</code>, koji vrati <code>Err</code> kad su indeksi isti ili van granica.</li><li>Dovoljno je čitati drugi red: ponekad <code>clone</code>, ili <code>mem::take</code> reda pa vraćanje.</li></ul>`],
      ["Kako podela radi iznutra", `<p>To, i ostale metode iz iste porodice, opisuje <a href="../../concepts/split-at-mut.html">split_at_mut</a>. Ovde je važno samo da oba pogleda gledaju u isti blok na heap-u, i da se ništa ne prepisuje.</p>`],
    ],
    frames({ rows: n }) {
      const top = (o) => v("top", "ptr, len 1", { to: "t", borrow: true, ...o }), rest = (o) => v("rest", `ptr, len ${n - 1}`, { to: "t", off: 24, borrow: true, ...o }), a = (o) => v("a", "adresa", { to: "t", borrow: true, ...o }), b = (o) => v("b", "adresa", { to: "t", off: 24, borrow: true, ...o });
      const T = (o) => vec(n, n, o), who = [2, 1, ...upto(n).slice(2)], parts = { on: Object.fromEntries(upto(n).map((r) => [r - 1, r === 1 ? "active" : "found"])) };
      return [begin("Isti posao kao u prethodnom programu, uz jedan red više."),
        { stack: [run(T(ON))], heap: whole(n), count: [n + 1, 0], hl: [LINES], say: `Prvi zapis vodi do reda ${code("r1")}, drugi do ${code("r2")}.` },
        { stack: [run(T(), top(ON), rest(ON))], heap: whole(n, parts), count: [n + 1, 0], hl: ["table.split_at_mut(1);"], say: `Jedan poziv, jedna pozajmica, dva pogleda. ${code("top")} ima samo prvi zapis, a ${code("rest")} ostale. Podeljeni su zapisi; brojevi se u ovome ne pominju.` },
        { stack: [run(T(), top(), rest(), a(ON), b(ON))], heap: whole(n, lit(0, 1)), count: [n + 1, 0], hl: ["let a = &mut top[0];", "let b = &mut rest[0];"], say: `${code("a")} je iz jednog dela, ${code("b")} iz drugog, pa prevodilac nema šta da zameri. Drugi red tabele je u ${code("rest")} na mestu ${code(0)}.` },
        { stack: [run(T(), top(), rest(), a(), b())], heap: whole(n, { who, ...lit(0, 1) }), count: [n + 1, 0], hl: ["std::mem::swap(a, b);"], say: `Zamenjena su dva zapisa, ukupno 48 bajtova. Blokovi ${code("r1")} i ${code("r2")} se nisu pomerili: prvi zapis sada vodi do ${code("r2")}, a drugi do ${code("r1")}.` },
        { stack: [run(T(ON))], heap: whole(n, { who, ...lit(0) }, (r) => (r === 2 ? lit(0) : {})), count: [n + 1, 0], hl: ["table[0][0]"], say: `Pogledi se više ne koriste, pa ${code("table")} opet sme direktno. Prvi zapis vodi do reda ${code("r2")}, i u njemu je prvi broj ${code(21)}.` },
        { stack: [], heap: [records([], n, FREED), ...rowsOf(n, () => FREED)], count: [n + 1, n + 1], answer: "21", hl: ["table[0][0]"], say: `Za zamenu nije tražen nijedan nov blok: traženo je ${code(n + 1)}, i isto toliko oslobođeno.` },
      ];
    },
  };

  LC.start({
    title: "Nested and flat Vec", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Ista tabela kao Vec<Vec<T>>, jedan Vec<T> i Vec<[T; N]>: koliko je blokova na heap-u, kako se računa mesto i kako se menjaju dva reda odjednom.",
    main: { param: "rows", arg: ({ rows }) => ({ name: "count", kind: "copy", lit: String(rows), shown: String(rows), value: rows }) },
    input: {
      fields: [{ id: "rows", label: "broj redova", size: 4 }],
      presets: [{ label: "Tri reda", values: { rows: "3" } }, { label: "Dva reda", values: { rows: "2" } }, { label: "Četiri reda", values: { rows: "4" } }],
      parse({ rows }) {
        if (!/^\s*[2-4]\s*$/.test(rows)) throw new Error("Za prikaz: od 2 do 4 reda. Kolona je uvek 3.");
        return { rows: Number(rows) };
      },
      random: (rnd) => ({ rows: 2 + Math.floor(rnd() * 3) }),
      valid: (_, answer, { id }) => answer === { ugnjezden: "23", jedan_blok: "23", nizovi: "23", kolona: "None Some(21)", greska: "ne prevodi se: E0499", podela: "21" }[id],
    },
    scenes: [nested, flat, arrays, wrongColumn, twoRows, split],
    compare: {
      tab: "Pravila", verdictTitle: "Ko zna širinu reda",
      verdict: () => `<table><thead><tr><th>oblik</th><th>širinu zna</th><th>blokova</th><th>bajtova na heap-u, 3 × 3 i32</th><th>1000 redova po 3</th></tr></thead><tbody>
        <tr><td><code>Vec&lt;Vec&lt;T&gt;&gt;</code></td><td>svaki red za sebe</td><td>redova + 1</td><td>72 + 36 = 108</td><td>1001 blok, 36.000</td></tr>
        <tr><td><code>Vec&lt;T&gt;</code></td><td>tvoj račun</td><td>1</td><td>36</td><td>1 blok, 12.000</td></tr>
        <tr><td><code>Vec&lt;[T; N]&gt;</code></td><td>prevodilac</td><td>1</td><td>36</td><td>1 blok, 12.000</td></tr></tbody></table>
        <ul><li><b>Širina stalna i mala?</b> <code>Vec&lt;[T; N]&gt;</code>. Jedan blok, a zapis <code>table[r][c]</code> ostaje.</li>
        <li><b>Širina se zna tek u radu, a ista je za sve?</b> Jedan <code>Vec&lt;T&gt;</code>, sa širinom u istoj strukturi i proverom kolone na jednom mestu.</li>
        <li><b>Redovi različite dužine, ili se redovi često menjaju i premeštaju?</b> <code>Vec&lt;Vec&lt;T&gt;&gt;</code>.</li>
        <li><b>Dva reda za izmenu odjednom?</b> <code>split_at_mut</code> ili <code>get_disjoint_mut</code>, u svakom obliku.</li></ul>`,
      article: [
        ["Gde jedan blok gubi", `<p>Zamena redova prepisuje brojeve, dodavanje kolone pomera sve iza nje, a pogrešna kolona ne mora da se primeti. Uz to traži jedno neprekidno mesto za sve, a rast preko kapaciteta seli celu tabelu; kod niza nizova se tada sele samo zapisi. Za tabelu od nekoliko redova, u kodu koji se retko izvršava, <code>Vec&lt;Vec&lt;T&gt;&gt;</code> je čitljiviji, i razlika u broju blokova nije važna.</p>`],
        ["Šta ovde nije rečeno", `<p>Brzina nije merena. Broj blokova i skokova se vidi sa slike i proverava testom, ali koliko to vredi u vremenu zavisi od veličine tabele i redosleda obilaska.</p>`],
        ["Redovi različite dužine u jednom bloku", `<p>I to može: svi brojevi u jednom <code>Vec&lt;T&gt;</code>, a u drugom mesto na kome svaki red počinje. Blokova je tada dva, ma koliko redova bilo. Dobro je kad se tabela napravi jednom i posle samo čita, jer produženje jednog reda pomera sve iza njega.</p>`],
        ["Povezane stranice", `<ul><li><a href="../vec_of_strings/index.html"><b>Vec of Strings</b></a>: isti oblik u dva nivoa, sa slovima umesto brojeva.</li><li><a href="../array_vec_slice/index.html"><b>Array, Vec and boxed slice</b></a>: zašto <code>[i32; 3]</code> nema svoj zapis.</li><li><a href="../vec_growth/index.html"><b>Vec growth and reallocation</b></a>: šta se seli kad mesta nema.</li><li><a href="../../concepts/matrica.html"><b>Matrix</b></a> i <a href="../../concepts/split-at-mut.html"><b>split_at_mut</b></a>: kao pojmovi.</li><li><a href="../mutable_slices/index.html"><b>Mutable sub-slices</b></a>: kako se jedan blok podeli na redove koji smeju da se menjaju odvojeno.</li><li><a href="../struct_of_arrays/index.html"><b>Array of structs, struct of arrays</b></a>: drugi način da se isti podaci drugačije poređaju.</li><li><a href="../cache_lines/index.html"><b>Cache lines</b></a>: redosled obilaska jednog bloka, sa merenjem.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#guarantees" target="_blank" rel="noopener">Vec, Guarantees</a>, <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.split_at_mut" target="_blank" rel="noopener">split_at_mut</a>, <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.get_disjoint_mut" target="_blank" rel="noopener">get_disjoint_mut</a>, <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.as_flattened" target="_blank" rel="noopener">as_flattened</a>, <a href="https://doc.rust-lang.org/error_codes/E0499.html" target="_blank" rel="noopener">E0499</a>.</p>`],
      ],
    },
  });
})();
