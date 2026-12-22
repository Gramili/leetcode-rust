// Spiral Matrix: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, S = 42, P = 46, Y = 40, H = 346, OY = 300;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;
  const spot = (r, c) => `(${r}, ${c})`;
  const WAYS = [[0, 1], [1, 0], [0, -1], [-1, 0]], NAMES = ["desno", "dole", "levo", "gore"];

  /** Redosled mesta po spirali, nezavisno od scena: hodanje sa oznakama. */
  function spiral(rows, cols) {
    const seen = new Set(), out = [];
    let r = 0, c = 0, d = 0;
    const free = (a, b) => a >= 0 && b >= 0 && a < rows && b < cols && !seen.has(a * cols + b);
    while (true) {
      out.push(r * cols + c); seen.add(r * cols + c);
      if (!free(r + WAYS[d][0], c + WAYS[d][1])) d = (d + 1) % 4;
      const [a, b] = [r + WAYS[d][0], c + WAYS[d][1]];
      if (!free(a, b)) return out;
      [r, c] = [a, b];
    }
  }
  const val = (m, id) => m[Math.floor(id / m[0].length)][id % m[0].length];
  const ids = (m) => m.map((row, r) => row.map((_, c) => r * row.length + c));

  // ---------- zajedničko crtanje ----------
  const left = (cols) => C - (cols * P - (P - S)) / 2;
  const size = (v) => (String(v).length > 2 ? 15 : 18);
  /** Tabela; broj se prati po početnom mestu, pa se svako premeštanje vidi. */
  function grid(m, shown, state) {
    const cols = shown[0]?.length ?? 0, x0 = left(cols), out = [];
    for (let c = 0; c < cols; c++) out.push(mark.text("c" + c, x0 + c * P + S / 2, Y - 9, c, { anchor: "middle", cls: "label", size: 13 }));
    shown.forEach((row, r) => {
      out.push(mark.text("r" + r, x0 - 11, Y + r * P + S / 2 + 5, r, { anchor: "end", cls: "label", size: 13 }));
      row.forEach((id, c) => out.push(mark.cell("v" + id, x0 + c * P, Y + r * P, S, S, val(m, id), { state: state(id, r, c), size: size(val(m, id)) })));
    });
    return out;
  }
  /** Rezultat na dnu; poslednjih `fresh` brojeva je upravo dodato. */
  function result(m, order, fresh, ok) {
    const total = m.length * m[0].length, x0 = C - (total * 24 - 2) / 2;
    return [mark.text("ol", 20, OY - 8, "order", { cls: "label" }), ...Array.from({ length: total }, (_, k) => mark.cell("o" + k, x0 + k * 24, OY, 22, 26, k < order.length ? val(m, order[k]) : "", { size: 11, state: k >= order.length ? "ghost" : ok || k >= order.length - fresh ? "found" : "seen" }))];
  }
  const note = (key, y, t) => mark.text(key, 20, y, t, { cls: "label", size: 15 });
  const list = (m, part) => part.map((id) => val(m, id)).join(", ");

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Pročitaj tabelu po spirali", height: H,
    lead: "Data je tabela brojeva. Vrati sve njene brojeve redom kojim ih obilazi spirala: od gornjeg levog ugla desno, pa dole, levo, gore, i sve dublje ka sredini.",
    frames({ m }) {
      const way = spiral(m.length, m[0].length), f = [], cols = m[0].length;
      f.push({ order: [], fresh: 0, say: `Tabela ima ${m.length} ${plural(m.length, "red", "reda", "redova")} i ${cols} ${plural(cols, "kolonu", "kolone", "kolona")}. Ne mora da bude kvadratna, i to pravi najviše muke pri kraju.` });
      const parts = [];
      let d = 0;
      way.forEach((id, k) => {
        if (k) { const a = way[k - 1], step = [Math.floor(id / cols) - Math.floor(a / cols), id % cols - (a % cols)]; const now = WAYS.findIndex(([x, y]) => x === step[0] && y === step[1]); if (k === 1 || now !== d) { d = now; if (k > 1) parts.push({ d, ids: [] }); else parts[0].d = now; } }
        if (!k) parts.push({ d: 0, ids: [] });
        parts.at(-1).ids.push(id);
      });
      let order = [];
      for (const [k, part] of parts.entries()) {
        order = [...order, ...part.ids];
        f.push({ order, fresh: part.ids.length, way: NAMES[part.d], say: `${k ? `Skreće se udesno, sada ide ${NAMES[part.d]}` : `Prvo se ide ${NAMES[part.d]}`}: ${list(m, part.ids)}.${k === 4 ? " Prvi krug je gotov, i počinje sledeći, unutrašnji." : ""}${k === 1 ? " Ugao je već pročitan, pa se ne ponavlja." : ""}` });
      }
      f.push({ order, fresh: 0, ok: true, answer: order.map((id) => val(m, id)), say: `Svih ${numbers(order.length)} je pročitano, svaki tačno jednom. ${parts.length > 1 ? `Pravih delova je bilo ${parts.length}. ` : ""}Rešenja se razlikuju po tome kako znaju <b>kada treba skrenuti</b>.` });
      return f;
    },
    draw: (f, { m }) => [...grid(m, ids(m), (id) => { const k = f.order.indexOf(id); return f.ok || (k >= 0 && k >= f.order.length - f.fresh) ? "found" : k >= 0 ? "seen" : "idle"; }), note("way", 60, f.way ? `smer: ${f.way}` : ""), ...result(m, f.order, f.fresh, f.ok)],
    article: [
      ["Šta se traži", `
        <p>Kreneš iz gornjeg levog ugla i ideš pravo. Kad dođeš do ivice, ili do polja na kom si već bio, skreneš udesno. Tako stigneš do sredine. Traži se spisak brojeva tim redom.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 2 3
4 5 6      ->  1 2 3 6 9 8 7 4 5
7 8 9

1  2  3  4
5  6  7  8   ->  1 2 3 4 8 12 11 10 9 5 6 7
9 10 11 12</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabela ima od 1 do 10 redova i od 1 do 10 kolona, dakle najviše 100 brojeva.</li>
        <li>Brojevi su od −100 do 100. Njihova vrednost ničemu ne služi, pa ni u merenju ne igra ulogu.</li>
        <li>Svi redovi su iste dužine, a tabela nije prazna.</li></ul>`],
      ["Gde se greši", `
        <p>Kvadratna tabela se lako pogodi. Greške izlaze kad poslednji krug nije pravi krug, nego <b>jedan red</b> ili <b>jedna kolona</b>. Tada su gornji i donji red isti, pa se lako pročitaju dvaput: jednom sleva nadesno, jednom natrag.</p>
        <p>Početni primer je zato 3 × 5. Posle spoljnog kruga ostaju tri broja u jednom redu.</p>`],
      ["Četiri načina da se zna kad skrenuti", `
        <ol><li>Ne skrećeš uopšte: skineš gornji red, pa okreneš ostatak tabele.</li>
        <li>Označavaš gde si bio, i skreneš kad naiđeš na oznaku ili zid.</li>
        <li>Unapred znaš koliko je koji pravi deo dugačak.</li>
        <li>Pamtiš četiri granice neobiđenog dela i posle svake stranice pomeriš jednu.</li></ol>`],
    ],
  };

  // ---------- 1. skini i okreni ----------
  const peel = {
    id: "skini_okreni", tab: "1. Skini i okreni", name: "Skini i okreni", file: "peel_and_turn", title: "Uvek čitaj gornji red, a okreći tabelu", height: H,
    time: "O(m · n · min(m, n))", space: "O(m · n)",
    lead: "Gornji red je uvek sledeći deo spirale. Kad se skine, ostatak se okrene ulevo, i ono što je bila desna kolona postane novi gornji red.",
    pro: "Nijedna granica i nijedan smer: samo gornji red", con: "Za svaki pravi deo prepiše sve što je ostalo",
    why: [["Prednost", "Nema indeksa u kojima može da se pogreši."], ["Mana", "Isti broj se pre čitanja prepiše mnogo puta."]],
    frames({ m }) {
      const f = [], order = [], TAKE = "order.extend(matrix.remove(0));", TURN = ".map(|col| matrix.iter().map(|row| row[col]).collect())";
      let g = ids(m), k = 0, copied = 0;
      const snap = (o) => f.push({ shown: g.map((r) => [...r]), order: [...order], fresh: 0, copied, ...o });
      snap({ top: true, hl: ["while !matrix.is_empty() {"], say: "Gleda se samo gornji red. Njega spirala uvek čita prvog, sleva nadesno." });
      while (g.length) {
        const row = g.shift(); order.push(...row); k++;
        snap({ fresh: row.length, hl: [TAKE], say: `Gornji red se skida sa tabele i ide u rezultat: ${list(m, row)}.${g.length ? "" : " Redova više nema."}` });
        if (!g.length) break;
        const cols = g[0].length;
        g = Array.from({ length: cols }, (_, i) => g.map((r) => r[cols - 1 - i]));
        copied += g.length * g[0].length;
        snap({ top: true, hl: [TURN], say: `${k === 1 ? "Ostatak se okreće <b>ulevo</b> za 90 stepeni. Desna kolona, koju spirala čita odozgo nadole, sada je gornji red, i čita se sleva nadesno. " : `Opet okretanje ulevo. Gornji red je sada ${list(m, g[0])}. `}${k < 3 ? `Pri tome ${plural(g.length * g[0].length, "je prepisan", "su prepisana", "je prepisano")} ${numbers(g.length * g[0].length)}.` : ""}` });
      }
      snap({ ok: true, answer: order.map((id) => val(m, id)), hl: ["pub fn spiral_order(mut matrix: Vec<Vec<i32>>) -> Vec<i32> {"], say: `Tabela je prazna, i rezultat je gotov. Skinuto je ${k} ${plural(k, "red", "reda", "redova")}, a usput ${plural(copied, "je prepisan", "su prepisana", "je prepisano")} još ${numbers(copied)}${copied > order.length ? ", više nego što ih u tabeli ima" : ""}.` });
      return f;
    },
    draw: (f, { m }) => [...(f.shown.length ? grid(m, f.shown, (id, r) => (f.top && r === 0 ? "active" : "idle")) : []), note("copied", 60, `prepisano: ${f.copied}`), ...result(m, f.order, f.fresh, f.ok)],
    article: [
      ["Ideja", `
        <p>Ako stalno okrećeš papir, uvek možeš da čitaš samo prvi red, sleva nadesno. Umesto da se menja smer čitanja, menja se tabela.</p>
        <pre>skini 1 2 3      ostatak     okrenut ulevo
                 4 5 6       6 9
                 7 8 9       5 8
                             4 7      ->  sledeći red je 6 9</pre>`],
      ["Zašto je tačno", `
        <p>Spirala posle gornjeg reda nastavlja niz desnu kolonu. Okretanjem ulevo ta kolona postaje gornji red, a ono što je bilo gore postaje levo. Ostatak tabele je posle okretanja opet obična tabela, kojoj spirala kreće iz gornjeg levog ugla. Zadatak je isti, samo manji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n · min(m, n)).</b> Krugova ima oko min(m, n) / 2, u svakom se okreće četiri puta, i svaki put se prepiše sve što je ostalo. Za 10 × 10 to je 615 prepisanih brojeva, a u tabeli ih je 100.</p>
        <p><b>Memorija, O(m · n).</b> Okrenuta tabela je nova, a svaki njen red je zasebno zauzimanje memorije. Upravo to je najskuplji deo.</p>`],
      ["Zamke", `
        <ul><li><b>Smer okretanja.</b> Mora ulevo. Udesno bi gornji red postala leva kolona.</li>
        <li><b>Kraj.</b> Kad se skine poslednji red, <code>first()</code> vraća <code>None</code>, pa je kolona nula i tabela ostaje prazna. Petlja tada staje sama.</li></ul>`],
      ["Detalji u Rustu", `
        <p>${concept("vec-remove", "remove(0)")} vraća ceo red u vlasništvo, pa ${concept("extend", "extend")} njegove brojeve premesti bez kopiranja reda. Ostali redovi se pomere za jedno mesto, ali to su samo zapisi o redovima, ne brojevi.</p>
        <p>Okretanje ulevo je ${concept("transponovanje", "transponovanje")} u kom se kolone uzimaju zdesna. Tabela je posle skidanja reda retko kvadratna, pa se pravi nova umesto da se menja u mestu.</p>`],
    ],
  };

  // ---------- 2. oznake ----------
  const marks = {
    id: "oznake", tab: "2. Oznake", name: "Oznake obiđenih", file: "visited_marks", title: "Idi pravo dok možeš, pa skreni", height: H,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Hoda se polje po polje. Druga tabela pamti gde si već bio. Kad ispred nema slobodnog polja, skreće se udesno.",
    pro: "Doslovno prati opis zadatka, i radi za svaki oblik tabele", con: "Pamti oznaku za svako polje i na svakom koraku proverava sledeće",
    why: [["Prednost", "Zid i obiđeno polje su isti slučaj: tamo se ne može."], ["Mana", "Na svakom polju se pita isto, iako se odgovor retko menja."]],
    frames({ m }) {
      const rows = m.length, cols = m[0].length, f = [], order = [], seen = new Set();
      let r = 0, c = 0, d = 0, first = true;
      const free = (a, b) => a >= 0 && b >= 0 && a < rows && b < cols && !seen.has(a * cols + b);
      const snap = (o) => f.push({ order: [...order], fresh: 1, at: r * cols + c, d, ...o });
      while (true) {
        order.push(r * cols + c); seen.add(r * cols + c);
        const [a, b] = [r + WAYS[d][0], c + WAYS[d][1]], ok = free(a, b);
        if (ok) {
          snap({ look: [a, b], hl: ["order.push(matrix[row][col]);", "seen[row][col] = true;"], say: `${order.length === 1 ? `Kreće se sa mesta ${spot(0, 0)}. Broj ide u rezultat, a polje dobija oznaku. ` : ""}Čita se ${val(m, r * cols + c)}. Sledeće polje ${NAMES[d]}, ${spot(a, b)}, je slobodno.` });
        } else {
          const inside = a >= 0 && b >= 0 && a < rows && b < cols, old = d;
          d = (d + 1) % 4;
          const [x, y] = [r + WAYS[d][0], c + WAYS[d][1]], on = free(x, y);
          snap({ d: old, stop: inside ? a * cols + b : null, hl: on || order.length === rows * cols ? ["turn = (turn + 1) % 4;"] : [], say: `Čita se ${val(m, r * cols + c)}. ${inside ? `Polje ${NAMES[old]} je već obiđeno` : `${NAMES[old][0].toUpperCase() + NAMES[old].slice(1)} je kraj tabele`}, pa se skreće udesno: sada ${NAMES[d]}.${first ? " Skretanje je uvek udesno, pa smer ne treba birati, samo uzeti sledeći sa spiska." : ""}` });
          first = false;
          if (!on) {
            snap({ stuck: true, ok: true, answer: order.map((id) => val(m, id)), hl: ["let Some(next) = ahead(turn) else {"], say: `Ni posle skretanja nema slobodnog polja. To se dešava samo kad su obiđena sva, pa je rezultat gotov: ${numbers(order.length)}.` });
            return f;
          }
        }
        r += WAYS[d][0]; c += WAYS[d][1];
      }
    },
    draw(f, { m }) {
      const k = new Set(f.order);
      return [...grid(m, ids(m), (id) => (f.ok ? "found" : id === f.at ? "active" : id === f.stop ? "compare" : k.has(id) ? "seen" : "idle")), note("way", 60, f.ok ? "" : `smer: ${NAMES[f.d]}`), note("sn", 84, `oznaka: ${k.size}`), ...result(m, f.order, f.fresh, f.ok)];
    },
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("simulacija", "simulacija")}: radi se ono što u zadatku piše. Četiri smera stoje na spisku redom kojim se smenjuju, pa je skretanje udesno samo prelazak na sledeći, a sa poslednjeg nazad na prvi.</p>
        <pre>desno (0, 1)   dole (1, 0)   levo (0, −1)   gore (−1, 0)</pre>`],
      ["Zašto je dovoljno jedno skretanje", `
        <p>Obiđena polja i zidovi uvek okružuju još neobiđen <b>pravougaonik</b>. Kad se dođe do njegovog ugla, pravo se ne može, a udesno vodi sledeća stranica istog pravougaonika. Ako ni tamo nema ničega, pravougaonik je potrošen. Ne može se desiti da slobodno polje postoji, a da se do njega ne stigne.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Svako polje se obiđe jednom, uz najviše tri provere suseda.</p>
        <p><b>Memorija, O(m · n).</b> Jedna oznaka po polju. Za 10 × 10 to je sto bajtova i deset zauzimanja memorije, po jedno za svaki red tabele <code>seen</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Oznaka pre pitanja.</b> Sadašnje polje mora da bude označeno pre nego što se gleda sledeće. Kod tabele sa jednim poljem bi se inače mislilo da ima kuda.</li>
        <li><b>Menjanje ulaza.</b> Često se obiđeno polje označi upisom posebnog broja u samu tabelu. Tada druga tabela ne treba, ali se mora izabrati broj kog u ulazu sigurno nema, a pozivalac ostaje bez svojih podataka.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Mesto je <code>usize</code>, a pomeraj može da bude −1. ${concept("checked-add-signed", "checked_add_signed")} ih sabira i vraća <code>None</code> kad bi rezultat bio ispod nule, dakle kad se izlazi preko gornje ili leve ivice.</li>
        <li>Preko donje i desne ivice štiti <code>get</code>, koji za nepostojeće mesto takođe vraća <code>None</code>. ${concept("operator-upitnik", "Operator ?")} sve to spaja: čim bilo šta nedostaje, odgovor je „nema“.</li>
        <li><code>then_some</code> od <code>true</code> pravi <code>Some</code>, a od <code>false</code> <code>None</code>.</li></ul>`],
    ],
  };

  // ---------- 3. dužine ----------
  const runs = {
    id: "duzine", tab: "3. Dužine delova", name: "Dužine delova", file: "run_lengths", title: "Skretanja se znaju unapred", height: H,
    time: "O(m · n)", space: "O(1)",
    lead: "Vodoravni delovi imaju n, n − 1, n − 2... koraka, a uspravni m − 1, m − 2... Dovoljno je brojati korake, i ne pitati ništa o poljima.",
    pro: "Bez oznaka i bez provere suseda, a petlja je ista za sva četiri smera", con: "Svaki broj se čita posebno, pa se redovi ne koriste kao celina",
    why: [["Prednost", "Nema posebnog slučaja za jedan red ili jednu kolonu."], ["Ključ", "Svaki obiđen deo skrati sledeći u istom pravcu za jedan."]],
    frames({ m }) {
      const rows = m.length, cols = m[0].length, f = [], order = [], left2 = [cols, rows - 1];
      let r = 0, c = -1, turn = 0;
      const snap = (o) => f.push({ order: [...order], fresh: 0, runs: [...left2], turn, ...o });
      snap({ hl: ["let mut runs = [cols, rows - 1];"], say: `Prvi vodoravni deo ima ${steps(cols)}, koliko i kolona. Prvi uspravni ima jedan manje od broja redova, dakle ${rows - 1}, jer je ugao već pročitan.` });
      snap({ hl: ["let (mut row, mut col) = (0, -1);"], say: "Kreće se sa zamišljenog mesta levo od tabele. Tako je i prvi broj rezultat jednog koraka, pa prvi deo ne mora da se piše posebno." });
      for (; ; turn = (turn + 1) % 4) {
        const n = left2[turn % 2], dir = turn % 2 ? "uspravni" : "vodoravni";
        if (!n) { snap({ hl: ["break; // nema više nijednog polja u ovom pravcu"], say: `Sledeći ${dir} deo ima nula koraka. To znači da neobiđenih polja više nema, i petlja staje.` }); break; }
        left2[turn % 2]--;
        for (let k = 0; k < n; k++) { r += WAYS[turn][0]; c += WAYS[turn][1]; order.push(r * cols + c); }
        const part = order.slice(-n);
        snap({ fresh: n, hl: ["runs[turn % 2] -= 1;", "order.push(matrix[row as usize][col as usize]);"], say: `${NAMES[turn][0].toUpperCase() + NAMES[turn].slice(1)}, ${steps(n)}: ${list(m, part)}. ${order.length === cols ? "Sledeći vodoravni deo biće za jedan kraći, jer će mu jedan kraj zauzimati kolona koja se upravo čita." : `Sledeći ${dir} će imati ${left2[turn % 2]}.`}` });
      }
      snap({ ok: true, answer: order.map((id) => val(m, id)), hl: ["pub fn spiral_order(matrix: Vec<Vec<i32>>) -> Vec<i32> {"], say: `Gotovo: ${numbers(order.length)}. Nijednom nije provereno da li je neko polje slobodno.` });
      return f;
    },
    draw(f, { m }) {
      const fresh = f.order.slice(f.order.length - f.fresh), hot = (i) => f.fresh && f.turn % 2 === i;
      return [...grid(m, ids(m), (id) => (f.ok || fresh.includes(id) ? "found" : f.order.includes(id) ? "seen" : "idle")),
        note("rl", 54, "runs"), mark.cell("run0", 20, 64, 52, 36, f.runs[0], { state: hot(0) ? "active" : "idle", sub: "vodor." }), mark.cell("run1", 84, 64, 52, 36, f.runs[1], { state: hot(1) ? "active" : "idle", sub: "uspr." }), ...result(m, f.order, f.fresh, f.ok)];
    },
    article: [
      ["Ideja", `
        <p>Nacrtaj spiralu za tabelu 3 × 5 i izbroj polja u svakom pravom delu:</p>
        <pre>desno 5,  dole 2,  levo 4,  gore 1,  desno 3,  dole 0

