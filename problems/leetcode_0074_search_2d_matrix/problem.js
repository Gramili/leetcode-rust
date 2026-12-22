// Search a 2D Matrix: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, S = 42, P = 46, Y = 66, H = 362;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const looks = (n) => `${n} ${plural(n, "poređenje", "poređenja", "poređenja")}`;
  const spot = (r, c) => `(${r}, ${c})`;
  const rowsWord = (n) => `${n} ${plural(n, "red", "reda", "redova")}`;

  // ---------- zajedničko crtanje ----------
  const leftOf = (cols) => C - (cols * P - (P - S)) / 2;
  const size = (v) => (String(v).length > 2 ? 14 : 18);
  function grid(m, st) {
    const x0 = leftOf(m[0].length), out = [];
    for (let c = 0; c < m[0].length; c++) out.push(mark.text("c" + c, x0 + c * P + S / 2, Y - 9, c, { anchor: "middle", cls: "label", size: 13 }));
    m.forEach((row, r) => {
      out.push(mark.text("r" + r, x0 - 11, Y + r * P + S / 2 + 5, r, { anchor: "end", cls: "label", size: 13 }));
      row.forEach((v, c) => out.push(mark.cell(`v${r},${c}`, x0 + c * P, Y + r * P, S, S, v, { state: st(r, c), size: size(v) })));
    });
    return out;
  }
  const head = (target, looked) => [mark.text("target", 24, 30, `target = ${target}`, { cls: "strong", size: 17 }), ...(looked == null ? [] : [mark.text("looked", W - 24, 30, `poređenja: ${looked}`, { anchor: "end", cls: "label", size: 15 })])];
  const bottom = (text, y = H - 20) => (text ? [mark.text("note", C, y, text, { anchor: "middle", cls: "strong", size: 17 })] : []);
  const where = (m, t) => { const r = m.findIndex((row) => row.includes(t)); return r < 0 ? null : [r, m[r].indexOf(t)]; };
  const is = (p, r, c) => p && p[0] === r && p[1] === c;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Da li je broj u tabeli?", height: H,
    lead: "Svaki red tabele je uređen od najmanjeg ka najvećem, a svaki red počinje brojem većim od poslednjeg u prethodnom. Treba reći da li se <code>target</code> nalazi u tabeli, i to za O(log(m · n)).",
    frames({ m, target }) {
      const hit = where(m, target), f = [], rows = m.length, cols = m[0].length;
      f.push({ say: `Tabela ima ${rowsWord(rows)} i ${cols} ${plural(cols, "kolonu", "kolone", "kolona")}, ukupno ${fields(rows * cols)}. Traži se ${target}.` });
      f.push({ path: 0, say: `Prvo pravilo: unutar reda brojevi rastu sleva nadesno. Red 0 ide od ${m[0][0]} do ${m[0].at(-1)}.` });
      if (rows > 1) f.push({ seam: true, say: `Drugo pravilo: red počinje tamo gde je prethodni stao, ali većim brojem. ${m[0].at(-1)} &lt; ${m[1][0]}${rows > 2 ? `, ${m[1].at(-1)} &lt; ${m[2][0]}` : ""}. Kad se redovi nalepe jedan na drugi, dobija se <b>jedan</b> uređen niz.` });
      f.push({ hit, done: true, answer: !!hit, say: hit ? `${target} je u redu ${hit[0]}, kolona ${hit[1]}, pa je odgovor ${code("true")}. Samo mesto se ne traži.` : `${target} nije u tabeli, pa je odgovor ${code("false")}. ${target < m[0][0] ? "Manji je od svih brojeva." : target > m.at(-1).at(-1) ? "Veći je od svih brojeva." : "Da postoji, stajao bi između dva susedna broja, a tamo nema ničega."}` });
      return f;
    },
    draw: (f, { m, target }) => [...head(target), ...grid(m, (r, c) => (f.done ? (is(f.hit, r, c) ? "found" : "seen") : f.path === r ? "active" : f.seam && ((c === m[0].length - 1 && r < m.length - 1) || (c === 0 && r > 0)) ? "compare" : "idle"))],
    article: [
      ["Šta se traži", `
        <p>Odgovor je samo da ili ne. Primer sa LeetCode-a:</p>
        <pre> 1  3  5  7
10 11 16 20      target = 3   ->  true
23 30 34 60      target = 13  ->  false</pre>
        <p>Zadatak izričito traži vreme O(log(m · n)). Običan prolaz bi dao tačan odgovor, ali ne bi poštovao uslov.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabela ima od 1 do 100 redova i od 1 do 100 kolona. Nikad nije prazna.</li>
        <li>Brojevi i <code>target</code> su od −10.000 do 10.000.</li>
        <li>Redovi su uređeni, a prvi broj svakog reda je veći od poslednjeg u prethodnom. Znači da su i <b>svi brojevi u koloni</b> uređeni odozgo nadole.</li></ul>`],
      ["Dva pravila, tri načina da se iskoriste", `
        <ul><li>Kolone i redovi rastu: iz gornjeg desnog ugla svako poređenje odbaci ceo red ili celu kolonu.</li>
        <li>Svi redovi zajedno su jedan niz: ceo se može poloviti.</li>
        <li>Počeci redova su i sami uređeni: prvo se polovljenjem nađe red, pa mesto u njemu.</li></ul>`],
      ["Gde se greši", `
        <ul><li><b>Pogrešno izabran red.</b> Broj može da bude samo u poslednjem redu čiji je početak najviše <code>target</code>. Prvi red čiji je početak veći je već predaleko.</li>
        <li><b>Broj manji od svih.</b> Tada takvog reda nema, i oduzimanje jedinice od nule prekida program.</li>
        <li><b>Broj u procepu</b> između kraja jednog i početka sledećeg reda. Nema ga, iako svi susedi postoje. Početni primer je baš takav.</li></ul>`],
      ["Sličan zadatak koji nije isti", `
        <p>Postoji i zadatak 240, Search a 2D Matrix II. Tamo rastu redovi i rastu kolone, ali red <b>ne mora</b> da počne većim brojem od kraja prethodnog. Redovi se tada preklapaju, pa tabela nije jedan niz i ne može se poloviti. Od rešenja sa ove stranice tamo radi samo stepenasto.</p>`],
    ],
  };

  // ---------- 1. ceo prolaz ----------
  const scan = {
    id: "ceo_prolaz", tab: "1. Ceo prolaz", name: "Ceo prolaz", file: "full_scan", title: "Pogledaj svako polje", height: H,
    time: "O(m · n)", space: "O(1)",
    lead: "Red po red, polje po polje, dok se broj ne nađe ili dok se tabela ne potroši. Uređenost se ne koristi.",
    pro: "Jedan red koda, i radi za bilo kakvu tabelu", con: "Ne poštuje traženu složenost",
    why: [["Prednost", "Nema šta da se pogreši, pa služi kao provera ostalih rešenja."], ["Mana", "Kad broja nema, pročita se cela tabela."]],
    frames({ m, target }) {
      const f = [], hit = where(m, target), cols = m[0].length;
      let looked = 0;
      f.push({ looked, hl: ["matrix.iter().any("], say: `Kreće se od reda 0. Traži se ${target}, bez ikakve pretpostavke o rasporedu brojeva.` });
      for (let r = 0; r < m.length; r++) {
        const found = hit?.[0] === r;
        looked += found ? hit[1] + 1 : cols;
        f.push({ row: r, hit: found ? hit : null, looked, done: found, ...(found ? { answer: true } : {}), hl: ["row.contains(&target)"], say: found ? `U redu ${r} je nađen ${target}, posle ukupno ${looked} ${plural(looked, "poređenja", "poređenja", "poređenja")}. Ostatak tabele se ne gleda, i odgovor je ${code("true")}.` : `Red ${r}: ${target} nije tu. ${m[r][0] > target ? "Red počinje većim brojem, pa dalje sigurno nema ničega, ali ovo rešenje to ne primećuje." : r ? "" : `Pogledana su sva polja, ${cols} od ${m.length * cols}.`}` });
        if (found) return f;
      }
      f.push({ row: m.length, looked, done: true, answer: false, hl: ["pub fn search_matrix"], say: `Tabela je pročitana cela, ${looks(looked)}, i broja nema. Odgovor je ${code("false")}.` });
      return f;
    },
    draw: (f, { m, target }) => [...head(target, f.looked), ...grid(m, (r, c) => (is(f.hit, r, c) ? "found" : f.row == null || r > f.row ? "idle" : r < f.row ? "dim" : f.hit && c > f.hit[1] ? "idle" : f.hit ? "dim" : "active"))],
    article: [
      ["Ideja", `
        <p>Ako se ne zna ništa o rasporedu, mora se pogledati svako polje. Ovo je ${concept("gruba-sila", "gruba sila")}: tačna je uvek, a uslove iz zadatka ostavlja neiskorišćene.</p>`],
      ["Zašto je tačno", `
        <p>Pogledano je svako polje, pa broj ne može da promakne. Uređenost nije potrebna, i isti kod bi radio i za izmešanu tabelu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Za 100 × 100 najviše 10.000 poređenja. Kad broja ima, u proseku upola manje. Kad ga nema, uvek sva.</p>
        <p><b>Memorija, O(1).</b></p>
        <p>Deset hiljada poređenja zvuči mnogo, ali su brojevi u redu jedan do drugog, a <code>contains</code> ih poredi po nekoliko odjednom. Zato je na malim tabelama ovo ravnopravno sa pametnijim rešenjima.</p>`],
      ["Najmanja popravka", `
        <p>Dovoljno je stati kad red počne većim brojem od traženog. Druga mogućnost je da se broj traži samo u redu u kom uopšte može da bude, dakle između prvog i poslednjeg člana. Već to vreme spusti na O(m + n), jer se od svih redova osim jednog gledaju najviše dva polja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("any-i-all", "any")} staje na prvom redu koji ispunjava uslov, a ${concept("position", "contains")} na prvom polju. Zajedno se ponašaju kao dve petlje sa izlaskom čim se broj nađe.</li>
        <li><code>contains</code> traži referencu, <code>&target</code>, jer radi i za tipove koji se ne kopiraju.</li></ul>`],
    ],
  };

  // ---------- 2. stepenice ----------
  const stairs = {
    id: "stepenice", tab: "2. Stepenice", name: "Stepenice iz ugla", file: "staircase", title: "Svako poređenje odbaci red ili kolonu", height: H,
    time: "O(m + n)", space: "O(1)",
    lead: "Kreće se iz gornjeg desnog ugla. To polje je najveće u svom redu i najmanje u svojoj koloni, pa se iz jednog poređenja zna šta otpada.",
    pro: "Radi i kad se redovi preklapaju, kao u zadatku 240", con: "Kod velikih tabela sporije od polovljenja",
    why: [["Prednost", "Nema računanja sredine ni granica, samo levo ili dole."], ["Ključ", "Ugao mora da bude gornji desni ili donji levi. Iz druga dva poređenje ne odbacuje ništa."]],
    frames({ m, target }) {
      const f = [], cols = m[0].length;
      let width = cols, looked = 0, left = false, down = false;
      const snap = (o) => f.push({ width, looked, ...o });
      snap({ row: 0, hl: ["let mut width = matrix[0].len();"], say: `Početak je u gornjem desnom uglu, na ${m[0][cols - 1]}. Levo od njega su samo manji brojevi, a ispod njega samo veći.` });
      for (let r = 0; r < m.length; r++) {
        while (width > 0 && m[r][width - 1] > target) {
          looked++;
          snap({ row: r, at: [r, width - 1], st: "compare", text: `${m[r][width - 1]} > ${target}`, hl: ["while width > 0 && row[width - 1] > target {"], say: `${m[r][width - 1]} je više od ${target}. ${left ? "" : `I sve ispod je još veće, pa se broj ne može nalaziti nigde u koloni ${width - 1}. `}Kolona ${width - 1} otpada.` });
          width--; left = true;
        }
        if (!width) { snap({ row: r, done: true, answer: false, hl: ["pub fn search_matrix"], say: `Kolona više nema, pa ni mesta na kom bi ${target} moglo da bude. Posle ${looks(looked)} odgovor je ${code("false")}. Preostali krugovi petlje ne rade ništa.` }); return f; }
        looked++;
        const v = m[r][width - 1];
        if (v === target) { snap({ row: r, at: [r, width - 1], st: "found", text: `${v} = ${target}`, done: true, answer: true, hl: ["return true;"], say: `Na mestu ${spot(r, width - 1)} je ${target}. Nađen je posle ${looks(looked)}, a najduži mogući put ima ${m.length + cols - 1} polja.` }); return f; }
        snap({ row: r, at: [r, width - 1], st: "active", text: `${v} < ${target}`, hl: ["for row in &matrix {"], say: `${v} je manje od ${target}. ${down ? "" : "To je najveći preostali broj u redu, pa su i svi levo od njega manji. "}Red ${r} otpada, i silazi se za jedan.` });
        down = true;
      }
      snap({ row: m.length, done: true, answer: false, hl: ["pub fn search_matrix"], say: `Otpali su svi redovi, pa broja ${target} nema. Odgovor je ${code("false")}, posle ${looks(looked)} umesto ${m.length * cols}.` });
      return f;
    },
    draw: (f, { m, target }) => [...head(target, f.looked), ...grid(m, (r, c) => (is(f.at, r, c) ? f.st : r < f.row || c >= f.width ? "dim" : !f.at && !f.done && r === 0 && c === f.width - 1 ? "active" : "idle")), ...bottom(f.text)],
    article: [
      ["Ideja", `
        <p>Većina polja ne govori mnogo: broj manji od njih može da bude i gore i levo. Ali polje u gornjem desnom uglu je najveće u svom redu, a najmanje u svojoj koloni. Zato svaki ishod poređenja odbaci nešto celo:</p>
        <ul><li>ako je <b>veće</b> od traženog, veće je i sve ispod njega, pa otpada kolona;</li>
        <li>ako je <b>manje</b>, manje je i sve levo od njega, pa otpada red.</li></ul>
        <p>Posle toga ostaje manja tabela istog oblika, sa novim gornjim desnim uglom. Opšti postupak je na stranici ${concept("stepenicasta-pretraga", "Stepeničasta pretraga")}.</p>`],
      ["Zašto je tačno", `
        <p>U svakom trenutku važi: ako broj postoji, nalazi se u onome što nije odbačeno. Na početku je to cela tabela. Svaki korak odbaci samo red ili kolonu za koje je upravo dokazano da ga nemaju. Kad ne ostane ništa, broja nema.</p>`],
      ["Zašto ne iz gornjeg levog ugla", `
        <p>To polje je najmanje i u redu i u koloni. Ako je manje od traženog, broj može da bude i desno i dole, pa poređenje ne odbacuje ni jedno ni drugo. Isto važi za donji desni ugao, samo obrnuto. Donji levi je dobar kao i gornji desni.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n).</b> Svaki korak ukloni jedan red ili jednu kolonu, a ima ih m + n. Za 100 × 100 to je najviše 199 koraka, prema 14 kod polovljenja.</p>
        <p><b>Memorija, O(1).</b> Pamti se samo koliko je kolona ostalo.</p>
        <p>Zadatak traži logaritamsko vreme, pa ovo formalno nije dovoljno. Na ograničenjima iz zadatka bi ipak bilo prihvaćeno.</p>`],
      ["Šta ovde ostaje neiskorišćeno", `
        <p>Koristi se da rastu redovi i da rastu kolone. Ne koristi se jače pravilo, da svaki red počinje posle kraja prethodnog. Zbog njega su ovde stepenice zapravo vrlo pravilne: prvo se silazi pravo dole do jedinog mogućeg reda, pa se kroz njega ide levo. U zadatku 240 put zaista krivuda.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Umesto indeksa kolone pamti se <b>širina</b>. Indeks bi posle poslednje kolone trebalo da bude −1, a <code>usize</code> to ne može. Širina tada padne na nulu.</li>
        <li><code>width &gt; 0</code> mora da stoji ispred <code>row[width - 1]</code>. Operator <code>&&</code> desnu stranu ne računa ako je leva netačna, pa se oduzimanje od nule nikad ne desi.</li>
        <li>Za silaženje nema posebne promenljive: to radi sama <code>for</code> petlja kroz redove.</li></ul>`],
    ],
  };

  // ---------- 3. jedan niz ----------
  const flat = {
    id: "jedan_niz", tab: "3. Jedan niz", name: "Kao jedan niz", file: "one_array", title: "Zamisli da su redovi nalepljeni", height: H + 34,
    time: "O(log(m · n))", space: "O(1)",
    lead: "Redovi nastavljaju jedan drugi, pa je cela tabela jedan uređen niz. Ne mora stvarno da se napravi: mesto u nizu se deljenjem pretvori u red i kolonu.",
    pro: "Jedna obična binarna pretraga, bez posebnih slučajeva", con: "Deljenje u svakom koraku",
    why: [["Prednost", "Ko zna binarnu pretragu, treba da doda samo jedan red."], ["Ključ", "Red je količnik, a kolona ostatak pri deljenju brojem kolona."]],
    frames({ m, target }) {
      const f = [], cols = m[0].length, all = m.flat();
      let low = 0, high = all.length, looked = 0;
      const snap = (o) => f.push({ low, high, looked, ...o });
      snap({ hl: ["let (mut low, mut high)"], say: `Traži se među mestima od 0 do ${high - 1} u zamišljenom nizu. Granica ${code("high")} je prvo mesto koje više ne dolazi u obzir.` });
      while (low < high) {
        const mid = low + Math.floor((high - low) / 2), v = all[mid], r = Math.floor(mid / cols), c = mid % cols;
        looked++;
        snap({ mid, st: v === target ? "found" : "active", text: `${mid} / ${cols} = ${r},   ${mid} % ${cols} = ${c}`, hl: ["let middle = low", "let value = matrix[middle / cols][middle % cols];"], say: `Sredina je mesto ${mid}. ${looked === 1 ? `Pre njega je ${r} ${plural(r, "ceo red", "cela reda", "celih redova")} po ${cols}, i još ${c} ${plural(c, "polje", "polja", "polja")}, pa je to polje ${spot(r, c)}.` : `To je polje ${spot(r, c)}.`} Na njemu je ${v}.` });
        if (v === target) { snap({ mid, st: "found", text: `${v} = ${target}`, done: true, answer: true, hl: ["return true;"], say: `To je traženi broj, nađen posle ${looks(looked)}. Odgovor je ${code("true")}.` }); return f; }
        if (v < target) { low = mid + 1; snap({ text: `${v} < ${target}`, hl: ["low = middle + 1;"], say: `${v} je manje od ${target}, pa otpada sve do mesta ${mid}, uključujući i njega. ${high > low ? `Ostaje ${high - low} od ${all.length}.` : "Ne ostaje ništa."}` }); }
        else { high = mid; snap({ text: `${v} > ${target}`, hl: ["high = middle;"], say: `${v} je više od ${target}, pa otpada sve od mesta ${mid} nadalje. ${high > low ? `Ostaje ${high - low} od ${all.length}.` : "Ne ostaje ništa."}` }); }
      }
      snap({ done: true, answer: false, hl: ["while low < high {"], say: `Granice su se srele na mestu ${low}. Tu bi ${target} stajalo da postoji, a pošto ga nema, odgovor je ${code("false")}. ${looked === 1 ? "Bilo je dovoljno jedno poređenje" : `Trebalo je ${looks(looked)}`} za ${fields(all.length)}.` });
      return f;
    },
    draw(f, { m, target }) {
      const cols = m[0].length, n = m.length * cols, step = Math.min(24, 720 / n), x0 = C - (n * step) / 2, y = 322;
      const st = (i) => (i === f.mid ? f.st : i < f.low || i >= f.high ? "dim" : "idle");
      const out = [...head(target, f.looked), ...grid(m, (r, c) => st(r * cols + c))];
      m.flat().forEach((v, i) => out.push(mark.cell("f" + i, x0 + i * step, y, step - 2, 26, v, { state: st(i), size: String(v).length > 2 ? 9 : 11 })));
      if (f.low < f.high && !f.done) out.push(mark.text("low", x0 + f.low * step + (step - 2) / 2, y - 8, "low", { anchor: f.high - f.low < 3 ? "end" : "middle", cls: "label", size: 13 }), mark.text("high", x0 + f.high * step - (f.high === n ? step / 2 : 0), y - 8, "high", { anchor: f.high - f.low < 3 ? "start" : "middle", cls: "label", size: 13 }));
      return [...out, ...bottom(f.text, H + 14)];
    },
    article: [
      ["Ideja", `
        <p>Nalepi redove jedan na drugi. Zbog drugog pravila iz zadatka dobija se uređen niz od m · n brojeva, a za njega postoji ${concept("binarna-pretraga", "binarna pretraga")}.</p>
        <p>Pravljenje tog niza bi trajalo O(m · n), i time bi sve bilo izgubljeno. Srećom, nije potrebno. Mesto <code>i</code> u zamišljenom nizu odgovara tačno jednom polju tabele:</p>
        <pre>red    = i / broj_kolona
kolona = i % broj_kolona</pre>`],
      ["Zašto baš broj kolona", `
        <p>Svaki ceo red pre traženog mesta potroši onoliko mesta koliko ima <b>kolona</b>. Zato se deli brojem kolona, a ne redova. Kod kvadratne tabele se greška ne vidi, pa se tu najčešće i provuče. Isti račun se koristi svuda gde se ${concept("matrica", "matrica")} čuva kao jedan niz.</p>`],
      ["Zašto je tačno", `
        <p>Važi isto kao kod svake binarne pretrage: levo od <code>low</code> su samo manji brojevi, a od <code>high</code> nadalje samo veći. Svaki korak potvrdi to za još pola preostalog dela. Kad se granice sretnu, nepoznatog više nema.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log(m · n)).</b> Za 10.000 polja najviše 14 koraka. To je tačno ono što zadatak traži.</p>
        <p><b>Memorija, O(1).</b> Dve granice.</p>`],
      ["Zamke", `
        <ul><li><b>Granice različitih vrsta.</b> Ovde <code>high</code> ne pripada delu koji se pretražuje, pa je uslov <code>low &lt; high</code>, a pomera se na <code>middle</code>. Ko meša ovaj oblik sa onim gde <code>high</code> pripada, dobije ili beskonačnu petlju ili preskočen broj.</li>
        <li><b>Sredina.</b> <code>low + (high - low) / 2</code> ne može da prekorači opseg. Za 10.000 polja ne bi ni <code>(low + high) / 2</code>, ali prvi oblik je dobra navika.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Za pretragu ovde ne može <code>binary_search</code> iz biblioteke, jer isečka koji bi obuhvatio celu tabelu nema: svaki red je zaseban blok memorije.</li>
        <li>Deljenje i ostatak sa istim brojem procesor izračuna jednom instrukcijom. Ona je i dalje desetak puta sporija od sabiranja ili poređenja, a ovde se izvršava u svakom koraku.</li></ul>`],
    ],
  };

  // ---------- 4. red pa kolona ----------
  const two = {
    id: "red_pa_kolona", tab: "4. Red pa kolona", name: "Red, pa kolona", file: "row_then_column", title: "Prvo nađi red, pa broj u njemu", height: H, best: true, technique: ["Binary search"],
    time: "O(log(m · n))", space: "O(1)",
    lead: "Prvi brojevi redova su i sami uređeni. Polovljenjem se nađe jedini red u kom broj može da bude, a onda se polovi samo taj red.",
    pro: "Dve gotove metode iz biblioteke, bez ručnih granica i bez deljenja", con: "Broj manji od svih mora da se obradi posebno",
    why: [["Zašto je izabrano", "Najbolja složenost, a na najvećim dozvoljenim tabelama i najbrže."], ["Zamka", "Ako red ne postoji, ne sme se oduzimati od nule. Zato checked_sub."]],
    frames({ m, target }) {
      const f = [], rows = m.length, cols = m[0].length;
      let low = 0, high = rows, looked = 0;
      const A = "let after = matrix.partition_point(|row| row[0] <= target);", B = ".is_some_and(|r| matrix[r].binary_search(&target).is_ok())";
      const snap = (o) => f.push({ low, high, looked, ...o });
      snap({ phase: 1, hl: [A], say: `Gleda se samo prva kolona. U njoj su prvo brojevi koji su najviše ${target}, pa oni koji su veći. Traži se granica između njih.` });
      while (low < high) {
        const mid = low + Math.floor((high - low) / 2), ok = m[mid][0] <= target;
        looked++;
        snap({ phase: 1, at: [mid, 0], st: ok ? "active" : "compare", text: `${m[mid][0]} ${ok ? "≤" : ">"} ${target}`, hl: [A], say: ok ? `Red ${mid} počinje sa ${m[mid][0]}, što je najviše ${target}. Granica je posle njega.` : `Red ${mid} počinje sa ${m[mid][0]}, a to je više od ${target}. Taj red i svi ispod njega otpadaju.` });
        if (ok) low = mid + 1; else high = mid;
      }
      if (!low) {
        snap({ phase: 1, done: true, answer: false, hl: [".checked_sub(1)"], say: `Nijedan red ne počinje brojem koji je najviše ${target}, pa je traženi broj manji od svih u tabeli. Red pre nultog ne postoji: ${code("checked_sub")} vraća ${code("None")}, i odgovor je ${code("false")}.` });
        return f;
      }
      const r = low - 1;
      snap({ row: r, phase: 2, lo: 0, hi: cols, text: `after = ${low}`, hl: [".checked_sub(1)"], say: `Granica je ${low}, pa je jedini mogući red ${r}. ${r + 1 < rows ? `Red ${r + 1} već počinje većim brojem` : "To je poslednji red"}${r ? `, a red ${r - 1} se završava pre ${m[r][0]}` : ""}.` });
      let lo = 0, hi = cols;
      while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2), v = m[r][mid];
        looked++;
        if (v === target) {
          snap({ row: r, phase: 2, lo, hi, at: [r, mid], st: "found", text: `${v} = ${target}`, done: true, answer: true, hl: [B], say: `U redu ${r}, na mestu ${mid}, je traženi broj. ${code("binary_search")} vraća ${code(`Ok(${mid})`)}, pa je odgovor ${code("true")}, posle ${looks(looked)}.` });
          return f;
        }
        snap({ row: r, phase: 2, lo, hi, at: [r, mid], st: v < target ? "active" : "compare", text: `${v} ${v < target ? "<" : ">"} ${target}`, hl: [B], say: `U redu ${r} se gleda mesto ${mid}: ${v} je ${v < target ? "manje" : "više"} od ${target}, pa otpada ${v < target ? "levi" : "desni"} deo${mid === lo && hi - lo === 1 ? ", i time ceo red" : ""}.` });
        if (v < target) lo = mid + 1; else hi = mid;
      }
      snap({ row: r, phase: 2, lo, hi, done: true, answer: false, hl: [B], say: `U redu nema više polja. ${lo === cols ? `${target} bi stajalo iza kraja reda ${r}${r + 1 < rows ? `, u procepu pre ${m[r + 1][0]}` : ""}. ` : ""}${code("binary_search")} vraća ${code(`Err(${lo})`)}, pa je odgovor ${code("false")}, posle ${looks(looked)}.` });
      return f;
    },
    draw(f, { m, target }) {
      const st = (r, c) => {
        if (is(f.at, r, c)) return f.st;
        if (f.phase === 1) return c === 0 && r >= f.low && r < f.high ? "idle" : c === 0 && r < f.low ? "seen" : "dim";
        return r === f.row && c >= f.lo && c < f.hi ? "idle" : "dim";
      };
      return [...head(target, f.looked), ...grid(m, st), ...bottom(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Tako se traži reč u rečniku sa više tomova. Na koricama svakog toma piše kojom rečju počinje, pa se prvo izabere tom, i tek onda otvori.</p>
        <p>Korice su ovde prvi brojevi redova. Traži se <b>poslednji</b> red čiji je početak najviše <code>target</code>. U svima posle njega su veći brojevi, a svi pre njega se završavaju pre nego što on počne.</p>`],
      ["Zašto partition_point, a ne binary_search", `
        <p>Prvi broj reda retko bude baš onaj koji se traži. Ne traži se jednak, nego granica: dokle važi „početak je najviše target“. Za to služi ${concept("partition-point", "partition_point")}, koji vraća broj redova koji uslov ispunjavaju.</p>
        <p>Unutar reda se pitanje menja. Tu je zaista bitno samo da li broj postoji, i na to odgovara ${concept("binary-search", "binary_search")}.</p>`],
      ["Broj manji od svih", `
        <p>Ako je granica nula, nijedan red ne dolazi u obzir. Tada bi <code>after - 1</code> bilo oduzimanje od nule u tipu <code>usize</code>, i program bi se prekinuo.</p>
        <p><code>checked_sub(1)</code> umesto toga vrati <code>None</code>, a ${concept("is-some-and-i-is-none-or", "is_some_and")} od <code>None</code> napravi <code>false</code>. Poseban slučaj je time rešen, a da nigde nije napisan <code>if</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log m + log n).</b> Zbir logaritama je logaritam proizvoda, pa je to isto što i O(log(m · n)). Za 100 × 100 je 7 + 7 = 14 koraka, tačno koliko i kod jednog zamišljenog niza.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Zašto je brže od jednog niza", `
        <p>Broj koraka je isti, ali korak nije. Ovde nema deljenja, a u drugoj polovini posla se više ne ide preko spiska redova, nego se čita pravo iz jednog reda, koji je u memoriji u jednom komadu.</p>
        <p>Uz to, pretrage iz standardne biblioteke su napisane gotovo ${concept("pretraga-bez-grananja", "bez grananja")}, pa procesor ne mora da pogađa na koju će stranu krenuti.</p>`],
      ["Mesta koja biblioteka gleda", `
        <p>Animacija pokazuje obično polovljenje. Biblioteka sredinu bira malo drugačije i ne prekida čim naiđe na jednak broj, pa redosled pogledanih polja može da se razlikuje. Rezultat i broj koraka po veličini ostaju isti.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>matrix.partition_point(|row| row[0] &lt;= target)</code> radi zato što je <code>Vec&lt;Vec&lt;i32&gt;&gt;</code> i sam isečak, čiji su elementi redovi.</li>
        <li><code>row[0]</code> bi na praznom redu prekinulo program. Zadatak garantuje bar jednu kolonu.</li>
        <li><code>is_ok()</code> odbacuje samo mesto, jer se ne traži.</li></ul>`],
    ],
  };

  LC.start({
    number: 74, title: "Search a 2D Matrix", difficulty: "Srednje", url: "https://leetcode.com/problems/search-a-2d-matrix/",
    meta: {
      date: "2026-12-13", card: "opseg-u-uredjenom", summary: "Da li je broj u tabeli čiji redovi, nalepljeni jedan na drugi, čine uređen niz?",
      topics: ["Array"],
      techniques: ["Binary search", "Brute force", "Staircase search"],
      structures: ["Matrix", "Vec"],
      rust: ["any and all", "binary_search", "is_some_and and is_none_or", "partition_point"],
    },
    input: {
      fields: [{ id: "matrix", label: "matrix", size: 40 }, { id: "target", label: "target", size: 5 }],
      presets: [
        { label: "Broj u procepu", values: { matrix: "1 3 5 7 9; 12 14 17 20 21; 26 30 34 38 41; 45 50 60 62 70", target: "24" } },
        { label: "LeetCode 1", values: { matrix: "1 3 5 7; 10 11 16 20; 23 30 34 60", target: "3" } },
        { label: "LeetCode 2", values: { matrix: "1 3 5 7; 10 11 16 20; 23 30 34 60", target: "13" } },
        { label: "Donji levi ugao", values: { matrix: "1 3 5 7 9 11; 13 15 17 19 21 23; 25 27 29 31 33 35; 37 39 41 43 45 47; 49 51 53 55 57 59", target: "49" } },
        { label: "Manji od svih", values: { matrix: "4 6; 8 10; 12 15", target: "2" } },
        { label: "Jedan red", values: { matrix: "-8 -3 0 4 9 15", target: "4" } },
        { label: "Jedna kolona", values: { matrix: "2; 5; 9; 14", target: "10" } },
      ],
      parse(v) {
        const number = (t, name) => {
          if (!/^-?\d+$/.test(t)) throw new Error(`${name}: „${t}“ nije ceo broj.`);
          if (Math.abs(+t) > 999) throw new Error(`${name}: za prikaz treba broj između −999 i 999.`);
          return +t + 0;
        };
        const m = v.matrix.replace(/\]\s*,\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((r) => r.split(/[\s,]+/).filter(Boolean).map((t) => number(t, "matrix"))).filter((r) => r.length);
        if (!m.length) throw new Error("matrix: potreban je bar jedan broj.");
        if (m.length > 5 || m[0].length > 6) throw new Error("matrix: za prikaz treba najviše 5 redova i 6 kolona.");
        if (m.some((r) => r.length !== m[0].length)) throw new Error("matrix: svi redovi moraju da budu iste dužine. Razdvajaju se sa ;");
        if (m.some((r) => r.some((x, i) => i && x < r[i - 1]))) throw new Error("matrix: svaki red mora da bude uređen od najmanjeg ka najvećem.");
        if (m.some((r, i) => i && r[0] <= m[i - 1].at(-1))) throw new Error("matrix: red mora da počne brojem većim od kraja prethodnog.");
        return { m, target: number(v.target.trim(), "target") };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), rows = 1 + r(5), cols = 1 + r(6);
        let v = r(10) - 15;
        const m = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (v += 1 + r(4))));
        return { m, target: r(2) ? m[r(rows)][r(cols)] : m[0][0] - 2 + r(v - m[0][0] + 5) };
      },
      valid: ({ m, target }, v) => v === m.flat().includes(target),
    },
    scenes: [task, scan, stairs, flat, two],
    compare: {
      nLabel: "redova i kolona",
      race: [10, 20, 50, 100],
      layouts: [["hit", "broj postoji"], ["miss", "broja nema"], ["corner", "blizu donjeg levog ugla"]],
      benchNote: "Medijana 31 merenja, <code>cargo run --release</code>, Intel i7-3930K. Tabela je n × n, a svaki poziv dobija drugu tabelu i drugi broj. Funkcija tabelu dobija u vlasništvo, pa mora i da je odbaci, a to za sto redova traje duže od same pretrage. Zato je isto to izmereno i za funkciju koja ništa ne traži, i oduzeto od svakog rešenja. Zadatak dozvoljava do 100 × 100.",
      verdictTitle: "Izabrano: red, pa kolona",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); }, ns = (v) => `${num(Math.round(v))} ns`;
        const hit = at("hit", 100), miss = at("miss", 100), corner = at("corner", 100), LAY = { hit: "kad broj postoji", miss: "kad broja nema", corner: "blizu donjeg levog ugla" }, OTHER = { full_scan: "ceo prolaz", staircase: "stepenice", one_array: "jedan niz" };
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.filter((r) => r.n <= 100).flatMap((r) => { const b = Object.keys(OTHER).reduce((p, k) => (r[k] < r[p] ? k : p)); return r[b] < r.row_then_column * 0.95 ? [`za n = ${r.n} ${LAY[l]}: ${OTHER[b]} ${ns(r[b])}, izabrano ${ns(r.row_then_column)}`] : []; }));
        return `<p>Ima traženu složenost, a od drugog takvog rešenja je brže jer ne deli. Za tabelu 100 × 100, najveću dozvoljenu, traje ${ns(hit.row_then_column)} kad broj postoji i ${ns(miss.row_then_column)} kad ga nema.</p>
        <ul><li><b>Zašto ne jedan niz:</b> isti broj koraka, ali u svakom po jedno deljenje i put preko spiska redova. Na 100 × 100 je ${x(hit.one_array, hit.row_then_column)} puta sporije. Kod bez biblioteke je zato lakši za pisanje napamet.</li>
        <li><b>Zašto ne stepenice:</b> lošija složenost. Na 100 × 100 su ${x(hit.staircase, hit.row_then_column)} puta sporije, a kad je broj blizu donjeg levog ugla ${x(corner.staircase, corner.row_then_column)} puta. Do 20 × 20, kad broj postoji, razlike skoro da nema.</li>
        <li><b>Zašto ne ceo prolaz:</b> na 100 × 100 je ${x(hit.full_scan, hit.row_then_column)} puta sporiji kad broj postoji, a ${x(miss.full_scan, miss.row_then_column)} puta kad ga nema.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}. Reč je o nekoliko nanosekundi.` : "na dozvoljenim veličinama nigde osetno."}</li></ul>`;
      },
      article: [
        ["Koliko se odbaci jednim poređenjem", `
          <p>Sva rešenja rade isto: porede jedno polje sa traženim brojem i nešto odbace. Razlika je u tome koliko:</p>
          <table><thead><tr><th>rešenje</th><th>odbaci</th><th>koraka za 100 × 100</th></tr></thead><tbody>
          <tr><td>ceo prolaz</td><td>jedno polje</td><td>do 10.000</td></tr>
          <tr><td>stepenice</td><td>jedan red ili kolonu</td><td>do 199</td></tr>
          <tr><td>jedan niz</td><td>pola preostalih polja</td><td>do 14</td></tr>
          <tr><td>red, pa kolona</td><td>pola redova, pa pola reda</td><td>do 14</td></tr></tbody></table>`],
        ["Zašto razlike nisu onolike kolike obećava tabela", `
          <p>Četrnaest koraka prema deset hiljada je odnos jedan prema sedam stotina. U merenju je mnogo manji. Prolaz čita brojeve redom i po nekoliko odjednom, a polovljenje skače po memoriji i svaki sledeći korak čeka prethodni.</p>
          <p>Uz to, za svaki dodirnut red prvo mora da se pročita njegova adresa. Za tabele do desetak redova zato su razlike male, a jedan niz, kad broj postoji, tu bude čak i sporiji od celog prolaza. Prednost logaritma se vidi tek kad je tabela velika, i na grafikonu je to mesto gde se linija prolaza odvoji.</p>`],
        ["Zbir logaritama ili logaritam proizvoda", `
          <p>O(log m + log n) i O(log(m · n)) su ista stvar, jer je log(m · n) = log m + log n. Dve male pretrage i jedna velika zato imaju isti broj koraka. To važi samo zato što se u drugoj pretrazi gleda <b>jedan</b> red. Kad bi se polovio svaki red posebno, bilo bi O(m · log n).</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Tabela kao jedan <code>Vec</code></b>, red za redom: <code>binary_search</code> nad celim nizom, bez ikakvog računanja redova. Tako se velike tabele i inače čuvaju.</li>
          <li><b>Tabela kao <code>Vec&lt;Vec&lt;_&gt;&gt;</code>:</b> red, pa kolona.</li>
          <li><b>Redovi se preklapaju:</b> stepenice. Polovljenje preko redova tada daje pogrešan odgovor.</li>
          <li><b>Tabela nije uređena, a pita se mnogo puta:</b> heš skup svih brojeva, napravljen jednom.</li></ul>`],
        ["Srodni zadaci", `
          <p>Polovljenje do granice je isto kao u zadacima <a href="../leetcode_0035_search_insert/index.html">Search Insert Position</a> i <a href="../leetcode_0034_first_last_position/index.html">Find First and Last Position</a>. Ovde se radi dvaput, jednom po redovima i jednom po kolonama.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Binarna pretraga u svakom redu.</b> O(m · log n). Bolja je od prolaza, ali ne koristi to što su i redovi međusobno uređeni.</li>
          <li><b>Prolaz kroz početke redova, pa pretraga u jednom.</b> O(m + log n). Za sto redova je sasvim dobro, a razlikuje se od izabranog samo u prvoj polovini.</li>
          <li><b>Sve u jedan niz, pa <code>binary_search</code>.</b> Kod je najkraći, ali prepisivanje cele tabele je skuplje od bilo koje pretrage. Vredi samo ako se ista tabela pretražuje mnogo puta.</li>
          <li><b>Stepenice iz donjeg levog ugla.</b> Isto rešenje u ogledalu.</li></ul>`],
      ],
    },
  });
})();
