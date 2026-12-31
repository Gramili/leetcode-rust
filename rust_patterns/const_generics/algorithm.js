// Const generics for sizes: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 336;
  const dims = (m) => `${m.length}×${m[0].length}`;
  const text = (m) => m.map((r) => r.join(" ")).join(" | ");
  const cell = (a, b, r, c) => a[r].reduce((s, x, k) => s + x * b[k][c], 0);
  const fits = ({ a, b }) => a[0].length === b.length;
  /** Proizvod tabela koje se slažu; kod viška redova u b višak se ne čita. */
  const product = ({ a, b }) => a.map((_, r) => b[0].map((_, c) => cell(a, b, r, c)));
  const formula = ({ a, b }, r, c) => `${a[r].map((x, k) => `${x}·${b[k][c]}`).join(" + ")} = ${cell(a, b, r, c)}`;

  /** Tri tabele u redu: količine, cene i proizvod. `f.row` i `f.col` ističu red prve i kolonu druge. */
  const tables = (f, { a, b }) => {
    const A = 16, B = 246, O = 500, top = 42, grid = (key, x, m, w, look, val = (v) => v) => m.flatMap((r, i) => r.map((v, j) => mark.cell(`${key}${i}_${j}`, x + j * (w + 4), top + i * 40, w, 36, val(v), { size: 15, state: look(i, j) })));
    const m = [label("la", A, 26, `količine ${dims(a)}`), label("lb", B, 26, `cene ${dims(b)}`), mark.text("x", 212, top + 24, "×", { anchor: "middle", size: 20 }), mark.text("eq", 460, top + 24, "=", { anchor: "middle", size: 20 })];
    m.push(...grid("a", A, a, 52, (i, j) => (f.badA?.(i, j) ? "compare" : f.row === i ? "active" : "idle")), ...grid("b", B, b, 52, (i, j) => (f.badB?.(i, j) ? "compare" : f.col === j && i < a[0].length ? "active" : "idle")));
    if (f.shape) m.push(label("lo", O, 26, `račun ${a.length}×${b[0].length}`), ...grid("o", O, f.cells, 76, (i, j) => (f.cells[i][j] == null ? "ghost" : f.wrong ? "compare" : f.row === i && f.col === j ? "active" : f.end ? "found" : "seen"), (v) => v ?? "?"));
    return m;
  };
  const out = (b) => (b ? box("out", { x: 16, y: 262, w: 728, h: 58 }, b[0], { size: 14, lines: [b[1]], state: b[2] }) : []);
  const calc = (f) => (f.calc ? box("calc", { x: 16, y: 180, w: 728, h: 58 }, f.calc[0], { size: 15, lines: [f.calc[1]], state: f.calc[2] ?? "active" }) : []);
  const empty = ({ a, b }) => a.map(() => b[0].map(() => null));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Cenovnik koji je dobio red više", height: H,
    lead: "Koliko bi svaki kupac platio u svakoj prodavnici? Jedna tabela ima količine, druga cene. Množe se samo ako obe pominju iste artikle, istim redom.",
    article: [
      ["Šta se tačno traži", `
        <p>Prva tabela ima red za svakog kupca i kolonu za svaki artikal. Druga ima red za svaki <b>artikal</b> i kolonu za svaku prodavnicu. Račun kupca u jednoj prodavnici je zbir proizvoda: količina puta cena, artikal po artikal. To je množenje matrica.</p>
        <p>Ako broj kolona prve nije jednak broju redova druge, račun nema smisla. Tada treba <b>reći da se tabele ne slažu</b>, a ne dati broj.</p>`],
      ["Zašto se to dešava", `
        <p>Tabele retko pravi isti čovek. U početnom primeru je cenovnik dobio nov artikal na vrhu, a spisak količina nije. Tabela količina ima dve kolone, a cenovnik tri reda, i svaki red cenovnika je sada pomeren za jedan u odnosu na količine.</p>`],
      ["Tri mesta gde to može da se otkrije", `
        <p>Nigde, dok program radi, ili pre nego što je program i nastao. Rešenja na ovoj stranici su redom ta tri. Koje je moguće zavisi od jednog pitanja: znaju li se veličine kad se program piše, ili tek kad stigne fajl?</p>`],
    ],
    frames(input) {
      const { a, b } = input, ok = fits(input), n = a[0].length, f = [];
      f.push({ say: `Kupaca je ${code(a.length)}, prodavnica ${code(b[0].length)}. Treba izračunati koliko bi svaki kupac platio u svakoj prodavnici.` });
      f.push({ row: 0, say: `Red u levoj tabeli je jedan kupac: ${code(a[0].join(", "))}. Svaki broj je količina jednog artikla, a artikala je ovde ${code(n)}.` });
      f.push({ row: 0, col: 0, say: `Kolona u desnoj je jedna prodavnica. U njoj su cene, jedna ispod druge, za artikala: ${code(b.length)}.` });
      f.push({ row: 0, col: 0, pairs: true, say: `Svaka količina traži cenu svog artikla. Parova treba da bude tačno koliko i artikala na obe strane.` });
      if (ok) f.push({ row: 0, col: 0, pairs: true, shape: true, cells: product(input), end: true, out: [text(product(input)), `veličina računa: ${a.length}×${b[0].length}`, "found"], answer: text(product(input)), say: `Količine i cene pominju isti broj artikala, ${code(n)}, pa svaki račun ima smisla.` });
      else f.push({ row: 0, col: 0, pairs: true, bad: true, badA: (_, j) => j >= b.length, badB: (i) => i >= n, out: ["ne mogu da se pomnože", `artikala u količinama: ${n}, u cenama: ${b.length}`, "compare"], answer: "ne mogu da se pomnože", say: `${b.length > n ? "Ostaju cene bez količine" : "Ostaju količine bez cene"}. Ne zna se ni koji artikal nedostaje: možda baš prvi, pa su i svi ostali parovi pogrešni. Ispravan odgovor je da se tabele ne slažu.` });
      return f;
    },
    draw(f, input) {
      const m = tables(f, input), { a, b } = input;
      if (f.pairs) for (let k = 0; k < Math.max(a[0].length, b.length); k++) {
        const q = a[0][k], p = b[k]?.[0], lone = q == null || p == null;
        m.push(...box(`p${k}`, { x: 16 + k * 246, y: 180, w: 236, h: 58 }, `${q ?? "?"} · ${p ?? "?"}`, { size: 16, lines: [lone ? (q == null ? "nema količine" : "nema cene") : `artikal ${k + 1}`], state: lone ? "compare" : f.bad ? "idle" : "active" }));
      }
      return [...m, ...out(f.out)];
    },
  };

  /** Račun polje po polje; svaki kadar je jedno polje. */
  const cellFrames = (input, hl, tail) => {
    const cells = empty(input), f = [], { a, b } = input;
    a.forEach((_, r) => b[0].forEach((_, c) => {
      cells[r][c] = cell(a, b, r, c);
      f.push({ shape: true, cells: cells.map((x) => [...x]), row: r, col: c, calc: [formula(input, r, c), `kupac ${r + 1}, prodavnica ${c + 1}`], hl, say: r + c === 0 ? `Prvi kupac u prvoj prodavnici: ${code(formula(input, 0, 0))}. ${tail}` : `Kupac ${code(r + 1)}, prodavnica ${code(c + 1)}: ${code(formula(input, r, c))}.` });
    }));
    return f;
  };

  // ---------- 1. bez provere ----------
  const unchecked = {
    id: "bez", tab: "1. Bez provere", name: "Veličine u poljima", file: "unchecked", title: "Višak se prećuti, manjak obori program", height: H,
    lead: "Tabela pamti broj redova i kolona, a množenje se oslanja na to da su dobri. Komentar u kodu to i kaže. Niko ne proverava.",
    pro: "Najkraće, i tačno dok se tabele slažu", con: "Isti propust ima dva lica: pogrešan račun bez upozorenja, ili pad usred petlje",
    article: [
      ["Dva ishoda iste greške", `
        <ul><li><b>Cenovnik ima red više.</b> Petlja ide do broja kolona prve tabele, pa poslednji redovi cenovnika nikad nisu pročitani. Dobije se broj, i izgleda kao račun.</li>
        <li><b>Cenovnik ima red manje.</b> Petlja traži cenu koje nema, indeks izađe iz niza i program padne uz <code>index out of bounds</code>. Poruka govori o dužini niza, a ne o tabelama.</li></ul>
        <p>Prvi je gori. Pad se vidi, a pogrešan račun stigne do kupca.</p>`],
      ["Zašto se piše baš ovako", `
        <p>U potpisu stoji <code>other: &amp;Matrix</code>, i u trenutku pisanja su obe tabele pravljene dvadeset redova iznad. Podrazumevana stvar se ne proverava, jer je očigledna. Posle godinu dana jedna od njih stiže iz fajla.</p>`],
      ["Javna polja pogoršavaju stvar", `
        <p><code>rows</code>, <code>cols</code> i <code>data</code> može svako da promeni posebno, pa ni sama tabela ne mora da bude u skladu sa sobom: 2 reda, 3 kolone i niz od 5 brojeva. Sledeće rešenje zato prvo zatvara polja.</p>`],
    ],
    frames(input) {
      const { a, b } = input, n = a[0].length, HL = ["sum += left * other.data[k * other.cols + c];"];
      const f = [{ shape: true, cells: empty(input), hl: ["pub fn mul(&self, other: &Matrix) -> Matrix {"], say: `Potpis prima bilo koje dve tabele i uvek vraća tabelu. Da veličine moraju da se slože, piše samo u komentaru.` }];
      if (b.length < n) {
        const len = b.length * b[0].length, k = b.length;
        f.push({ shape: true, cells: empty(input), row: 0, col: 0, badA: (i, j) => i === 0 && j === k, calc: [`cena za artikal ${k + 1}: data[${k} * ${b[0].length} + 0]`, "tog reda nema"], hl: HL, say: `Za prvog kupca petlja sabira redom, artikal po artikal, do broja ${code(n)}. Kod artikla ${code(k + 1)} traži cenu koje nema.` });
        f.push({ shape: true, cells: empty(input), badA: (_, j) => j >= k, calc: [`index out of bounds: the len is ${len} but the index is ${len}`, "poruka programa", "compare"], out: ["panic", `količine imaju kolona: ${n}, a cene redova: ${b.length}`, "compare"], answer: "panic", hl: ["for k in 0..self.cols {"], say: `Program pada. Poruka kaže koliko je dugačak niz, a ne da se dve tabele ne slažu, pa razlog mora da se traži u kodu.` });
        return f;
      }
      f.push(...cellFrames(input, HL, `Petlja ide do broja kolona u količinama, ${code(n)}.`));
      const got = product(input), extra = b.length > n;
      f.push({ shape: true, cells: got, end: true, wrong: extra, badB: (i) => i >= n, calc: extra ? [`redova cenovnika: ${b.length}, pročitano: ${n}`, "ostali nisu ni pogledani", "compare"] : undefined, out: [text(got), extra ? "izgleda kao račun, a nije" : "tabele se slažu, račun je tačan", extra ? "compare" : "found"], answer: text(got), hl: ["for k in 0..self.cols {"], say: extra ? `Program je uredno završio. Koje cene pripadaju kojoj količini niko nije pitao, a deo cenovnika nije ni pročitan. <b>Ovi brojevi ne znače ništa.</b>` : `Tabele su se ovog puta slagale, pa je račun tačan. Da nisu, isti kod bi dao broj ili pao.` });
      return f;
    },
    draw: (f, input) => [...tables(f, input), ...calc(f), ...out(f.out)],
  };

  // ---------- 2. provera u radu ----------
  const errText = ({ a, b }) => `kolona je ${a[0].length}, a redova ${b.length}`;
  const checked = {
    id: "provera", tab: "2. Provera u radu", name: "Provera i Result", file: "checked", title: "Prvo pitanje, pa računanje", height: H,
    lead: "Množenje prvo uporedi veličine. Ako se ne slažu, vrati grešku sa oba broja, i nijedan proizvod se ne izračuna.",
    pro: "Radi za svaku veličinu, i onu koja se sazna iz fajla; greška kaže oba broja", con: "Svaki poziv vraća Result, i onaj za koji se pri pisanju zna da ne može da ne uspe",
    article: [
      ["Ideja", `
        <p>Provera je jedan <code>if</code> pre petlje. Greška je poseban tip sa dva polja, pa pozivalac može i da je ispiše i da na osnovu nje odluči, na primer da zatraži nov cenovnik. Kako se takav tip pravi, na stranici je <a href="../error_enum/index.html">Error enum</a>.</p>`],
      ["Zašto je sada tačno", `
        <p>Posle provere važi: kolona prve ima koliko i redova druge. Konstruktor <code>new</code> je već proverio da broj vrednosti odgovara veličini. Iz ta dva sledi da nijedan indeks ne može da izađe i da nijedan red ne ostane nepročitan.</p>`],
      ["Šta ostaje na pozivaocu", `
        <p>Greška se vidi tek kad se taj red izvrši. Ako su obe tabele stalne i upisane u kod, pogrešan poziv i dalje prođe prevođenje, i čeka prvo pokretanje. A <code>Result</code> mora da se obradi i tamo gde ne može da bude <code>Err</code>, pa se pojave <code>unwrap</code> i <code>expect</code>.</p>`],
      ["Kada je ovo jedino moguće", `
        <p>Kad veličinu zada korisnik, fajl ili mreža. Nijedan tip ne može da sadrži broj koji pri prevođenju ne postoji. Isto važi i kad u jedan <code>Vec</code> treba staviti tabele različitih veličina.</p>`],
    ],
    frames(input) {
      const { a, b } = input, n = a[0].length, ok = fits(input), CHECK = ["if self.cols != other.rows {"];
      const f = [{ hl: ["pub fn mul(&self, other: &Matrix) -> Result<Matrix, SizeError> {"], say: `U potpisu stoji ${code("Result")}: množenje može da ne uspe, i pozivalac to vidi pre nego što ga pozove.` }];
      f.push({ row: 0, calc: [`cols: ${n}, rows: ${b.length}`, "količine, pa cene"], hl: ["pub fn new(rows: usize, cols: usize, data: Vec<i64>) -> Option<Self> {"], say: `Obe tabele pamte svoju veličinu, a ${code("new")} je već proverio da broj vrednosti toj veličini odgovara. Zato se brojevima ${code(n)} i ${code(b.length)} može verovati.` });
      f.push({ badA: () => !ok, badB: () => !ok, calc: [`${n} != ${b.length}`, ok ? "false: slažu se" : "true: ne slažu se", ok ? "active" : "compare"], hl: CHECK, say: `Pre računanja se porede kolone prve i redovi druge: ${code(n)} i ${code(b.length)}. ${ok ? "Isti su, pa se ide dalje." : "Nisu isti, i dalje se ne ide."}` });
      if (!ok) {
        f.push({ badA: () => true, badB: () => true, calc: [`SizeError { cols: ${n}, rows: ${b.length} }`, "nijedan proizvod nije izračunat", "compare"], hl: ["return Err(SizeError {"], say: `Greška nosi oba broja. Funkcija se vraća odmah, pa nema ni poluizračunatog rezultata.` });
        f.push({ calc: [`SizeError { cols: ${n}, rows: ${b.length} }`, "nijedan proizvod nije izračunat", "seen"], out: [errText(input), "poruka za čoveka", "compare"], answer: errText(input), hl: ['write!(f, "kolona je {}, a redova {}", self.cols, self.rows)'], say: `Pozivalac odlučuje šta dalje. Program je radio do ovog mesta, i grešku je otkrio <b>u radu</b>. Ako se ovaj red retko izvršava, otkrio ju je kasno.` });
        return f;
      }
      f.push(...cellFrames(input, ["data.push(left.iter().zip(right).map(|(a, b)| a * b).sum());"], "Provera je već prošla, pa svaka količina ima svoju cenu."));
      f.push({ shape: true, cells: product(input), end: true, out: [text(product(input)), "Ok(Matrix)", "found"], answer: text(product(input)), hl: ["Ok(Matrix {"], say: `Rezultat je umotan u ${code("Ok")}. Pozivalac mora da ga otvori, i kad pri pisanju zna da greške ne može da bude.` });
      return f;
    },
    draw: (f, input) => [...tables(f, input), ...calc(f), ...out(f.out)],
  };

  // ---------- 3. veličina u tipu ----------
  const typedScene = {
    id: "tip", tab: "3. Veličina u tipu", name: "Const generics", file: "typed", title: "Pogrešno množenje nije program", height: H, best: true,
    lead: "<code>Matrix&lt;2, 3&gt;</code> i <code>Matrix&lt;3, 2&gt;</code> su dva različita tipa. Množenje traži drugu tabelu čiji je broj redova jednak broju kolona prve, i to piše u potpisu.",
    pro: "Neslaganje se vidi pri pisanju, i za poziv koji se nikad ne izvrši; rezultat nije Result", con: "Samo za veličine poznate pri prevođenju; tabele različitih veličina ne idu u isti Vec",
    article: [
      ["Šta je const parametar", `
        <p>Generički parametar obično stoji umesto tipa. <code>const R: usize</code> stoji umesto <b>broja</b>. Isto to ima i običan niz: u <code>[i64; 3]</code> trojka je deo tipa, pa <code>[i64; 3]</code> i <code>[i64; 2]</code> nisu isti tip. Struktura ovde samo daje ime dvema takvim dužinama.</p>`],
      ["Kako potpis nosi pravilo", `
        <pre><code>fn mul&lt;const K: usize&gt;(&amp;self, by: &amp;Matrix&lt;C, K&gt;)
    -&gt; Matrix&lt;R, K&gt;</code></pre>
        <p>Isto slovo <code>C</code> stoji kao broj kolona u <code>self</code> i kao broj redova u <code>by</code>. Zato moraju da budu jednaki. <code>K</code> je slobodan: koliko prodavnica cenovnik ima, toliko kolona ima i rezultat. Prevodilac ga sam pročita iz argumenta.</p>`],
      ["Šta je sa indeksima", `
        <p>Petlja ide do <code>C</code>, a obe dužine su <code>C</code>. Zato <code>self.0[r][k]</code> i <code>by.0[k][c]</code> ne mogu da izađu iz niza. U prvom rešenju je ista tvrdnja bila komentar, a ovde je tip.</p>`],
      ["Šta tip ne vidi", `
        <ul><li><b>Zamenjene činioce kod kvadratnih tabela.</b> <code>a.mul(&amp;b)</code> i <code>b.mul(&amp;a)</code> se tada oba prevode, a daju različite brojeve. Test <code>square_swap_is_not_caught</code> to pokazuje. Pomažu posebni tipovi za količine i cene, kao na stranici <a href="../newtype/index.html">Newtype</a>.</li>
        <li><b>Isti broj, drugi artikli.</b> Dve tabele sa po tri artikla se slažu po veličini i kad su artikli poređani različito.</li></ul>`],
      ["Kako ulaz iz fajla stigne do tipa", `
        <p><code>Matrix::&lt;3, 2&gt;::from_rows(&amp;rows)</code> proveri veličinu jednom i vrati <code>Option</code>. Posle toga provera više nema. To radi kad program <i>očekuje</i> određenu veličinu, a fajl može da je promaši. Ne radi kad veličinu određuje fajl.</p>`],
      ["Zamke", `
        <ul><li><b>Brojevi stoje u samoj vrednosti.</b> <code>Matrix&lt;100, 100&gt;</code> ima 80.000 bajtova, i lokalna promenljiva tog tipa je na stack-u. Za veće tabele stavi je u <code>Box</code>, ili uzmi <code>Vec</code>.</li>
        <li><b>Račun sa parametrom.</b> <code>[i64; N + 1]</code> u potpisu stabilan Rust ne dozvoljava; doktest u <code>lib.rs</code> to proverava. Funkcija „dodaj kolonu“ zato ne može da se napiše opšte.</li>
        <li><b>Kopije koda.</b> Za svaku trojku veličina koja se koristi prevodilac napravi posebnu funkciju <code>mul</code>.</li></ul>`],
    ],
    frames(input) {
      const { a, b } = input, R = a.length, C = a[0].length, K = b[0].length, Q = b.length, ok = C === Q, SIG = "pub fn mul<const K: usize>(&self, by: &Matrix<C, K>) -> Matrix<R, K> {";
      const f = [{ t: 0, hl: ["pub struct Matrix<const R: usize, const C: usize>(pub [[i64; C]; R]);"], say: `Program još nije pokrenut. Prevodilac iz upisanih redova čita tipove: ${code(`Matrix<${R}, ${C}>`)} i ${code(`Matrix<${Q}, ${K}>`)}.` }];
      f.push({ t: 1, hl: [SIG], say: `Količine imaju ${code(`C = ${C}`)}. Isto slovo stoji i kod druge tabele, pa ${code("mul")} traži ${code(`&Matrix<${C}, _>`)}: redova mora da bude ${code(C)}, a kolona koliko god.` });
      if (!ok) {
        f.push({ t: 2, bad: true, badA: () => true, badB: () => true, hl: [SIG], say: `Stiže ${code(`&Matrix<${Q}, ${K}>`)}. Na mestu gde treba ${code(C)} stoji ${code(Q)}, i tu se prevođenje zaustavlja.` });
        f.push({ t: 2, bad: true, badA: () => true, badB: () => true, out: ["E0308", `expected \`${C}\`, found \`${Q}\``, "compare"], hl: [SIG], say: `Poruka pominje baš ta dva broja, i pokazuje na argument u pozivu.` });
        f.push({ t: 2, bad: true, out: ["E0308", "program nije nastao, pa nema ni pogrešnog računa", "compare"], answer: "E0308", hl: ["impl<const R: usize, const C: usize> Matrix<R, C> {"], say: `Greška je otkrivena dok se red pisao, bez ijednog testa. Važi i za poziv u grani koja bi se izvršila jednom godišnje.` });
        return f;
      }
      f.push({ t: 2, hl: [SIG], say: `Stiže ${code(`&Matrix<${Q}, ${K}>`)}. Slaže se, i ${code(`K = ${K}`)} se čita iz nje. Tip rezultata je zato poznat: ${code(`Matrix<${R}, ${K}>`)}.` });
      const cells = empty(input);
      a.forEach((_, r) => { cells[r] = b[0].map((_, c) => cell(a, b, r, c)); f.push({ shape: true, cells: cells.map((x) => [...x]), row: r, calc: [b[0].map((_, c) => cell(a, b, r, c)).join(", "), `red ${r + 1}, za svaku prodavnicu po jedan zbir`], hl: ["let parts = (0..C).map(|k| self.0[r][k] * by.0[k][c]);"], say: r ? `Kupac ${code(r + 1)}: ${code(cells[r].join(", "))}.` : `Tek sada program radi. Prvi kupac: ${code(cells[0].join(", "))}. Provere veličine nema, jer drugačija tabela ovde nije mogla da stigne.` }); });
      f.push({ shape: true, cells: product(input), end: true, out: [text(product(input)), `Matrix<${R}, ${K}>`, "found"], answer: text(product(input)), hl: ["Matrix(from_fn(|r| from_fn(|c| cell(r, c))))"], say: `Rezultat je obična tabela, ne ${code("Result")}: nema šta da se obradi, jer nema šta da ne uspe.` });
      return f;
    },
    draw(f, input) {
      const { a, b } = input, m = tables(f, input), C = a[0].length;
      if (f.t != null) {
        m.push(...box("t0", { x: 16, y: 180, w: 200, h: 58 }, `Matrix<${a.length}, ${C}>`, { size: 15, lines: ["količine"], state: f.t === 0 ? "active" : "seen" }));
        if (f.t >= 1) m.push(...box("t1", { x: 280, y: 180, w: 200, h: 58 }, `&Matrix<${C}, _>`, { size: 15, lines: ["mul traži"], state: f.t === 1 ? "active" : f.bad ? "compare" : "found" }), mark.link("w1", 219, 209, 277, 209, { arrow: true, state: f.t === 1 ? "active" : "idle" }));
        if (f.t >= 2) m.push(...box("t2", { x: 544, y: 180, w: 200, h: 58 }, `&Matrix<${b.length}, ${b[0].length}>`, { size: 15, lines: ["stiglo je"], state: f.bad ? "compare" : "found" }), mark.link("w2", 541, 209, 483, 209, { arrow: true, state: f.bad ? "compare" : "active" }));
      }
      return [...m, ...calc(f), ...out(f.out)];
    },
  };

  const compare = {
    verdictTitle: "Izabrano: veličina u tipu",
    verdict: () => `<p>Kad se veličine znaju pri pisanju, ovo je jedino rešenje kod kog pogrešan poziv ne može ni da se pokrene. Bez provere isti propust daje ili pogrešan račun ili pad, a provera u radu ga nađe tek kad se taj red izvrši.</p>
      <ul><li><b>Gde izabrano gubi:</b> čim broj redova zavisi od ulaza. Pravi cenovnik iz fajla ima onoliko artikala koliko ih ima, i za njega je izbor provera sa <code>Result</code>. To nije slabija zamena, nego jedino što tada radi.</li>
      <li><b>I gde još:</b> kod velikih tabela, jer brojevi stoje u samoj vrednosti, i kad u jednu kolekciju treba staviti različite veličine.</li>
      <li><b>Dobri kandidati</b> su veličine koje su deo problema: tačka u prostoru, matrica 4×4 za crtanje, ključ od 32 bajta, blok od 512 bajtova.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Ista greška, tri ishoda", `
        <table><thead><tr><th>količine i cene</th><th>bez provere</th><th>provera u radu</th><th>veličina u tipu</th></tr></thead><tbody>
        <tr><td>2×3 i 3×2</td><td>tačno</td><td><code>Ok</code></td><td>tačno</td></tr>
        <tr><td>2×2 i 3×2</td><td>pogrešan račun</td><td><code>Err</code></td><td>E0308</td></tr>
        <tr><td>2×3 i 2×2</td><td>pad</td><td><code>Err</code></td><td>E0308</td></tr>
        <tr><td>2×2 i 2×2, zamenjene</td><td>pogrešan račun</td><td>pogrešan račun</td><td>pogrešan račun</td></tr></tbody></table>
        <p>Poslednji red ne hvata nijedno od tri: veličine su iste, a značenje nije.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>bez provere</th><th>provera u radu</th><th>veličina u tipu</th></tr></thead><tbody>
        <tr><td>cenovnik iz fajla, broj artikala nepoznat</td><td>radi, bez zaštite</td><td>radi</td><td>ne može</td></tr>
        <tr><td>cenovnik iz fajla, uvek 12 artikala</td><td>radi, bez zaštite</td><td>provera pri svakom množenju</td><td>jedna provera u <code>from_rows</code></td></tr>
        <tr><td>sabiranje dve tabele</td><td>nova prilika za istu grešku</td><td>još jedan <code>if</code> i <code>Result</code></td><td><code>&amp;Matrix&lt;R, C&gt;</code> u potpisu</td></tr>
        <tr><td>dodaj jednu kolonu</td><td>lako</td><td>lako</td><td>opšti oblik nije moguć</td></tr>
        <tr><td>spisak tabela raznih veličina</td><td><code>Vec&lt;Matrix&gt;</code></td><td><code>Vec&lt;Matrix&gt;</code></td><td>E0308</td></tr>
        <tr><td>nov artikal u kodu, zaboravljen u jednoj tabeli</td><td>pogrešan račun ili pad</td><td>greška u radu</td><td>greška pri prevođenju</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b>Nizovi.</b> <code>[T; N]</code> ima <code>Debug</code>, <code>PartialEq</code>, <code>map</code> i ostalo za svako <code>N</code>, i to su <code>impl</code> blokovi sa <code>const N: usize</code>.</li>
        <li><b><a href="https://doc.rust-lang.org/std/array/fn.from_fn.html" target="_blank" rel="noopener"><code>array::from_fn</code></a></b> pravi niz dužine koju pročita iz očekivanog tipa. Zato u <code>mul</code> nigde ne piše koliko redova treba napraviti.</li>
        <li><b><code>TryFrom&lt;&amp;[T]&gt;</code> za <code>[T; N]</code></b> je prelaz od nepoznate dužine ka poznatoj: <code>let key: [u8; 16] = bytes.try_into()?</code>. Greška je <code>TryFromSliceError</code>. Test <code>key_length</code> to radi za ključ.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>assert_eq!</code> umesto <code>Result</code>.</b> Ista provera u radu, samo sa padom. Dobra je kad neslaganje može da znači jedino grešku u programu.</li>
        <li><b>Poseban tip za svaku veličinu,</b> <code>Matrix2x3</code>, <code>Matrix3x2</code>. Radi isto, ali množenje mora da se napiše za svaki par.</li>
        <li><b>Osa kao tip,</b> <code>Matrix&lt;Kupci, Artikli&gt;</code>. Hvata i zamenu kod kvadratnih tabela, uz više koda. To je ista ideja kao <a href="../typestate/index.html">stanje u tipu</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const chain = {
    label: "Kako se veličine nadovezuju", height: 226,
    frames: () => [
      { on: 0, say: "Prva tabela: <code>R = 2</code>, <code>C = 3</code>. Drugi broj je onaj koji se traži od sledeće." },
      { on: 1, say: "Druga mora da počne trojkom. Njen drugi broj, 4, je slobodan." },
      { on: 2, say: "Rezultat uzima spoljne brojeve, 2 i 4. Trojka je nestala: poslužila je samo da se tabele spoje." },
      { on: 3, say: "Rezultat je opet tabela, pa se množi dalje. Prevodilac proverava svaku kariku, ma koliko lanac bio dugačak." },
    ],
    draw(f) {
      const P = [{ x: 16, y: 40, w: 180, h: 56 }, { x: 290, y: 40, w: 180, h: 56 }, { x: 564, y: 40, w: 180, h: 56 }], S = { x: 153, y: 146, w: 180, h: 56 }, E = { x: 427, y: 146, w: 180, h: 56 };
      const m = [...box("a", P[0], "Matrix<2, 3>", { size: 15, lines: ["R = 2, C = 3"], state: f.on === 0 ? "active" : "seen" })];
      if (f.on >= 1) m.push(...box("b", P[1], "Matrix<3, 4>", { size: 15, lines: ["C = 3, K = 4"], state: f.on === 1 ? "active" : "seen" }), mark.link("j", 199, 68, 287, 68, { state: f.on === 1 ? "active" : "idle" }), mark.text("jt", 243, 58, "3 = 3", { anchor: "middle", size: 14, cls: "strong" }));
      if (f.on >= 2) m.push(...box("s", S, "Matrix<2, 4>", { size: 15, lines: ["R = 2, K = 4"], state: f.on === 2 ? "found" : "seen" }), mark.link("d1", 130, 99, 210, 143, { arrow: true, state: f.on === 2 ? "active" : "idle" }), mark.link("d2", 356, 99, 276, 143, { arrow: true, state: f.on === 2 ? "active" : "idle" }));
      if (f.on >= 3) m.push(...box("c", P[2], "Matrix<4, 1>", { size: 15, lines: ["sledeća karika"], state: "active" }), ...box("e", E, "Matrix<2, 1>", { size: 15, lines: ["ceo lanac"], state: "found" }), mark.link("d3", 336, 174, 424, 174, { arrow: true, state: "active" }), mark.link("d4", 630, 99, 550, 143, { arrow: true, state: "active" }));
      return m;
    },
  };
  const edge = {
    label: "Provera jednom, na ulazu", height: 236,
    frames: () => [
      { on: 0, say: "Fajl je pročitan. Koliko redova ima zna se tek sada, pa je to <code>Vec</code>, a ne niz." },
      { on: 1, say: "<code>from_rows</code> ovde očekuje 3×2 i poredi dužine. To je jedina provera u celom programu." },
      { on: 2, say: "Slaže se: nastaje <code>Matrix&lt;3, 2&gt;</code>. Odavde veličina putuje u tipu, i više je niko ne proverava." },
      { on: 3, say: "Ne slaže se: <code>None</code>, i to na mestu gde se zna ime fajla i gde poruka može da bude korisna." },
      { on: 4, say: "A ako je svaki broj redova dozvoljen, nema šta da se upiše umesto trojke. Tada tabela sa <code>Vec</code> i proverom ide kroz ceo program." },
    ],
    draw(f) {
      const V = { x: 16, y: 84, w: 190, h: 62 }, C = { x: 280, y: 84, w: 200, h: 62 }, G = { x: 554, y: 24, w: 190, h: 62 }, N = { x: 554, y: 146, w: 190, h: 62 };
      return [...box("v", V, "Vec<Vec<i64>>", { size: 15, lines: [f.on === 4 ? "redova: koliko stigne" : "redovi iz fajla"], state: f.on === 0 || f.on === 4 ? "active" : "seen" }),
        ...box("c", C, f.on === 4 ? "from_rows::<?, 2>" : "from_rows::<3, 2>", { size: 14, lines: [f.on === 4 ? "broj ne postoji" : "3 reda, po 2 broja?"], state: f.on === 4 ? "compare" : f.on === 1 ? "active" : f.on ? "seen" : "idle" }), ...wire("a", V, C, { state: f.on === 1 ? "active" : f.on === 4 ? "ghost" : "idle" }),
        ...box("g", G, "Matrix<3, 2>", { size: 15, lines: ["dalje bez provera"], state: f.on === 2 ? "found" : "idle" }), mark.link("y", 483, 102, 551, 66, { arrow: true, state: f.on === 2 ? "active" : "ghost" }),
        ...box("n", N, "None", { size: 15, lines: ["poruka na ulazu"], state: f.on === 3 ? "compare" : "idle" }), mark.link("z", 483, 128, 551, 164, { arrow: true, state: f.on === 3 ? "compare" : "ghost" })];
    },
  };

  LC.start({
    title: "Const generics for sizes", group: "Types as guarantees", home: "rust_patterns/index.html", strict: true,
    summary: "Broj redova i kolona kao deo tipa: tabele koje se ne slažu ne mogu ni da se pomnože, umesto da daju pogrešan račun.",
    input: {
      fields: [{ id: "a", label: "količine", size: 22 }, { id: "b", label: "cene", size: 26 }],
      presets: [
        { label: "Red viška u cenovniku", values: { a: "2 1 | 0 3", b: "15 14 | 10 12 | 5 4" } },
        { label: "Tabele se slažu", values: { a: "2 1 0 | 0 3 1", b: "10 12 | 5 4 | 8 9" } },
        { label: "Nedostaje jedna cena", values: { a: "2 1 0 | 0 3 1", b: "10 12 | 5 4" } },
        { label: "Jedan kupac, tri prodavnice", values: { a: "4 2", b: "10 12 11 | 5 4 6" } },
        { label: "Obe 3×3", values: { a: "1 0 2 | 0 1 0 | 3 1 1", b: "10 12 9 | 5 4 5 | 8 9 7" } },
      ],
      parse({ a, b }) {
        const table = (t, name) => {
          const rows = t.split("|").map((r) => r.trim().split(/\s+/).filter(Boolean));
          if (rows.length > 3 || rows.some((r) => !r.length || r.length > 3)) throw new Error(`${name}: od 1 do 3 reda, i od 1 do 3 broja u redu. Redove odvoji uspravnom crtom.`);
          if (rows.some((r) => r.length !== rows[0].length)) throw new Error(`${name}: svi redovi moraju da imaju isti broj brojeva.`);
          const bad = rows.flat().find((x) => !/^\d{1,2}$/.test(x));
          if (bad) throw new Error(`${name}: „${bad}“ nije ceo broj od 0 do 99.`);
          return rows.map((r) => r.map(Number));
        };
        return { a: table(a, "Količine"), b: table(b, "Cene") };
      },
      random(rnd) {
        const n = (k) => 1 + Math.floor(rnd() * k), make = (r, c) => Array.from({ length: r }, () => Array.from({ length: c }, () => Math.floor(rnd() * 100))), c = n(3);
        return { a: make(n(3), c), b: make(rnd() < 0.5 ? c : n(3), n(3)) };
      },
      // Bez provere: višak redova daje broj, manjak pad. Ostali neslaganje prijave, svako na svoj način.
      valid({ a, b }, answer, scene) {
        const c = a[0].length, q = b.length;
        if (c !== q && scene.id === "zadatak") return answer === "ne mogu da se pomnože";
        if (c !== q && scene.id === "provera") return answer === `kolona je ${c}, a redova ${q}`;
        if (c !== q && scene.id === "tip") return answer === "E0308";
        if (q < c) return answer === "panic";
        const want = [];
        for (const row of a) { const line = Array(b[0].length).fill(0); for (let k = 0; k < c; k++) for (let j = 0; j < line.length; j++) line[j] += row[k] * b[k][j]; want.push(line.join(" ")); }
        return answer === want.join(" | ");
      },
    },
    scenes: [task, unchecked, checked, typedScene],
    compare,
    deep: {
      title: "Const generics for sizes, dublje",
      figures: { "Struktura": chain, "Rešenje": edge },
      article: [
        ["Problem", `
          <p>Mnoge operacije važe samo za određene veličine: množenje tabela, zbir dva vektora, šifrovanje ključem od tačno 32 bajta. Kad je veličina samo polje strukture, uslov živi u glavi onoga ko piše poziv. Prevodilac vidi dve tabele, a ne dve <i>različite</i> tabele.</p>`],
        ["Rešenje", `
          <p>Upiši veličinu u tip. Uslov se tada izražava ponavljanjem istog slova u potpisu, i proverava ga isti deo prevodioca koji brani da se <code>String</code> pošalje umesto broja. Za podatke spolja ostaje jedna provera, na ulazu; slika pokazuje i njenu granicu.</p>`],
        ["Analogija", `
          <p>Utikač i utičnica. Može se napraviti da svaki utikač stane svuda, uz natpis „pazi na napon“, i to je prvo rešenje. Može i osigurač koji iskoči, drugo. A može i oblik koji u pogrešnu utičnicu ne ulazi. Treće traži da se oblik zna kad se utičnica pravi, a ne kad neko dođe sa uređajem.</p>`],
        ["Struktura", `
          <ul><li><b><code>const R: usize, const C: usize</code></b>: parametri tipa koji su brojevi.</li>
          <li><b><code>[[i64; C]; R]</code></b>: polje čije dužine dolaze iz tih parametara.</li>
          <li><b>Zajedničko slovo u potpisu</b>, <code>C</code>: uslov koji poziv mora da ispuni.</li>
          <li><b>Slobodno slovo</b>, <code>K</code>: veličina koja se samo prenese u rezultat.</li>
          <li><b><code>from_rows</code></b>: jedini prelaz sa nepoznate veličine na poznatu.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Male tabele i vektori stalne veličine: geometrija, crtanje, statistika sa poznatim brojem kolona.</li>
          <li>Ključevi, potpisi i heševi: <code>[u8; 32]</code> umesto <code>&amp;[u8]</code>.</li>
          <li>Baferi i redovi ograničene veličine: <code>struct Ring&lt;T, const N: usize&gt;</code>.</li>
          <li>Funkcija nad nizom bilo koje dužine koja vraća niz <b>iste</b> dužine.</li></ul>
          <p>Ne treba kad funkcija samo čita niz. <code>&amp;[T]</code> prima svaku dužinu, i jednostavniji je; vidi <a href="../flexible_params/index.html">Flexible parameters</a>.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi funkciju koja počinje poređenjem dužina, ili komentar „obe moraju da budu iste dužine“.</li>
          <li>Pitaj odakle veličina dolazi. Ako je iz ulaza i može da bude bilo koja, ostavi proveru u radu.</li>
          <li>Ako je stalna, zameni <code>Vec</code> nizom, i dužinu izvuci u <code>const</code> parametar.</li>
          <li>U potpisu upotrebi isto slovo svuda gde dužine moraju da budu iste.</li>
          <li>Dodaj doktest sa <code>compile_fail,E0308</code> za pogrešan poziv. Tako se vidi da zaštita postoji i posle sledeće izmene.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> <code>mul</code> vraća tabelu, a ne <code>Result</code>, pa nestaju i <code>unwrap</code>-ovi oko njega.</li>
          <li><b>Za:</b> iz potpisa se vidi kolika je tabela koja izlazi.</li>
          <li><b>Za:</b> nema zaglavlja sa veličinama: <code>Matrix&lt;2, 3&gt;</code> zauzima tačno šest brojeva.</li>
          <li><b>Protiv:</b> parametri se šire. Struktura koja čuva tabelu mora ili da upiše brojeve ili da ih i sama primi.</li>
          <li><b>Protiv:</b> <code>N + 1</code> i <code>N * 2</code> u tipu nisu dozvoljeni, pa neke prirodne funkcije nemaju opšti oblik.</li></ul>`],
        ["Šta sme da bude const parametar", `
          <p>U stabilnom Rustu to su celi brojevi, <code>bool</code> i <code>char</code>. Tekst, <code>f64</code> i sopstveni <code>enum</code> ne mogu. Vrednost u pozivu sme da bude i izraz koji ne zavisi od drugog parametra: <code>Matrix&lt;{ 2 + 1 }, 2&gt;</code>. Kad prevodilac ne može sam da je pročita, piše se <code>Matrix::&lt;3, 2&gt;::from_rows(…)</code>.</p>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../typestate/index.html"><b>Typestate</b></a>: stanje u tipu; ovde je u tipu broj.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: <code>from_rows</code> je isti potez, provera koja ostavi trag u tipu.</li>
          <li><a href="../newtype/index.html"><b>Newtype</b></a>: hvata ono što veličina ne može, količine i cene istog oblika.</li>
          <li><a href="../try_from_conversion/index.html"><b>TryFrom instead of as</b></a>: isti trait pravi niz poznate dužine od isečka.</li>
          <li><a href="../blanket_impl/index.html"><b>Blanket implementation</b></a>: parametar umesto spiska, kad je u pitanju ponašanje, a ne veličina.</li><li><a href="../panic_or_result/index.html"><b>Panic or Result</b></a>: šta vratiti kad se veličina proverava tek u radu.</li><li><a href="../../memory/struct_of_arrays/index.html"><b>Array of structs, struct of arrays</b></a>: kako raspored polja menja ono što stoji jedno do drugog.</li><li><a href="../const_assert/index.html"><b>Compile-time assertions</b></a>: uslov koji tip ne ume da iskaže, na primer stepen dvojke, u <code>const</code> bloku.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/reference/items/generics.html#const-generics" target="_blank" rel="noopener">Const generics</a> u priručniku, <a href="https://doc.rust-lang.org/std/primitive.array.html" target="_blank" rel="noopener">array</a>, <a href="https://doc.rust-lang.org/std/array/fn.from_fn.html" target="_blank" rel="noopener">array::from_fn</a> i greška <a href="https://doc.rust-lang.org/error_codes/E0308.html" target="_blank" rel="noopener">E0308</a>.</p>`],
      ],
    },
  });
})();