vodoravni:  5  4  3
uspravni:     2  1  0</pre>
        <p>Oba niza se svaki put smanje za jedan. To nije slučajno, i dovoljno je da se cela spirala ispiše bez gledanja u tabelu.</p>`],
      ["Zašto je tačno", `
        <p>Neobiđeni deo je uvek pravougaonik. Vodoravni deo mu pojede jedan red, pa je sledeći uspravni za jedan kraći. Uspravni mu pojede kolonu, pa je kraći sledeći vodoravni. Zato je dovoljno pamtiti samo širinu i visinu onoga što je ostalo.</p>
        <p>Kad jedna od njih padne na nulu, pravougaonik više nema polja. Tu se petlja i prekida, bez obzira na to da li je na kraju ostao red, kolona ili jedno polje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Po jedan korak za svako polje, i ništa više.</p>
        <p><b>Memorija, O(1).</b> Dva broja, smer i mesto.</p>`],
      ["Zamke", `
        <ul><li><b>Početak.</b> Prvi deo obuhvata i početno polje, a svi ostali kreću od sledećeg. Kretanje sa mesta −1 ih izjednači.</li>
        <li><b>Koja se dužina smanjuje.</b> Uvek ona iz pravca kojim se upravo išlo. Druga je smanjena već jednom, na samom početku.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Mesto je ovde <code>isize</code>, jer kreće od −1, pa se tek pri čitanju pretvara u <code>usize</code>. Da je negde ispod nule, pretvaranje bi dalo ogroman broj i program bi stao zbog izlaska iz niza, a ne bi tiho pročitao pogrešno polje.</p>
        <p><code>(0..4).cycle()</code> daje 0, 1, 2, 3, 0, 1... bez kraja, pa petlja mora da ima <code>break</code>.</p>`],
    ],
  };

  // ---------- 4. granice ----------
  const bounds = {
    id: "granice", tab: "4. Granice", name: "Četiri granice", file: "shrinking_bounds", title: "Svaka stranica pomeri svoju granicu", height: H, best: true, technique: ["Spiral traversal"],
    time: "O(m · n)", space: "O(1)",
    lead: "Četiri broja opisuju pravougaonik koji još nije obiđen. Pročita se jedna njegova stranica, pa se ta granica pomeri ka sredini.",
    pro: "Ceo red se prepiše odjednom, bez hodanja polje po polje", con: "Pre donjeg reda i leve kolone mora da se proveri da nisu već pročitani",
    why: [["Zašto je izabrano", "Najbolja složenost, bez dodatne memorije, i najbrže u merenju."], ["Zamka", "Ako je ostao samo jedan red, gornji i donji su isti red."]],
    frames({ m }) {
      const rows = m.length, cols = m[0].length, f = [], order = [];
      let top = 0, bottom = rows, lft = 0, right = cols, round = 0;
      const snap = (o) => f.push({ order: [...order], fresh: 0, box: [top, bottom, lft, right], ...o }), id = (r, c) => r * cols + c, range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
      snap({ hl: ["let (mut top, mut bottom) = (0, matrix.len());", "let (mut left, mut right) = (0, matrix[0].len());"], say: `Na početku granice obuhvataju celu tabelu: redovi od ${top} do ${bottom} i kolone od ${lft} do ${right}. Desni kraj je, kao i kod svih opsega u Rustu, prvo mesto koje više ne pripada.` });
      while (top < bottom && lft < right) {
        let part = range(lft, right).map((c) => id(top, c));
        order.push(...part); top++;
        snap({ fresh: part.length, hl: ["order.extend_from_slice(&matrix[top][left..right]);", "top += 1;"], say: `Gornji red: ${list(m, part)}. ${round ? "" : "On je u memoriji u jednom komadu, pa se prepisuje odjednom. "}Gornja granica silazi na ${top}.` });
        right--;
        part = range(top, bottom).map((r) => id(r, right)); order.push(...part);
        snap({ fresh: part.length, hl: ["order.extend(matrix[top..bottom].iter().map(|row| row[right]));"], say: part.length ? `Desna kolona, odozgo nadole: ${list(m, part)}. ${round ? "" : "Gornja granica je već pomerena, pa se ugao ne čita dvaput. "}Desna granica dolazi na ${right}.` : `Ispod gornjeg reda nema ničega, pa desna kolona ne daje nijedan broj. Granica se ipak pomera, na ${right}.` });
        if (top < bottom) {
          bottom--;
          part = range(lft, right).reverse().map((c) => id(bottom, c)); order.push(...part);
          snap({ fresh: part.length, hl: ["order.extend(matrix[bottom][left..right].iter().rev());"], say: part.length ? `Donji red, zdesna nalevo: ${list(m, part)}. Donja granica se penje na ${bottom}.` : `Donji red postoji, ali je njegov jedini broj već pročitan kao deo desne kolone. Opseg je prazan.` });
        } else snap({ hl: ["if top < bottom {"], warn: true, say: `Neobiđenih redova više nema: granice su ${top} i ${bottom}. Bez ovog pitanja bi se red koji je upravo pročitan pročitao još jednom, unazad.` });
        if (lft < right) {
          part = range(top, bottom).reverse().map((r) => id(r, lft)); order.push(...part); lft++;
          snap({ fresh: part.length, hl: ["order.extend(side.map(|row| row[left]));", "left += 1;"], say: part.length ? `Leva kolona, odozdo naviše: ${list(m, part)}. Leva granica dolazi na ${lft}${top < bottom && lft < right ? ", i krug je zatvoren. Ostao je manji pravougaonik, i sve se ponavlja" : ""}.` : `Između gornjeg i donjeg reda nema više redova, pa leva kolona ne daje ništa. Leva granica dolazi na ${lft}.` });
        } else snap({ hl: ["if left < right {"], warn: true, say: "Neobiđenih kolona više nema: ostala je bila samo jedna, i pročitana je kao desna. Leva bi bila ta ista." });
        round++;
      }
      snap({ ok: true, box: null, answer: order.map((i) => val(m, i)), hl: ["while top < bottom && left < right {"], say: `Granice su se srele, pa je sve obiđeno: ${numbers(order.length)}. ${round > 1 ? `Krugova je bilo ${round}.` : "Bio je dovoljan jedan krug."}` });
      return f;
    },
    draw(f, { m }) {
      const fresh = f.order.slice(f.order.length - f.fresh), x0 = left(m[0].length), out = grid(m, ids(m), (id) => (f.ok || fresh.includes(id) ? "found" : f.order.includes(id) ? "seen" : "idle"));
      if (f.box) {
        const [t, b, l, r] = f.box, gx = (c) => x0 + c * P - (P - S) / 2, gy = (y) => Y + y * P - (P - S) / 2, st = { state: f.warn ? "compare" : "active" };
        out.push(mark.link("top", gx(l), gy(t), gx(r), gy(t), st), mark.link("bottom", gx(l), gy(b), gx(r), gy(b), st), mark.link("left", gx(l), gy(t), gx(l), gy(b), st), mark.link("right", gx(r), gy(t), gx(r), gy(b), st));
        out.push(note("b1", 60, `top ${t}, bottom ${b}`), note("b2", 84, `left ${l}, right ${r}`));
      }
      return [...out, ...result(m, f.order, f.fresh, f.ok)];
    },
    article: [
      ["Ideja", `
        <p>Neobiđeni deo je uvek pravougaonik, a za pravougaonik su dovoljna četiri broja. Svaka pročitana stranica otkine jedan red ili jednu kolonu:</p>
        <pre>gornji red    ->  top += 1
