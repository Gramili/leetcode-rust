// Hamming Distance: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const diffs = (n) => `${n} ${plural(n, "razlika", "razlike", "razlika")}`;
  const rounds = (n) => `${n} ${plural(n, "krug", "kruga", "krugova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX = 2 ** 31 - 1;

  // ---------- račun ----------
  const bin = (v, w = 32) => (v >>> 0).toString(2).padStart(w, "0");
  const bit = (v, k) => Number(bin(v)[31 - k]);
  /** Nezavisno od scena: dva teksta, znak po znak. */
  const distance = (x, y) => { const a = bin(x), b = bin(y); return range(32).filter((i) => a[i] !== b[i]).length; };
  const spots = (v) => range(32).filter((k) => bit(v, k));
  /** Posle koliko pomeranja ostaci postanu jednaki. */
  const length = (v) => (v ? v.toString(2).length : 0);

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  /** x polja za mesto p; mesto 31 je krajnje levo. Između četvorki je mali razmak. */
  const X = (p) => 20 + (31 - p) * 22 + Math.floor((31 - p) / 4) * 2;
  const bitCell = (key, p, y, v, state) => mark.cell(key, X(p), y, 20, 28, v, { size: 15, state });
  const places = (y) => [31, 24, 23, 16, 15, 8, 7, 0].map((p) => mark.text("pl" + p, X(p) + 10, y, p, { anchor: "middle", cls: "label", size: 11 }));
  const row = (key, y, v, look) => range(32).map((p) => bitCell(key + p, p, y, bit(v, p), look(p)));
  /** Polje koje pokriva mesta od `low` do `low + size - 1`. */
  const wide = (key, low, size, y, h, v, o = {}) => mark.cell(key, X(low + size - 1), y, X(low) + 20 - X(low + size - 1), h, v, o);
  const tray = (y, got, state) => [label("tr", 20, y - 10, "nađene razlike"), ...got.map((p, i) => bitCell("t" + p, 31 - i, y, 1, state(p)))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Na koliko mesta se dva broja razlikuju", height: 300,
    lead: "Data su dva nenegativna cela broja. Zapiši ih binarno, jedan ispod drugog, i prebroj mesta na kojima se zapisi <b>razlikuju</b>. Taj broj se zove Hamingovo rastojanje.",
    frames({ x, y }) {
      const d = distance(x, y), on = spots(x ^ y), f = [];
      f.push({ say: `Brojevi ${fmt(x)} i ${fmt(y)}, zapisani sa 32 bita, jedan ispod drugog. Kraći zapis se sleva dopuni nulama, pa svako mesto ima svoj par.` });
      f.push({ trap: true, say: "Zamka: rastojanje ovde nema veze sa oduzimanjem. Brojevi 7 i 8 su susedni, a razlikuju se na <b>četiri</b> mesta. Brojevi 0 i 8 su dalje jedan od drugog, a razlikuju se samo na jednom." });
      f.push({ pairs: true, say: d ? `Upoređuje se samo ono što stoji u istoj koloni. Istaknute kolone imaju nulu i jedinicu, a sve ostale dva ista bita.` : "Upoređuje se samo ono što stoji u istoj koloni. Ovde su u svakoj koloni dva ista bita, jer su brojevi jednaki." });
      f.push({ pairs: true, xor: true, say: `Ključno zapažanje: operacija ${concept("xor", "XOR")} daje 1 baš tamo gde su bitovi različiti, i to za sva mesta u jednom koraku. Zadatak se tako svede na brojanje jedinica u <b>jednom</b> broju.` });
      f.push({ pairs: true, xor: true, done: true, answer: d, say: d ? `${d === 1 ? "Jedinica je samo jedna, na mestu" : `Broj jedinica je ${d}, a mesta su`} ${on.join(", ")}. Odgovor je <b>${d}</b>.` : "Jedinica nema, i odgovor je <b>0</b>. To se dešava samo kad su brojevi isti." });
      return f;
    },
    draw(f, { x, y }) {
      if (f.trap) {
        const pair = (key, a, b, top) => [a, b].flatMap((v, r) => [label(`${key}l${r}`, 176, top + 22 + r * 40, `${v} =`, { size: 16 }), ...[...bin(v, 4)].map((c, i) => mark.cell(`${key}${r}_${i}`, 250 + i * 40, top + r * 40, 36, 32, c, { size: 17, state: bin(a, 4)[i] !== bin(b, 4)[i] ? "compare" : "idle" }))]);
        return [...pair("a", 7, 8, 40), label("ar", 440, 72, "razlika 1, rastojanje 4", { size: 16 }), ...pair("b", 0, 8, 160), label("br", 440, 192, "razlika 8, rastojanje 1", { size: 16 }), center("c", 280, "blizu po veličini nije isto što i blizu po zapisu", 16)];
      }
      const z = x ^ y, look = (p) => (f.pairs && bit(z, p) ? "compare" : f.pairs ? "dim" : "idle");
      const m = [label("a", 20, 24, `x = ${fmt(x)}`), ...places(46), ...row("x", 54, x, look), label("b", 20, 106, `y = ${fmt(y)}`), ...row("y", 116, y, look)];
      if (f.xor) m.push(label("d", 20, 168, "x ^ y"), ...row("z", 178, z, (p) => (bit(z, p) ? "found" : "dim")));
      if (f.done) m.push(center("c", 256, `odgovor: ${distance(x, y)}`, 20));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za 1 i 4 odgovor je 2: 001 i 100 se razlikuju na prvom i na poslednjem mestu. Za 3 i 1 je 1: 11 i 01 se razlikuju samo na jednom. Oba broja su od 0 do 2<sup>31</sup> − 1.</p>`],
      ["Šta rastojanje znači", `
        <p>Koliko najmanje bitova treba promeniti da se od jednog broja dobije drugi. Pošto se bitovi ne pomeraju i ne ubacuju, svaka razlika traži tačno jednu promenu. Više o tome, i o tome gde se koristi, je na stranici ${concept("hamingovo-rastojanje", "Hamming distance")}.</p>`],
      ["Zašto XOR", `
        <p>Četiri slučaja su dovoljna za dokaz: 0 ^ 0 = 0, 1 ^ 1 = 0, 0 ^ 1 = 1 i 1 ^ 0 = 1. Rezultat je 1 tačno kad su bitovi različiti. Procesor to izračuna za sva 32 mesta odjednom, a prenosa između mesta nema.</p>
        <p>Oduzimanje to ne može da zameni. Kod 8 − 7 pozajmljivanje prođe kroz sva niža mesta i ostane 1, iako su se razlikovala četiri bita.</p>`],
      ["Drugi deo je poznat zadatak", `
        <p>Ostaje „koliko jedinica ima broj“, a to je ${problem("0191", "number_of_1_bits", "zadatak", "zadatak 191")}. Tamo su redom obrađeni i tabela za bajt i sabiranje u grupama. Ovde se ponavlja samo onoliko koliko treba da se vidi čemu služi XOR.</p>`],
      ["Šta zadatak garantuje", `
        <p>Brojevi nisu negativni, pa je najviši bit uvek 0, a odgovor je od 0 do 31. Rešenja ipak rade i sa negativnim brojevima: tada se poredi njihov zapis u dvojnom komplementu.</p>`],
    ],
  };

  // ---------- 1. bit po bit ----------
  const loop = {
    id: "bit_po_bit", tab: "1. Bit po bit", name: "Bit po bit", file: "bit_by_bit", technique: ["Digit by digit"], title: "Uporedi poslednje bitove, pa pomeri oba broja", height: 330,
    time: "O(w)", space: "O(1)",
    lead: "Gleda se samo poslednji bit oba broja. Ako su različiti, brojač poraste. Zatim se oba broja pomere za jedno mesto udesno. Kad ostaci postanu jednaki, razlika više nema.",
    pro: "Radi tačno ono što zadatak opisuje, i ne traži nijedan trik", con: "Prolazi i kroz mesta na kojima razlike nema; najsporije kad su razlike razbacane",
    why: [["Prednost", "Isti oblik radi i za cifre u drugoj osnovi, gde XOR ne pomaže."], ["Mana", "Kad se brojevi razlikuju samo na mestu 30, ima 31 krug zbog jedne razlike."]],
    frames({ x, y }) {
      const f = [], z = x ^ y, len = length(z), COUNT = "count += 1;", SHIFT = ["x >>= 1;", "y >>= 1;"], told = {};
      f.push({ t: 0, was: 0, hl: ["let mut count = 0;"], say: "Dva broja stoje jedan ispod drugog. Poredi se samo poslednja kolona, a brojevi će kroz nju prolaziti udesno." });
      let was = 0;
      for (const t of [...[1, 2, 3, 4, 5, 6, 7, 8, 12, 16, 20, 24, 28].filter((v) => v < len), ...(len ? [len] : [])]) {
        const step = t - was, part = range(step).filter((i) => bit(z, was + i)).length, c = spots(z).filter((p) => p < t).length, differs = bit(z, t - 1);
        let say;
        if (step > 1) say = `Još ${rounds(step)}, ${part ? `a među njima ${diffs(part)}` : "bez ijedne razlike"}. Brojač je ${c}.`;
        else if (differs) say = `Mesto ${t - 1}: ${bit(x, t - 1)} i ${bit(y, t - 1)} su različiti, brojač je ${c}.${told.d ? "" : " Zatim se oba broja pomere, i sledeća kolona dođe na kraj."}`;
        else say = `Mesto ${t - 1}: ${bit(x, t - 1)} i ${bit(y, t - 1)} su isti, brojač ostaje ${c}.${told.s ? "" : " Krug je svejedno potrošen."}`;
        if (step === 1) told[differs ? "d" : "s"] = true;
        f.push({ t, was, hl: [...(part ? [COUNT] : ["if x & 1 != y & 1 {"]), ...SHIFT], say });
        was = t;
      }
      const d = distance(x, y), rest = x >>> len;
      f.push({ t: len, was: len, done: true, answer: d, hl: ["while x != y {"], say: `${len ? `Ostaci su ${rest ? `jednaki, oba ${fmt(rest)}` : "jednaki, oba su 0"}` : "Brojevi su jednaki od početka"}, pa petlja staje. ${rest && len ? "Zajednički početak zapisa nije ni pregledan. " : ""}Odgovor je <b>${d}</b>, posle ${len} ${plural(len, "kruga", "kruga", "krugova")}.` });
      return f;
    },
    draw(f, { x, y }) {
      const m = [label("a", 20, 24, "ostatak od x"), ...places(46), label("k", W - 20, 24, `krugova: ${f.t}`, { anchor: "end" }), label("b", 20, 106, "ostatak od y")];
      for (const [key, v, top] of [["x", x, 54], ["y", y, 116]]) for (let p = 0; p < 32; p++) {
        const k = p + f.t;
        m.push(k < 32 ? bitCell(key + k, p, top, bit(v, k), f.done ? "seen" : p === 0 ? "active" : "idle") : bitCell(`g${key}${p}`, p, top, 0, "ghost"));
      }
      const got = spots(x ^ y).filter((p) => p < f.t);
      m.push(...tray(202, got, (p) => (f.done ? "found" : p >= f.was ? "active" : "seen")), center("c", 290, f.done ? `odgovor: ${got.length}` : `count = ${got.length}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>${code("x & 1")} je poslednji bit, a ${code("x >> 1")} je broj bez njega. To je isto što i ostatak i količnik pri deljenju sa 2, dakle obrada ${concept("cifra-po-cifra", "cifru po cifru")} u osnovi 2.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga važi: brojač i rastojanje ostataka zajedno daju odgovor. Krug skine po jednu cifru sa oba broja, i ako su različite, tu jednu razliku prebaci u brojač. Kad su ostaci jednaki, njihovo rastojanje je 0, pa je sve već u brojaču.</p>`],
      ["Zašto uslov nije „dok ima cifara“", `
        <p>Uslov ${code("x != 0 || y != 0")} bi takođe bio tačan, ali bi prolazio i kroz zajednički početak zapisa. Brojevi 1.000.000.007 i 1.000.000.001 imaju po 30 cifara, a razlikuju se samo u poslednje tri. Sa uslovom ${code("x != y")} dovoljna su tri kruga.</p>`],
      ["Zamka: oba broja, a ne samo jedan", `
        <p>Ako se pomeri samo jedan, sledeći krug poredi bitove sa različitih mesta. Isto se desi ako petlja stane kad se <b>jedan</b> broj potroši: za 1 i 4 bi se posle prvog kruga stalo sa odgovorom 1, a tačan je 2.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(w)</b>, gde je w broj bitova. Krugova je koliko je mesto najviše razlike plus jedan, najviše 31. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Pretvaranje u ${code("u32")} je važno samo za negativne brojeve. Tip ${code("i32")} pri ${concept("pomeranje-bitova", "pomeranju udesno")} dopisuje znak, pa −1 i 0 nikad ne bi postali jednaki.</li>
        <li>U ${code("x & 1 != y & 1")} Rust prvo računa ${code("&")}, pa tek onda poredi. U jeziku C je obrnuto, i tamo su zagrade obavezne.</li></ul>`],
    ],
  };

  // ---------- 2. XOR i brisanje ----------
  const clear = {
    id: "brisanje", tab: "2. XOR i brisanje bita", name: "XOR i brisanje najnižeg bita", file: "xor_clear_lowest", technique: ["XOR", "Clearing the lowest set bit"], title: "Jedan krug za svaku razliku", height: 390,
    time: "O(k)", space: "O(1)",
    lead: "XOR ostavi jedinicu na svakom mestu razlike. Zatim se jedinice brišu jedna po jedna, od najniže, a krugovi broje. Mesta bez razlike se preskaču.",
    pro: "Vreme prati odgovor, a ne dužinu zapisa; kad svi parovi imaju isto toliko, i to najviše četiri razlike, brže od count_ones bez naredbe POPCNT", con: "Broj krugova zavisi od ulaza, i procesor ne može unapred da zna gde je kraj",
    why: [["Prednost", "Kad su brojevi skoro isti, posla skoro da nema."], ["Mana", "Kad se razlikuju na 31 mestu, ima 31 krug, isto kao bit po bit."]],
    frames({ x, y }) {
      const f = [], z = x ^ y, on = spots(z), k = on.length, STEP = ["diff &= diff - 1;", "count += 1;"];
      f.push({ start: true, got: 0, hl: ["let mut count = 0;"], say: `Brojevi ${fmt(x)} i ${fmt(y)}. Umesto da se kolone obilaze redom, prvo će se sve uporediti odjednom.` });
      f.push({ rest: z, got: 0, hl: ["let mut diff = x ^ y;"], say: k ? `Posle XOR-a ${k === 1 ? "je ostala samo jedinica na mestu razlike" : "su ostale samo jedinice na mestima razlike"}. Dalje brojevi x i y više nisu potrebni.` : "Posle XOR-a su ostale same nule, jer su brojevi jednaki." });
      let rest = z;
      on.forEach((low, i) => {
        const minus = rest - 1, next = (rest & minus) >>> 0;
        if (i === 0) f.push({ rest, minus, low, got: 0, hl: ["while diff != 0 {"], say: low ? `Najniža jedinica je na mestu ${low}. Kad se od broja oduzme 1, ona postane 0, a ${low === 1 ? "nula desno od nje postane 1" : "nule desno od nje postanu 1"}. Levo od nje se ništa ne menja.` : "Najniža jedinica je na mestu 0. Kad se od broja oduzme 1, promeni se samo ona." });
        f.push({ rest, minus, next, low, got: i, hl: STEP, say: i === 0 ? "Presek ta dva reda obriše baš tu jedinicu, a sve ostale sačuva. Prvi krug, prva razlika." : i === 1 ? `Sledeća je na mestu ${low}. ${low - on[0] > 1 ? `Mesta između se ne obilaze.` : "To je odmah susedno mesto."} Brojač je 2.` : `Briše se jedinica sa mesta ${low}. Brojač je ${i + 1}.` });
        rest = next;
      });
      const len = length(z);
      f.push({ rest: 0, got: k, done: true, answer: k, hl: ["pub fn hamming_distance"], say: `${k ? "Jedinica više nema" : "Nema šta da se briše"}. Odgovor je <b>${k}</b>, posle ${k} ${plural(k, "kruga", "kruga", "krugova")}.${len > k ? ` Bit po bit bi ih trebalo ${len}.` : ""}` });
      return f;
    },
    draw(f, { x, y }) {
      if (f.start) return [label("a", 20, 24, "x"), ...places(46), ...row("x", 54, x, () => "idle"), label("b", 20, 106, "y"), ...row("y", 116, y, () => "idle"), center("c", 370, "count = 0", 20)];
      const on = spots(x ^ y), part = (p) => f.low != null && p <= f.low;
      const m = [label("a", 20, 24, "diff"), ...places(46), ...row("d", 54, f.rest, (p) => (part(p) ? "compare" : bit(f.rest, p) ? "seen" : "idle"))];
      if (f.minus != null) m.push(label("m", 20, 112, "diff − 1"), ...row("m", 122, f.minus, (p) => (part(p) ? "compare" : bit(f.minus, p) ? "seen" : "idle")));
      if (f.next != null) m.push(label("n", 20, 180, "presek, novi diff"), ...row("n", 190, f.next, (p) => (p === f.low ? "active" : part(p) ? "dim" : bit(f.next, p) ? "found" : "idle")));
      const got = f.got + (f.next != null ? 1 : 0);
      m.push(...tray(270, on.slice(0, got), () => (f.done ? "found" : "seen")), center("c", 370, f.done ? `odgovor: ${got}` : `count = ${got}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Dva nezavisna koraka. Prvi je ${concept("xor", "XOR")}: od dva broja napravi jedan, u kome jedinica znači „ovde se razlikuju“. Drugi je ${concept("brisanje-najnizeg-bita", "brisanje najnižeg bita")}: ${code("diff & (diff - 1)")} skine jednu jedinicu, ma gde ona bila.</p>`],
      ["Zašto je tačno", `
        <p>Oduzimanje jedinice pozajmljuje od najniže jedinice. Ona i sve desno od nje se okrenu, a levo ostaje isto. U preseku se zato izgubi samo taj deo, a u njemu je bila jedna jedinica. Svaki krug smanji broj jedinica za tačno jednu, pa je broj krugova broj razlika.</p>`],
      ["Koliko krugova", `
        <p>Kod dva slučajna broja se u proseku razlikuje polovina bitova, oko 15 ili 16 od 31. Kod sličnih brojeva, na primer dva otiska skoro iste slike, razlika je nekoliko, i tada ovo radi vrlo malo posla.</p>`],
      ["Cena nepredvidivog kraja", `
        <p>Procesor pogađa hoće li petlja nastaviti. Kad svaki par ima isti broj razlika, brzo nauči gde je kraj. Kad se broj menja od poziva do poziva, promaši i odbaci započet posao. U merenju se to vidi između rasporeda „tačno n razlika“ i „od 0 do n, izmešano“.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k)</b>, gde je k broj razlika, dakle sam odgovor. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Ovde ${code("diff")} ostaje ${code("i32")}. Pošto x i y nisu negativni, nije ni njihov XOR, pa je ${code("diff - 1")} uvek dozvoljeno.</li>
        <li>Kad bi negativni brojevi bili mogući, XOR bi mogao da bude baš ${code("i32::MIN")}, i oduzimanje bi u debug izdanju prekinulo program. Tada treba ${code("u32")}.</li></ul>`],
    ],
  };

  // ---------- 3. XOR i count_ones ----------
  const LEVELS = [[2, "zbirovi u parovima"], [4, "zbirovi u četvorkama"], [8, "zbirovi u bajtovima"]];
  const COUNT = ".count_ones()";
  const library = {
    id: "count_ones", tab: "3. XOR i count_ones", name: "XOR i count_ones", file: "xor_count_ones", best: true, technique: ["XOR"], title: "Dve operacije, bez petlje", height: 370,
    time: "O(log w)", space: "O(1)",
    lead: "XOR označi razlike, a gotova metoda <b>count_ones</b> prebroji jedinice. Ako program sme da koristi naredbu POPCNT, i brojanje je jedna naredba. Ako ne sme, prevodilac umesto nje upiše sabiranje u grupama.",
    pro: "Jedan red, isto vreme za svaki par, i ne može da se pogreši", con: "Bez naredbe POPCNT je sporije od petlje kad svi parovi imaju isti, mali broj razlika",
    why: [["Zašto je izabrano", "Vreme ne zavisi ni od broja razlika ni od njihovog mesta, i na razbacanim razlikama je najbrže čim ih je više od nekoliko."], ["U stvarnom programu", "Isto ovo: <code>(a ^ b).count_ones()</code>. Zadatak 477 traži zbir za sve parove u nizu, i tamo se ne ide par po par, nego mesto po mesto. Za duže zapise se isto uradi za svaku reč od 64 bita, pa se saberu."]],
    frames({ x, y }) {
      const z = x ^ y, d = distance(x, y), f = [], bytes = [3, 2, 1, 0].map((j) => spots((z >>> (8 * j)) & 255).length);
      f.push({ shown: -1, hl: ["pub fn hamming_distance"], say: "Dva broja, i na njima samo dve operacije. Petlje nema." });
      f.push({ shown: 0, hl: ["(x ^ y)"], say: d ? `Prva operacija je XOR. Sva 32 para bitova su upoređena u isto vreme, i ${d === 1 ? "ostala je samo jedinica na mestu razlike" : "ostale su jedinice samo na mestima razlike"}.` : "Prva operacija je XOR. Brojevi su jednaki, pa su ostale same nule." });
      f.push({ shown: 1, hl: [COUNT], say: "Druga operacija broji jedinice. Ako je naredba POPCNT dozvoljena, ovde je kraj. Inače je metoda sastavljena od ovoga: svaka dva susedna bita se saberu, svih 16 parova u jednom potezu." });
      f.push({ shown: 2, hl: [COUNT], say: "Zatim se susedni parovi saberu u četvorke. Najveći zbir je 4, i staje u četiri bita koja četvorka zauzima." });
      f.push({ shown: 3, hl: [COUNT], say: `Pa četvorke u bajtove. Ostala su četiri broja: ${bytes.join(", ")}.` });
      f.push({ shown: 3, done: true, answer: d, hl: ["as i32"], say: `Njihov zbir je ${bytes.join(" + ")} = <b>${d}</b>. Koraka je isto i kad nema nijedne razlike i kad ih je 31.` });
      return f;
    },
    draw(f, { x, y }) {
      const z = x ^ y;
      if (f.shown < 0) return [label("a", 20, 24, "x"), ...places(46), ...row("x", 54, x, () => "idle"), label("b", 20, 106, "y"), ...row("y", 116, y, () => "idle")];
      if (f.shown === 0) return [label("a", 20, 24, "x"), ...places(46), ...row("x", 54, x, (p) => (bit(z, p) ? "compare" : "dim")), label("b", 20, 106, "y"), ...row("y", 116, y, (p) => (bit(z, p) ? "compare" : "dim")), label("d", 20, 168, "x ^ y"), ...row("z", 178, z, (p) => (bit(z, p) ? "found" : "idle"))];
      const m = [label("d", 20, 24, "x ^ y"), ...places(46), ...row("z", 54, z, (p) => (f.shown > 1 ? "dim" : bit(z, p) ? "compare" : "idle"))];
      LEVELS.slice(0, f.shown).forEach(([size, name], i) => {
        const top = 122 + i * 70, last = i + 1 === f.shown;
        m.push(label("n" + size, 20, top - 9, name), ...range(32 / size).map((j) => { const v = spots((z >>> (size * j)) & (2 ** size - 1)).length; return wide(`s${size}_${j}`, j * size, size, top, 32, v, { size: 17, state: last ? (f.done ? "found" : v ? "active" : "idle") : i + 2 === f.shown && v ? "compare" : "dim" }); }));
      });
      if (f.done) m.push(center("c", 340, `odgovor: ${distance(x, y)}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Oba dela zadatka već postoje kao operacije nad celim brojem. Procesor ih radi nad svih 32 mesta istovremeno, pa nema šta da se obilazi. Metoda je opisana na stranici ${concept("trailing-zeros-i-count-ones", "trailing_zeros and count_ones")}.</p>`],
      ["Zašto je tačno", `
        <p>XOR ima jedinicu tačno na mestima razlike, a ${code("count_ones")} vraća tačno broj jedinica. Koraci sabiranja u grupama, sa dokazom da se zbirovi ne prelivaju u susednu grupu, su u ${problem("0191", "number_of_1_bits", "zbirovi", "zadatku 191")}.</p>`],
      ["Jedna naredba ili desetak", `
        <p>Naredbu ${code("popcnt")} imaju svi današnji 64-bitni Intelovi i AMD-ovi procesori, ali je najstariji nisu imali. Rust zato podrazumevano prevodi <b>bez</b> nje, i na njenom mestu stoji sabiranje u grupama. Dozvoljava se opcijom ${code("-C target-feature=+popcnt")} ili ${code("-C target-cpu=native")}.</p>
        <p>Provereno je u mašinskom kodu, sa rustc 1.91.1: podrazumevano nema naredbe ${code("popcnt")}, a sa opcijom je ima. Petlja iz drugog rešenja ostaje petlja i sa tom opcijom, iako istu takvu petlju u zadatku 191 prevodilac zameni jednom naredbom. Na takvo prepoznavanje se zato ne treba oslanjati.</p>`],
      ["Šta je ovde mereno", `
        <p>Glavno merenje je bez ${code("popcnt")}, dakle kao običan ${code("cargo build --release")}. Uz njega je izmeren i isti račun sa ručno upisanom naredbom; brojke su u poređenju. Sa kojim opcijama prevodi LeetCode nije poznato, i ovde se ne tvrdi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log w)</b> kad se sabira u grupama: za 32 bita tri koraka i jedno množenje. Sa ${code("popcnt")} je O(1). Ni u jednom slučaju ne zavisi od ulaza. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Zagrade oko ${code("x ^ y")} su obavezne: poziv metode vezuje jače od operatora, pa bi ${code("x ^ y.count_ones()")} prvo prebrojalo jedinice u y.</li>
        <li>${code("count_ones")} postoji i za ${code("i32")}, i broji i bit znaka. Rezultat je uvek ${code("u32")}.</li>
        <li>Za poređenje dva niza bajtova: ${code("a.iter().zip(b).map(|(p, q)| (p ^ q).count_ones()).sum::<u32>()")}. Vidi ${concept("zip", "zip")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 461, title: "Hamming Distance", difficulty: "Lako", url: "https://leetcode.com/problems/hamming-distance/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: ceo posao je jedan red, XOR i gotova metoda count_ones",
      summary: "Na koliko mesta se razlikuju binarni zapisi dva broja.",
      topics: ["Binary representation", "Bit manipulation", "Hamming distance"],
      techniques: ["Clearing the lowest set bit", "Digit by digit", "XOR"],
      structures: ["Binary representation"],
      rust: ["Bit shifts", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "x", label: "x", size: 14 }, { id: "y", label: "y", size: 14 }],
      presets: [
        { label: "Šest razlika", values: { x: "1000", y: "1337" } },
        { label: "LeetCode 1", values: { x: "1", y: "4" } },
        { label: "LeetCode 2", values: { x: "3", y: "1" } },
        { label: "Zamka: susedni brojevi", values: { x: "1023", y: "1024" } },
        { label: "Zajednički početak", values: { x: "1000000007", y: "1000000001" } },
        { label: "Jedna razlika, na vrhu", values: { x: "0", y: "1073741824" } },
        { label: "Isti brojevi", values: { x: "77", y: "77" } },
      ],
      parse(q) {
        const read = (text, name) => {
          const t = text.replace(/[\s_.]/g, "").toLowerCase();
          if (!/^(0b[01]{1,31}|\d{1,10})$/.test(t) || Number(t) > MAX) throw new Error(`${name}: ceo broj od 0 do 2147483647, ili binarno sa 0b na početku.`);
          return Number(t);
        };
        return { x: read(q.x, "x"), y: read(q.y, "y") };
      },
      random(rnd) {
        const top = 2 ** (1 + Math.floor(rnd() * 31)), any = () => Math.floor(rnd() * top), x = any();
        return { x, y: rnd() < 0.15 ? x : rnd() < 0.3 ? x ^ (2 ** Math.floor(rnd() * 31)) : any() };
      },
      valid: ({ x, y }, ans) => ans === distance(x, y),
    },
    scenes: [task, loop, clear, library],
    compare: {
      nLabel: "broj razlika",
      race: [1, 8, 16, 31],
      layouts: [["exact", "tačno n razlika, razbacane"], ["mixed", "od 0 do n razlika, izmešano"], ["low", "n razlika na najnižim mestima"]],
      benchNote: "Ovde n nije dužina ulaza, nego broj mesta na kojima se brojevi razlikuju, a vreme je za jedan par. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K, bez naredbe POPCNT. Svaki poziv dobija drugi par brojeva, čeka rezultat prethodnog i ide preko pokazivača na funkciju, pa je u vremenu i cena samog poziva. Sat se čita oko celog kruga od 50.000 parova.",
      verdictTitle: "Izabrano: XOR i count_ones",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), ns = (v) => `${num(Math.round(v * 10) / 10)} ns`, x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const e1 = at("exact", 1), e16 = at("exact", 16), e31 = at("exact", 31), names = { bit_by_bit: "bit po bit", xor_clear_lowest: "XOR i brisanje bita" }, kinds = { exact: "tačno toliko, razbacane", mixed: "izmešano do toliko", low: "na najnižim mestima" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((k) => { const worse = bench[l].filter((r) => r[k] < r.xor_count_ones * 0.95); return worse.length ? [`${names[k]}, ${kinds[l]}: za ${worse.map((r) => `${r.n} (${ns(r[k])} prema ${ns(r.xor_count_ones)})`).join(", ")}`] : []; }));
        return `<p>Najbolja složenost i isto vreme za svaki par: ${ns(e1.xor_count_ones)} za jednu razliku, ${ns(e31.xor_count_ones)} za 31, zajedno sa cenom poziva.</p>
        <ul><li><b>Sa naredbom POPCNT</b> isti račun traje ${ns(e16.popcnt)} umesto ${ns(e16.xor_count_ones)}, za 16 razlika. Naredba je tu upisana ručno; u programu se dobija opcijom prevodioca, bez izmene koda.</li>
        <li><b>Zašto ne bit po bit:</b> za 16 razbacanih razlika ${ns(e16.bit_by_bit)}, ${x(e16.bit_by_bit, e16.xor_count_ones)} puta više. Čak i za jednu razliku na slučajnom mestu je ${ns(e1.bit_by_bit)}, jer mora da dođe do nje.</li>
        <li><b>Zašto ne brisanje bita:</b> vreme raste sa brojem razlika. Za 16 je ${ns(e16.xor_clear_lowest)}, a za 31 ${ns(e31.xor_clear_lowest)}, ${x(e31.xor_clear_lowest, e31.xor_count_ones)} puta više od izabranog.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? `${loses.join("; ")}.` : "nigde."}</li></ul>`;
      },
      article: [
        ["Koliko koraka za isti par", `
          <table><thead><tr><th>rešenje</th><th>od čega zavisi</th><th>1.000 i 1.337</th><th>0 i 2<sup>30</sup></th><th>1.023 i 1.024</th></tr></thead><tbody>
          <tr><td>bit po bit</td><td>mesto najviše razlike</td><td>11 krugova</td><td>31 krug</td><td>11 krugova</td></tr>
          <tr><td>XOR i brisanje bita</td><td>broj razlika</td><td>6 krugova</td><td>1 krug</td><td>11 krugova</td></tr>
          <tr><td>XOR i count_ones</td><td>ni od čega</td><td>isti koraci</td><td>isti koraci</td><td>isti koraci</td></tr></tbody></table>`],
        ["Kada bi brisanje bita ipak bilo pravo", `
          <p>Kad se zna da su razlike retke, a program mora da radi i na procesoru bez POPCNT. Ili kad ne treba samo broj razlika, nego i <b>gde</b> su: ${code("trailing_zeros")} pročita mesto najniže jedinice, a brisanje je skloni i pripremi sledeću.</p>`],
        ["Gde se ovo sreće", `
          <ul><li><b>Slične slike:</b> svaka dobije otisak od 64 bita, a mali broj razlika znači da su slike skoro iste.</li>
          <li><b>Greške u prenosu:</b> kodovi se biraju tako da su dozvoljene poruke međusobno daleko. Tada pogrešan bit ne može da pretvori jednu u drugu.</li>
          <li><b>Izmena skupa prava:</b> dva skupa zapisana kao ${concept("bitmaska", "bitmaske")}, i pitanje koliko se prava promenilo.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tabela za bajt i ručno sabiranje u grupama.</b> To su načini da se prebroje jedinice, a ne da se nađu razlike. Obrađeni su i izmereni u ${problem("0191", "number_of_1_bits", "poredjenje", "zadatku 191")}.</li>
          <li><b>XOR, pa bit po bit.</b> Petlja kao u prvom rešenju, samo nad jednim brojem umesto nad dva. Broj krugova je isti.</li>
          <li><b>Poređenje dva teksta</b> dobijena sa ${code('format!("{x:031b}")')}. Zauzima memoriju za nešto što staje u registar; u testovima služi kao nezavisan uzor.</li></ul>`],
      ],
    },
  });
})();
