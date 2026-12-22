// Spiral Matrix II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, S = 42, P = 46, Y = 40, H = 316;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const spot = (r, c) => `(${r}, ${c})`;
  const WAYS = [[0, 1], [1, 0], [0, -1], [-1, 0]], NAMES = ["desno", "dole", "levo", "gore"];
  const empty = (n) => Array.from({ length: n }, () => Array(n).fill(0));

  /** Tačan odgovor, nezavisno od scena: gradi se prsten po prsten rekurzijom. */
  function answer(n, from = 1) {
    if (n < 1) return [];
    if (n === 1) return [[from]];
    const inner = answer(n - 2, from + 4 * (n - 1)), s = n - 1;
    return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (r === 0 ? from + c : c === s ? from + s + r : r === s ? from + 3 * s - c : c === 0 ? from + 4 * s - r : inner[r - 1][c - 1])));
  }

  // ---------- zajedničko crtanje ----------
  const left = (cols) => C - (cols * P - (P - S)) / 2;
  /** Tabela; ključ je mesto, pa se vidi kako se polje popunjava. */
  function grid(m, state) {
    const n = m.length, x0 = left(n), out = [];
    for (let i = 0; i < n; i++) out.push(mark.text("c" + i, x0 + i * P + S / 2, Y - 9, i, { anchor: "middle", cls: "label", size: 13 }), mark.text("r" + i, x0 - 11, Y + i * P + S / 2 + 5, i, { anchor: "end", cls: "label", size: 13 }));
    m.forEach((row, r) => row.forEach((v, c) => out.push(mark.cell(`p${r}_${c}`, x0 + c * P, Y + r * P, S, S, v || "", { state: v ? state(v, r, c) : "ghost", size: 18 }))));
    return out;
  }
  const bottom = (t) => mark.text("formula", C, H - 14, t ?? "", { anchor: "middle", size: 17, cls: "strong" });
  const note = (key, y, t) => mark.text(key, 20, y, t ?? "", { cls: "label", size: 15 });

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Upiši brojeve po spirali", height: H,
    lead: "Dat je samo broj n. Napravi tabelu n × n i popuni je brojevima od 1 do n², redom kojim ide spirala: desno, dole, levo, gore, pa ka sredini.",
    frames({ n }) {
      const full = answer(n), f = [];
      f.push({ upto: 0, say: `Tabela ima ${n} ${plural(n, "red", "reda", "redova")} i isto toliko kolona, dakle ${n * n} ${plural(n * n, "polje", "polja", "polja")}. Toliko će i brojeva biti upisano.` });
      let last = 0;
      for (let ring = 0; 2 * ring < n; ring++) {
        const side = n - 2 * ring, next = last + (side === 1 ? 1 : 4 * (side - 1));
        f.push({ upto: next, from: last, say: side === 1 ? `U sredini ostaje jedno polje. Tamo dolazi poslednji broj, ${next}.` : `${ring ? "Sledeći prsten" : "Spoljni prsten"} uzima brojeve od ${last + 1} do ${next}. Ima ih 4 · ${side - 1} = ${next - last}: četiri stranice, a svaki ugao pripada samo jednoj.` });
        last = next;
      }
      f.push({ upto: n * n, ok: true, answer: full, say: "Ovo je obrnut zadatak od 54. Tamo se tabela čita po spirali, a ovde se po istoj putanji piše." });
      return f;
    },
    draw: (f, { n }) => grid(answer(n).map((r) => r.map((v) => (v <= f.upto ? v : 0))), (v) => (f.ok ? "found" : v > f.from ? "active" : "seen")),
    article: [
      ["Šta se traži", `
        <p>Ulaz je jedan broj, a izlaz cela tabela. Primeri sa LeetCode-a:</p>
        <pre>n = 3  ->  1 2 3
           8 9 4
           7 6 5

n = 1  ->  1</pre>`],
      ["Šta zadatak garantuje", `
        <p>n je od 1 do 20, pa je najveći broj u tabeli 400. Tabela je uvek kvadratna, i to olakšava posao: neobiđeni deo je uvek kvadrat, pa nikad ne ostane samo jedan red ili jedna kolona. Jedini poseban slučaj je srednje polje kad je n neparno.</p>`],
      ["Šta je lakše nego u zadatku 54", `
        <p>U <a href="../leetcode_0054_spiral_matrix/index.html">zadatku 54</a> su smetnja pravougaone tabele. Ovde ih nema, a postoji i nešto čega tamo nije bilo: svaki broj zavisi <b>samo od svog mesta</b>. Zato može da se izračuna i bez hodanja po spirali, što koristi treće rešenje.</p>`],
      ["Donja granica", `
        <p>Treba upisati n² brojeva, pa nijedno rešenje ne može da bude brže od O(n²). Pitanje je samo koliko se potroši oko svakog upisa.</p>`],
    ],
  };

  // ---------- 1. iznutra ----------
  const inside = {
    id: "iznutra", tab: "1. Iznutra ka spolja", name: "Iznutra ka spolja", file: "inside_out", title: "Okreni, pa dodaj red odozgo", height: H,
    time: "O(n³)", space: "O(n²)",
    lead: "Kreće se od poslednjeg broja. Tabela se okreće udesno, a iznad se dodaje red sa brojevima koji dolaze neposredno pre već upisanih.",
    pro: "Nijedna granica i nijedan smer, samo okretanje i nov red", con: "Cela tabela se prepisuje pri svakom dodavanju reda",
    why: [["Prednost", "Kratko je kad jezik ima gotovo okretanje tabele."], ["Mana", "Prvi upisani broj se prepiše skoro 2n puta."]],
    frames({ n }) {
      const f = [];
      let m = [], low = n * n + 1, copied = 0;
      const snap = (o) => f.push({ rows: m.map((r) => [...r]), low, copied, ...o });
      snap({ hl: ["let mut low = n * n + 1;"], say: `Tabela je još prazna. Poslednji broj je ${n * n}, i on će biti na kraju spirale, pa se od njega kreće unazad.` });
      let k = 0;
      while (low > 1) {
        const width = Math.max(1, m.length), cols = m[0]?.length ?? 0;
        m = Array.from({ length: cols }, (_, c) => [...m].reverse().map((r) => r[c]));
        copied += cols * (m[0]?.length ?? 0);
        if (cols) snap({ hl: [".map(|col| matrix.iter().rev().map(|row| row[col]).collect())"], say: `Tabela se okreće <b>udesno</b>${k === 1 ? " za 90 stepeni. Najmanji broj, od kog spirala treba da se nastavi unazad, time dolazi u gornji desni ugao, tačno ispod kraja novog reda" : ""}. Sada je ${m.length} × ${m[0].length}.` });
        low -= width;
        m.unshift(Array.from({ length: width }, (_, i) => low + i));
        snap({ fresh: true, hl: ["matrix.insert(0, (low..low + width).collect());"], say: `Iznad se dodaje red: ${m[0].join(", ")}. ${k === 0 ? "Pošto redova još nema, širina prvog je po dogovoru 1." : `Ima ${numbers(width)}, koliko je tabela široka.`}${low === 1 ? " Stiglo se do jedinice." : ""}` });
        k++;
      }
      snap({ ok: true, answer: m, hl: ["while low > 1 {"], say: `Tabela je ${n} × ${n}, i počinje od 1. Da bi se upisalo ${numbers(n * n)}, ${plural(copied, "prepisan je", "prepisana su", "prepisano je")} još ${copied}.` });
      return f;
    },
    draw(f) {
      const cols = f.rows[0]?.length ?? 0, x0 = left(cols);
      return [note("low", 54, `low = ${f.low}`), note("cp", 78, `prepisano: ${f.copied}`), ...f.rows.flatMap((row, r) => row.map((v, c) => mark.cell("v" + v, x0 + c * P, Y + r * P, S, S, v, { size: 18, state: f.ok || (f.fresh && r === 0) ? "found" : "idle" })))];
    },
    article: [
      ["Ideja", `
        <p>Zamisli gotovu spiralu i skidaj joj gornji red, pa okreći ostatak ulevo. Ostaje sve manja spirala, do jednog broja. Ovo rešenje pušta taj film unazad: doda gornji red, a pre toga okrene tabelu udesno.</p>
        <pre>9   ->   8   ->   6 7   ->   ...   ->   1 2 3
         9        9 8                   8 9 4
                                        7 6 5</pre>
        <p>Isti film, pušten unapred, je prvo rešenje <a href="../leetcode_0054_spiral_matrix/index.html#skini_okreni">zadatka 54</a>.</p>`],
      ["Zašto uvek ispadne kvadrat", `
        <p>Novi red je širok koliko i okrenuta tabela, a ona je široka koliko je ranije bilo redova. Veličine su redom 1 × 1, 2 × 1, 2 × 2, 3 × 2, 3 × 3... Do jedinice se stigne tačno kad je tabela n × n, jer je tada upisano n² brojeva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n³).</b> Redova se doda 2n − 1, i svaki put se prepiše sve dotadašnje. Za n = 20 to je 5.130 prepisanih brojeva da bi ih se upisalo 400.</p>
        <p><b>Memorija, O(n²)</b> pored rezultata, jer za vreme okretanja postoje dve tabele.</p>`],
      ["Zamke", `
        <ul><li><b>Prvi krug.</b> Prazna tabela ima širinu nula. Bez <code>max(1)</code> bi se dodavao prazan red, a <code>low</code> nikad ne bi opao.</li>
        <li><b>Smer.</b> Udesno. Ulevo bi spirala išla u suprotnom smeru.</li></ul>`],
      ["Detalji u Rustu", `<p>Okretanje udesno je ${concept("transponovanje", "transponovanje")} redova čitanih odozdo. ${concept("vec-insert", "insert(0, ...)")} pomera ostale redove za jedno mesto, ali to su samo zapisi o redovima. Skup je onaj red iznad, u kom svaki novi red zauzima svoju memoriju.</p>`],
    ],
  };

  // ---------- 2. hodanje ----------
  const walk = {
    id: "hodanje", tab: "2. Hodanje", name: "Hodanje po tabeli", file: "turn_on_filled", title: "Kad je ispred popunjeno, skreni", height: H,
    time: "O(n²)", space: "O(1)",
    lead: "Upisuje se broj po broj. Nula u polju znači da je slobodno, pa tabela sama pamti gde se već bilo. Kad ispred nema slobodnog polja, skreće se udesno.",
    pro: "Prati opis zadatka, a oznake ne traže posebnu tabelu", con: "Pre svakog koraka proverava sledeće polje, iako se skreće retko",
    why: [["Prednost", "Zid i popunjeno polje se obrađuju na isti način."], ["Mana", "Za n = 20 se pita 400 puta, a skreće 38 puta."]],
    frames({ n }) {
      const m = empty(n), f = [];
      let r = 0, c = 0, d = 0, turns = 0;
      const free = (a, b) => a >= 0 && b >= 0 && a < n && b < n && !m[a][b], snap = (o) => f.push({ m: m.map((x) => [...x]), at: [r, c], d, ...o });
      snap({ hl: ["let mut matrix = vec![vec![0; size]; size];"], at: null, say: "Tabela se pravi puna nula. Brojevi koji se upisuju kreću od 1, pa nula sigurno znači „još niko nije bio ovde“." });
      for (let v = 1; v <= n * n; v++) {
        m[r][c] = v;
        const [a, b] = [r + WAYS[d][0], c + WAYS[d][1]];
        if (free(a, b)) snap({ hl: ["matrix[row][col] = value;"], say: `Broj ${v} ide na ${spot(r, c)}. ${v < 3 ? `Sledeće polje ${NAMES[d]} je slobodno, pa se nastavlja pravo.` : `${NAMES[d][0].toUpperCase() + NAMES[d].slice(1)} je slobodno.`}` });
        else if (v < n * n) {
          const inside = a >= 0 && b >= 0 && a < n && b < n;
          d = (d + 1) % 4; turns++;
          snap({ stop: inside ? [a, b] : null, hl: ["matrix[row][col] = value;", "turn = (turn + 1) % 4;"], say: `Broj ${v} ide na ${spot(r, c)}. ${inside ? `Ispred je ${m[a][b]}, dakle popunjeno` : "Ispred je kraj tabele"}, pa se skreće: sada ${NAMES[d]}.` });
        } else snap({ hl: ["(row, col) = ahead(turn).unwrap_or((row, col));"], say: `Broj ${v} je poslednji. Slobodnih polja više nema ni pravo ni udesno. Zato ${code("unwrap_or")} ostavlja mesto kakvo jeste, a petlja se završava.` });
        if (v < n * n) { r += WAYS[d][0]; c += WAYS[d][1]; }
      }
      f.push({ m: m.map((x) => [...x]), d, ok: true, answer: m, hl: ["for value in 1..=n * n {"], say: `Tabela je puna. ${plural(n * n, "Upisan je", "Upisana su", "Upisano je")} ${numbers(n * n)}, a skretanja ${plural(turns, "je bilo", "su bila", "je bilo")} ${turns}.` });
      return f;
    },
    draw: (f) => [...grid(f.m, (v, r, c) => (f.ok ? "found" : f.at && f.at[0] === r && f.at[1] === c ? "active" : f.stop && f.stop[0] === r && f.stop[1] === c ? "compare" : "seen")), note("way", 54, f.ok ? "" : `smer: ${NAMES[f.d]}`)],
    article: [
      ["Ideja", `
        <p>Čista ${concept("simulacija", "simulacija")}. Četiri smera se smenjuju uvek istim redom, pa je skretanje udesno samo sledeći smer sa spiska. Odluka o skretanju zavisi od jednog pitanja: da li je polje ispred slobodno?</p>`],
      ["Zašto oznake nisu potrebne", `
        <p>U <a href="../leetcode_0054_spiral_matrix/index.html#oznake">zadatku 54</a> je za ovo trebala još jedna tabela. Tamo polja već imaju vrednosti, a ovde su prazna dok se ne popune. Pošto je najmanji broj 1, nula nikad nije pravi sadržaj i može da bude oznaka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Svako polje jednom, uz jedno do tri pitanja o susedima.</p>
        <p><b>Memorija, O(1)</b> pored rezultata.</p>`],
      ["Zamke", `
        <ul><li><b>Poslednji broj.</b> Posle njega nema kuda ni pravo ni udesno. Ako se to ne predvidi, program izađe iz tabele, ili se zavrti u krug.</li>
        <li><b>Provera ivice.</b> Mora da dođe pre čitanja polja. Ovde to rade <code>checked_add_signed</code> i <code>get</code>.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Pomeraj može da bude −1, a mesto je <code>usize</code>. ${concept("checked-add-signed", "checked_add_signed")} vraća <code>None</code> kad bi rezultat bio negativan. Uz ${concept("operator-upitnik", "operator ?")} cela provera staje u tri reda.</p>
        <p>Zatvaranje <code>ahead</code> čita <code>row</code>, <code>col</code> i <code>matrix</code>, a menjaju se tek posle njegove poslednje upotrebe. Zato se prevodilac ne buni.</p>`],
    ],
  };

  // ---------- 3. formula ----------
  const formula = {
    id: "formula", tab: "3. Formula", name: "Formula za polje", file: "ring_formula", title: "Broj se vidi iz reda i kolone", height: H,
    time: "O(n²)", space: "O(1)",
    lead: "Za svako polje se odredi u kom je prstenu, koliko je brojeva potrošeno pre tog prstena, i koliko je daleko od njegovog početka. Hodanja nema.",
    pro: "Svako polje je nezavisno: može se tražiti samo jedno, ili računati uporedo", con: "Formula se teže izvodi i pamti, a svako polje traži dvadesetak računskih radnji",
    why: [["Prednost", "Red se pravi odmah pun, pa tabela ne mora prvo da se puni nulama."], ["Ključ", "Na gornjoj i desnoj stranici broj raste sa udaljenošću, a na donjoj i levoj opada."]],
    frames({ n }) {
      const m = empty(n), f = [];
      const snap = (o) => f.push({ m: m.map((x) => [...x]), ...o });
      snap({ hl: ["let ring = row.min(col).min(n - 1 - row).min(n - 1 - col);"], say: "Za svako polje se prvo traži prsten: koliko je koraka do najbliže ivice. Spoljna polja su prsten 0, prva unutrašnja prsten 1." });
      const seen = new Set();
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const ring = Math.min(r, c, n - 1 - r, n - 1 - c), outside = 4 * ring * (n - ring), away = r - ring + c - ring, around = 4 * (n - 1 - 2 * ring), up = r <= c;
        m[r][c] = up ? outside + away + 1 : outside + around - away + 1;
        const kind = `${ring}${up}`, fresh = !seen.has(kind); seen.add(kind);
        snap({ at: [r, c], ring, text: up ? `${outside} + ${away} + 1 = ${m[r][c]}` : `${outside} + ${around} − ${away} + 1 = ${m[r][c]}`, hl: up ? ["outside + away + 1"] : ["outside + around - away + 1"],
          say: `Polje ${spot(r, c)} je u prstenu ${ring}, a od njegovog ugla je udaljeno ${away}. ${!fresh ? "" : up ? (ring ? `Pre ovog prstena je potrošeno 4 · ${ring} · ${n - ring} = ${outside}. Red nije veći od kolone, pa se udaljenost dodaje.` : "Ovo je gornja ili desna stranica (red nije veći od kolone), pa broj raste sa udaljenošću.") : `Red je veći od kolone, dakle donja ili leva stranica. Spirala tuda ide nazad, pa se udaljenost oduzima od dužine celog prstena, ${around}.`}` });
      }
      snap({ ok: true, answer: m, hl: [".map(|row| (0..n).map(|col| value(row, col)).collect())"], say: "Tabela je popunjena red po red, sleva nadesno, kao običan tekst. Spiralu niko nije pratio, a ipak je tu." });
      return f;
    },
    draw: (f) => [...grid(f.m, (v, r, c) => (f.ok ? "found" : f.at[0] === r && f.at[1] === c ? "active" : Math.min(r, c, f.m.length - 1 - r, f.m.length - 1 - c) === f.ring ? "idle" : "seen")), bottom(f.text)],
    article: [
      ["Koliko brojeva je pre prstena", `
        <p>Prstenovi 0, 1, ..., ring − 1 pokrivaju sve osim unutrašnjeg kvadrata sa stranicom n − 2 · ring. Potrošeno je dakle n² − (n − 2 · ring)², a to je kraće zapisano <code>4 * ring * (n - ring)</code>. Za n = 5 i prsten 1 je 4 · 1 · 4 = 16: spoljni prsten zaista ima šesnaest polja.</p>`],
      ["Udaljenost od ugla", `
        <p>Saberi koliko je polje ispod gornje ivice prstena i koliko je desno od leve. Na gornjoj stranici je to broj koraka udesno. Na desnoj je puna širina i broj koraka nadole. Obe stranice daju tačno onoliko koliko je spirala dotle prešla.</p>
        <p>Na donjoj i levoj stranici se ide nazad ka uglu, pa udaljenost opada. Tamo je pređeni put jednak dužini celog prstena umanjenoj za udaljenost:</p>
        <pre>prsten 0 za n = 4, udaljenost     pređeni put
0 1 2 3                           0  1  2  3
1     4                           11       4
2     5                           10       5
3 4 5 6                           9  8  7  6</pre>`],
      ["Zašto baš red <= kolona", `
        <p>Dijagonala od gornjeg levog do donjeg desnog ugla deli prsten na dve polovine. Iznad nje i na njoj su gornja i desna stranica, ispod nje donja i leva. Oba ugla na dijagonali pripadaju prvoj polovini. Za donji desni bi i drugi obrazac dao isti broj, a za gornji levi ne bi: dao bi prvi broj <b>sledećeg</b> prstena.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Za svako polje isti broj radnji, bez obzira na mesto.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Kada vredi", `
        <p>Kad je potrebno <b>samo jedno</b> polje. Tada je posao O(1), a sva ostala rešenja moraju da naprave celu tabelu. U merenju, gde se traže sva, formula gubi od granica: pet oduzimanja, nekoliko poređenja i dva množenja po polju su skuplji od uvećavanja brojača.</p>`],
    ],
  };

  // ---------- 4. granice ----------
  const bounds = {
    id: "granice", tab: "4. Prsten po prsten", name: "Prsten po prsten", file: "shrinking_bounds", title: "Četiri stranice, pa uži kvadrat", height: H, best: true, technique: ["Spiral traversal"],
    time: "O(n²)", space: "O(1)",
    lead: "Svaki prsten ima četiri stranice, a svaka je obična petlja sa poznatim početkom i krajem. Broj koji se upisuje samo raste za jedan.",
    pro: "Nijedno pitanje po polju, samo upis sledećeg broja", con: "Četiri opsega u kojima uglovi moraju da se podele bez preklapanja",
    why: [["Zašto je izabrano", "Najbolja složenost i najmanje posla po polju, pa je i najbrže."], ["Zamka", "Svaki ugao mora da pripadne tačno jednoj stranici."]],
    frames({ n }) {
      const m = empty(n), f = [];
      let v = 1;
      const snap = (o) => f.push({ m: m.map((x) => [...x]), ...o }), put = (r, c) => { m[r][c] = v; return v++; };
      const words = (a) => (a.length ? a.join(", ") : "");
      snap({ hl: ["let mut values = 1..;"], say: "Brojevi se uzimaju iz opsega bez kraja: 1, 2, 3... Svaki upis uzme sledeći, pa niko ne mora da računa koji je na redu." });
      for (let a = 0; a < Math.ceil(n / 2); a++) {
        const b = n - 1 - a, box = [a, b], range = (x, y) => Array.from({ length: Math.max(0, y - x) }, (_, i) => x + i);
        snap({ box, hl: ["let last = size - 1 - first;"], say: a === b ? `Ostalo je samo srednje polje, ${spot(a, a)}. Za njega važe isti opsezi, pa poseban slučaj nije potreban.` : `${a ? "Sledeći prsten" : "Spoljni prsten"}: redovi i kolone od ${a} do ${b}.` });
        let now = range(a, b + 1).map((c) => put(a, c));
        snap({ box, now, hl: ["for cell in &mut matrix[first][first..=last] {"], say: `Gornji red: ${words(now)}. ${a ? "" : "On uzima oba ugla, levi i desni."}` });
        now = range(a + 1, b + 1).map((r) => put(r, b));
        if (now.length || !f.some((x) => x.none)) snap({ box, now, none: !now.length, hl: ["for row in &mut matrix[first + 1..=last] {"], say: now.length ? `Desna kolona: ${words(now)}. ${a ? "" : "Kreće red niže, jer je gornji ugao popunjen, a donji uzima."}` : "Ostale tri stranice nemaju nijedno polje: njihovi opsezi su prazni, i petlje ne urade ništa." });
        if (!now.length) continue;
        now = range(a, b).reverse().map((c) => put(b, c));
        snap({ box, now, hl: ["for cell in matrix[last][first..last].iter_mut().rev() {"], say: `Donji red, zdesna nalevo: ${words(now)}. ${a ? "" : "Opseg ide do last, ali bez njega, pa se donji desni ugao ne prepisuje."}` });
        now = range(a + 1, b).reverse().map((r) => put(r, a));
        snap({ box, now, hl: ["for row in matrix[first..last].iter_mut().skip(1).rev() {"], say: now.length ? `Leva kolona, odozdo naviše: ${words(now)}. Oba ugla su već popunjena, pa se preskaču.` : "Leva kolona: između gornjeg i donjeg reda nema polja, pa je opseg prazan. Svi uglovi su već popunjeni." });
      }
      snap({ ok: true, answer: m, hl: ["for first in 0..size.div_ceil(2) {"], say: `Tabela je puna, sa ${Math.ceil(n / 2)} ${plural(Math.ceil(n / 2), "prstenom", "prstena", "prstenova")}. Nijedno polje nije pročitano, samo upisano.` });
      return f;
    },
    draw(f, { n }) {
      const out = grid(f.m, (v) => (f.ok || f.now?.includes(v) ? "found" : "seen"));
      if (f.box) {
        const [a, b] = f.box, x = (c) => left(n) + c * P - (P - S) / 2, y = (r) => Y + r * P - (P - S) / 2, st = { state: "active" };
        out.push(mark.link("top", x(a), y(a), x(b + 1), y(a), st), mark.link("bottom", x(a), y(b + 1), x(b + 1), y(b + 1), st), mark.link("left", x(a), y(a), x(a), y(b + 1), st), mark.link("right", x(b + 1), y(a), x(b + 1), y(b + 1), st), note("b1", 54, `first = ${a}`), note("b2", 78, `last = ${b}`));
      }
      return out;
    },
    article: [
      ["Ideja", `
        <p>Spirala je niz sve manjih prstenova. Svaki prsten opisuju samo dva broja, <code>first</code> i <code>last</code>, jer je tabela kvadratna: isti važe i za redove i za kolone. Postupak, i oblik sa četiri granice za pravougaone tabele, opisuje stranica ${concept("obilazak-po-spirali", "Obilazak po spirali")}.</p>`],
      ["Ko uzima koji ugao", `
        <pre>gornji red     first ..= last          oba gornja ugla
desna kolona   first + 1 ..= last      donji desni ugao
donji red      first .. last           donji levi ugao
leva kolona    first + 1 .. last       nijedan</pre>
        <p>Svaki ugao je tačno u jednom redu ove tabele. Kad bi dve stranice uzele isti ugao, drugi upis bi prepisao prvi, a svi brojevi posle njega bi bili pomereni za jedan.</p>`],
      ["Srednje polje", `
        <p>Za neparno n je u poslednjem krugu <code>first == last</code>. Gornji red tada upiše jedan broj, a ostala tri opsega su prazna. Zato petlja ide do n / 2 zaokruženog <b>naviše</b>. Sa običnim deljenjem bi u sredini ostala nula.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Svako polje se upiše jednom, a za n = 20 ima 10 prstenova, dakle četrdeset kratkih petlji.</p>
        <p><b>Memorija, O(1)</b> pored rezultata.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>1..</code> je opseg bez kraja. <code>next()</code> uvek vraća <code>Some</code>, pa <code>unwrap</code> ovde ne može da prekine program.</li>
        <li>Petlja <code>for cell in &mut ...</code> daje promenljivu referencu na polje, pa se granice proveravaju jednom, pri uzimanju ${concept("isecak", "isečka")}, a ne za svaki broj.</li>
        <li>Leva kolona je napisana kao <code>first..last</code> pa ${code("skip(1)")}, a ne <code>first + 1..last</code>. U srednjem polju bi početak bio iza kraja (2..1), a takav isečak prekida program.</li>
        <li><code>div_ceil(2)</code> deli i zaokružuje naviše.</li></ul>`],
    ],
  };

  LC.start({
    number: 59, title: "Spiral Matrix II", difficulty: "Srednje", url: "https://leetcode.com/problems/spiral-matrix-ii/",
    meta: {
      date: "2026-12-13", card: "samo vežba: spiralno popunjavanje tabele se retko traži", summary: "Popuni tabelu n × n brojevima od 1 do n² redom kojim ide spirala.",
      topics: ["Math", "Array"],
      techniques: ["Spiral traversal", "Simulation", "Matrix transpose"],
      structures: ["Matrix", "Vec"],
      rust: ["checked_add_signed", "Slice", "? operator", "rev", "Vec::insert"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }],
      presets: [
        { label: "Dva prstena", values: { n: "4" } },
        { label: "LeetCode 1", values: { n: "3" } },
        { label: "Dva prstena i sredina", values: { n: "5" } },
        { label: "Samo uglovi", values: { n: "2" } },
        { label: "LeetCode 2: jedno polje", values: { n: "1" } },
      ],
      parse(v) {
        const t = v.n.trim();
        if (!/^\d+$/.test(t) || +t < 1) throw new Error("n: potreban je ceo broj od 1 naviše.");
        if (+t > 5) throw new Error("n: za prikaz treba najviše 5.");
        return { n: +t };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 5) }),
      valid: ({ n }, v) => JSON.stringify(v) === JSON.stringify(answer(n)),
    },
    scenes: [task, inside, walk, formula, bounds],
    compare: {
      nLabel: "broj redova",
      layouts: [["all", "n × n"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje je u posebnom procesu. Pravljenje tabele se meri, jer je ona rezultat, a njeno oslobađanje ne. Ulaz je samo n, pa je raspored jedan. Zadatak dozvoljava n do 20.",
      verdictTitle: "Izabrano: prsten po prsten",
      verdict(bench, num) {
        const at = (n) => bench.all.find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const a = at(20), OTHER = { inside_out: "iznutra ka spolja", turn_on_filled: "hodanje", ring_formula: "formula" };
        const lost = bench.all.flatMap((r) => { const b = Object.keys(OTHER).reduce((p, k) => (r[k] < r[p] ? k : p)); return r[b] < r.shrinking_bounds * 0.97 ? [`za n = ${r.n}: ${OTHER[b]} ${round(r[b])} ns, prsten po prsten ${round(r.shrinking_bounds)} ns`] : []; });
        return `<p>Svako polje mora da se upiše, pa je O(n²) najbolje moguće. Ovo rešenje oko upisa ne radi skoro ništa: nema provere, nema računanja, samo sledeći broj. Za n = 20, najveće dozvoljeno, traje ${round(a.shrinking_bounds)} ns.</p>
        <ul><li><b>Zašto ne formula:</b> ista složenost i bez hodanja, ali za svako polje računa prsten, potrošene brojeve i udaljenost. Za n = 20 je to ${x(a.ring_formula, a.shrinking_bounds)} puta sporije. Vredi kad treba samo jedno polje velike tabele.</li>
        <li><b>Zašto ne hodanje:</b> za n = 20 ${x(a.turn_on_filled, a.shrinking_bounds)} puta sporije. Pred svakim korakom proverava susedno polje, a odgovor je skoro uvek „slobodno“.</li>
        <li><b>Zašto ne iznutra ka spolja:</b> O(n³). Za n = 20 je ${x(a.inside_out, a.shrinking_bounds)} puta sporije, jer tabelu prepisuje pri svakom novom redu.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}. Formula ne puni tabelu prvo nulama, pa na sasvim malim tabelama to i presudi.` : "u ovom merenju nigde osetno."}</li></ul>`;
      },
      article: [
        ["Hodati ili računati", `
          <p>Prva dva rešenja i izabrano idu za spiralom: znaju koji broj dolazi, a pitanje je <b>gde</b>. Formula radi obrnuto: zna gde, a pita <b>koji</b> broj tu stoji. Zbog toga može da popunjava tabelu običnim redom, i da svaki red računa nezavisno od ostalih.</p>
          <p>Takva promena ugla često vredi. Ako je svaki deo rezultata nezavisan, posao može da se podeli na više niti, ili da se izračuna samo ono što je potrebno. Ovde je tabela premala da bi se to isplatilo.</p>`],
        ["Koliko se radi oko jednog upisa", `
          <table><thead><tr><th>rešenje</th><th>posao po polju</th></tr></thead><tbody>
          <tr><td>iznutra ka spolja</td><td>prepisivanje, za n = 20 oko 13 puta po polju</td></tr>
          <tr><td>hodanje</td><td>dva sabiranja i dve provere granica, pa čitanje suseda</td></tr>
          <tr><td>formula</td><td>tri minimuma, dva množenja i desetak sabiranja</td></tr>
          <tr><td>prsten po prsten</td><td>uvećavanje brojača</td></tr></tbody></table>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Cela tabela:</b> prsten po prsten.</li>
          <li><b>Jedno polje ogromne tabele:</b> formula, u stalnom vremenu. Takav oblik se javlja u zagonetkama poput Ulamove spirale.</li>
          <li><b>Tabela sa preprekama:</b> hodanje. Jedino ono gleda šta je stvarno ispred.</li></ul>`],
        ["Srodni zadaci", `
          <ul><li><a href="../leetcode_0054_spiral_matrix/index.html"><b>Spiral Matrix (54)</b></a>: ista putanja, ali čitanje, i tabela sme da bude pravougaona.</li>
          <li><a href="../leetcode_0048_rotate_image/index.html"><b>Rotate Image (48)</b></a>: takođe deli tabelu na prstenove i pazi na uglove.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dužine pravih delova:</b> n, n − 1, n − 1, n − 2, n − 2... To je treće rešenje <a href="../leetcode_0054_spiral_matrix/index.html#duzine">zadatka 54</a>, samo sa upisom umesto čitanja. Put je isti kao kod prstenova, a svako polje se traži posebno.</li>
          <li><b>Četiri granice umesto dve.</b> Za kvadrat su gornja i leva uvek jednake, kao i donja i desna, pa su dve suvišne.</li>
          <li><b>Rekurzija:</b> spoljni prsten, pa tabela n − 2 u sredini. Isti posao, uz pozive.</li></ul>`],
      ],
    },
  });
})();