desna kolona  ->  right -= 1
donji red     ->  bottom -= 1
leva kolona   ->  left += 1</pre>
        <p>Ceo postupak, i srodne oblike, opisuje stranica ${concept("obilazak-po-spirali", "Obilazak po spirali")}.</p>`],
      ["Zašto uglovi nisu dvaput", `
        <p>Granica se pomera <b>odmah</b> posle čitanja stranice. Sledeća stranica zato već vidi manji pravougaonik, u kom pročitanog ugla nema. Nigde ne treba pisati „od drugog do pretposlednjeg“.</p>`],
      ["Zašto dve provere usred kruga", `
        <p>Uslov petlje se ispituje samo na početku kruga. Posle gornjeg reda i desne kolone pravougaonik je manji, i može da bude prazan:</p>
        <ul><li>ako je ostao <b>jedan red</b>, posle gornjeg reda donji ne postoji;</li>
        <li>ako je ostala <b>jedna kolona</b>, posle desne leva ne postoji.</li></ul>
        <p>Gornji red i desna kolona proveru ne traže. Prvi je pokriven uslovom petlje, a drugi opsegom <code>top..bottom</code>, koji je tada jednostavno prazan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Svaki broj se prepiše tačno jednom, i manje od toga ne može, jer svi moraju da budu u rezultatu. Za 10 × 10 ima pet krugova, dakle dvadeset stranica.</p>
        <p><b>Memorija, O(1).</b> Četiri broja pored samog rezultata.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("extend", "extend_from_slice")} zna koliko brojeva dobija, pa ih prepiše odjednom. Kod širokih tabela je to najveći deo posla, i otuda najveća razlika u merenju.</li>
        <li>${concept("extend", "extend")} prima bilo koji iterator. Kolona je raštrkana po redovima, pa ide broj po broj.</li>
        <li>Granice su opsezi bez desnog kraja. Zato <code>right</code> može da padne na nulu, a da nijednom ne bude ispod nje: smanjuje se samo kad je <code>left &lt; right</code>.</li></ul>`],
    ],
  };

  LC.start({
    number: 54, title: "Spiral Matrix", difficulty: "Srednje", url: "https://leetcode.com/problems/spiral-matrix/",
    meta: {
      date: "2026-12-13", card: "samo vežba: spiralni obilazak tabele se retko traži", summary: "Vrati sve brojeve tabele redom kojim ih obilazi spirala, od spolja ka sredini.",
      topics: ["Array"],
      techniques: ["Spiral traversal", "Simulation", "Matrix transpose"],
      structures: ["Matrix", "Vec"],
      rust: ["checked_add_signed", "extend", "Slice", "? operator", "rev", "Vec::remove", "with_capacity"],
    },
    input: {
      fields: [{ id: "matrix", label: "matrix", size: 44 }],
      presets: [
        { label: "Na kraju ostaje red", values: { matrix: "1 2 3 4 5; 6 7 8 9 10; 11 12 13 14 15" } },
        { label: "LeetCode 1", values: { matrix: "1 2 3; 4 5 6; 7 8 9" } },
        { label: "LeetCode 2", values: { matrix: "1 2 3 4; 5 6 7 8; 9 10 11 12" } },
        { label: "Na kraju ostaje kolona", values: { matrix: "1 2 3; 4 5 6; 7 8 9; 10 11 12; 13 14 15" } },
        { label: "Jedan red", values: { matrix: "4 8 15 16 23 42" } },
        { label: "Jedna kolona", values: { matrix: "7; 8; 9; 10" } },
        { label: "Jedno polje", values: { matrix: "7" } },
      ],
      parse(v) {
        const m = v.matrix.replace(/\]\s*,\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((r) => r.split(/[\s,]+/).filter(Boolean).map((t) => {
          if (!/^-?\d+$/.test(t)) throw new Error(`matrix: „${t}“ nije ceo broj.`);
          if (Math.abs(+t) > 99) throw new Error("matrix: za prikaz treba broj između −99 i 99.");
          return +t + 0;
        })).filter((r) => r.length);
        if (!m.length) throw new Error("matrix: potreban je bar jedan broj.");
        if (m.length > 5 || m[0].length > 6) throw new Error("matrix: za prikaz treba najviše 5 redova i 6 kolona.");
        if (m.some((r) => r.length !== m[0].length)) throw new Error("matrix: svi redovi moraju da budu iste dužine. Razdvajaju se sa ;");
        return { m };
      },
      random(rnd) { const r = (k) => Math.floor(rnd() * k), rows = 1 + r(5), cols = 1 + r(6); return { m: Array.from({ length: rows }, () => Array.from({ length: cols }, () => r(120) - 40)) }; },
      valid: ({ m }, v) => JSON.stringify(v) === JSON.stringify(spiral(m.length, m[0].length).map((id) => val(m, id))),
    },
    scenes: [task, peel, marks, runs, bounds],
    compare: {
      nLabel: "koren iz broja polja",
      layouts: [["square", "n × n"], ["wide", "široka, n/2 × 2n"], ["tall", "visoka, 2n × n/2"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje je u posebnom procesu. Tabela ima oko n² brojeva u sva tri rasporeda. Vreme ne zavisi od samih brojeva. Oslobađanje ulazne tabele se meri, jer je funkcija dobija u vlasništvo. Zadatak dozvoljava do 10 × 10.",
      verdictTitle: "Izabrano: četiri granice",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const a = at("square", 10), w = at("wide", 30), NAMES = { square: "kvadratne", wide: "široke", tall: "visoke" }, OTHER = { peel_and_turn: "skidanje i okretanje", visited_marks: "oznake", run_lengths: "dužine delova" };
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.flatMap((r) => { const b = Object.keys(OTHER).reduce((p, k) => (r[k] < r[p] ? k : p)); return r[b] < r.shrinking_bounds * 0.97 ? [`za n = ${r.n} kod ${NAMES[l]} tabele: ${OTHER[b]} ${round(r[b])} ns, granice ${round(r.shrinking_bounds)} ns`] : []; }));
        return `<p>Linearno je po broju polja, ne traži dodatnu memoriju, i jedino prepisuje cele redove odjednom. Za tabelu 10 × 10, najveću dozvoljenu, traje ${round(a.shrinking_bounds)} ns.</p>
        <ul><li><b>Zašto ne dužine delova:</b> ista složenost i lepša petlja, bez posebnih slučajeva. Ali svaki broj čita posebno, uz proveru reda i kolone, pa je za 10 × 10 ${x(a.run_lengths, a.shrinking_bounds)} puta sporije, a za široku tabelu od 900 brojeva ${x(w.run_lengths, w.shrinking_bounds)} puta.</li>
        <li><b>Zašto ne oznake:</b> ${x(a.visited_marks, a.shrinking_bounds)} puta sporije za 10 × 10. Pravi još jednu tabelu, i na svakom polju ponovo pita ono što se iz granica već zna. Dobar je prvi odgovor, jer se direktno prepiše iz opisa zadatka.</li>
        <li><b>Zašto ne skini i okreni:</b> za 10 × 10 ${x(a.peel_and_turn, a.shrinking_bounds)} puta sporije, i razlika raste sa veličinom tabele. Najkraće je, pa vredi kad je tabela mala i piše se napamet.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Isto pitanje, četiri odgovora", `
          <p>Sva rešenja pročitaju iste brojeve istim redom. Razlika je u tome odakle znaju gde stranica prestaje:</p>
          <table><thead><tr><th>rešenje</th><th>odakle zna</th><th>šta pamti</th></tr></thead><tbody>
          <tr><td>skini i okreni</td><td>gornji red je uvek ceo</td><td>novu tabelu posle svakog dela</td></tr>
          <tr><td>oznake</td><td>pita za svako polje</td><td>po jednu oznaku za polje</td></tr>
          <tr><td>dužine delova</td><td>iz širine i visine</td><td>dva broja i mesto</td></tr>
          <tr><td>četiri granice</td><td>iz samih granica</td><td>četiri broja</td></tr></tbody></table>`],
        ["Zašto je oblik tabele važan", `
          <p>Red je u memoriji u jednom komadu, a kolona je raštrkana: svaki njen broj je u drugom redu. Izabrano rešenje redove prepisuje kao celinu, a kolone broj po broj. Zato mu najviše prija široka tabela, a najmanje visoka. Prebaci raspored iznad grafikona i uporedi liniju granica sa linijom dužina.</p>
          <p>Dužine delova su na oblik manje osetljive, jer i red i kolonu čitaju na isti način, broj po broj.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Opšti slučaj:</b> četiri granice.</li>
          <li><b>Treba ti koordinata, a ne vrednost</b>, na primer da nešto nacrtaš po spirali: dužine delova. Petlja je ista za sve smerove i daje mesto po mesto.</li>
          <li><b>Spirala od sredine ka spolja:</b> opet dužine, samo rastu umesto da opadaju: 1, 1, 2, 2, 3, 3...</li>
          <li><b>Oblik nije pravougaonik</b>, ili ima prepreka: oznake. Ostala rešenja se oslanjaju na to da je ostatak uvek pravougaonik.</li></ul>`],
        ["Srodni zadaci", `
          <ul><li><a href="../leetcode_0059_spiral_matrix_2/index.html"><b>Spiral Matrix II (59)</b></a>: ista putanja, ali se brojevi upisuju umesto da se čitaju.</li>
          <li><a href="../leetcode_0048_rotate_image/index.html"><b>Rotate Image (48)</b></a>: takođe ide prsten po prsten, i ima istu zamku sa uglovima.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija po prstenovima.</b> Pročita se spoljni prsten, pa se isto uradi za unutrašnji pravougaonik. To su iste četiri granice, samo prosleđene kao argumenti.</li>
          <li><b>Oznake u samoj tabeli.</b> Obiđeno polje se prepiše brojem kog u ulazu nema. Štedi memoriju, ali kvari ulaz, a put kroz tabelu je isti kao u rešenju sa oznakama.</li>
          <li><b>Granice sa uključenim krajem</b> (<code>bottom = m − 1</code>). Česte su u drugim jezicima. U Rustu bi <code>right −= 1</code> kod jedne kolone otišlo ispod nule i prekinulo program.</li></ul>`],
      ],
    },
  });
})();
