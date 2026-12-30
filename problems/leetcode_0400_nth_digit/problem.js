// Nth Digit: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const dots = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ".");
  const digitsWord = (n) => `${dots(n)} ${plural(n, "cifra", "cifre", "cifara")}`;
  const digitsAcc = (n) => (n === 1 ? "jednu cifru" : digitsWord(n));
  const never = (told, key, t) => (told[key] ? "" : ((told[key] = true), t));
  const MAX_N = 2147483647;

  // ---------- račun ----------
  /** Koliko cifara imaju brojevi od 1 do x zajedno. */
  const upTo = (x) => { let total = 0; for (let p = 1; p <= x; p *= 10) total += x - p + 1; return total; };
  /** Broj u kom je n-ta cifra, i koja je po redu u njemu, od nule. */
  function find(n) {
    let left = n, first = 1, length = 1;
    while (left > 9 * first * length) { left -= 9 * first * length; first *= 10; length++; }
    const number = first + Math.floor((left - 1) / length), at = (left - 1) % length;
    return { left, first, length, number, at, digit: Number(String(number)[at]) };
  }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 16, ...o });
  const CW = 26;
  /**
   * Brojevi od `from` nadalje, cifra po cifra, dokle ima mesta; između brojeva je mali razmak, da se vide.
   * look(broj, i) daje stanje cifre, a ispod cifre broja `mark` stoji redni broj cifre u celom nizu.
   */
  function strip(from, y, look, under = () => "", last = Infinity) {
    const out = []; let x = 16;
    for (let v = from; v <= last; v++) {
      const t = String(v);
      if (x + t.length * CW > 744) break;
      [...t].forEach((c, i) => out.push(mark.cell(`s${v}.${i}`, x + i * CW, y, CW - 2, 34, c, { size: 16, state: look(v, i), sub: under(v, i) })));
      x += t.length * CW + 9;
    }
    return out;
  }
  /** Koliko brojeva dužine kao x staje u jedan red. */
  const fits = (x) => Math.floor(728 / (String(x).length * CW + 9));
  /** Od kog broja da počne red, da x bude otprilike u sredini. */
  const around = (x) => Math.max(1, x - Math.floor(fits(x) / 2));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Cifra po rednom broju, a ne broj", height: 250,
    lead: "Zamisli brojeve 1, 2, 3, … napisane jedan za drugim, bez razmaka: 123456789101112… Koja je cifra na mestu n, brojeći od 1?",
    frames({ n }) {
      const g = find(n), f = [];
      f.push({ from: 1, say: "Početak niza. Mali razmaci na slici samo pokazuju gde se koji broj završava; u nizu ih nema." });
      f.push({ from: 1, count: true, say: "Ispod cifara su njihovi redni brojevi. Do devete cifre se redni broj i sam broj poklapaju." });
      f.push({ from: 1, count: true, ten: true, say: "Tu prestaje. Broj 10 zauzima <b>dva</b> mesta: na desetom je jedinica, a na jedanaestom nula. Od sada cifra i broj više ne idu zajedno." });
      f.push({ from: around(g.number), at: g, count: true, say: `Cifra broj ${n} je u broju <b>${g.number}</b>. Do njega se ne stiže pisanjem svega ispred, nego brojanjem.` });
      f.push({ from: around(g.number), at: g, count: true, done: true, answer: g.digit, say: `Odgovor je <b>${g.digit}</b>: ${g.length === 1 ? "to je sam broj" : `${g.at + 1}. cifra broja ${g.number}`}.` });
      return f;
    },
    draw(f, { n }) {
      const g = f.at, base = (v) => upTo(v - 1);
      const under = (v, i) => {
        if (!f.count) return "";
        const place = base(v) + i + 1;
        return f.from === 1 && !g ? (place < 100 ? String(place) : "") : v === g.number && i === g.at && String(place).length <= 4 ? String(place) : "";
      };
      return [center("t", 40, f.done ? `${dots(n)}. cifra je ${f.answer}` : g ? `${dots(n)}. cifra je u broju ${g.number}` : f.ten ? "10. cifra je 1, a 11. je 0" : "1 2 3 4 5 6 7 8 9 10 11 12 …"),
        ...strip(f.from, 90, (v, i) => (g ? (v === g.number ? (i === g.at ? "found" : "active") : "idle") : f.ten && v === 10 ? "active" : "idle"), under),
        ...(f.count ? [label("u", 16, 180, g ? "istaknut je ceo broj, a u njemu tražena cifra" : "ispod: redni broj cifre")] : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Svi prirodni brojevi se napišu redom, spojeno, i dobije se beskonačan niz cifara. Za dato n vrati cifru na n-tom mestu.</p>
        <pre>n = 3   ->  3
n = 11  ->  0     to je druga cifra broja 10</pre>
        <p>n je od 1 do 2.147.483.647. Toliko cifara bi kao tekst zauzelo oko dva gigabajta.</p>`],
      ["Ključno zapažanje", `
        <p>Dužina broja se retko menja. Od 1 do 9 svi imaju jednu cifru, od 10 do 99 po dve, od 100 do 999 po tri. U takvoj <b>grupi</b> je mesto svakog broja obično množenje.</p>
        <table><thead><tr><th>brojevi</th><th>koliko ih je</th><th>cifara u grupi</th><th>poslednje mesto grupe</th></tr></thead><tbody>
        <tr><td>1–9</td><td>9</td><td>9</td><td>9</td></tr>
        <tr><td>10–99</td><td>90</td><td>180</td><td>189</td></tr>
        <tr><td>100–999</td><td>900</td><td>2.700</td><td>2.889</td></tr>
        <tr><td>1.000–9.999</td><td>9.000</td><td>36.000</td><td>38.889</td></tr></tbody></table>`],
      ["Zamka: granice grupa", `<p>Najčešća greška je za jedan. Za n = 9 odgovor je 9, a za n = 10 je 1. Za n = 189 je 9, poslednja cifra broja 99, a za n = 190 je 1, prva cifra broja 100. Ova četiri ulaza su među primerima, i vredi ih proveriti pre svih ostalih.</p>`],
      ["Zamka: 32 bita nisu dovoljna", `<p>Grupa od devet cifara ima 900.000.000 · 9 = 8.100.000.000 cifara. To ne staje ni u ${code("i32")} ni u ${code("u32")}, iako n staje. Prekoračenje se javlja tek kad je n veće od 788.888.889, jer se tek tada stiže do te grupe. Mali primeri ga zato ne otkriju.</p>`],
      ["Najveći ulaz", `<p>Za n = 2.147.483.647 tražena cifra je prva u broju 250.954.973, dakle 2. Račun: posle svih grupa do osam cifara ostaje 1.358.594.758 cifara, a to je 150.954.973 cela broja po devet i još jedna cifra.</p>`],
    ],
  };

  // ---------- 1. redom ----------
  const write = {
    id: "redom", tab: "1. Redom", name: "Pisanje redom", file: "write_digits", technique: ["Brute force", "Simulation"], title: "Broj po broj, i oduzimaj njegovu dužinu", height: 230,
    time: "O(n)", space: "O(1)",
    lead: "Ide se od broja 1. Od n se oduzima dužina svakog broja, kao da je napisan. Kad je ono što je ostalo <b>najviše</b> dužina trenutnog, tražena cifra je u njemu.",
    pro: "Nema grupa ni formula, pa nema ni greške na granici", con: "Za najveće n prolazi kroz četvrt milijarde brojeva",
    why: [["Prednost", "Direktno prati opis, i dobra je provera za druga dva."], ["Mana", "Svi brojevi iste dužine rade isto oduzimanje, jedno po jedno."]],
    frames({ n }) {
      const g = find(n), f = [], told = {}, stops = new Set([1, 2, 3]);
      for (let p = 10; p <= g.number; p *= 10) [p - 1, p, p + 1].forEach((v) => stops.add(v));
      [g.number - 1, g.number].forEach((v) => stops.add(v));
      const list = [...stops].filter((v) => v >= 1 && v <= g.number).sort((a, b) => a - b);
      f.push({ v: 1, left: n, hl: ["let mut left = n as u32;", "let mut number = 1_u32;"], say: `Traži se cifra na mestu ${dots(n)}, i kreće se od broja 1.` });
      list.forEach((v, k) => {
        const left = n - upTo(v - 1), length = String(v).length, jump = k && v > list[k - 1] + 1;
        const before = jump ? `Brojevi od ${dots(list[k - 1] + 1)} do ${dots(v - 1)} rade isto, pa su na slici preskočeni. Program ih <b>ne preskače</b>. ` : "";
        if (v === g.number) f.push({ v, left, hit: true, hl: ["if left <= length {"], say: `${before}Preostalo je ${left}, a broj ${v} ima ${digitsAcc(length)}. ${left} nije veće od ${length}, pa je tražena cifra ovde.` });
        else f.push({ v, left: left - length, hl: ["left -= length;", "number += 1;"], say: `${before}Broj ${v} ima ${digitsAcc(length)}, ostaje ${dots(left - length)}.${v === 10 ? " Od desetke se oduzima po dva." : ""}${never(told, "w", " Cifre se ne pišu nigde, dovoljno je znati koliko ih je.")}` });
      });
      f.push({ v: g.number, left: g.left - g.length * (g.number - g.first), hit: true, done: true, answer: g.digit, hl: ["return (number / 10_u32.pow(length - left) % 10) as i32;"], say: `To je ${g.at + 1}. cifra broja ${g.number}: <b>${g.digit}</b>. ${g.length - g.at - 1 ? `Iza nje ${plural(g.length - g.at - 1, "je", "su", "je")} još ${g.length - g.at - 1}, i toliko cifara skida deljenje.` : "Iza nje nema ničega, pa se ne deli."} Pređeno je ${dots(g.number)} ${plural(g.number, "broj", "broja", "brojeva")}.` });
      return f;
    },
    draw(f, { n }) {
      const g = find(n);
      return [center("t", 36, f.done ? `odgovor: ${f.answer}` : `broj ${dots(f.v)}, preostalo cifara: ${dots(f.left)}`), ...strip(around(f.v), 76, (v, i) => (v === f.v ? (f.done && i === g.at ? "found" : f.hit ? "compare" : "active") : v < f.v ? "seen" : "idle")),
        label("l", 16, 150, `left = ${f.left}`), label("l2", 16, 176, `dužina broja ${f.v}: ${String(f.v).length}`)];
    },
    article: [
      ["Ideja", `<p>Umesto da se cifre zaista pišu i čuvaju, dovoljno je da se zna koliko ih je napisano. Zato memorija ne raste sa n. To je ${concept("simulacija", "simulacija")} opisa iz zadatka.</p>`],
      ["Zašto je tačno", `<p>Na početku svakog kruga ${code("left")} kaže koja je tražena cifra po redu, brojeći od prve cifre trenutnog broja. Ako je najviše ${code("length")}, ona je u tom broju. Inače je posle njega, i redni broj joj se smanji za njegovu dužinu.</p>`],
      ["Koliko je to brojeva", `<p>Za najveće n petlja prođe kroz 250.954.973 broja. Vreme raste skoro kao n, podeljeno sa dužinom brojeva, a to je najviše devet. Zato je O(n).</p>`],
      ["Šta se radi uzalud", `<p>Od 100.000.000 nadalje svaki krug oduzima isto, 9, više od sto miliona puta. Mnogo jednakih oduzimanja je jedno deljenje, i to je sledeće rešenje.</p>`],
      ["Složenost", `<p><b>Vreme, O(n). Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `<ul><li>${concept("leading-zeros-i-ilog2", "ilog10")} vraća broj cifara umanjen za jedan. Za nulu prekida program, ali se kreće od 1.</li><li>Cifra se uzima bez teksta: deljenje stepenom desetke skida cifre iza nje, a ${code("% 10")} ostavlja poslednju. To je ${concept("cifra-po-cifra", "rad cifru po cifru")}.</li></ul>`],
    ],
  };

  // ---------- 2. grupe ----------
  const ROWS = 5;
  const groups = {
    id: "grupe", tab: "2. Preskakanje grupa", name: "Preskakanje grupa", file: "digit_groups", best: true, technique: ["Digit by digit"], title: "Cela grupa jednim oduzimanjem, a ostatak jednim deljenjem", height: 340,
    time: "O(log n)", space: "O(1)",
    lead: "Brojevi sa istim brojem cifara čine grupu, i njena veličina se zna unapred: 9, 180, 2.700, … Grupe koje su cele ispred n se <b>preskoče</b>. U grupi gde je n, broj i cifru u njemu daje jedno deljenje sa ostatkom.",
    pro: "Najviše osam oduzimanja i dva deljenja sa ostatkom za bilo koje n", con: "Lako se pogreši za jedan, i na granici grupe i u deljenju",
    why: [["Zašto je izabrano", "Najmanje koraka: petlja ide po dužinama brojeva, a njih je najviše devet."], ["Na šta paziti", "Pre deljenja se oduzme 1, a veličina grupe se računa u i64."]],
    frames({ n }) {
      const g = find(n), f = [], told = {}; let left = n, first = 1, length = 1;
      f.push({ rows: 0, left, hl: ["let mut left = i64::from(n);"], say: `Traži se ${dots(n)}. cifra, brojeći od početka grupe jednocifrenih brojeva.` });
      while (left > 9 * first * length) {
        const size = 9 * first * length;
        left -= size;
        f.push({ rows: length, left, hl: ["left -= 9 * first * length;", "first *= 10;", "length += 1;"], say: `Brojevi sa ${length} ${plural(length, "cifrom", "cifre", "cifara")}: ima ih ${dots(9 * first)}, i zauzimaju ${digitsWord(size)}. Tražena je posle njih, pa se cela grupa <b>preskoči</b>, i ostaje ${dots(left)}.${size > MAX_N ? " Ovaj proizvod ne staje u 32 bita." : ""}` });
        first *= 10; length++;
      }
      const size = 9 * first * length;
      f.push({ rows: length, left, stop: true, hl: ["while left > 9 * first * length {"], say: `Grupa brojeva sa ${length} ${plural(length, "cifrom", "cifre", "cifara")} ima ${digitsWord(size)}, a ostalo je ${dots(left)}. To nije više od cele grupe, pa je tražena cifra <b>u njoj</b>.${size > MAX_N ? ` Broj ${dots(size)} ne staje u 32 bita, i zato se računa u i64.` : left === size ? " I to baš poslednja: znak „veće od“, a ne „bar toliko“, ovde pravi razliku." : ""}` });
      f.push({ rows: length, left, part: 1, hl: ["let place = left - 1;"], say: `Od rednog broja se oduzme 1, pa se broji od nule: mesto ${dots(left - 1)}. Bez toga bi poslednja cifra svakog broja pripala sledećem.` });
      f.push({ rows: length, left, part: 2, hl: ["let number = first + place / length;", "let digit = place % length;"], say: `${dots(left - 1)} podeljeno sa ${length} je ${dots(Math.floor((left - 1) / length))}, a ostatak ${g.at}. Preskače se ${dots(Math.floor((left - 1) / length))} ${plural(Math.floor((left - 1) / length), "broj", "broja", "brojeva")} od ${dots(first)}, i stiže do <b>${g.number}</b>. Ostatak je mesto cifre u njemu.` });
      f.push({ rows: length, left, part: 3, done: true, answer: g.digit, hl: ["(number / 10_i64.pow((length - 1 - digit) as u32) % 10) as i32"], say: `Na mestu ${g.at} u broju ${g.number}, brojeći od nule, je <b>${g.digit}</b>.` });
      return f;
    },
    draw(f, { n }) {
      const g = find(n), top = Math.max(1, Math.min(f.rows - 2, g.length - ROWS + 1)), m = [center("t", 28, f.done ? `odgovor: ${f.answer}` : f.part ? `mesto u grupi, od nule: ${dots(f.left - 1)}` : `preostalo cifara: ${dots(f.left)}`)];
      m.push(label("h1", 16, 56, "brojevi", { size: 13 }), label("h2", 300, 56, "koliko ih je × dužina", { size: 13 }), label("h3", 540, 56, "cifara u grupi", { size: 13 }));
      for (let d = top; d < top + ROWS && d <= Math.max(g.length, 3); d++) {
        const y = 66 + (d - top) * 32, first = 10 ** (d - 1), passed = d < f.rows || (d === f.rows && !f.stop && !f.part), now = d === f.rows && (f.stop || f.part);
        const state = now ? "active" : passed && f.rows ? "seen" : "idle";
        m.push(mark.cell("a" + d, 16, y, 270, 27, `${dots(first)} – ${dots(first * 10 - 1)}`, { size: 13, state }), mark.cell("b" + d, 300, y, 226, 27, `${dots(9 * first)} × ${d}`, { size: 13, state }), mark.cell("c" + d, 540, y, 200, 27, dots(9 * first * d), { size: 13, state }));
      }
      if (f.part >= 2) m.push(label("d1", 16, 252, `${dots(f.left - 1)} = ${g.length} · ${dots(g.number - g.first)} + ${g.at}`), label("d2", 744, 252, `broj: ${dots(g.first)} + ${dots(g.number - g.first)} = ${dots(g.number)}`, { anchor: "end" }));
      if (f.part >= 2) m.push(...strip(around(g.number), 268, (v, i) => (v === g.number ? (i === g.at && f.done ? "found" : "active") : "idle"), (v, i) => (v === g.number ? String(i) : "")));
      return m;
    },
    article: [
      ["Ideja", `<p>Prethodno rešenje mnogo puta zaredom oduzima isti broj. Za d-tu grupu se zna i koliko ima brojeva, ${code("9 · 10^(d − 1)")}, i koliko cifara imaju zajedno, d puta toliko. Zato se grupa preskoči jednim oduzimanjem.</p>`],
      ["Zašto je tačno", `<p>${code("left")} je stalno redni broj tražene cifre, brojeći od prve cifre tekuće grupe. Ako je veći od broja cifara u grupi, tražena je iza nje. Kad petlja stane, tražena je u tekućoj grupi, a u njoj svaki broj zauzima tačno ${code("length")} mesta. Tu deljenje daje koji je broj, a ostatak koja je cifra.</p>`],
      ["Zamka: oduzmi jedan pre deljenja", `<p>Za n = 11 u grupi dvocifrenih ostaje 2. To je druga cifra prvog broja, dakle nula u broju 10. Ali ${code("2 / 2 = 1")} bi pokazalo na 11. Kad se broji od nule, ${code("1 / 2 = 0")} sa ostatkom 1, i to je tačno.</p>`],
      ["Zamka: veće, ili veće ili jednako", `<p>Za n = 189 posle prve grupe ostaje 180, baš koliko grupa ima. Tražena je poslednja cifra broja 99. Uslov ${code(">=")} bi preskočio grupu, ostalo bi 0, i oduzimanje jedinice bi dalo negativno mesto.</p>`],
      ["Zamka: i64", `<p>Za veliko n petlja računa i veličinu grupe od devet cifara, 8.100.000.000. U razvojnoj verziji bi ${code("i32")} tu prekinuo program, a u optimizovanoj bi se dobio pogrešan broj, bez ikakve poruke.</p>`],
      ["Složenost", `<p><b>Vreme, O(log n)</b>: jedan krug za svaku dužinu broja, najviše osam preskočenih grupa za 32-bitno n. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `<ul><li>${concept("i64-from", "i64::from")} se koristi umesto ${code("as")}, jer pretvaranje nikad ne gubi ništa, i to se vidi iz koda.</li><li>${concept("pow", "pow")} traži izložilac tipa ${code("u32")}. On je ovde od 0 do 8.</li><li>Cifra može da se uzme i iz teksta, ${code("number.to_string().as_bytes()[digit]")}, ali to zauzima memoriju zbog jedne cifre.</li></ul>`],
    ],
  };

  // ---------- 3. binarna pretraga ----------
  const search = {
    id: "pretraga", tab: "3. Pretraga po odgovoru", name: "Binarna pretraga po broju", file: "binary_search", technique: ["Binary search on the answer", "Binary search"], title: "Prvi broj do kog je napisano bar n cifara", height: 330,
    time: "O(log² n)", space: "O(1)",
    lead: "Lako je izračunati koliko cifara imaju brojevi od 1 do x. Taj broj samo raste sa x, pa se <b>prvi x</b> za koji ih je bar n nađe polovljenjem. U njemu je tražena cifra.",
    pro: "Ne treba formula za mesto broja, nego samo brojanje; isti oblik rešava mnogo drugih zadataka", con: "Brojanje se ponavlja u svakom krugu, do 31 put",
    why: [["Prednost", "Radi i kad brojevi nisu lepo podeljeni u grupe, na primer samo parni ili samo prosti."], ["Mana", "Za ovaj zadatak je zaobilazan put: grupe odmah daju mesto."]],
    frames({ n }) {
      const g = find(n), f = [], told = {}; let lo = 1, hi = n;
      f.push({ lo, hi, hl: ["let (mut low, mut high) = (1, n);"], say: `Traženi broj je između 1 i ${dots(n)}: svaki broj ima bar jednu cifru, pa ih do ${dots(n)} sigurno ima dovoljno.` });
      while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2), total = upTo(mid), enough = total >= n;
        const parts = never(told, "sum", ` Računa se po mestima: svi brojevi imaju cifru jedinica, od 10 nadalje i desetica, i tako redom.`);
        if (enough) hi = mid; else lo = mid + 1;
        f.push({ lo, hi, mid, total, enough, hl: enough ? ["if digits_up_to(middle) >= n {", "high = middle;"] : ["let middle = low + (high - low) / 2;", "low = middle + 1;"], say: `Od 1 do ${dots(mid)} ima ${digitsWord(total)}.${parts} ${enough ? `To je bar ${dots(n)}, pa je traženi broj ${dots(mid)} ili neki pre njega.` : `To je manje od ${dots(n)}, pa je traženi broj posle ${dots(mid)}.`}` });
      }
      const extra = upTo(lo) - n;
      f.push({ lo, hi, found: true, total: upTo(lo), mid: lo, hl: ["let extra = digits_up_to(low) - n;"], say: `Ostao je samo <b>${lo}</b>. Do njegovog kraja ima ${digitsWord(upTo(lo))}, ${extra ? `a to je za ${extra} više nego što treba.` : "tačno koliko treba."}` });
      f.push({ lo, hi, found: true, total: upTo(lo), mid: lo, done: true, answer: g.digit, hl: ["(low / 10_i64.pow(extra as u32) % 10) as i32"], say: `${extra ? `Sa kraja broja ${lo} se ${plural(extra, "skida", "skidaju", "skida")} ${digitsWord(extra)}` : `Ništa se ne skida sa kraja broja ${lo}`}, i poslednja preostala je odgovor: <b>${g.digit}</b>.` });
      return f;
    },
    draw(f, { n }) {
      const m = [center("t", 28, f.done ? `odgovor: ${f.answer}` : f.lo === f.hi ? `broj: ${dots(f.lo)}` : `broj je između ${dots(f.lo)} i ${dots(f.hi)}`)];
      const x = (v) => 40 + (n === 1 ? 0 : ((v - 1) / (n - 1)) * 676);
      m.push(mark.cell("all", 40, 52, 680, 14, "", { state: "dim", over: true }), mark.cell("now", x(f.lo), 52, Math.max(4, x(f.hi) - x(f.lo)), 14, "", { state: f.found ? "found" : "active", over: true }));
      m.push(label("e1", 40, 86, "1"), label("e2", 720, 86, dots(n), { anchor: "end" }));
      if (f.mid != null) {
        const len = String(f.mid).length, top = 116;
        m.push(label("st", 40, top, `digits_up_to(${dots(f.mid)}), po mestima`));
        range(len).forEach((j) => {
          const p = 10 ** j, col = j % 5, row = Math.floor(j / 5);
          m.push(mark.cell("p" + j, 40 + col * 138, top + 12 + row * 52, 128, 28, dots(f.mid - p + 1), { size: 13, state: "idle", sub: `od ${dots(p)}` }));
        });
        m.push(label("s1", 240, 262, "zbir", { anchor: "end" }), mark.cell("sum", 250, 240, 150, 34, dots(f.total), { size: 15, state: f.found ? "found" : f.enough ? "compare" : "active" }), label("s2", 412, 262, f.found || f.enough ? `bar ${dots(n)}: dovoljno` : `manje od ${dots(n)}: premalo`));
        if (f.done) m.push(label("fd", 40, 306, `broj ${f.lo}, tražena cifra ${f.answer}`));
      }
      return m;
    },
    article: [
      ["Ideja", `<p>Ne traži se cifra, nego broj u kom je. Pitanje „ima li do x bar n cifara“ je za male x netačno, a od nekog x nadalje uvek tačno. Prvo takvo x je baš traženi broj. To je ${concept("pretraga-po-odgovoru", "binarna pretraga po odgovoru")}.</p>`],
      ["Kako se broje cifre do x", `<p>Po mestima, a ne po brojevima. Cifru jedinica ima svih x brojeva. Cifru desetica imaju brojevi od 10 do x, njih ${code("x − 9")}, cifru stotina oni od 100, njih ${code("x − 99")}. Za x = 12 je to 12 + 3 = 15. Isti način brojanja po mestima je u zadatku <a href="../leetcode_0233_number_of_digit_one/index.html#mesto">Number of Digit One</a>.</p>`],
      ["Zašto je tačno", `<p>Zbir raste sa svakim novim brojem, pa granica postoji i samo je jedna. Petlja čuva da je ona između ${code("low")} i ${code("high")}: kad je cifara dovoljno, sredina ostaje kao mogući odgovor, a kad nije, izbacuje se.</p>`],
      ["Od broja do cifre", `<p>Do kraja nađenog broja napisano je malo više od n cifara, najviše osam više. Taj višak su cifre iza tražene, pa ih deljenje skine. Mesto u broju ne mora da se računa sleva.</p>`],
      ["Složenost", `<p><b>Vreme, O(log² n)</b>: do 31 krug polovljenja, i u svakom zbir sa najviše deset sabiraka. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `<ul><li>Sve je u ${code("i64")}: za sredinu blizu milijarde zbir je skoro devet milijardi.</li><li>${code("partition_point")} postoji samo za isečke, pa se petlja piše ručno. Pravljenje niza od 1 do n samo zbog nje bi pokvarilo i vreme i memoriju.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 400, title: "Nth Digit", difficulty: "Srednje", url: "https://leetcode.com/problems/nth-digit/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: niz spojenih brojeva se u programima ne sreće; skok na zapis stalne dužine je obično množenje, a pretraga po odgovoru je već na kartici „prva-promena-odgovora“",
      summary: "Cifra na n-tom mestu u nizu 123456789101112…, gde su svi brojevi napisani spojeno.",
      topics: ["Binary search", "Math"],
      techniques: ["Binary search", "Binary search on the answer", "Brute force", "Digit by digit", "Simulation"],
      structures: ["Array"],
      rust: ["i64::from", "leading_zeros and ilog2", "pow"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 12 }],
      presets: [
        { label: "Druga cifra trocifrenog broja", values: { n: "251" } },
        { label: "LeetCode 1", values: { n: "3" } },
        { label: "LeetCode 2", values: { n: "11" } },
        { label: "Kraj prve grupe", values: { n: "9" } },
        { label: "Početak druge", values: { n: "10" } },
        { label: "Kraj druge grupe", values: { n: "189" } },
        { label: "Početak treće", values: { n: "190" } },
        { label: "Najveći i32", values: { n: "2147483647" } },
      ],
      parse(q) {
        const t = q.n.trim();
        if (!/^\d{1,10}$/.test(t) || Number(t) < 1 || Number(t) > MAX_N) throw new Error("n: ceo broj od 1 do 2147483647.");
        return { n: Number(t) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * [15, 250, 4000, 1e6, MAX_N][Math.floor(rnd() * 5)]) }),
      /** Nezavisno od grupa: mali n se stvarno napiše, a veliki proveri preko dužine teksta oko nađenog broja. */
      valid({ n }, got) {
        if (n <= 5000) { let t = ""; for (let v = 1; t.length < n; v++) t += v; return got === Number(t[n - 1]); }
        let lo = 1, hi = n;
        while (lo < hi) { const mid = Math.floor((lo + hi) / 2), d = String(mid).length; if (d * (mid + 1) - Number("1".repeat(d)) >= n) hi = mid; else lo = mid + 1; }
        const d = String(lo).length, end = d * (lo + 1) - Number("1".repeat(d));
        return got === Number(String(lo).at(-1 - (end - n)));
      },
    },
    scenes: [task, write, groups, search],
    compare: {
      nLabel: "n",
      layouts: [["numbers", "od 90 % do 100 % navedenog n"]],
      race: [100, 10000, 1000000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačije n, najviše deset odsto manje od navedenog, a sat se čita oko cele serije. Pisanje redom za milijardu nije mereno, a za najveće n je medijana tri poziva.",
      verdictTitle: "Izabrano: preskakanje grupa",
      verdict(bench, num) {
        const at = (n) => bench.numbers.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 20 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const top = at(MAX_N), ten = at(10), names = { write_digits: "pisanje redom", binary_search: "binarna pretraga" };
        const loses = bench.numbers.flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.digit_groups * 0.95).map((k) => `${names[k]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.digit_groups)}`));
        return `<p>Najbolja složenost, O(log n), i najviše osam preskočenih grupa. Za najveće n traje ${t(top.digit_groups)}.</p>
        <ul><li><b>Zašto ne pisanje redom:</b> za najveće n traje ${t(top.write_digits)}, a i za n oko 10 ${t(ten.write_digits)} prema ${t(ten.digit_groups)}.</li>
        <li><b>Zašto ne binarna pretraga:</b> ${t(top.binary_search)} za najveće n, ${x(top.binary_search, top.digit_groups)} puta duže. Isto brojanje cifara ponavlja u svakom krugu.</li>
        <li><b>Može li brže:</b> sa završnim deljenjem u 32 bita umesto u 64 traje ${t(top.narrow)}, a sa unapred upisanim krajevima grupa ${t(top.table)}, prema ${t(top.digit_groups)}. Na manjim n je dobitak par nanosekundi, a na najvećem je manji od razlike između dva merenja, dok kod gubi jednostavnost ili dobija tabelu u kojoj svaki broj mora da bude tačan.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "od rešenja sa stranice ni na jednoj merenoj veličini"}.</li></ul>`;
      },
      article: [
        ["Isto pitanje na tri načina", `
          <table><thead><tr><th>rešenje</th><th>čime meri</th><th>koraka za najveće n</th></tr></thead><tbody>
          <tr><td>redom</td><td>jednim po jednim brojem</td><td>250.954.973</td></tr>
          <tr><td>preskakanje grupa</td><td>grupama iste dužine</td><td>8 grupa i jedno deljenje</td></tr>
          <tr><td>pretraga po odgovoru</td><td>brojanjem svega do x</td><td>oko 31 brojanje</td></tr></tbody></table>`],
        ["Kad je pretraga bolji izbor", `<p>Kad grupe nisu jednake. Ako bi se pisali samo brojevi deljivi sa 7 ili brojevi u binarnom zapisu, formula za mesto bi se menjala, a pretraga bi tražila samo drugačije brojanje. Isti oblik je i kad je provera skupa, a odgovor jedan broj, kao u zadatku <a href="../leetcode_0374_guess_number_higher_or_lower/index.html#polovljenje">Guess Number Higher or Lower</a>.</p>`],
        ["Kako proveriti granice", `<p>Najsigurnije je da se niz zaista napiše. Test napravi prvih 500.000 cifara kao tekst i uporedi svaku sa oba brza rešenja. Posebno se proveravaju kraj i početak svih grupa do osam cifara, i poslednjih deset mesta do najvećeg n.</p>`],
        ["Srodni zadaci", `<p><a href="../leetcode_0233_number_of_digit_one/index.html">Number of Digit One</a> takođe broji cifre u svim brojevima do n, i tamo se računa po mestima. <a href="../leetcode_0386_lexicographical_numbers/index.html">Lexicographical Numbers</a> iste brojeve ređa kao reči.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pravi tekst</b> u koji se dopisuju brojevi. Isto što i pisanje redom, samo još i pamti sve napisano.</li>
          <li><b>Tabela krajeva grupa.</b> Kraj svake grupe je stalan broj, pa petlja može da postane pretraga kroz osam brojeva. Izmereno je i pomenuto gore.</li>
          <li><b>Formula bez oduzimanja.</b> Kad bi svi brojevi imali d cifara, sa nulama napred, bilo bi ih za 11…1 (d jedinica) više. Zato je broj ${code("(n − 1 + 11…1) / d")}, a mesto u njemu ostatak. Kratko je, ali traži isto objašnjenje kao grupe, i još jedno.</li></ul>`],
      ],
    },
  });
})();
