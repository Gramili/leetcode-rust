// Smallest Good Base: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const num = (n) => n.toLocaleString("sr-Latn");
  const onesText = (c) => `${c} ${plural(c, "jedinica", "jedinice", "jedinica")}`;
  const sup = (n) => [...String(n)].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("");
  const LIMIT = 10n ** 18n, U64 = (1n << 64n) - 1n;

  // ---------- račun; n je tekst, a brojevi su BigInt jer idu do 10^18 ----------
  const ones = (k, power) => { let s = 1n; for (let i = 0; i < power; i++) s = s * k + 1n; return s; };
  const ilog2 = (n) => n.toString(2).length - 1;
  const rootOf = (n, power) => Math.exp(Math.log(Number(n)) / power);
  /** Pokušaji po dužinama, od najduže: osnova je ceo deo korena, kao u Rustu. */
  const tries = (n) => {
    const out = [];
    for (let power = ilog2(n); power >= 2; power--) { const root = rootOf(n, power), k = BigInt(Math.floor(root)), sum = ones(k, power); out.push({ power, root, k, sum }); if (sum === n) break; }
    return out;
  };
  const solve = (n) => { const t = tries(n).at(-1); return t && t.sum === n ? { k: t.k, power: t.power } : { k: n - 1n, power: 1 }; };
  const digitsOf = (n, b) => { const d = []; while (n > 0n) { d.unshift(n % b); n /= b; } return d; };
  const shorten = (t) => (t.length > 24 ? `${t.slice(0, 11).trim()} … ${t.slice(-9).trim()}` : t);
  const written = (n, b) => { const d = digitsOf(n, b); return shorten(d.every((x) => x < 10n) ? d.join("") : d.map((x) => `(${x})`).join("")); };
  const powers = (k, power) => { const all = Array.from({ length: power + 1 }, (_, i) => { const e = power - i; return e === 0 ? "1" : e === 1 ? num(k) : `${num(k)}${sup(e)}`; }); return all.length > 6 ? `${all.slice(0, 2).join(" + ")} + … + ${all.slice(-2).join(" + ")}` : all.join(" + "); };
  const against = (sum, n) => (sum === n ? "= n" : sum < n ? "manje" : "više");

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  const goal = (n) => center("goal", 28, `n = ${num(n)}`, 20);
  /** Tabela: cols su [ime, x, širina]; red je { id, cells, state }. Vidi se poslednjih `most` redova. */
  const table = (y, cols, rows, most) => [
    ...cols.map(([t, x, w], c) => label("h" + c, x + w / 2, y, t, { anchor: "middle", size: 13 })),
    ...rows.slice(-most).flatMap((r, i) => cols.map(([, x, w], c) => mark.cell(`r${r.id}_${c}`, x, y + 10 + i * 36, w, 31, r.cells[c], { size: 13, state: r.state }))),
  ];
  const box = (key, x, y, w, name, v, state) => [label(key + "l", x + w / 2, y - 8, name, { anchor: "middle", size: 13 }), mark.cell(key, x, y, w, 36, v, { size: 14, state })];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "U kojoj osnovi su sve cifre jedinice", height: 330,
    lead: "Isti broj ima drugačiji zapis u svakoj osnovi. Traži se <b>najmanja</b> osnova, bar 2, u kojoj je zapis broja n sastavljen samo od jedinica.",
    frames({ n: text }) {
      const n = BigInt(text), { k, power } = solve(n), f = [], bases = [...new Set([2n, 3n, 10n, k, n - 1n])].filter((b) => b <= n - 1n).sort((a, b) => (a < b ? -1 : 1));
      f.push({ rows: [], say: `Zadat je n = ${num(n)}, kao tekst, jer ide i do 10¹⁸. Isti broj će biti zapisan u nekoliko osnova.` });
      const shown = [];
      const last = bases.filter((b) => b !== n - 1n);
      shown.push(n - 1n);
      f.push({ rows: [...shown], say: `Jedna dobra osnova uvek postoji: u osnovi n − 1 je n zapisan kao ${code("11")}, jer je n = 1 · (n − 1) + 1. Pitanje je da li postoji i manja.` });
      for (const b of last) { shown.push(b); f.push({ rows: [...shown], say: b === k ? `U osnovi ${num(b)} je zapis ${power > 20 ? onesText(power + 1) : code("1".repeat(power + 1))}: sve same jedinice.` : `U osnovi ${num(b)} je zapis ${code(written(n, b))}. ${digitsOf(n, b).every((d) => d === 1n) ? "I to su same jedinice, ali osnova nije najmanja." : "Bar jedna cifra nije jedinica."}` }); }
      f.push({ rows: [...shown], sum: true, say: `Zapis od ${onesText(power + 1)} znači zbir stepena osnove: ${powers(k, power)}. Traži se dakle k za koje je <b>takav zbir tačno n</b>.` });
      f.push({ rows: [...shown], sum: true, answer: String(k), say: `Najmanja dobra osnova je <b>${num(k)}</b>. ${power === 1 ? "Nijedna manja ne prolazi, i to je najčešći slučaj." : "Vraća se kao tekst."}` });
      return f;
    },
    draw(f, { n: text }) {
      const n = BigInt(text), { k, power } = solve(n), sorted = [...f.rows].sort((a, b) => (a < b ? -1 : 1));
      const m = [goal(n), ...table(66, [["osnova", 40, 220], ["zapis", 268, 330], ["same jedinice?", 606, 114]], sorted.map((b) => { const good = digitsOf(n, b).every((d) => d === 1n); return { id: b, cells: [num(b), written(n, b), good ? "da" : "ne"], state: f.answer && b === k ? "found" : b === f.rows.at(-1) && !f.sum ? (good ? "active" : "compare") : good ? "active" : "seen" }; }), 5)];
      if (f.sum) m.push(center("s", 296, `${powers(k, power)} = n`, 15));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>U osnovi k cifre redom vrede 1, k, k² i tako dalje. Broj 13 je u osnovi 3 zapisan kao ${code("111")}, jer je 9 + 3 + 1 = 13. U osnovi 2 je ${code("1101")}, a to nisu same jedinice. Odgovor za 13 je zato 3.</p>`],
      ["Odgovor uvek postoji", `
        <p>Za svako n od 3 naviše je osnova n − 1 bar 2, i u njoj je zapis ${code("11")}. Zadatak je zapravo da se proveri da li postoji nešto manje. Najčešće ne postoji: od brojeva do milion ih je samo hiljadak sa bar tri jedinice.</p>`],
      ["Ključno zapažanje: dužine je malo", `
        <p>Mogućih osnova je do 10¹⁸. Mogućih <b>dužina</b> zapisa je najviše 60, jer je u osnovi 2 zapis najduži, a 2⁶⁰ je već preko granice. Umesto pitanja „da li je osnova k dobra“ zato treba pitati „koja osnova daje zapis od baš ovoliko jedinica“. Za svaku dužinu je takva osnova najviše jedna, jer veća osnova daje veći zbir.</p>`],
      ["Zašto od najduže dužine", `
        <p>Što je zapis duži, to je osnova manja. Zato prva pogođena dužina, idući od najduže ka kraćim, daje najmanju osnovu, i može odmah da se stane. Broj 31 to pokazuje: u osnovi 2 je ${code("11111")}, a u osnovi 5 je ${code("111")}. Ko krene od kratkih, vratiće 5.</p>`],
      ["Zamke", `
        <ul><li><b>Veličina.</b> n ne staje u 32 bita, a proizvodi u računu ne staju uvek ni u 64.</li>
        <li><b>Koren u decimalnom tipu.</b> Za potpune stepene ume da ispadne malo manji od celog broja. Zašto to ovde ne kvari odgovor, objašnjeno je uz treće rešenje.</li>
        <li><b>n = 3.</b> Odgovor je 2, i to je ujedno n − 1.</li></ul>`],
      ["Srodni zadaci", `
        <p>${problem("0069", "sqrt", "", "Sqrt(x)")} i ${problem("0367", "valid_perfect_square", "", "Valid Perfect Square")} traže drugi koren, a ovde treba m-ti. ${problem("0441", "arranging_coins", "", "Arranging Coins")} isto traži broj iz njegovog zbira, samo je tamo zbir ${concept("gausov-zbir", "aritmetički")}, a ovde ${concept("geometrijski-zbir", "geometrijski")}.</p>`],
    ],
  };

  // ---------- 1. sve osnove ----------
  const every = {
    id: "sve_osnove", tab: "1. Sve osnove", name: "Svaka osnova redom", file: "every_base", technique: ["Brute force"], title: "Skidaj cifru po cifru", height: 380,
    time: "O(n)", space: "O(1)",
    lead: "Za svaku osnovu od 2 naviše se skida poslednja cifra, i sledeća, dok su jedinice. Prva osnova u kojoj se skinu sve je odgovor.",
    pro: "Bez formula i bez opasnosti od prelivanja; prva nađena je sigurno najmanja", con: "Kad manje osnove nema, proba ih n − 2; za veliko n ne završava",
    why: [["Prednost", "Tačnost se vidi iz koda, pa u testovima služi kao merilo."], ["Mana", "Baš najčešći slučaj, odgovor n − 1, je najsporiji."]],
    frames({ n: text }) {
      const n = BigInt(text), { k } = solve(n), f = [], rows = [];
      const PEEL = "while rest % base == 1 {", NEXT = "base += 1;";
      const peel = (b) => { let rest = n; const rem = []; while (rest % b === 1n) { rem.push(1n); rest /= b; } const good = rest === 0n; if (!good) rem.push(rest % b); return { rem, good }; };
      const add = (b, say) => { const { rem, good } = peel(b), t = rem.length > 8 ? `1 … 1 (${rem.length} cifara)` : rem.map((r) => num(r)).join(", "); rows.push({ id: b, cells: [num(b), shorten(t), good ? "sve jedinice" : "staje"], good }); f.push({ rows: [...rows], hl: good ? ["rest == 0"] : [PEEL, NEXT], say: say(rem, good) }); };
      f.push({ rows: [], hl: ["let mut base = 2;"], say: `Kreće se od osnove 2. Ostatak pri deljenju sa osnovom je poslednja cifra, a količnik je broj bez nje.` });
      const many = k - 1n > 9n, first = many ? 6n : k - 1n;
      for (let b = 2n; b < 2n + first; b++) add(b, (rem, good) => (good ? `Osnova ${b}: ${rem.length === 2 ? "oba ostatka" : `svih ${rem.length} ostataka`} su jedinice, i od broja nije ostalo ništa. <b>Našla se.</b>` : rem.length === 1 ? `Osnova ${b}: već prva skinuta cifra je ${num(rem[0])}, a ne 1. Dalje se ne gleda.` : `Osnova ${b}: ${rem.length - 1 === 1 ? "prva cifra je jedinica" : `prve ${rem.length - 1} su jedinice`}, a sledeća je ${num(rem.at(-1))}. ${rem.at(-1) === 0n ? "Nula kvari zapis isto kao i svaka druga cifra." : "Osnova otpada."}`));
      if (many) {
        const skipped = k - 8n;
        if (skipped > 0n) { rows.push({ id: "skip", cells: ["…", "…", "staje"], good: false }); f.push({ rows: [...rows], hl: [NEXT], say: `Isto se ponovi za još ${num(skipped)} ${plural(Number(skipped % 100n), "osnovu", "osnove", "osnova")}, i nijedna ne prolazi. ${skipped > 10000000000n ? "Animacija to preskače, a program ne može: trajalo bi godinama." : "Animacija to preskače, a program ne."}` }); }
        add(k, (rem) => `Osnova ${num(k)}: ${rem.length === 2 ? "oba ostatka" : `svih ${rem.length} ostataka`} su jedinice.${k === n - 1n ? " To je n − 1, dakle poslednja koja je i mogla da se proba." : ""}`);
      }
      f.push({ rows: [...rows], done: true, answer: String(k), hl: ["base.to_string()"], say: `Odgovor je <b>${num(k)}</b>, posle ${num(k - 1n)} ${plural(Number((k - 1n) % 100n), "probane osnove", "probane osnove", "probanih osnova")}. Pošto se išlo redom, nijedna manja nije dobra.` });
      return f;
    },
    draw(f, { n: text }) {
      const now = f.rows.length - 1;
      return [goal(BigInt(text)), ...table(66, [["osnova", 40, 220], ["cifre od poslednje, do prve koja nije 1", 268, 300], ["ishod", 576, 144]], f.rows.map((r, i) => ({ ...r, state: f.done ? (r.good ? "found" : "dim") : i === now ? (r.good ? "active" : "compare") : "seen" })), 8)];
    },
    article: [
      ["Ideja", `
        <p>Zapis u osnovi k se dobija od kraja: ostatak pri deljenju sa k je poslednja cifra, a količnik je ostatak broja. Isti postupak ima ${problem("0405", "convert_a_number_to_hexadecimal", "", "Convert a Number to Hexadecimal")}. Ovde cifre ne treba pamtiti, nego samo proveravati.</p>`],
      ["Zašto je tačno", `
        <p>Petlja skida cifre dok su jedinice. Ako na kraju ostane 0, skinute su sve, i sve su bile jedinice. Ako ne ostane 0, naišla je cifra koja nije 1. Osnove idu redom, pa je prva dobra i najmanja. Petlja sigurno stane najkasnije kod n − 1.</p>`],
      ["Većina otpadne odmah", `
        <p>Da bi poslednja cifra bila 1, k mora da deli n − 1. Takvih osnova je malo, pa se skoro uvek uradi samo jedno deljenje. Ukupno vreme je zato O(n), a ne O(n · log n).</p>`],
      ["Prečica do korena", `
        <p>Zapis od bar tri jedinice ima i k², pa je k manje od korena iz n. Posle korena zato nema šta da se traži: odgovor je n − 1. To smanji posao na O(√n). Za 10¹⁸ je to i dalje milijarda deljenja. Oblik je izmeren uz ostale, a sledeća rešenja isto razmišljanje primene na <b>svaku</b> dužinu, a ne samo na tri.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, gde je n vrednost broja, a ne broj njegovih cifara. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("parse", "parse")} čita tekst u <code>u64</code>; tip kaže oznaka <code>let n: u64</code>.</li>
        <li><code>only_ones</code> je zatvorenje, pa vidi n i ne mora da ga dobije kao argument.</li></ul>`],
    ],
  };

  /** Dužine koje se crtaju: sve kad ih je malo, inače prve i poslednje. */
  const visible = (count, most) => { const out = []; for (let i = 0; i < count; i++) { if (count > most && i >= 3 && i < count - (most - 3)) { if (i === 3) out.push(-1); continue; } out.push(i); } return out; };

  // ---------- 2. binarna pretraga ----------
  const search = {
    id: "polovljenje", tab: "2. Binarna pretraga", name: "Pretraga osnove", file: "binary_search", technique: ["Binary search on the answer", "Geometric series"], title: "Za svaku dužinu nađi osnovu polovljenjem", height: 400,
    time: "O(log² n)", space: "O(1)",
    lead: "Dužina zapisa se zada, od najduže ka kraćim. Za tu dužinu veća osnova daje veći broj, pa se osnova traži polovljenjem.",
    pro: "Samo celi brojevi; radi i kad se zbir ne može obrnuti formulom", con: "Za svaku dužinu ide cela pretraga, a svaki korak ponovo računa zbir",
    why: [["Prednost", "Ne oslanja se na tačnost decimalnog računa."], ["Zamka", "Probna osnova može da da ogroman zbir, pa množenje mora da se zaustavi na granici tipa."]],
    frames({ n: text }) {
      const n = BigInt(text), bits = ilog2(n) + 1, f = [], rows = [], { k, power: hit } = solve(n), lens = [];
      for (let p = bits - 1; p >= Math.max(2, hit); p--) lens.push(p);
      const snap = (o) => f.push({ rows: [...rows], ...o });
      const HALF = "let middle = (low + high) / 2;", TEST = "if ones(middle, power) <= n {";
      snap({ hl: ["let bits = n.ilog2() + 1;"], say: `U osnovi 2 broj n ima ${bits} ${plural(bits, "cifru", "cifre", "cifara")}, i ni u jednoj osnovi nema više. ${lens.length ? `Prvo se zato pita za zapis od ${bits} jedinica.` : "Od tri jedinice i više nema šta da se proba."}` });
      const show = visible(lens.length, 9);
      show.forEach((i) => {
        if (i < 0) { rows.push({ id: "skip", cells: ["…", "…", "…", "ne"] }); snap({ hl: ["for power in (2..bits).rev() {"], say: `Isto se ponovi za još ${lens.length - 9} ${plural(lens.length - 9, "dužinu", "dužine", "dužina")}, bez pogotka. Animacija ih preskače.` }); return; }
        const power = lens[i], detail = i === 0 || i === lens.length - 1; let low = 1n, high = 1n << BigInt(Math.ceil(bits / power)), c = 0;
        if (detail) snap({ power, low, high, hl: ["let (mut low, mut high) = (1, 1_u64 << bits.div_ceil(power));"], say: `Dužina ${power + 1}. ${i === 0 ? `Osnova 1 je sigurno premala, a ${num(high)} sigurno prevelika: već njen stepen ${power} prelazi n.` : `Sada je gornja granica ${num(high)}, jer kraći zapis traži veću osnovu.`}` });
        while (high - low > 1n) {
          const mid = (low + high) / 2n, sum = ones(mid, power), fits = sum <= n; c++;
          // duga pretraga: vide se prvih pet i poslednja četiri koraka
          const steps = Math.ceil(bits / power), hide = steps > 12 && c > 5 && c <= steps - 4;
          if (detail && hide && c === 6) snap({ power, low, high, hl: [HALF], say: `Isto se ponovi još ${steps - 9} puta, i svaki put otpadne polovina. Animacija preskače na osnove od ${num(low)} nadalje.`, skip: true });
          if (detail && !hide) snap({ power, low, high, mid, sum, hl: [HALF, TEST], say: `Osnova ${num(mid)}: ${onesText(power + 1)} ${plural(power + 1, "vredi", "vrede", "vredi")} ${sum > U64 ? "više nego što staje u 64 bita, pa zbir stane na najvećoj vrednosti. To je sigurno više od n" : `${num(sum)}, ${sum === n ? "tačno n" : fits ? "manje od n" : "više od n"}`}. ${fits ? "Ostaje kao donja granica." : "Postaje gornja granica."}` });
          if (fits) low = mid; else high = mid;
        }
        const sum = ones(low, power), ok = low > 1n && sum === n;
        rows.push({ id: power, cells: [String(power + 1), num(low), num(sum), ok ? "= n" : "ne"], ok });
        snap({ hl: ["if low > 1 && ones(low, power) == n {"], say: ok ? `Dužina ${power + 1}: najveća osnova koja ne prelazi n je ${num(low)}, i njen zbir je <b>tačno n</b>.` : low === 1n ? `Dužina ${power + 1}: i osnova 2 je prevelika. Ostala je samo 1, a ona nije dozvoljena.` : `Dužina ${power + 1}: najveća osnova koja ne prelazi n je ${num(low)}, a njen zbir je ${num(sum)}. Sledeća već prelazi, pa za ovu dužinu dobre osnove nema.` });
      });
      snap({ done: true, answer: String(k), hl: hit > 1 ? ["return low.to_string();"] : ["(n - 1).to_string()"], say: hit > 1 ? `Odgovor je <b>${num(k)}</b>. Kraće dužine se ne gledaju, jer bi dale samo veću osnovu.` : `Nijedna dužina od tri naviše ne odgovara, pa ostaju dve jedinice: osnova n − 1 = <b>${num(k)}</b>.` });
      return f;
    },
    draw(f, { n: text }) {
      const m = [goal(BigInt(text))], on = f.low != null, v = (x) => (x == null ? "" : num(x));
      m.push(...box("lo", 20, 72, 130, "low", v(f.low), on ? "active" : "ghost"), ...box("mi", 160, 72, 130, "middle", v(f.mid), f.mid == null ? "ghost" : "compare"), ...box("hi", 300, 72, 130, "high", v(f.high), on ? "active" : "ghost"));
      m.push(...box("su", 440, 72, 300, on ? `zbir ${f.power + 1} stepena osnove middle` : "zbir", f.sum == null ? "" : f.sum > U64 ? "u64::MAX" : num(f.sum), f.sum == null ? "ghost" : f.sum <= BigInt(text) ? "found" : "compare"));
      const now = f.rows.length - 1;
      m.push(...table(146, [["jedinica", 40, 100], ["najveća koja ne prelazi", 148, 200], ["njen zbir", 356, 250], ["pogodak", 614, 106]], f.rows.map((r, i) => ({ ...r, state: r.ok ? "found" : i === now && !on && !f.done ? "compare" : "seen" })), 6));
      if (f.done) m.push(center("a", 390, `odgovor: ${num(BigInt(f.answer))}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Zapis od m + 1 jedinica u osnovi k vredi 1 + k + … + kᵐ. Kad je m zadato, taj zbir raste sa k. Niz odgovora na pitanje „da li je zbir najviše n“ je zato „da, da, …, ne, ne“, i traži se poslednje „da“. To je ${concept("pretraga-po-odgovoru", "binarna pretraga po odgovoru")}.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog koraka važi: osnova ${code("low")} ne prelazi n, a ${code("high")} prelazi. Na kraju su susedne. Ako ${code("low")} ne pogađa n tačno, manje osnove su ispod, a veće iznad, pa za tu dužinu nema nijedne.</p>`],
      ["Gornja granica", `
        <p>Neka n ima b binarnih cifara, dakle n &lt; 2ᵇ. Ako je k = 2ʳ i r · m ≥ b, onda je već kᵐ veće od n. Najmanje takvo r je b / m zaokruženo naviše. Za dugačke zapise je to 2 ili 3, pa se odmah kreće od osnova do 4 ili 8, a ne od 10¹⁸.</p>`],
      ["Prelivanje", `
        <p>Granica je gruba, pa probna osnova može da da zbir mnogo veći od n. Za n blizu 10¹⁸ i tri jedinice je prva proba 2²⁹, i to staje, ali za duže zapise ume da pređe 2⁶⁴. ${concept("saturating-mul", "saturating_mul")} tada ostane na najvećoj vrednosti tipa. Ona je veća od svakog n, pa je odgovor na pitanje i dalje tačan. Obično množenje bi dalo ostatak, koji može da ispadne i manji od n.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log² n)</b>. Za dužinu m + 1 ima oko b / m koraka, a svaki ima m množenja, dakle po dužini oko b množenja. Dužina je najviše b − 2. Bez dobre gornje granice bi bilo O(log³ n). <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(2..bits).rev()</code> ide od najduže dužine; kad je n = 3, opseg je prazan.</li>
        <li><code>1_u64 &lt;&lt; …</code>: tip mora da se napiše, jer bi obično <code>1</code> bilo <code>i32</code>, a pomeranje ide i do 30 mesta.</li>
        <li>${concept("fold", "fold")} dopisuje po jednu jedinicu: ${code("sum * base + 1")}. Stepeni se ne računaju posebno.</li></ul>`],
    ],
  };

  // ---------- 3. koren ----------
  const dec = (v) => v.toLocaleString("sr-Latn", { minimumFractionDigits: 5, maximumFractionDigits: 5 });
  const root = {
    id: "koren", tab: "3. Koren", name: "Koren i jedna provera", file: "root", best: true, technique: ["Geometric series"], title: "Za svaku dužinu samo jedan kandidat", height: 400,
    time: "O(log² n)", space: "O(1)",
    lead: "Kad je zapis od m + 1 jedinica jednak n, osnova je ceo deo m-tog korena iz n. Zato za svaku dužinu postoji samo jedan kandidat, i on se proveri celim brojevima.",
    pro: "Jedan koren i jedno sabiranje po dužini; od 100 naviše najbrže za slučajan broj", con: "Tačnost se oslanja na dokaz da koren nije blizu celog broja",
    why: [["Zašto je izabrano", "Ista složenost kao pretraga osnove, a mnogo manje posla po dužini."], ["Ključ", "Decimalni račun samo predloži osnovu, a odluku donose celi brojevi."]],
    frames({ n: text }) {
      const n = BigInt(text), all = tries(n), f = [], rows = [], { k, power: hit } = solve(n);
      const snap = (o) => f.push({ rows: [...rows], ...o });
      snap({ hl: ["let log = (n as f64).ln();"], say: `Logaritam broja se izračuna jednom. Koren bilo kog stepena se onda dobija deljenjem i jednim ${code("exp")}. ${all.length ? `Najduži mogući zapis ima ${onesText(all[0].power + 1)}, koliko i binarni zapis broja n.` : "Za ovo n nema zapisa od tri cifre, pa petlja neće ni početi."}` });
      let told = false, toldTwo = false;
      visible(all.length, 11).forEach((i) => {
        if (i < 0) { rows.push({ id: "skip", cells: ["…", "…", "…", "…", "…"] }); snap({ hl: ["for power in (2..=n.ilog2()).rev() {"], say: `Isto se ponovi za još ${all.length - 11} ${plural(all.length - 11, "dužinu", "dužine", "dužina")}, bez pogotka. Animacija ih preskače.` }); return; }
        const { power, root: r, k: b, sum } = all[i], ok = sum === n, exact = (b + 1n) ** BigInt(power) <= n;
        rows.push({ id: power, cells: [String(power + 1), dec(r), num(b), num(sum), against(sum, n)], ok });
        const why = exact ? `Pravi koren je ceo broj ${num(b + 1n)}, a račun je dao za mrvicu manje, pa je odsečen na ${num(b)}. Ne smeta: kad je koren ceo broj, zapis od ${onesText(power + 1)} ionako ne postoji ni u jednoj osnovi.` : ok ? "To je <b>tačno n</b>." : sum > n ? `To je više od n${told ? "" : ", a osnova manja od ove bi dala premalo"}, pa ova dužina otpada.` : `To je manje od n${told ? "" : ", a već sledeća osnova bi dala više od n"}, pa ova dužina otpada.`;
        snap({ hl: ok ? ["let ones = (0..power).fold(1, |sum, _| sum * base + 1);", "if ones == n {"] : ["let base = (log / f64::from(power)).exp() as u64;", "let ones = (0..power).fold(1, |sum, _| sum * base + 1);"], say: `${onesText(power + 1)[0].toUpperCase()}${onesText(power + 1).slice(1)}: koren stepena ${power} je oko ${dec(r)}, pa je jedini kandidat ${num(b)}. Zbir je ${num(sum)}. ${why}${b === 2n && !ok && !toldTwo && i ? " Osnova je opet 2, a kraći zapis u istoj osnovi vredi manje." : ""}` });
        if (!exact && !ok) told = true;
        if (b === 2n && i) toldTwo = true;
      });
      snap({ done: true, answer: String(k), hl: hit > 1 ? ["return base.to_string();"] : ["(n - 1).to_string()"], say: hit > 1 ? `Odgovor je <b>${num(k)}</b>. ${all.length === 1 ? "Pogođena je već najduža dužina, pa manja osnova ne može da postoji." : `${plural(all.length, "Probana je", "Probane su", "Probano je")} ${all.length} ${plural(all.length, "dužina", "dužine", "dužina")}, a za svaku po jedna osnova. Kraće bi dale samo veću.`}` : `Nijedna dužina od tri naviše ne odgovara, pa je odgovor n − 1 = <b>${num(k)}</b>.` });
      return f;
    },
    draw(f, { n: text }) {
      const now = f.rows.length - 1, m = [goal(BigInt(text)), ...table(66, [["jedinica", 20, 80], ["koren", 106, 170], ["ceo deo", 282, 150], ["zbir u toj osnovi", 438, 220], ["prema n", 664, 76]], f.rows.map((r, i) => ({ ...r, state: r.ok ? "found" : i === now && !f.done ? "compare" : "seen" })), 8)];
      if (f.done) m.push(center("a", 388, `odgovor: ${num(BigInt(f.answer))}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>U zbiru 1 + k + … + kᵐ glavninu nosi poslednji član. Ako je zbir jednak n, onda je kᵐ blizu n, pa je k blizu m-tog korena iz n. Pretraga nije potrebna, ako se zna <b>koliko</b> blizu.</p>`],
      ["Dokaz da je kandidat samo jedan", `
        <p>Neka je n = 1 + k + … + kᵐ, za m od 2 naviše.</p>
        <ul><li><b>kᵐ &lt; n</b>, jer zbir sadrži kᵐ i još nešto pozitivno.</li>
        <li><b>n &lt; (k + 1)ᵐ</b>. Kad se (k + 1)ᵐ razvije, svaki stepen 1, k, k², …, kᵐ se pojavi bar jednom, a k se pojavi m puta. Dakle to je više od zbira.</li></ul>
        <p>Zato je m-ti koren iz n strogo između k i k + 1, i njegov ceo deo je k. Obrnuto: ako osnova ceo deo korena ne pogodi n, za tu dužinu ne pogađa nijedna. Isto je zapisano i na stranici ${concept("geometrijski-zbir", "Geometric series")}.</p>`],
      ["Greška tipa f64", `
        <p>${concept("f64", "f64")} pamti oko 16 cifara, pa koren može malo da promaši. Opasno je samo kad je pravi koren skoro ceo broj: tada ceo deo bude za jedan pogrešan. To se zaista dešava. Drugi koren iz 64, izračunat ovako, ispadne 7,999999999999998, i ceo deo je 7.</p>
        <p>Ovde to ne može da pokvari odgovor. Kad dobra osnova k postoji, koren je od k veći bar za oko 0,024, a od k + 1 manji bar za 0,35. Najmanje rastojanje ima najduži zapis, ${onesText(59)} u osnovi 2: pedeset osmi koren je oko 2,02405. Greška računa je ispod jednog stohiljaditog dela i za osnove blizu milijarde. Dakle, kad je važno, ceo deo je tačan. Kad je pogrešan, dobra osnova za tu dužinu ne postoji, i provera celim brojevima je svejedno odbaci.</p>
        <p>To važi za <b>istu</b> dužinu. Potpun stepen sme da ima dobru osnovu, samo uz drugi broj jedinica: 121 je 11², a u osnovi 3 je ${code("11111")}. Koren stepena 2 je tu ceo broj i ne daje ništa, a koren stepena 4 je oko 3,32 i daje 3.</p>
        <p>Testovi to potvrđuju na svim zapisima od bar četiri jedinice do 10¹⁸, i na 200.000 zapisa od tri.</p>`],
      ["Kako se koren popravlja kad je to potrebno", `
        <p>U drugim zadacima ovakve sigurnosti nema. Uobičajena popravka je da se posle računa uporede i susedi: dok je (k + 1)ᵐ ≤ x, povećaj k, a dok je kᵐ &gt; x, smanji ga, sve celim brojevima. Tada je decimalni račun samo dobar početak. Drugi put je celobrojna ${concept("njutnova-metoda", "Njutnova metoda")}, koja decimalne brojeve i ne koristi.</p>`],
      ["Prekoračenje", `
        <p>Kandidat je ceo deo korena, pa je kᵐ ≤ n. Svi manji stepeni zajedno su manji od kᵐ. Ceo zbir je zato ispod 2n, najviše 2 · 10¹⁸, a <code>u64</code> prima do 1,8 · 10¹⁹. Obično množenje je dovoljno, bez <code>u128</code> i bez provera. Kod pretrage osnove to ne važi, jer se tamo probaju i prevelike osnove.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log² n)</b>: do log₂ n dužina, a zbir za svaku ima do log₂ n množenja. Za 10¹⁸ je to 58 korena i 1.769 množenja. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("n as f64")} zaokruži n na najbliži mogući broj. <code>f64::from</code> za <code>u64</code> ne postoji, baš zato što nije uvek tačno.</li>
        <li>Koren stepena m je ${code("exp(ln(n) / m)")}. Logaritam je isti za sve dužine, pa je ovo brže od <code>powf</code> u svakom krugu; razlika je u poređenju.</li>
        <li>${concept("leading-zeros-i-ilog2", "ilog2")} je ceo deo logaritma, iz broja vodećih nula, bez decimalnog računa.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 483, title: "Smallest Good Base", difficulty: "Teško", url: "https://leetcode.com/problems/smallest-good-base/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: zapis od samih jedinica u nekoj osnovi se ne traži u stvarnim programima; geometrijski zbir i zaokruživanje korena su na stranicama pojmova",
      summary: "Najmanja osnova u kojoj su sve cifre broja n jedinice, za n do 10¹⁸.",
      topics: ["Binary search", "Math"],
      techniques: ["Binary search on the answer", "Brute force", "Geometric series"],
      structures: ["String"],
      rust: ["Bit shifts", "f64", "fold", "leading_zeros and ilog2", "parse", "rev", "saturating_mul"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 22 }],
      presets: [
        { label: "LeetCode 2: osnova 8", values: { n: "4681" } },
        { label: "LeetCode 1", values: { n: "13" } },
        { label: "LeetCode 3: najveći dozvoljen", values: { n: "1000000000000000000" } },
        { label: "Dve dobre osnove, 2 i 5", values: { n: "31" } },
        { label: "Najmanji dozvoljen", values: { n: "3" } },
        { label: "Potpun stepen: koren se zaokruži", values: { n: "64" } },
        { label: "Potpun stepen sa dobrom osnovom", values: { n: "121" } },
        { label: "Najduži zapis: 59 jedinica", values: { n: "576460752303423487" } },
        { label: "Tri jedinice, osnova blizu milijarde", values: { n: "999999999000000001" } },
      ],
      parse(v) {
        const t = v.n.replace(/[\s._"']/g, "");
        if (!/^\d{1,19}$/.test(t) || BigInt(t) < 3n || BigInt(t) > LIMIT) throw new Error("n: ceo broj od 3 do 10¹⁸.");
        return { n: String(BigInt(t)) };
      },
      random(rnd) {
        const kind = rnd();
        if (kind < 0.35) return { n: String(3 + Math.floor(rnd() * 600)) };
        if (kind < 0.75) {
          // same jedinice u nekoj osnovi, ili jedan pored toga
          const power = 2 + Math.floor(rnd() * 12), top = Math.floor((9e17) ** (1 / power)) - 1, k = BigInt(2 + Math.floor(rnd() * Math.min(top - 1, rnd() < 0.5 ? 12 : top - 1))), d = rnd() < 0.7 ? 0n : 1n;
          return { n: String(ones(k, power) + d) };
        }
        return { n: String(3n + BigInt(Math.floor(rnd() * 1e9)) * BigInt(Math.floor(rnd() * 9e8))) };
      },
      /** Nezavisno od scena: osnova je dobra, a za svaki duži zapis polovljenje ne nalazi nijednu. */
      valid({ n: text }, answer) {
        const n = BigInt(text), k = BigInt(answer), bits = n.toString(2).length;
        const value = (b, digits) => { let s = 0n; for (let i = 0; i < digits && s <= n; i++) s = s * b + 1n; return s; };
        let length = 0; for (let d = 2; d <= bits; d++) if (value(k, d) === n) length = d;
        if (k < 2n || !length) return false;
        for (let d = bits; d > length; d--) { let lo = 1n, hi = 1n << BigInt(Math.ceil(bits / (d - 1))); while (hi - lo > 1n) { const m = (lo + hi) / 2n; if (value(m, d) <= n) lo = m; else hi = m; } if (lo > 1n && value(lo, d) === n) return false; }
        return true;
      },
    },
    scenes: [task, every, search, root],
    compare: {
      nLabel: "vrednost broja n", race: [100, 1000, 10000, 1000000],
      layouts: [["random", "slučajan broj"], ["repunit", "same jedinice, bar tri"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Ovde n nije dužina ulaza, nego vrednost broja. „Slučajan“ je broj od n / 2 do n, i odgovor je skoro uvek n − 1. „Same jedinice“ je broj koji ima dobru osnovu sa bar tri jedinice, najviše n; dužina zapisa je slučajna. Svaka osnova redom je merena samo do milion.",
      verdictTitle: "Izabrano: koren i jedna provera",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const g = bench.random.at(-1), h = bench.repunit.at(-1), m = at("random", 1e6), b = at("random", 1e9), names = { every_base: "svaka osnova", binary_search: "pretraga osnove" }, kinds = { random: "slučajan", repunit: "same jedinice" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((q) => r[q] != null && r[q] < r.root * 0.97).map((q) => `${names[q]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[q])} prema ${t(r.root)}`)));
        return `<p>Najbolja složenost, i najmanje posla po dužini. Za slučajan broj do 10¹⁸ treba ${t(g.root)}, a za broj sa dobrom osnovom ${t(h.root)}.</p>
        <ul><li><b>Zašto ne svaka osnova:</b> za slučajan broj do milion traje ${t(m.every_base)}, prema ${t(m.root)}. Vreme raste koliko i sam broj, pa za 10¹⁸ ne završava. Sa prekidom kod korena iz n je za milion ${t(m.sqrt_cut)}, a za milijardu ${t(b.sqrt_cut)}.</li>
        <li><b>Zašto ne pretraga osnove:</b> ista složenost, a do 10¹⁸ je ${x(g.binary_search, g.root)} puta sporija za slučajan broj i ${x(h.binary_search, h.root)} puta za broj sa dobrom osnovom.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini."}</li>
        <li><b>Drugi načini da se dobije koren:</b> ${code("powf")} za svaku dužinu traje ${t(g.powf)}, a celobrojna Njutnova metoda ${t(g.integer_root)}, za slučajan broj do 10¹⁸.</li></ul>`;
      },
      article: [
        ["Od osnova do dužina", `
          <table><thead><tr><th>rešenje</th><th>šta se nabraja</th><th>koliko toga za 10¹⁸</th><th>posao po jednom</th></tr></thead><tbody>
          <tr><td>svaka osnova</td><td>osnove</td><td>do 10¹⁸</td><td>uglavnom jedno deljenje</td></tr>
          <tr><td>pretraga osnove</td><td>dužine zapisa</td><td>58</td><td>polovljenje, i zbir u svakom koraku</td></tr>
          <tr><td>koren</td><td>dužine zapisa</td><td>58</td><td>jedan koren i jedan zbir</td></tr></tbody></table>
          <p>Veliki skok je prvi: umesto osnova se nabrajaju dužine. Drugi samo zameni pretragu dokazom da je kandidat jedan.</p>`],
        ["Kada je pretraga ipak bolja", `
          <p>Kad zbir nema lepu inverznu funkciju. Da su cifre morale da budu, na primer, naizmenično 1 i 2, i dalje bi rastao sa osnovom, pa bi polovljenje radilo bez izmene. Dokaz o korenu bi morao da se izvodi ponovo.</p>
          <p>Isto važi i za brojeve šire od 64 bita: ${code("f64")} tada više nema dovoljno cifara za velike osnove.</p>`],
        ["Koliko brojeva ima dobru osnovu", `
          <p>Skoro nijedan. Brojeva od bar tri jedinice do n ima otprilike koliko je koren iz n, jer najviše njih ima baš tri. Zato za slučajan broj sva rešenja prođu sve dužine i vrate n − 1. Poznata su samo dva broja koja su od samih jedinica, bar tri, u <b>dve</b> osnove: 31 i 8.191. Pretpostavlja se da drugih nema, ali to nije dokazano.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prekid kod korena iz n</b> u prvom rešenju. Izmeren je, i opisan uz njega. To je ista ideja kao treće rešenje, primenjena samo na najkraći zapis.</li>
          <li><b>Delioci broja n − 1.</b> Osnova mora da deli n − 1, pa je dovoljno probati delioce. Njih treba prvo naći, a to je za 10¹⁸ opet do milijardu deljenja.</li>
          <li><b>Koren celim brojevima.</b> Isto rešenje bez ${code("f64")}. Izmereno je, i od 100 naviše je sporije, jer svaki Njutnov korak ima niz deljenja.</li></ul>`],
      ],
    },
  });
})();
