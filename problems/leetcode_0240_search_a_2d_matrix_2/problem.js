// Search a 2D Matrix II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, S = 42, P = 46, Y = 66, H = 384;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const spot = (r, c) => `red ${r}, kolona ${c}`;

  // ---------- crtanje ----------
  const leftOf = (cols) => C - (cols * P - (P - S)) / 2;
  function grid(m, st) {
    const x0 = leftOf(m[0].length), out = [];
    for (let c = 0; c < m[0].length; c++) out.push(mark.text("c" + c, x0 + c * P + S / 2, Y - 9, c, { anchor: "middle", cls: "label", size: 13 }));
    m.forEach((row, r) => {
      out.push(mark.text("r" + r, x0 - 11, Y + r * P + S / 2 + 5, r, { anchor: "end", cls: "label", size: 13 }));
      row.forEach((v, c) => out.push(mark.cell(`v${r},${c}`, x0 + c * P, Y + r * P, S, S, v, { state: st(r, c), size: String(v).length > 2 ? 14 : 18 })));
    });
    return out;
  }
  const head = (target, looked) => [mark.text("target", 24, 30, `target = ${target}`, { cls: "strong", size: 17 }), ...(looked == null ? [] : [mark.text("looked", W - 24, 30, `pogledano: ${looked}`, { anchor: "end", cls: "label", size: 15 })])];
  const note = (m, t) => (t ? [mark.text("note", C, Y + m.length * P + 24, t, { anchor: "middle", cls: "strong", size: 16 })] : []);
  const where = (m, t) => { const r = m.findIndex((row) => row.includes(t)); return r < 0 ? null : [r, m[r].indexOf(t)]; };
  const is = (p, r, c) => p != null && p[0] === r && p[1] === c;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Iz kog ugla poređenje nešto odlučuje", height: H,
    lead: "Svaki red raste sleva nadesno, a svaka kolona odozgo nadole. Redovi se <b>ne nadovezuju</b>: naredni sme da počne manjim brojem od kraja prethodnog. Da li je <code>target</code> u tabeli?",
    frames({ m, target }) {
      const rows = m.length, cols = m[0].length, hit = where(m, target), f = [], x = m[0][cols - 1], first = m[0][0], starts = m.filter((r) => r[0] <= target).length;
      f.push({ kind: "plain", say: `Tabela ${rows} × ${cols}. Traži se ${target}, a odgovor je samo da ili ne.` });
      if (rows > 1 && cols > 1) f.push({ kind: "lines", text: "red 0 i kolona 0", say: `Red 0 raste od ${first} do ${x}, kolona 0 od ${first} do ${m[rows - 1][0]}. Više od toga nije obećano: ${m[1][0] <= x ? `red 0 se završava sa ${x}, a red 1 počinje sa ${m[1][0]}.` : "ovde se redovi slučajno nadovezuju, ali na to ne sme da se računa."}` });
      const near = starts - 1, less = m.flat().filter((v) => v < target).length;
      f.push({ kind: "split", text: `manji od ${target}  |  veći od ${target}`, say: !less || less === rows * cols ? `${less ? "Svi brojevi su manji" : `Nijedan broj nije manji`} od ${target}. Inače bi između manjih i većih išla granica koja se spušta ulevo kao stepenice, kroz više redova.` : `Istaknuti su manji od ${target}, a ostali veći${hit ? " ili jednaki" : ""}. Granica između njih se spušta ulevo kao stepenice i prolazi kroz više redova. ${hit && starts > 1 && !m[near].includes(target) ? `Zato ne radi ono što radi u zadatku 74, da se po početku izabere jedan red: poslednji koji počinje sa najviše ${target} je red ${near}, a tamo ga nema.` : "Zato nije dovoljno izabrati jedan red po njegovom početku."}` });
      f.push({ kind: "tl", text: `gornji levi: ${first}`, say: first < target ? `Probaj iz gornjeg levog ugla. ${first} je manje od ${target}, pa broj može da bude i desno i dole. Otpalo je samo to jedno polje. Donji desni ugao ima istu nevolju, samo obrnuto: od njega broj može i levo i gore.` : `Gornji levi ugao je najmanji u celoj tabeli. ${first === target ? "Ovde je baš on traženi, ali u opštem slučaju manji broj ne bi odbacio ništa osim sebe." : `Ovde je već i on veći od ${target}. Najčešće je, međutim, manji, i tada broj može i desno i dole, pa otpadne samo jedno polje.`}` });
      f.push({ kind: "tr", text: `gornji desni: ${x} ${x > target ? ">" : x < target ? "<" : "="} ${target}`, say: x > target ? `Gornji desni ugao je najveći u svom redu, a <b>najmanji u svojoj koloni</b>. ${x} je veće od ${target}, a ispod njega je sve još veće. Jednim poređenjem otpada cela kolona.` : x < target ? `Gornji desni ugao je najmanji u svojoj koloni, a <b>najveći u svom redu</b>. ${x} je manje od ${target}, a levo od njega je sve još manje. Jednim poređenjem otpada ceo red.` : `Gornji desni ugao je ovde baš ${target}. Da je veći, otpala bi cela kolona, a da je manji, ceo red.` });
      f.push({ kind: "done", hit, done: true, answer: !!hit, text: hit ? spot(...hit) : "nema ga", say: hit ? `${target} postoji (${spot(...hit)}), pa je odgovor ${code("true")}.` : `${target} nije u tabeli, pa je odgovor ${code("false")}. To se zna tek kad je otpalo sve.` });
      return f;
    },
    draw(f, { m, target }) {
      const last = m[0].length - 1, x = m[0][last];
      const look = { plain: () => "idle", lines: (r, c) => (r === 0 || c === 0 ? "active" : "idle"), split: (r, c) => (m[r][c] < target ? "active" : "idle"),
        tl: (r, c) => (r + c === 0 ? "compare" : r === 0 || c === 0 ? "active" : "idle"),
        tr: (r, c) => (is([0, last], r, c) ? (x === target ? "found" : "compare") : x > target ? (c === last ? "seen" : "idle") : x < target && r === 0 ? "seen" : "idle"),
        done: (r, c) => (is(f.hit, r, c) ? "found" : "dim") }[f.kind];
      return [...head(target), ...grid(m, look), ...note(m, f.text)];
    },
    article: [
      ["Šta se traži", `
        <p>Samo da li broj postoji, ne i gde:</p>
        <pre> 1  4  7 11 15
 2  5  8 12 19
 3  6  9 16 22      target = 5   ->  true
10 13 14 17 24      target = 20  ->  false
18 21 23 26 30</pre>`],
      ["Po čemu se razlikuje od zadatka 74", `
        <p>U zadatku ${problem("0074", "search_2d_matrix", "Search a 2D Matrix")} svaki red počinje većim brojem od kraja prethodnog. Kad se redovi nalepe, dobija se jedan uređen niz, i broj može da bude samo u jednom redu. Dve male binarne pretrage su tada dovoljne.</p>
        <p>Ovde tog obećanja nema. U gornjoj tabeli red 0 ide do 15, a red 1 kreće od 2. Broj 14 bi po početku i kraju mogao da bude u svakom od prva četiri reda. Nijedno poređenje ne može da odbaci pola tabele, pa O(log(m · n)) više nije moguće.</p>`],
      ["Zašto su važna dva ugla", `
        <table><thead><tr><th>ugao</th><th>u svom redu je</th><th>u svojoj koloni je</th><th>poređenje odbaci</th></tr></thead><tbody>
        <tr><td>gornji levi</td><td>najmanji</td><td>najmanji</td><td>kad je manji, samo sebe</td></tr>
        <tr><td>gornji desni</td><td>najveći</td><td>najmanji</td><td>red ili kolonu</td></tr>
        <tr><td>donji levi</td><td>najmanji</td><td>najveći</td><td>red ili kolonu</td></tr>
        <tr><td>donji desni</td><td>najveći</td><td>najveći</td><td>kad je veći, samo sebe</td></tr></tbody></table>
        <p>Potreban je ugao u kom se dva pravca razilaze: u jednom brojevi rastu, u drugom opadaju.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabela ima od 1 do 300 redova i od 1 do 300 kolona. Ne mora da bude kvadratna.</li>
        <li>Brojevi i ${code("target")} su od −10⁹ do 10⁹, a jednaki su dozvoljeni.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Rešenje zadatka 74.</b> Na mnogim tabelama slučajno da tačan odgovor, pa se greška lako previdi. Početni primer je napravljen tako da tu promaši.</li>
        <li><b>Indeks kolone ispod nule</b>, kad otpadnu sve kolone.</li>
        <li><b>Jedan red ili jedna kolona.</b> Tabela je tada običan uređen niz.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Pogledaj svako polje", height: H,
    time: "O(m · n)", space: "O(1)",
    lead: "Red po red, polje po polje, dok se broj ne nađe. Uređenost se ne koristi.",
    pro: "Jedan red koda; na malim tabelama ravnopravna sa ostalima", con: "Kad broja nema, pročita celu tabelu",
    why: [["Prednost", "Brojevi u redu su jedan do drugog, pa ih procesor poredi po nekoliko odjednom."], ["Mana", "Za 300 × 300 je to 90.000 polja."]],
    frames({ m, target }) {
      const f = [], hit = where(m, target), cols = m[0].length, hl = ["matrix.iter().any(|row| row.contains(&target))"];
      let looked = 0;
      f.push({ looked, hl, say: `Kreće se od reda 0. Traži se ${target}.` });
      for (let r = 0; r < m.length; r++) {
        const found = hit?.[0] === r;
        looked += found ? hit[1] + 1 : cols;
        f.push({ row: r, hit: found ? hit : null, looked, ...(found ? { done: true, answer: true } : {}), hl, say: found ? `Red ${r}: ${target} je u koloni ${hit[1]}. ${code("any")} i ${code("contains")} odmah staju, i odgovor je ${code("true")}. Pogledano je ${looked} od ${m.length * cols}.` : `Red ${r}: ${target} nije tu. ${r === 0 && m[0].at(-1) > target && cols > 1 ? `Kraj reda je ${m[0].at(-1)}, pa je i cela kolona ispod njega prevelika, ali to ovde niko ne koristi.` : ""}` });
        if (found) return f;
      }
      f.push({ row: m.length, looked, done: true, answer: false, hl, say: `Tabela je pročitana cela, ${fields(looked)}, i broja nema. Odgovor je ${code("false")}.` });
      return f;
    },
    draw: (f, { m, target }) => [...head(target, f.looked), ...grid(m, (r, c) => (is(f.hit, r, c) ? "found" : f.row == null || r > f.row ? "idle" : r < f.row ? "dim" : f.hit ? (c > f.hit[1] ? "idle" : "active") : "active"))],
    article: [
      ["Ideja", `<p>Ako se uređenost zanemari, ostaje da se pogleda svako polje. To je ${concept("gruba-sila", "gruba sila")}: tačna za bilo kakvu tabelu, pa u testovima služi kao provera.</p>`],
      ["Zašto je tačno", `<p>Nijedno polje nije preskočeno. ${concept("any-i-all", "any")} stane na prvom redu u kom se broj nađe, a ako takvog nema, pročitani su svi.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n)</b>, <b>memorija O(1)</b>. Za najveću dozvoljenu tabelu najviše 90.000 poređenja, prema 599 koraka kod stepenica.</p>`],
      ["Zašto je na malom ipak brza", `<p>${code("contains")} nad brojevima prevodilac pretvori u poređenje više brojeva odjednom, a nijedno grananje ne zavisi od podataka. Stepenice u svakom koraku biraju stranu, i to procesor često pogrešno pogodi. Zato do tabele 10 × 10 prolaz nije sporiji, a razlika se vidi tek kad tabela naraste.</p>`],
      ["Jeftina popravka", `<p>Čim red počne brojem većim od traženog, svi ispod njega takođe počinju većim, pa može da se stane. Kad je traženi broj mali, to mnogo uštedi. Kad je veliki, ne uštedi ništa, pa složenost ostaje ista.</p>`],
    ],
  };

  // ---------- 2. binarna po kraćoj strani ----------
  const lines = {
    id: "binarna", tab: "2. Binarna po kraćoj strani", name: "Binarna po kraćoj strani", file: "shorter_side", title: "Svaki red je uređen, pa polovi svaki", height: H,
    time: "O(min(m, n) · log max(m, n))", space: "O(1)",
    lead: "U svakom redu posebno, ili u svakoj koloni posebno, binarna pretraga. Bira se pravac u kom je pretraga manje, a svaka je duža.",
    pro: "Najbrže kad je jedna strana mnogo duža od druge", con: "Na kvadratnoj tabeli svaki red pretražuje od početka",
    why: [["Prednost", "Za 5 × 300 je to pet pretraga po najviše devet koraka."], ["Mana", "Ono što se saznalo u jednom redu ne koristi se u sledećem."]],
    frames({ m, target }) {
      const rows = m.length, cols = m[0].length, byRow = rows <= cols, count = byRow ? rows : cols, len = byRow ? cols : rows, f = [];
      const at = (l, p) => (byRow ? m[l][p] : m[p][l]), cell = (l, p) => (byRow ? [l, p] : [p, l]), Line = byRow ? "Red" : "Kolona", hlA = byRow ? ["return matrix.iter().any(|row| row.binary_search(&target).is_ok());"] : ["let at = matrix.partition_point(|row| row[c] < target);"];
      const hlB = byRow ? hlA : ["matrix.get(at).is_some_and(|row| row[c] == target)"];
      let looked = 0;
      const snap = (o) => f.push({ looked, ...o });
      snap({ hl: ["if rows <= columns {"], text: byRow ? "pretraga ide kroz redove" : "pretraga ide kroz kolone", say: rows === cols ? `Tabela je kvadratna, pa je svejedno da li se polove redovi ili kolone. Uzimaju se redovi.` : byRow ? `Redova je ${rows}, a kolona ${cols}. Polove se redovi, jer ih je manje i duži su.` : `Kolona je ${cols}, a redova ${rows}. Polove se kolone, jer ih je manje i duže su.` });
      for (let l = 0; l < count; l++) {
        let lo = 0, hi = len, got = null; const seen = [];
        while (lo < hi && got == null) {
          const mid = (lo + hi) >> 1, v = at(l, mid); looked++; seen.push(cell(l, mid));
          if (v === target && byRow) got = mid; else if (v < target) lo = mid + 1; else hi = mid;
          if (l === 0 && got == null) snap({ line: l, byRow, lo, hi, mid: cell(l, mid), seen: seen.slice(0, -1), hl: hlA, text: `${v} ${v < target ? "<" : v > target ? ">" : "="} ${target}`, say: `${Line} 0, sredina je ${v}. ${v < target ? `Manje je od ${target}, pa otpada ${byRow ? "levi" : "gornji"} deo.` : `${v === target ? "To je traženi broj, ali se i dalje traži prvi takav" : `Veće je od ${target}`}, pa otpada ${byRow ? "desni" : "donji"} deo.`}` });
        }
        if (!byRow && lo < len && at(l, lo) === target) got = lo;
        if (got != null) { snap({ line: l, byRow, lo: 0, hi: len, seen, hit: cell(l, got), done: true, answer: true, hl: hlB, text: spot(...cell(l, got)), say: `${Line} ${l}: ${target} je nađeno${seen.length > 1 || l ? `, posle ukupno ${looked} ${plural(looked, "pogledanog polja", "pogledana polja", "pogledanih polja")}` : ""}. Odgovor je ${code("true")}, i ostali se ne gledaju.` }); return f; }
        snap({ line: l, byRow, lo: 0, hi: 0, seen, hl: hlB, text: `${Line.toLowerCase()} ${l}: nema`, say: l === 0 ? `Nema više šta da se polovi, dakle u ${byRow ? "redu" : "koloni"} 0 broja nema.` : `${Line} ${l}: ${seen.map((p) => m[p[0]][p[1]]).join(", ")}, i nema ga. ${l === 1 ? "Pretraga je opet krenula od celog reda, kao da se iz prethodnog ništa nije saznalo.".replace("celog reda", byRow ? "celog reda" : "cele kolone").replace("prethodnog", byRow ? "prethodnog" : "prethodne") : ""}` });
      }
      snap({ line: count, byRow, done: true, answer: false, hl: hlB, text: "nema ga", say: `Pretražen${byRow ? "i su svi redovi" : "e su sve kolone"}. Broja nema, i odgovor je ${code("false")}. Pogledano je ${fields(looked)} od ${rows * cols}.` });
      return f;
    },
    draw: (f, { m, target }) => [...head(target, f.looked), ...grid(m, (r, c) => {
      if (is(f.hit, r, c)) return "found";
      if (is(f.mid, r, c)) return "active";
      if (f.seen?.some((p) => is(p, r, c))) return "compare";
      if (f.line == null) return "idle";
      const [l, p] = f.byRow ? [r, c] : [c, r];
      return l < f.line ? "dim" : l > f.line ? "idle" : p >= f.lo && p < f.hi ? "seen" : "dim";
    }), ...note(m, f.text)],
    article: [
      ["Ideja", `<p>Ceo red je uređen, pa za njega važi obična ${concept("binarna-pretraga", "binarna pretraga")}. Isto važi i za kolonu. Ostaje pitanje šta polovine: redove ili kolone. Pretraga dužine 300 košta 9 koraka, a dužine 5 tri. Zato je uvek bolje imati malo dugačkih pretraga nego mnogo kratkih.</p>`],
      ["Zašto je tačno", `<p>Ako broj postoji, leži u nekom redu i u nekoj koloni. Pretražen je svaki red (ili svaka kolona), a svaka od tih pretraga je tačna sama za sebe.</p>`],
      ["Kolona nije isečak", `<p>Red je jedan komad memorije, pa je ${concept("binary-search", "binary_search")} dovoljan. Kolona je rasuta po redovima. Polovi se zato <b>spisak redova</b>: ${code("partition_point")} nad ${code("matrix")} pita „da li je u ovom redu broj iz kolone c manji od traženog“. Odgovori su prvo „da“, pa „ne“, jer kolona raste.</p>`],
      ["Složenost", `<p><b>Vreme, O(min(m, n) · log max(m, n)).</b> Za 300 × 300 je to 300 pretraga po 9 koraka, oko 2.700. Za 5 × 300 svega 45, dok stepenice u najgorem slučaju naprave 304.</p><p><b>Memorija, O(1).</b></p>`],
      ["Šta se gubi", `<p>Ako u redu 0 broj 15 stoji u poslednjoj koloni i veći je od traženog, ta kolona je prevelika i u svim redovima ispod. Ova pretraga to ne pamti i u svakom redu ponovo kreće od sredine celog reda. Kad se to znanje prenese iz reda u red, dobiju se stepenice.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("partition-point", "partition_point")} vraća broj redova koji ispunjavaju uslov, a to može da bude i ${code("rows")}. Zato sledi ${concept("get", "get")}, koji van tabele vrati ${code("None")}, umesto da prekine program.</li>
        <li>Animacija crta obično polovljenje. Biblioteka sredinu bira nešto drugačije, pa pogledana polja ne moraju da budu ista. Broj koraka je sličan.</li></ul>`],
    ],
  };

  // ---------- 3. stepenice ----------
  const stairs = {
    id: "stepenice", tab: "3. Stepenice", name: "Stepenice iz ugla", file: "staircase", title: "Svako poređenje odbaci red ili kolonu", height: H, best: true, technique: ["Staircase search"],
    time: "O(m + n)", space: "O(1)",
    lead: "Kreni iz gornjeg desnog ugla. Ako je broj prevelik, otpada kolona; ako je premali, otpada red. Ostatak je opet tabela istog oblika, sa novim uglom.",
    pro: "Najbrže na većim tabelama koje nisu izdužene, i bez ijednog posebnog slučaja", con: "Kad je jedna strana mnogo duža, ide polje po polje tamo gde bi se moglo poloviti",
    why: [["Zašto ovo", "Sve što se sazna u jednom redu važi i za sve ispod njega."], ["Ključ", "Ugao mora da bude gornji desni ili donji levi."]],
    frames({ m, target }) {
      const f = [], cols = m[0].length, path = [];
      let width = cols, left = false, down = false;
      const snap = (o) => f.push({ width, looked: path.length, path: path.slice(), ...o });
      snap({ row: 0, hl: ["let mut width = matrix[0].len();"], say: `U igri su sve kolone. Gleda se ugao, ${m[0][cols - 1]}: levo od njega nema većih, a ispod njega nema manjih.` });
      for (let r = 0; r < m.length; r++) {
        while (width > 0 && m[r][width - 1] > target) {
          const v = m[r][width - 1];
          snap({ row: r, at: [r, width - 1], st: "compare", text: `${v} > ${target}: otpada kolona ${width - 1}`, hl: ["while width > 0 && row[width - 1] > target {", "width -= 1;"], say: `${v} je više od ${target}. ${left ? "" : "Ispod njega je sve bar toliko, pa se broj ne može nalaziti nigde u toj koloni. "}Kolona ${width - 1} otpada.` });
          path.push([r, width - 1]); width--; left = true;
        }
        if (!width) { snap({ row: r, done: true, answer: false, text: "kolona više nema", hl: ["if width == 0 {"], say: `Otpale su sve kolone, pa nema ni mesta na kom bi ${target} moglo da bude. Odgovor je ${code("false")}. Pogledano je ${fields(path.length)} od ${m.length * cols}.` }); return f; }
        const v = m[r][width - 1];
        if (v === target) { path.push([r, width - 1]); snap({ row: r, at: [r, width - 1], st: "found", text: `${v} = ${target}`, done: true, answer: true, hl: ["if row[width - 1] == target {"], say: `Nađeno, ${spot(r, width - 1)}. Pogledano je ${fields(path.length)} od ${m.length * cols}, a najduži mogući put ovde ima ${m.length + cols - 1}.` }); return f; }
        snap({ row: r, at: [r, width - 1], st: "active", text: `${v} < ${target}: otpada red ${r}`, hl: ["for row in &matrix {"], say: `${v} je manje od ${target}. ${down ? "" : "To je najveći preostali broj u redu, pa su i svi levo od njega premali. "}Red ${r} otpada i silazi se. ${!down && left ? "Kolone koje su već otpale ne vraćaju se: i u ovom redu su prevelike." : ""}` });
        path.push([r, width - 1]); down = true;
      }
      snap({ row: m.length, done: true, answer: false, text: "redova više nema", hl: ["for row in &matrix {"], say: `Otpali su svi redovi, pa broja ${target} nema. Odgovor je ${code("false")}. Pogledano je ${fields(path.length)} od ${m.length * cols}.` });
      return f;
    },
    draw: (f, { m, target }) => [...head(target, f.looked), ...grid(m, (r, c) => (is(f.at, r, c) ? f.st : f.path.some((p) => is(p, r, c)) ? "seen" : r < f.row || c >= f.width ? "dim" : !f.at && !f.done && r === 0 && c === f.width - 1 ? "active" : "idle")), ...note(m, f.text)],
    article: [
      ["Ideja", `<p>Iz gornjeg desnog ugla svako poređenje odbaci nešto celo. Posle toga ostaje manja tabela, koja takođe raste i po redovima i po kolonama, i postupak se ponavlja iz njenog ugla. Put kroz tabelu liči na stepenice koje silaze ulevo, i ide tačno duž granice između manjih i većih brojeva iz taba Zadatak. Opšti postupak je na stranici ${concept("stepenicasta-pretraga", "Stepeničasta pretraga")}.</p>`],
      ["Zašto je tačno", `<p>Stalno važi: ako broj postoji, u delu je koji nije odbačen. Kolona otpadne kad je njen najmanji preostali broj prevelik, a red kad je njegov najveći preostali premali. U oba slučaja je sigurno da broja tamo nema. Kad ne ostane ništa, nema ga nigde.</p>`],
      ["Može li bolje", `<p>Na kvadratnoj tabeli ne može. Na sporednoj dijagonali stoji n brojeva koji jedan o drugom ne govore ništa. Ako su svi levo i gore od nje manji od traženog, a svi desno i dole veći, svaki broj na njoj mora da se pogleda, jer bi baš on mogao da bude traženi.</p>
        <p>Na izduženoj može: tamo stepenice dugo idu u istom pravcu, a takav hod bi mogao da se polovi.</p>`],
      ["Složenost", `<p><b>Vreme, O(m + n).</b> Svaki korak ukloni red ili kolonu. Za 300 × 300 najviše 599 koraka, prema 90.000 polja.</p><p><b>Memorija, O(1).</b> Pamti se samo koliko je kolona ostalo.</p>`],
      ["Zamke", `<ul><li><b>Širina umesto indeksa.</b> Indeks kolone bi posle poslednje odbačene trebalo da bude −1, a ${code("usize")} to ne može. Širina padne na nulu.</li>
        <li><b>${code("width > 0")} mora prvo.</b> Operator ${code("&&")} desnu stranu ne računa ako je leva netačna, pa se oduzimanje od nule ne desi.</li>
        <li><b>${code("width")} se ne vraća na početak</b> u novom redu. Ko ga obnovi, dobije tačan odgovor, ali za O(m · n).</li></ul>`],
      ["Detalji u Rustu", `<ul><li>Silazak nema svoju promenljivu: to radi ${code("for")} petlja kroz redove.</li>
        <li>${code("&matrix")} pozajmljuje redove. Bez ${code("&")} bi petlja potrošila tabelu i usput oslobađala red po red.</li></ul>`],
    ],
  };

  LC.start({
    number: 240, title: "Search a 2D Matrix II", difficulty: "Srednje", url: "https://leetcode.com/problems/search-a-2d-matrix-ii/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "samo vežba: tabela koja raste i po redovima i po kolonama se kao podatak retko sreće, a za „postoji li broj“ se uzima skup ili indeks",
      summary: "Da li je broj u tabeli čiji redovi i kolone rastu, ali se redovi ne nadovezuju?",
      topics: ["Matrix"],
      techniques: ["Binary search", "Brute force", "Staircase search"],
      structures: ["Matrix", "Vec"],
      rust: ["any and all", "binary_search", "get", "is_some_and and is_none_or", "partition_point"],
    },
    input: {
      fields: [{ id: "matrix", label: "matrix", size: 40 }, { id: "target", label: "target", size: 5 }],
      presets: [
        { label: "Zadatak 74 bi promašio", values: { matrix: "1 4 7 11 15; 2 5 8 12 19; 3 6 9 16 22; 10 13 14 17 24; 12 21 23 26 30", target: "14" } },
        { label: "LeetCode 1", values: { matrix: "1 4 7 11 15; 2 5 8 12 19; 3 6 9 16 22; 10 13 14 17 24; 18 21 23 26 30", target: "5" } },
        { label: "LeetCode 2, nema ga", values: { matrix: "1 4 7 11 15; 2 5 8 12 19; 3 6 9 16 22; 10 13 14 17 24; 18 21 23 26 30", target: "20" } },
        { label: "Najduži put", values: { matrix: "1 2 3 4 7; 2 3 4 7 8; 3 4 7 8 9; 4 7 8 9 10; 6 8 9 10 11", target: "5" } },
        { label: "Dva dugačka reda", values: { matrix: "1 3 5 7 9 11 13; 2 4 6 8 10 12 14", target: "2" } },
        { label: "Dve dugačke kolone", values: { matrix: "1 2; 3 4; 5 6; 7 8; 9 10; 11 12", target: "9" } },
        { label: "Jednaki brojevi", values: { matrix: "1 2 2 2; 2 2 2 3; 2 2 4 5", target: "4" } },
        { label: "Manji od svih", values: { matrix: "4 6; 5 10; 12 15", target: "2" } },
      ],
      parse(v) {
        const number = (t, name) => {
          if (!/^-?\d+$/.test(t)) throw new Error(`${name}: „${t}“ nije ceo broj.`);
          if (Math.abs(+t) > 999) throw new Error(`${name}: za prikaz treba broj između −999 i 999.`);
          return +t + 0;
        };
        const m = v.matrix.replace(/\]\s*,\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((r) => r.split(/[\s,]+/).filter(Boolean).map((t) => number(t, "matrix"))).filter((r) => r.length);
        if (!m.length) throw new Error("matrix: potreban je bar jedan broj.");
        if (m.length > 6 || m[0].length > 7) throw new Error("matrix: za prikaz treba najviše 6 redova i 7 kolona.");
        if (m.some((r) => r.length !== m[0].length)) throw new Error("matrix: svi redovi moraju da budu iste dužine. Razdvajaju se sa ;");
        if (m.some((r) => r.some((x, i) => i && x < r[i - 1]))) throw new Error("matrix: svaki red mora da raste sleva nadesno.");
        if (m.some((r, i) => i && r.some((x, c) => x < m[i - 1][c]))) throw new Error("matrix: svaka kolona mora da raste odozgo nadole.");
        return { m, target: number(v.target.trim(), "target") };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), rows = 1 + r(6), cols = 1 + r(7), jump = 1 + r(5), m = [];
        for (let i = 0; i < rows; i++) { m.push([]); for (let j = 0; j < cols; j++) m[i].push(Math.max(i ? m[i - 1][j] : -10, j ? m[i][j - 1] : -10) + r(jump)); }
        return { m, target: r(2) ? m[r(rows)][r(cols)] : -12 + r(m[rows - 1][cols - 1] + 15) };
      },
      valid: ({ m, target }, v) => v === m.flat().includes(target),
    },
    scenes: [task, brute, lines, stairs],
    compare: {
      nLabel: "duža strana tabele",
      race: [10, 30, 100, 300],
      layouts: [["miss", "n × n, broja nema"], ["hit", "n × n, broj postoji"], ["wide", "5 × n, broja nema"], ["tall", "n × 5, broja nema"]],
      benchNote: "Medijana 31 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugu tabelu. Kad broja nema, izabran je tako da granica između manjih i većih ide od ugla do ugla, što je za stepenice najduži put. Funkcija tabelu dobija u vlasništvo i mora da je odbaci. To je posebno izmereno i oduzeto od svakog rešenja.",
      verdictTitle: "Izabrano: stepenice iz ugla",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const miss = at("miss", 300), hit = at("hit", 300), wide = at("wide", 300), tall = at("tall", 300);
        const names = { brute_force: "gruba sila", shorter_side: "binarna" }, kinds = { miss: (n) => `${n} × ${n}, nema ga`, hit: (n) => `${n} × ${n}, postoji`, wide: (n) => `5 × ${n}, nema ga`, tall: (n) => `${n} × 5, nema ga` };
        const loses = Object.keys(bench).flatMap((l) => bench[l].filter((r) => r.n > 5 || l === "miss" || l === "hit").flatMap((r) => { const k = Object.keys(names).reduce((p, q) => (r[q] < r[p] ? q : p)); return r[k] < r.staircase * 0.9 ? [`${kinds[l](r.n)}: ${names[k]} ${t(r[k])} prema ${t(r.staircase)}`] : []; }));
        return `<p>Najteža dozvoljena tabela je 300 × 300. Tu stepenice imaju najbolju složenost, i ta tabela se pretraži za ${t(miss.staircase)} kad broja nema, a za ${t(hit.staircase)} kad postoji.</p>
        <ul><li><b>Zašto ne binarna po kraćoj strani:</b> na 300 × 300 je ${x(miss.shorter_side, miss.staircase)} puta sporija kad broja nema i ${x(hit.shorter_side, hit.staircase)} puta kad postoji, jer svaki red pretražuje ispočetka.</li>
        <li><b>Zašto ne gruba sila:</b> na istoj tabeli je ${x(miss.brute_force, miss.staircase)}, odnosno ${x(hit.brute_force, hit.staircase)} puta sporija.</li>
        <li><b>Izdužena tabela:</b> za 5 × 300 binarna traje ${t(wide.shorter_side)}, a stepenice ${t(wide.staircase)}. Za 300 × 5 je to ${t(tall.shorter_side)} prema ${t(tall.staircase)}. Ako su tabele uvek takve, pravi izbor je binarna.</li>
        <li><b>Gde izabrano gubi</b> za više od 10 %, uz najbrže rešenje na tom mestu: ${loses.length ? `${loses.join("; ")}.` : "nigde."}</li></ul>`;
      },
      article: [
        ["Šta se prenosi iz reda u red", `
          <table><thead><tr><th>rešenje</th><th>koristi</th><th>koraka za 300 × 300</th><th>koraka za 5 × 300</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>ništa</td><td>do 90.000</td><td>do 1.500</td></tr>
          <tr><td>binarna po kraćoj strani</td><td>uređenost u jednom pravcu</td><td>do 2.700</td><td>do 45</td></tr>
          <tr><td>stepenice</td><td>oba pravca odjednom</td><td>do 599</td><td>do 304</td></tr></tbody></table>
          <p>Nijedno od poslednja dva nije bolje na svakoj tabeli. Ako je kraća strana m, a duža n, binarna treba oko m · log n koraka, a stepenice m + n. Binarna pobeđuje kad je n mnogo veće od m · log n.</p>`],
        ["Zašto merenje ne prati broj koraka", `
          <p>Devedeset hiljada polja prema 599 koraka je odnos 150, a izmereni je mnogo manji. Gruba sila čita brojeve redom, po nekoliko odjednom. Stepenice u svakom koraku biraju pravac, a taj izbor procesor kod nepravilne granice često pogreši, pa čeka.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Samo „postoji li broj“, više puta:</b> napravi skup svih brojeva jednom. Uređenost tada ne treba.</li>
          <li><b>Redovi se nadovezuju:</b> to je zadatak 74, i dovoljne su dve male pretrage.</li>
          <li><b>Jedna strana je mnogo duža:</b> binarna po kraćoj strani.</li>
          <li><b>Tabela ne postoji, nego se polje računa</b> iz reda i kolone (zbir dva člana, cena po težini i udaljenosti): stepenice. Izračuna se samo ono što se pogleda.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0074", "search_2d_matrix", "Search a 2D Matrix")} ima jače obećanje i zato O(log(m · n)). ${problem("0011", "container_with_most_water", "Container With Most Water")} koristi isti dokaz sa dva pokazivača: svaki korak odbaci ceo red ili kolonu zamišljene tabele svih parova.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Podela na četvrtine.</b> Uporedi srednje polje i odbaci jednu četvrtinu, pa pretraži ostale tri. Zvuči kao binarna pretraga, ali tri četvrtine posla ostaju: za n × n to je oko n^1,58 koraka, više od stepenica. Da bi stiglo do O(n), mora prvo da se polovi ceo srednji red, i tada ostaju dve četvrtine.</li>
          <li><b>Stepenice sa skokovima.</b> Umesto jedno po jedno polje, skoči za 1, 2, 4, 8 i poslednji skok prepolovi. Složenost je bolja za izdužene tabele, a na kvadratnoj ista. U posebnom merenju je na 300 × 300 bilo oko četvrtine sporije, a na 5 × 300 nije bilo brže.</li>
          <li><b>Stepenice koje prvo probaju četiri polja dalje.</b> Na tabelama od 100 × 100 naviše je to u posebnom merenju bilo petnaestak do dvadesetak procenata brže, uz duplo duži kod. Ideja je ista.</li>
          <li><b>Iz donjeg levog ugla.</b> Isto rešenje u ogledalu.</li></ul>`],
      ],
    },
  });
})();
