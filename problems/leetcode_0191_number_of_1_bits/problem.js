// Number of 1 Bits: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const ones = (n) => `${n} ${plural(n, "jedinica", "jedinice", "jedinica")}`;
  const onesAcc = (n) => `${n} ${plural(n, "jedinicu", "jedinice", "jedinica")}`;
  const MAX = 2 ** 31 - 1;

  // ---------- račun ----------
  const bin = (v, w = 32) => (v >>> 0).toString(2).padStart(w, "0");
  const bit = (v, k) => Number(bin(v)[31 - k]);
  /** Nezavisno od scena: jedinice u tekstu. */
  const count = (v) => bin(v).split("1").length - 1;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  /** Mesta jedinica, od najnižeg. */
  const spots = (v) => range(32).filter((k) => bit(v, k));
  const length = (n) => n.toString(2).length;

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** x polja za mesto p; mesto 31 je krajnje levo. Između četvorki je mali razmak. */
  const X = (p) => 20 + (31 - p) * 22 + Math.floor((31 - p) / 4) * 2;
  const bitCell = (key, p, y, v, state) => mark.cell(key, X(p), y, 20, 28, v, { size: 15, state });
  const places = (y, ps = [31, 24, 23, 16, 15, 8, 7, 0]) => ps.map((p) => mark.text("pl" + p, X(p) + 10, y, p, { anchor: "middle", cls: "label", size: 11 }));
  /** Polje koje pokriva mesta od `low` do `low + size - 1`. */
  const wide = (key, low, size, y, h, v, o = {}) => mark.cell(key, X(low + size - 1), y, X(low) + 20 - X(low + size - 1), h, v, o);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko jedinica ima binarni zapis", height: 300,
    lead: "Dat je pozitivan ceo broj. Zapiši ga u binarnom obliku i vrati koliko u tom zapisu ima jedinica. Taj broj se zove i Hamingova težina.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Broj 11 je u ${concept("binarni-zapis", "binarnom zapisu")} 1011, pa je odgovor 3. Broj 128 je 10000000, i odgovor je 1. Broj 2.147.483.645 ima 31 cifru, i samo jednu nulu među njima, pa je odgovor 30.</p>`],
      ["Veličina broja ne govori ništa", `
        <p>Veći broj ne znači više jedinica: 127 ih ima sedam, a 128 jednu. Ne pomaže ni parnost, ni zbir dekadnih cifara. Mora se pogledati sam zapis.</p>`],
      ["Broji se po delovima, bilo kojim", `
        <p>Jedinica vredi isto na svakom mestu, jer se ne sabiraju vrednosti 2<sup>k</sup>, nego samo komadi. Zato zapis sme da se iseče kako god odgovara, da se svaki deo prebroji posebno, i da se rezultati saberu bilo kojim redom. Na tome počivaju sva četiri rešenja, a razlikuju se po veličini dela:</p>
        <ul><li>deo je jedan bit, i obrađuju se redom;</li>
        <li>deo je jedna jedinica zajedno sa nulama desno od nje, pa se nule preskaču;</li>
        <li>deo je bajt, a odgovor za bajt je unapred upisan u tabelu;</li>
        <li>delovi se udvostručuju: parovi, četvorke, bajtovi, i svi se obrađuju u isto vreme.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Broj je od 1 do 2<sup>31</sup> − 1.</b> Najviši bit je uvek 0, pa jedinica ima od 1 do 31.</li>
        <li><b>Potpis je menjan.</b> Danas je <code>hamming_weight(n: i32) -&gt; i32</code>. Ranije je bio <code>hammingWeight(n: u32)</code>, pa se u starijim tekstovima sreću primeri kao 4.294.967.293 sa 31 jedinicom. Rešenja ovde računaju bez znaka, i provereno je da tačno rade za svih 2<sup>32</sup> ulaza.</li></ul>`],
      ["Pitanje za kraj", `
        <p>Zadatak na kraju pita: ako se funkcija poziva mnogo puta, kako bi se ubrzala? Uobičajen odgovor je tabela, treće rešenje. Merenje pokazuje da ona jeste brza, ali da zbirovi u grupama postižu gotovo isto bez ikakve tabele, a nad celim nizom brojeva i više od toga.</p>`],
    ],
    frames({ n }) {
      const f = [], k = count(n), bytes = [3, 2, 1, 0].map((j) => count((n >>> (8 * j)) & 255)), halves = [bytes[0] + bytes[1], bytes[2] + bytes[3]];
      f.push({ say: `Broj ${fmt(n)} zapisan sa 32 bita. Mesta se broje zdesna, od 0 do 31. Traži se koliko ima jedinica, a ne koliko vrede.` });
      f.push({ packed: true, say: k === 1 ? "Jedinica je samo jedna. Izvučena iz zapisa, vredi isto kao da je stajala na bilo kom drugom mestu." : `Kad se jedinice izvuku iz zapisa i poređaju, vidi se da ih je ${k}. Pri tom je nestalo mesto sa kog su došle, i to ne smeta: za brojanje je svako mesto isto.` });
      f.push({ trap: true, say: "Zamka: iz veličine broja se ništa ne vidi. 127 ima sedam jedinica, a za jedan veći broj, 128, samo jednu. Dodavanje jedinice je sve jedinice desno pretvorilo u nule." });
      f.push({ parts: 8, counts: bytes, say: `Ključno zapažanje: zapis sme da se iseče na delove. U četiri bajta je ${bytes.join(" + ")} = ${k}.` });
      f.push({ parts: 16, counts: halves, say: `Sa drugačijim delovima zbir je isti: po polovinama je ${halves.join(" + ")} = ${k}. Zato delovi mogu da budu bitovi, bajtovi ili grupe koje rastu, i mogu da se broje istovremeno.` });
      f.push({ parts: 32, counts: [k], done: true, answer: k, say: `Odgovor je <b>${k}</b>. Rešenja se razlikuju samo po tome koliki deo obrade odjednom.` });
      return f;
    },
    draw(f, { n }) {
      if (f.trap) {
        const row = (key, v, y) => [label(key + "l", 170, y + 25, `${v} =`, { size: 18 }), ...[...bin(v, 8)].map((c, i) => mark.cell(key + i, 250 + i * 36, y, 32, 38, c, { size: 18, state: c === "1" ? "compare" : "idle" })), label(key + "r", 556, y + 25, ones(count(v)), { size: 16 })];
        return [...row("t", 127, 70), ...row("u", 128, 150), center("c", 250, "veći broj, manje jedinica")];
      }
      const m = [label("a", 20, 24, `n = ${fmt(n)}`), ...places(46)], on = spots(n);
      m.push(...range(32).map((p) => bitCell((f.packed ? "e" : "b") + p, p, 54, f.packed && bit(n, p) ? "" : bit(n, p), f.packed ? (bit(n, p) ? "ghost" : "dim") : bit(n, p) ? (f.parts ? "seen" : "active") : "idle")));
      if (f.packed) m.push(label("b", 20, 142, "samo jedinice"), ...[...on].reverse().map((p, i) => bitCell("b" + p, 31 - i, 154, 1, "found")), center("c", 240, ones(on.length)));
      if (f.parts) {
        m.push(...f.counts.map((c, i) => wide(`g${f.parts}_${i}`, 32 - f.parts * (i + 1), f.parts, 100, 40, c, { size: 20, state: f.done ? "found" : "active" })));
        m.push(label("b", 20, 170, f.parts === 32 ? "ceo broj" : `jedinica u svakom delu od ${f.parts} bitova`));
        if (!f.done) m.push(center("c", 230, `${f.counts.join(" + ")} = ${on.length}`, 20));
        else m.push(center("c", 230, `odgovor: ${on.length}`, 20));
      }
      return m;
    },
  };

  /** Red sakupljenih jedinica; ključ je mesto sa kog je jedinica došla, pa ona klizi naniže. */
  const tray = (y, got, state) => [label("tr", 20, y - 10, "sakupljene jedinice"), ...got.map((p, i) => bitCell("b" + p, 31 - i, y, 1, state(p)))];

  // ---------- 1. bit po bit ----------
  const loop = {
    id: "bit_po_bit", tab: "1. Bit po bit", name: "Bit po bit", file: "bit_by_bit", technique: ["Digit by digit"], title: "Dodaj najniži bit, pa pomeri", height: 300,
    time: "O(w)", space: "O(1)",
    lead: "Najniži bit je 0 ili 1, pa može pravo u zbir. Zatim se ceo broj pomeri za jedno mesto udesno, i sledeći bit dođe na red.",
    pro: "Nema šta da se dokazuje, i lako se menja da broji nešto drugo", con: "Plaća i svaku nulu ispod najviše jedinice; na razbacanim jedinicama najsporije",
    why: [["Prednost", "Jedna petlja, bez ijednog trika."], ["Mana", "Za broj 2<sup>30</sup> ima 31 krug, a jedinica je samo jedna."]],
    article: [
      ["Ideja", `
        <p>Isto kao sabiranje cifara dekadnog broja: ostatak pri deljenju sa 10 je poslednja cifra, a deljenje sa 10 je odbaci. Vidi ${concept("cifra-po-cifra", "Cifra po cifra")}. Ovde je osnova 2, pa je ostatak <code>rest &amp; 1</code>, a deljenje <code>rest &gt;&gt; 1</code>.</p>
        <p>Pošto je cifra baš 0 ili 1, zbir cifara je ujedno i broj jedinica. Zato nema ni uslova <code>if</code>.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga važi: <code>count</code> i broj jedinica u <code>rest</code> zajedno daju odgovor. Na početku je <code>count</code> nula, a <code>rest</code> ceo broj. Krug skine jedan bit sa <code>rest</code> i doda ga u <code>count</code>, pa zbir ostane isti. Na kraju je <code>rest</code> nula, i sve je u <code>count</code>.</p>`],
      ["Kada petlja staje", `
        <p>Kod obrtanja bitova u <a href="../leetcode_0190_reverse_bits/index.html#bit_po_bit">zadatku 190</a> petlja je morala da ide do kraja, jer su i nule ispred broja menjale rezultat. Ovde ne menjaju, pa sme da stane čim je ostatak nula. Broj krugova je zato mesto najviše jedinice plus jedan.</p>`],
      ["Zamka: znak", `
        <p>Kod tipa <code>i32</code> pomeranje udesno dopisuje <b>znak</b>. Negativan broj tako nikad ne postane nula: od −1 posle pomeranja opet ostane −1, i petlja se ne završi. Zadatak ne daje negativne brojeve, ali je pretvaranje u <code>u32</code> besplatno i uklanja problem. Vidi ${concept("pomeranje-bitova", "Pomeranje bitova")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(w)</b>, gde je w broj bitova: ovde najviše 31 krug. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Broj jedinica je tipa <code>u32</code>, jer je i <code>rest &amp; 1</code> tog tipa, a tek na kraju se pretvara u <code>i32</code>, kako potpis traži.</li>
        <li>Prevodilac korišćen ovde (rustc 1.91.1) ovu petlju ostavlja kao petlju. Ne zamenjuje je naredbom za brojanje ni kad je procesor ima, za razliku od sledećeg rešenja.</li></ul>`],
    ],
    frames({ n }) {
      const f = [], len = length(n), body = ["count += rest & 1;", "rest >>= 1;"];
      f.push({ t: 0, was: 0, hl: ["let mut rest = n as u32;", "let mut count = 0;"], say: "Gore je ostatak broja. Bitovi će izlaziti zdesna, jedinice se skupljaju dole, a nule se samo odbacuju." });
      let was = 0;
      for (const t of [...[1, 2, 3, 4, 8, 12, 16, 20, 24, 28].filter((v) => v < len), len]) {
        const c = count(n % 2 ** t), step = t - was, part = c - count(n % 2 ** was);
        f.push({ t, was, hl: body, say: t === 1 ? `Najniži bit je ${bit(n, 0)}${bit(n, 0) ? ", i zbir postaje 1" : ", pa zbir ostaje 0"}. Ostatak se pomeri za jedno mesto udesno.`
          : step === 1 ? `Na redu je mesto ${t - 1}, a tu je ${bit(n, t - 1)}. ${bit(n, t - 1) ? `Zbir je sada ${c}.` : c === count(n % 2 ** (t - 2)) && t > 2 && !bit(n, t - 2) ? "Opet krug bez koristi." : "Krug je potrošen, a zbir se nije promenio."}`
            : `Još ${step} ${plural(step, "krug", "kruga", "krugova")}, i u njima ${part ? ones(part) : "nijedne jedinice"}. Zbir je ${c}.`.replace("i u njima nijedne jedinice", "a među njima nema nijedne jedinice").replace("i u njima", "među njima") });
        was = t;
      }
      const k = count(n), idle = len - k;
      f.push({ t: len, was: len, done: true, answer: k, hl: ["count as i32"], say: `Ostatak je nula, pa dalje nema šta da se nađe. Odgovor je <b>${k}</b>, posle ${len} ${plural(len, "kruga", "kruga", "krugova")}. ${idle ? `Od toga ${plural(idle, "je", "su", "je")} ${idle} ${plural(idle, "krug potrošen", "kruga potrošena", "krugova potrošeno")} na nule.` : "Nijedan krug nije potrošen na nulu, jer ih unutar broja nema."}` });
      return f;
    },
    draw(f, { n }) {
      const m = [label("a", 20, 24, "rest, ostatak broja"), ...places(46), label("t", W - 20, 24, `krugova: ${f.t}`, { anchor: "end" })];
      for (let p = 0; p < 32; p++) {
        const k = p + f.t;
        m.push(k < 32 ? bitCell("b" + k, p, 54, bit(n, k), p === 0 && !f.done ? "active" : "idle") : bitCell("g" + p, p, 54, 0, "ghost"));
      }
      const got = spots(n).filter((p) => p < f.t);
      m.push(...tray(160, got, (p) => (f.done ? "found" : p >= f.was ? "active" : "seen")), center("c", 240, f.done ? `odgovor: ${got.length}` : `count = ${got.length}`, 20));
      return m;
    },
  };

  // ---------- 2. brisanje najnižeg bita ----------
  const clear = {
    id: "brisanje", tab: "2. Brisanje najnižeg bita", name: "Brisanje najnižeg bita", file: "clear_lowest", technique: ["Clearing the lowest set bit"], title: "Jedan krug briše jednu jedinicu", height: 350,
    time: "O(k)", space: "O(1)",
    lead: "Presek broja sa brojem za jedan manjim briše njegovu najnižu jedinicu, i ništa drugo. Koliko puta to može da se uradi pre nule, toliko je jedinica.",
    pro: "Nule ne koštaju ništa; za broj sa nekoliko jedinica najbrže u merenju", con: "Broj krugova zavisi od ulaza, a kad se on menja od poziva do poziva, procesor pogrešno predvidi kraj petlje",
    why: [["Prednost", "Radi onoliko koliko ima jedinica, a ne koliko ima bitova."], ["Mana", "Za broj sa 31 jedinicom je skoro jednako spor kao bit po bit."]],
    article: [
      ["Ideja", `
        <p>Oduzimanje jedinice pozajmljuje od najniže jedinice. Ona postane nula, a nule desno od nje postanu jedinice. Sve levo ostaje netaknuto. Kad se to preseče sa starim brojem, od najniže jedinice nadesno ostanu same nule, a levi deo je isti u oba.</p>
        <p>Trik ima posebnu stranicu: ${concept("brisanje-najnizeg-bita", "Brisanje najnižeg bita")}. Poznat je i kao Kerniganov postupak.</p>`],
      ["Zašto je tačno", `
        <p>Svaki krug smanji broj jedinica u <code>rest</code> za tačno jednu, i poveća <code>count</code> za jedan. Petlja stane kad jedinica više nema. Broj krugova je zato baš broj jedinica.</p>`],
      ["Zašto uslov mora da bude pre oduzimanja", `
        <p>Za <code>rest = 0</code> bi <code>rest - 1</code> kod tipa bez znaka izašlo ispod nule. U razvojnoj verziji program tu prekida rad. Uslov <code>while rest != 0</code> to isključuje, jer se proverava pre svakog oduzimanja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k)</b>, gde je k broj jedinica, od 1 do 31. Slučajan broj od 31 bita ih ima u proseku 15 ili 16, pa je to otprilike upola manje krugova nego bit po bit. <b>Memorija, O(1).</b></p>`],
      ["Cena nepredvidive petlje", `
        <p>Procesor unapred pogađa da li će se petlja nastaviti. Kad svi brojevi imaju isti broj jedinica, brzo nauči gde je kraj. Kad se broj jedinica menja, kraj promaši i mora da odbaci započeti posao. U merenju se to vidi kao razlika između rasporeda „tačno n jedinica“ i „od 1 do n, izmešano“: već za n = 2 izmešan ulaz traje primetno duže, iako ima manje krugova.</p>`],
      ["Šta prevodilac uradi", `
        <p>Podrazumevano se Rust prevodi za najstarije procesore svoje porodice, i petlja ostaje petlja. Ako se dozvoli naredba <code>popcnt</code> (<code>-C target-feature=+popcnt</code>), rustc 1.91.1 prepozna ovaj trik i <b>celu petlju</b> zameni jednom naredbom. To je provereno u mašinskom kodu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>rest &amp;= rest - 1</code> prvo izračuna desnu stranu, pa upiše presek.</li>
        <li><code>count</code> je ovde odmah <code>i32</code>: prevodilac tip zaključi iz povratne vrednosti, jer se brojač ne meša sa <code>rest</code>.</li></ul>`],
    ],
    frames({ n }) {
      const f = [], k = count(n), on = spots(n), STEP = ["rest &= rest - 1;", "count += 1;"];
      let rest = n;
      f.push({ rest, got: 0, hl: ["let mut rest = n as u32;"], say: `Početni broj. Najniža jedinica je na mestu ${on[0]}, i nju treba ukloniti jednim potezom, bez prolaska kroz nule.` });
      on.forEach((low, i) => {
        const minus = rest - 1, next = (rest & minus) >>> 0;
        if (i === 0) f.push({ rest, minus, low, got: 0, hl: ["while rest != 0 {"], say: low ? `Kad se oduzme 1, jedinica na mestu ${low} postane 0, a ${plural(low, "nula", "nule", "nula")} desno od nje ${low % 10 === 1 && low !== 11 ? "postane 1" : "postanu 1"}. Levo od nje se ništa nije promenilo.` : "Najniža jedinica je na samom kraju, pa oduzimanje promeni samo nju. Desno od nje nema ničega." });
        f.push({ rest, minus, next, low, got: i, hl: STEP, say: i === 0 ? "Presek ostavlja jedinicu samo tamo gde je imaju oba reda. U istaknutom delu je nigde nema, pa je najniža jedinica obrisana, a sve ostale su tu. To je jedan krug, i brojač je 1."
          : i === 1 ? `${low - on[0] > 1 ? `Sledeća jedinica je na mestu ${low}. ${plural(low - on[0] - 1, "Nula između se nije obilazila", "Nule između se nisu obilazile", "Nule između se nisu obilazile")}.` : `Sledeća jedinica je odmah pored, na mestu ${low}.`} Brojač je 2.`
            : `Briše se jedinica sa mesta ${low}. Brojač je ${i + 1}.` });
        rest = next;
      });
      const len = length(n);
      f.push({ rest: 0, got: k, done: true, answer: k, hl: ["pub fn hamming_weight"], say: `Ostala je nula. Odgovor je <b>${k}</b>, u ${k} ${plural(k, "krugu", "kruga", "krugova")}${len > k ? `. Bit po bit bi ih trebalo ${len}` : ", koliko i bit po bit, jer nula u broju nema"}.` });
      return f;
    },
    draw(f, { n }) {
      const on = spots(n), part = (p) => f.low != null && p <= f.low, m = [label("a", 20, 24, "rest"), ...places(46)];
      m.push(...range(32).map((p) => bitCell(bit(f.rest, p) ? "b" + p : "z" + p, p, 54, bit(f.rest, p), part(p) ? "compare" : bit(f.rest, p) ? "seen" : "idle")));
      if (f.minus != null) m.push(label("m", 20, 112, "rest − 1"), ...range(32).map((p) => bitCell("m" + p, p, 122, bit(f.minus, p), part(p) ? "compare" : bit(f.minus, p) ? "seen" : "idle")));
      if (f.next != null) m.push(label("n", 20, 180, "presek, novi rest"), ...range(32).map((p) => bitCell("n" + p, p, 190, bit(f.next, p), p === f.low ? "active" : part(p) ? "dim" : bit(f.next, p) ? "found" : "idle")));
      m.push(...tray(268, on.slice(0, f.got), () => (f.done ? "found" : "seen")), center("c", 332, f.done ? `odgovor: ${f.got}` : `count = ${f.next != null ? f.got + 1 : f.got}`, 20));
      return m;
    },
  };

  // ---------- 3. tabela ----------
  const table = {
    id: "tabela", tab: "3. Tabela za bajt", name: "Tabela za bajt", file: "byte_table", technique: ["Direct addressing"], title: "Četiri čitanja i tri sabiranja", height: 340,
    time: "O(w)", space: "O(1)",
    lead: "Za svaki od 256 bajtova je broj jedinica unapred upisan u tabelu. Ceo broj ima četiri bajta, pa su dovoljna četiri čitanja.",
    pro: "Uvek isti broj koraka; ista zamisao radi za bilo kakvo pitanje o bajtu", con: "Tabela mora da bude u brzoj memoriji procesora, a čitanja ne mogu da se obave za više brojeva odjednom",
    why: [["Prednost", "Kad se pozivi nadovezuju jedan na drugi, u merenju je za dlaku najbrža na gustim brojevima."], ["Mana", "Nad nizom brojeva gubi više nego dvostruko od zbirova u grupama."]],
    article: [
      ["Ideja", `
        <p>Tabela za sve brojeve od 31 bita bi imala dve milijarde mesta. Za jedan bajt ih ima 256. Pošto se jedinice smeju brojati po delovima, mala tabela je dovoljna, a bajt je ujedno i mesto u njoj: ${concept("direktno-adresiranje", "direktno adresiranje")}.</p>`],
      ["Kako tabela nastaje", `
        <p>Bajt b bez poslednjeg bita je b / 2. To je manji broj, pa je njegov odgovor već upisan. Ostaje da se doda poslednji bit:</p>
        <p><code>table[b] = table[b / 2] + (b &amp; 1)</code></p>
        <p>Ovo je mali primer ${concept("dinamicko-programiranje", "dinamičkog programiranja")}: svaki odgovor se dobija iz jednog ranijeg, jednim sabiranjem.</p>`],
      ["Zašto je tačno", `
        <p>Svaki bit broja pripada tačno jednom bajtu. Zbir četiri odgovora zato svaku jedinicu broji jednom. Redosled bajtova nije važan, za razliku od <a href="../leetcode_0190_reverse_bits/index.html#tabela">zadatka 190</a>, gde je i on morao da se okrene.</p>`],
      ["Veličina tabele", `
        <p>Sa polubajtima je tabela 16 mesta, a čitanja osam. Sa po 16 bitova su dva čitanja, ali tabela zauzima 64 KB i ne staje u najbrži deo memorije procesora, koji na računaru za merenje ima 32 KB. Bajt je uobičajena sredina.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(w):</b> w / 8 čitanja, ovde četiri. <b>Memorija, O(1):</b> 256 bajtova, jednom za ceo program.</p>`],
      ["Šta merenje ne vidi", `
        <p>U merenju je tabela stalno u upotrebi, pa je uvek u brzoj memoriji. U programu koji između poziva radi nešto drugo, ona lako ispadne odatle, i prvo sledeće čitanje traje mnogo duže od celog računa. To ovde nije mereno.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>const ONES: [u8; 256] = { … }</code> izvršava blok pri prevođenju. U ${concept("const", "const")} bloku petlja <code>for</code> nije dozvoljena, pa stoji <code>while</code>.</li>
        <li><code>${concept("from-be-bytes-i-to-be-bytes", "to_be_bytes")}</code> pretvara broj u niz od četiri bajta, i sa negativnim brojem radi isto, bez pretvaranja tipa.</li>
        <li><code>${concept("sum-i-product", "sum")}</code> sabira onaj tip koji dobije. Sabiranje pravo u <code>u8</code> bi ovde stalo (najviše 32), ali rezultat mora da bude <code>i32</code>, pa se pretvara pre sabiranja.</li></ul>`],
    ],
    frames({ n }) {
      const f = [], bytes = [3, 2, 1, 0].map((j) => (n >>> (8 * j)) & 255), v = Math.max(...bytes);
      f.push({ read: 0, hl: ["let bytes = n.to_be_bytes();"], say: `Broj se podeli na četiri bajta: ${bytes.join(", ")}. Svaki je broj od 0 do 255, pa može da bude mesto u tabeli.` });
      f.push({ read: 0, build: v, hl: ["table[b] = table[b / 2] + (b as u8 & 1);"], say: `Odakle tabela, na primeru bajta ${v}: bez poslednjeg bita to je ${v >> 1}, i tu već piše ${count(v >> 1)}. Dodaje se poslednji bit, ${v & 1}, i upisuje ${count(v)}. Sve se to desi pri prevođenju, pre prvog poziva.` });
      let sum = 0;
      bytes.forEach((b, i) => {
        sum += count(b);
        f.push({ read: i + 1, look: i, sum, hl: ["bytes.iter().map(|&b| i32::from(ONES[usize::from(b)])).sum()"], say: i === 0 ? `Bajt ${b} je mesto u tabeli, i tu piše ${count(b)}. Osam bitova je prebrojano jednim čitanjem.` : b === 0 ? "Bajt 0 nema jedinica. I ovo čitanje se obavi: proveravati da li je nula bi koštalo više nego što štedi." : `Bajt ${b}: u tabeli piše ${count(b)}. Zbir je ${sum}.` });
      });
      f.push({ read: 4, sum, done: true, answer: sum, hl: ["pub fn hamming_weight"], say: `Odgovor je <b>${sum}</b>. Za svaki broj su potrebna tačno četiri čitanja, ma koliko jedinica imao.` });
      return f;
    },
    draw(f, { n }) {
      const bytes = [3, 2, 1, 0].map((j) => (n >>> (8 * j)) & 255), m = [label("a", 20, 24, "n, po bajtovima")];
      m.push(...range(32).map((p) => { const i = 3 - Math.floor(p / 8); return bitCell("b" + p, p, 36, bit(n, p), i === f.look ? "active" : i < f.read ? "dim" : bit(n, p) ? "seen" : "idle"); }));
      bytes.forEach((b, i) => m.push(mark.text("v" + i, X(27 - 8 * i) - 2, 84, `bajt ${b}`, { anchor: "middle", size: 14 })));
      const row = (key, v, w, x, y, state) => [...bin(v, w)].map((c, j) => mark.cell(key + j, x + j * 30, y, 28, 32, c, { size: 16, state: state(j) }));
      const show = (v, state) => [label("l1", 90, 130, `mesto ${v}`), ...row("q", v, 8, 90, 142, state)];
      if (f.look != null) {
        const v = bytes[f.look];
        m.push(...show(v, () => "active"), mark.link("ar", 340, 158, 476, 158, { arrow: true, state: "active" }), label("l2", 490, 130, `ONES[${v}]`), mark.cell("z", 490, 140, 60, 36, count(v), { size: 20, state: "found" }));
      }
      if (f.build != null) {
        const v = f.build;
        m.push(...show(v, (j) => (j === 7 ? "active" : "seen")), mark.link("ar", 340, 158, 476, 158, { arrow: true, state: "active" }), label("l2", 490, 130, `ONES[${v}] = ONES[${v >> 1}] + ${v & 1}`), mark.cell("z", 490, 140, 60, 36, count(v), { size: 20, state: "found" }));
      }
      m.push(label("o", 20, 216, "pročitano"), ...bytes.map((b, i) => wide("o" + i, 24 - 8 * i, 8, 228, 36, i < f.read ? count(b) : "", { size: 20, state: i >= f.read ? "ghost" : f.done ? "found" : i === f.look ? "active" : "seen" })));
      if (f.sum != null) m.push(center("c", 312, f.done ? `odgovor: ${f.sum}` : `zbir do sada: ${f.sum}`, 20));
      return m;
    },
  };

  // ---------- 4. zbirovi u grupama ----------
  const LEVELS = [
    { size: 2, hl: "x -= (x >> 1) & 0x5555_5555;", name: "parovi" },
    { size: 4, hl: "x = (x & 0x3333_3333) + ((x >> 2) & 0x3333_3333);", name: "četvorke" },
    { size: 8, hl: "x = (x + (x >> 4)) & 0x0F0F_0F0F;", name: "bajtovi" },
  ];
  const PRODUCT = "(x.wrapping_mul(0x0101_0101) >> 24) as i32";
  const sums = {
    id: "zbirovi", tab: "4. Zbirovi u grupama", name: "Zbirovi u grupama", file: "parallel_sums", best: true, technique: ["Divide and conquer"], title: "Parovi, četvorke, bajtovi, i jedno množenje", height: 360,
    time: "O(log w)", space: "O(1)",
    lead: "Broj se gleda kao red malih brojača, jedan pored drugog. Jedna operacija sabere sve susedne brojače odjednom, pa ih je posle svakog koraka upola manje, a svaki pokriva dvaput više bitova.",
    pro: "Uvek isti, mali broj operacija, bez petlje, grananja i čitanja memorije; nad nizom prevodilac obrađuje više brojeva odjednom", con: "Maske i red operacija se ne vide iz koda; za broj sa malo jedinica gubi od brisanja najnižeg bita",
    why: [["Zašto je izabrano", "Najbolja složenost, isto vreme za svaki ulaz, i isti mašinski kod kao gotova metoda."], ["U stvarnom programu", "Piši <code>n.count_ones()</code>. To je ovaj isti postupak, ili jedna naredba ako je procesor dozvoljen."]],
    article: [
      ["Ideja", `
        <p>Svaki bit je već brojač: koliko jedinica ima na tom mestu, 0 ili 1. Dva susedna brojača se saberu i zbir se upiše na mesto koje su zajedno zauzimali, u dva bita. Zatim se isto uradi sa parovima, pa sa četvorkama. To je ${concept("podeli-pa-vladaj", "podeli pa vladaj")}, ali bez rekurzije: svih 16 parova stoji u istom broju, pa ih jedno sabiranje procesora obradi <b>sve u isto vreme</b>.</p>`],
      ["Zašto ima mesta", `
        <p>Sme se sabirati u jednom broju samo ako nijedan zbir ne pređe u susedni brojač. U grupi od s bitova može biti najviše s jedinica, a to mora da stane u s bitova:</p>
        <table><thead><tr><th>grupa</th><th>najveći zbir</th><th>najviše što staje</th></tr></thead><tbody>
        <tr><td>2 bita</td><td>2</td><td>3</td></tr><tr><td>4 bita</td><td>4</td><td>15</td></tr><tr><td>8 bitova</td><td>8</td><td>255</td></tr><tr><td>ceo broj, u jednom bajtu</td><td>32</td><td>255</td></tr></tbody></table>`],
      ["Prvi korak: zašto oduzimanje", `
        <p>Par bitova (a, b) je broj 2a + b, a treba da postane a + b. Dovoljno je da se oduzme a, gornji bit para. Izraz <code>(x &gt;&gt; 1) &amp; 0x5555_5555</code> spusti gornji bit svakog para na donje mesto i odseče ostalo. Pozajmljivanja između parova nema, jer je a uvek manje ili jednako 2a + b.</p>
        <p>Isti rezultat daje i <code>(x &amp; 0x5555_5555) + ((x &gt;&gt; 1) &amp; 0x5555_5555)</code>, koji je lakši za razumevanje. Oduzimanje ima jednu operaciju manje. Važnije je da rustc 1.91.1 samo taj oblik prepoznaje kao brojanje jedinica, i menja ga jednom naredbom kad sme.</p>`],
      ["Drugi i treći korak: maska pre ili posle", `
        <p>Kod parova se maska stavlja <b>pre</b> sabiranja, na oba sabirka. Dva para mogu da daju 2 + 2 = 4, a to ne staje u dva bita, pa susedni brojači moraju prvo da se sklone.</p>
        <p>Kod četvorki je zbir najviše 4 + 4 = 8, a u četiri bita staje do 15. Zato se može prvo sabrati, pa tek onda jednom maskom odseći višak.</p>`],
      ["Poslednji korak: množenje kao sabiranje", `
        <p>Broj <code>0x0101_0101</code> ima jedinicu na početku svakog bajta. Množenje njime je zbir četiri kopije, pomerene za 0, 8, 16 i 24 mesta. U najvišem bajtu se tada nađu sva četiri brojača jedan ispod drugog, i saberu se. Pomeranje za 24 mesta udesno ostavi samo taj bajt.</p>
        <p>Delovi kopija koji izađu iznad 32 bita namerno otpadaju. Zato stoji <code>${concept("wrapping-add", "wrapping_mul")}</code>: obično množenje bi u razvojnoj verziji prekinulo program zbog prekoračenja, čim u nekom od viših bajtova ima jedinica.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log w):</b> za 32 bita tri koraka i množenje, koje zamenjuje poslednja dva. Za 64 bita su koraci isti, samo su maske duže. <b>Memorija, O(1).</b> Nema grananja, pa vreme ne zavisi od ulaza.</p>`],
      ["Odnos prema gotovoj metodi", `
        <p>Provereno je u mašinskom kodu, sa rustc 1.91.1 i <code>opt-level=3</code>. Bez posebnih opcija se <code>count_ones</code> prevede u <b>potpuno iste naredbe</b> kao ova funkcija; prevodilac je od dve funkcije ostavio jednu. Uz <code>-C target-feature=+popcnt</code> obe postanu jedna naredba, <code>popcnt</code>.</p>
        <p>Rust podrazumevano ne koristi <code>popcnt</code>, jer ga prvi 64-bitni procesori nisu imali. Za program koji radi samo na jednom računaru se uključuje sa <code>-C target-cpu=native</code>.</p>`],
    ],
    frames({ n }) {
      const f = [], k = count(n), level = (size) => range(32 / size).map((i) => count((n >>> (size * i)) & (2 ** size - 1)));
      f.push({ shown: 0, hl: ["let mut x = n as u32;"], say: "Svaki bit je brojač koji kaže koliko jedinica ima na njegovom mestu: nula ili jedna. Susedni brojači će se sabirati, svi u isto vreme." });
      f.push({ pairs: true, hl: [LEVELS[0].hl], say: "Par bitova (a, b) vredi 2a + b, a treba da bude a + b. Zato se od njega oduzme a. Ovo su sva četiri slučaja: 11 vredi 3, a posle oduzimanja piše 10, dakle 2." });
      const two = level(2), four = level(4), eight = level(8), full = two.findIndex((v) => v === 2);
      f.push({ shown: 1, hl: [LEVELS[0].hl], say: `Sva 16 parova su obrađena jednim oduzimanjem. Svaki sada kaže koliko je jedinica bilo u njegova dva bita. Ispod brojača je njegov zapis${full >= 0 ? ", na primer 10 tamo gde su bile dve" : ""}.`.replace("Sva 16 parova su obrađena", "Svih 16 parova je obrađeno") });
      f.push({ shown: 2, hl: [LEVELS[1].hl], say: `Susedni parovi se saberu u brojač od četiri bita. Maska je pre sabiranja, jer bi 2 + 2 = 4 izašlo iz dva bita i pokvarilo suseda. ${Math.max(...four) === 4 ? "Ovde takva četvorka i postoji." : `Ovde je najveća četvorka ${Math.max(...four)}.`}` });
      f.push({ shown: 3, hl: [LEVELS[2].hl], say: "Susedne četvorke se saberu u bajt. Zbir je najviše 8 i staje u četiri bita, pa je ovde dovoljna jedna maska, posle sabiranja. Ostala su četiri brojača." });
      f.push({ product: 1, hl: [PRODUCT], say: "Ostaje zbir četiri bajta. Množenje sa 0x01010101 pravi četiri kopije broja, svaku za bajt više ulevo od prethodne." });
      f.push({ product: 2, hl: [PRODUCT], say: `Istaknuta kolona je najviši bajt rezultata. U njoj su se sastala sva četiri brojača: ${[...eight].join(" + ")} = ${k}. Ono levo od nje ne staje u 32 bita i otpada, pa mora <code>wrapping_mul</code>.` });
      f.push({ product: 3, done: true, answer: k, hl: ["pub fn hamming_weight"], say: `Pomeranje za 24 mesta udesno ostavi samo najviši bajt. Odgovor je <b>${k}</b>, bez ijedne petlje, i sa istim brojem operacija za svaki ulaz.` });
      return f;
    },
    draw(f, { n }) {
      const level = (size) => range(32 / size).map((i) => count((n >>> (size * i)) & (2 ** size - 1)));
      if (f.pairs) {
        const col = [150, 290, 420, 560], out = ["par ab", "vredi 2a + b", "oduzme se a", "ostaje a + b"].map((t, i) => label("h" + i, col[i] + 32, 60, t, { anchor: "middle" }));
        [0, 1, 2, 3].forEach((v, r) => { const a = v >> 1, y = 76 + r * 50; out.push(mark.cell("p" + r, col[0], y, 64, 38, bin(v, 2), { state: "active" }), mark.cell("q" + r, col[1], y, 64, 38, v), mark.cell("s" + r, col[2], y, 64, 38, `− ${a}`, { state: a ? "compare" : "idle" }), mark.cell("t" + r, col[3], y, 64, 38, bin(v - a, 2), { state: "found" }), mark.text("u" + r, col[3] + 80, y + 25, `= ${v - a}`, { size: 16 })); });
        out.push(center("c", 310, "x − ((x >> 1) & 0x5555_5555)"));
        return out;
      }
      if (f.product) {
        const eight = level(8), w = 86, x = (c) => 58 + c * (w + 6), out = [];
        // kolona 3 je najviši bajt rezultata; 0, 1 i 2 su iznad 32 bita
        out.push(label("cut", x(0), 28, "izvan 32 bita, otpada"), label("top", x(3) + w / 2, 28, "najviši bajt", { anchor: "middle" }));
        range(4).forEach((s) => range(4).forEach((j) => {
          const c = 6 - j - s, lost = c < 3;
          out.push(mark.cell(`k${s}_${j}`, x(c), 44 + s * 48, w, 36, eight[j], { state: lost ? "dim" : c === 3 ? (f.product > 1 ? "active" : "seen") : "seen" }));
        }));
        range(4).forEach((s) => out.push(label("r" + s, x(6) + w + 8, 67 + s * 48, s ? `<< ${8 * s}` : "x")));
        if (f.product > 1) out.push(...range(4).map((c) => { const v = range(4).reduce((t, s) => { const j = 6 - s - (c + 3); return t + (j >= 0 && j < 4 ? eight[j] : 0); }, 0); return mark.cell("z" + c, x(c + 3), 248, w, 40, v, { state: c === 0 ? "found" : f.done ? "dim" : "idle" }); }), label("zl", x(2) + w - 6, 273, "zbir kolone", { anchor: "end" }));
        if (f.done) out.push(center("c", 336, `odgovor: ${count(n)}`, 20));
        return out;
      }
      const m = [label("a", 20, 20, "bitovi"), ...range(32).map((p) => bitCell("b" + p, p, 30, bit(n, p), f.shown === 0 ? (bit(n, p) ? "active" : "idle") : f.shown === 1 ? (bit(n, p) ? "compare" : "idle") : "dim"))];
      LEVELS.slice(0, f.shown).forEach(({ size, name }, i) => {
        const y = 92 + i * 84;
        m.push(label("n" + size, 20, y - 8, name), ...level(size).map((v, j) => wide(`g${size}_${j}`, j * size, size, y, 32, v, { size: 17, sub: bin(v, size), state: i + 1 === f.shown ? (v ? "active" : "idle") : i + 2 === f.shown ? (v ? "compare" : "idle") : "dim" })));
      });
      return m;
    },
  };

  LC.start({
    strict: true,
    number: 191, title: "Number of 1 Bits", difficulty: "Lako", url: "https://leetcode.com/problems/number-of-1-bits/",
    meta: {
      date: "2026-12-20",
      card: "samo vežba: u programu se zove gotova metoda count_ones, a ona je ovaj isti postupak",
      summary: "Prebroj jedinice u binarnom zapisu broja (Hamingova težina).",
      topics: ["Binary representation", "Bit manipulation"],
      techniques: ["Clearing the lowest set bit", "Digit by digit", "Direct addressing", "Divide and conquer"],
      structures: ["Array"],
      rust: ["const", "from_be_bytes and to_be_bytes", "Bit shifts", "sum and product", "trailing_zeros and count_ones", "wrapping_add"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 34 }],
      presets: [
        { label: "Razbacane jedinice", values: { n: "369885313" } },
        { label: "LeetCode 1", values: { n: "11" } },
        { label: "LeetCode 2: jedna jedinica", values: { n: "128" } },
        { label: "LeetCode 3: skoro sve", values: { n: "2147483645" } },
        { label: "Jedinica na vrhu", values: { n: "1073741824" } },
        { label: "Binarno: četvorke", values: { n: "0b1010110011110000" } },
      ],
      parse(v) {
        const t = v.n.replace(/[\s_.]/g, "").toLowerCase();
        if (!/^(0b[01]{1,32}|\d{1,10})$/.test(t)) throw new Error("n: ceo broj, ili binarno sa 0b na početku.");
        const n = Number(t);
        if (n < 1 || n > MAX) throw new Error("n: od 1 do 2147483647, što je 2³¹ − 1.");
        return { n };
      },
      random(rnd) {
        const top = 2 ** (1 + Math.floor(rnd() * 31));
        return { n: rnd() < 0.2 ? top - 1 : Math.max(1, Math.floor(rnd() * top)) };
      },
      valid: ({ n }, ans) => ans === count(n),
    },
    scenes: [task, loop, clear, table, sums],
    compare: {
      nLabel: "broj jedinica u broju",
      race: [1, 8, 16, 31],
      layouts: [["exact", "tačno n jedinica, razbacane"], ["mixed", "od 1 do n jedinica, izmešano"], ["low", "n jedinica na najnižim mestima"]],
      benchNote: "Ovde n nije dužina ulaza, nego koliko broj ima jedinica, a vreme je za jedan broj. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv čeka rezultat prethodnog i ide preko pokazivača na funkciju, pa je u vremenu i cena samog poziva.",
      verdictTitle: "Izabrano: zbirovi u grupama",
      verdict(bench, num) {
        const at = (l, n, k) => bench[l].find((x) => x.n === n)[k], ns = (v) => `${num(Math.round(v * 10) / 10)} ns`, x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const pct = (a, b) => Math.round((a / b - 1) * 100);
        const best = (l, n) => at(l, n, "parallel_sums");
        const tab = ["exact", "mixed", "low"].flatMap((l) => bench[l].map((r) => pct(r.byte_table, r.parallel_sums))), few = bench.exact.filter((r) => r.clear_lowest < r.parallel_sums * 0.97).map((r) => r.n), small = bench.low.filter((r) => r.bit_by_bit < r.parallel_sums * 0.97).map((r) => r.n);
        const lost = [
          few.length ? `brisanje najnižeg bita je brže za najviše ${onesAcc(few.at(-1))}: za jednu ${ns(at("exact", 1, "clear_lowest"))} prema ${ns(best("exact", 1))} (dok svi brojevi imaju isto toliko jedinica; kad se to menja od poziva do poziva, prednost brzo nestane)` : null,
          small.length ? `bit po bit je brže samo za brojeve do ${2 ** small.at(-1) - 1}: kad su jedinice na ${small.at(-1) === 1 ? "najnižem mestu" : `najniža ${small.at(-1)} mesta`}, ima toliko i krugova` : null,
          Math.min(...tab) < -3 ? `tabela je u ovom rasporedu poziva od ${Math.abs(Math.max(...tab))} do ${Math.abs(Math.min(...tab))} % brža` : null].filter(Boolean);
        return `<p>Najbolja složenost i isto vreme za svaki ulaz: ${ns(best("exact", 1))} za broj sa jednom jedinicom, ${ns(best("exact", 31))} za broj sa 31, zajedno sa cenom poziva.</p>
        <ul><li><b>Gotova metoda:</b> <code>count_ones</code> za 16 jedinica traje ${ns(at("exact", 16, "library"))}, a izabrano ${ns(best("exact", 16))}. To su iste naredbe, pa je svaka razlika između ta dva samo netačnost merenja. Zato <b>u stvarnom programu treba pisati nju</b>.</li>
        <li><b>Zašto ne bit po bit:</b> za 16 razbacanih jedinica ${ns(at("exact", 16, "bit_by_bit"))}, ${x(at("exact", 16, "bit_by_bit"), best("exact", 16))} puta više.</li>
        <li><b>Zašto ne brisanje najnižeg bita:</b> vreme raste sa brojem jedinica, i za 31 je ${ns(at("exact", 31, "clear_lowest"))}, ${x(at("exact", 31, "clear_lowest"), best("exact", 31))} puta više.</li>
        <li><b>Zašto ne tabela:</b> razlika u lancu poziva je mala, a čim se obrađuje ceo niz, tabela gubi (vidi ispod). Uz to joj treba memorija koja mora da bude pri ruci.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? lost.join("; ") + "." : "nigde za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Od čega zavisi broj koraka", `
          <table><thead><tr><th>rešenje</th><th>korak obradi</th><th>369.885.313 (7 jedinica)</th><th>2.147.483.645 (30 jedinica)</th></tr></thead><tbody>
          <tr><td>bit po bit</td><td>jedan bit</td><td>29 krugova</td><td>31 krug</td></tr>
          <tr><td>brisanje najnižeg bita</td><td>jednu jedinicu i nule ispod nje</td><td>7 krugova</td><td>30 krugova</td></tr>
          <tr><td>tabela za bajt</td><td>osam bitova</td><td>4 čitanja</td><td>4 čitanja</td></tr>
          <tr><td>zbirovi u grupama</td><td>sve brojače odjednom</td><td>3 koraka i množenje</td><td>3 koraka i množenje</td></tr></tbody></table>`],
        ["Jedan broj ili ceo niz", `
          <p>Glavno merenje vezuje pozive u lanac. Kad funkcija prođe kroz niz nezavisnih brojeva i prevodilac je ugradi u petlju, slika se menja. Jednokratna proba, zbir jedinica za 4.096 slučajnih brojeva od 31 bita, vreme po broju:</p>
          <table><thead><tr><th>rešenje</th><th>podrazumevano</th><th>sa <code>popcnt</code></th></tr></thead><tbody>
          <tr><td>bit po bit</td><td>oko 27 ns</td><td>oko 28 ns</td></tr>
          <tr><td>brisanje najnižeg bita</td><td>oko 19 ns</td><td>oko 0,7 ns</td></tr>
          <tr><td>tabela za bajt</td><td>oko 1,6 ns</td><td>oko 1,6 ns</td></tr>
          <tr><td>zbirovi u grupama</td><td>oko 0,7 ns</td><td>oko 0,7 ns</td></tr>
          <tr><td><code>count_ones</code></td><td>oko 0,7 ns</td><td>oko 0,7 ns</td></tr></tbody></table>
          <p>Zbirovi su sve same operacije nad bitovima, pa ih procesor radi nad više brojeva odjednom. Tabela to ne može, jer svaki bajt čita sa drugog mesta.</p>`],
        ["Jedna naredba", `
          <p>Skoro svi današnji procesori imaju naredbu koja broji jedinice. Kod 64-bitnih Intelovih i AMD-ovih zove se <code>popcnt</code>. Kad je dozvoljena, rustc 1.91.1 u nju pretvori i <code>count_ones</code>, i izabrano rešenje, i petlju sa brisanjem najnižeg bita. Petlju bit po bit, tabelu i oblik izabranog rešenja sa pet običnih sabiranja ostavi kakvi jesu.</p>
          <p>Zato vredi pisati ono što se misli: <code>count_ones()</code> će biti dobro prevedeno svuda, a za ručni oblik to zavisi od toga da li ga prevodilac prepozna.</p>`],
        ["Gde se brojanje jedinica sreće", `
          <ul><li><b>Veličina skupa</b> zapisanog kao ${concept("bitmaska", "bitmaska")}: koliko je članova izabrano.</li>
          <li><b>Hamingovo rastojanje</b>, broj mesta na kojima se dva zapisa razlikuju: <code>(a ^ b).count_ones()</code>. Tako se porede otisci slika i otkrivaju greške u prenosu.</li>
          <li><b>Provera stepena dvojke:</b> tačno jedna jedinica, kao u <a href="../leetcode_0231_power_of_two/index.html">zadatku 231</a>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Samo <code>count_ones()</code>.</b> Ispravno u jednom redu, ali bi scena bila prazna. Izmereno je uz ostala, i navedeno u zaključku.</li>
          <li><b>Pet sabiranja umesto množenja.</b> Ista zamisao do kraja, bajtovi pa polovine. Prikazana je na stranici ${concept("zamena-grupa-bitova", "Zamena grupa bitova")}. Malo je duža, i prevodilac je ne prepoznaje.</li>
          <li><b>Maska koja se pomera ulevo.</b> Umesto broja se pomera jedinica u maski. Ista petlja, samo uvek prođe svih 32 mesta.</li>
          <li><b>Pretvaranje u tekst.</b> <code>format!("{n:b}")</code> i brojanje znakova. Zauzima memoriju za nešto što staje u registar; služi u testovima kao uzor.</li></ul>`],
      ],
    },
  });
})();
