// Permutation Sequence: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
  const show = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const orders = (n) => `${show(n)} ${plural(n, "redosled", "redosleda", "redosleda")}`;
  const blocks = (n) => `${n} ${plural(n, "blok", "bloka", "blokova")}`;
  const digits = (n) => Array.from({ length: n }, (_, i) => i + 1);
  const H = 300;

  /** Tačan odgovor, nezavisno od scena: preskakanje blokova. */
  function solve(n, k) {
    const rest = digits(n); let skip = k - 1, out = "";
    for (let c = n; c; c--) { const b = fact(c - 1); out += rest.splice(Math.floor(skip / b), 1)[0]; skip %= b; }
    return out;
  }
  function next(a) {
    let i = a.length - 2; while (a[i] > a[i + 1]) i--;
    let j = a.length - 1; while (a[j] < a[i]) j--;
    const b = [...a]; [b[i], b[j]] = [b[j], b[i]];
    return { order: [...b.slice(0, i + 1), ...b.slice(i + 1).reverse()], i, j };
  }

  // ---------- zajedničko crtanje ----------
  const CW = 48, STEP = 56, X0 = 130;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 15, ...o });
  /** Red polja sa nazivom levo; `cells` je spisak [ključ, tekst, stanje, natpis ispod]. */
  const line = (key, title, y, cells) => [label(key + "l", 20, y + 26, title), ...cells.map(([k, t, state, sub], i) => mark.cell(k, X0 + i * STEP, y, CW, 40, t, { state, sub }))];
  const bottom = (t) => mark.text("formula", 20, H - 26, t ?? "", { size: 17, cls: "strong" });

  // ---------- zadatak ----------
  /** Blokovi po prvoj cifri: koliko redosleda ima svaki i gde počinje. */
  function blockRow(f, y) {
    const w = Math.min(96, 700 / f.list.length);
    return f.list.map((d, i) => mark.cell("b" + f.level + "_" + d, 20 + i * w, y, w - 8, 44, `${f.prefix}${d}…`.replace("…", f.size > 1 ? "…" : ""), { size: f.prefix.length + 2 > 8 ? 11 : f.prefix.length > 3 ? 13 : 17, state: f.hot === i ? "found" : f.hot != null && i < f.hot ? "seen" : "idle", sub: f.size > 1 ? `${f.list.length > 6 ? "" : "od "}${show(f.from + i * f.size)}.` : `${show(f.from + i)}.` }));
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koji je redosled k-ti po redu?", height: H, fromLeft: true,
    lead: "Cifre od 1 do n mogu da se poređaju na n! načina. Kad se ti redosledi napišu od najmanjeg do najvećeg, koji je na mestu k? Prvi ima broj 1.",
    frames({ n, k }) {
      const f = [], want = solve(n, k), total = fact(n);
      f.push({ list: digits(n), prefix: "", size: fact(n - 1), from: 1, level: 0, hot: null, say: n === 1 ? "Postoji samo jedna cifra, pa i samo jedan redosled." : `Redosleda ima ${n}! = ${show(total)}. Pošto su poređani po veličini, prvo idu svi koji počinju sa 1, pa svi sa 2, i tako dalje. Svaka grupa ih ima jednako: ${show(fact(n - 1))}.` });
      let rest = digits(n), from = 1, prefix = "";
      for (let c = n; c > 1 && f.length < 5; c--) {
        const size = fact(c - 1), i = Math.floor((k - from) / size);
        f.push({ list: rest, prefix, size, from, level: n - c, hot: i, say: `Traži se ${show(k)}. po redu. ${size > 1 ? `Blok „${prefix}${rest[i]}…“ pokriva mesta od ${show(from + i * size)} do ${show(from + (i + 1) * size - 1)}, pa je ${prefix ? "sledeća" : "prva"} cifra ${rest[i]}.` : `Ostala su još dva redosleda, i to je „${prefix}${rest[i]}…“.`}` });
        from += i * size; prefix += rest[i]; rest = rest.filter((_, q) => q !== i);
      }
      f.push({ list: rest, prefix, size: fact(rest.length - 1), from, level: prefix.length, hot: rest.indexOf(+want[prefix.length]), ok: true, want, answer: want, say: `Na mestu ${show(k)} je ${code(want)}. Traži se samo taj jedan, pa nema razloga da se prave svi.` });
      return f;
    },
    draw: (f, { n, k }) => [label("q", 20, 34, `n = ${n}, k = ${show(k)}, ukupno ${show(fact(n))}`), ...blockRow(f, 90), bottom(f.want ?? "")],
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>n = 3: 123  132  213  231  312  321
          1.   2.   3.   4.   5.   6.

n = 3, k = 3  ->  "213"
n = 4, k = 9  ->  "2314"
n = 3, k = 1  ->  "123"</pre>
        <p>Poredak je ${concept("leksikografski-poredak", "leksikografski")}: poredi se prva cifra, pa druga, i tako dalje. Pošto su svi iste dužine, to je isto što i poređenje po veličini broja.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>n je od 1 do 9, pa je svaki element jedna cifra.</li>
        <li>k je od 1 do n!, dakle redosled uvek postoji. Za n = 9 ih je 362.880.</li></ul>`],
      ["Zamka: brojanje od jedan", `
        <p>Zadatak mesta broji od 1, a deljenje i indeksi rade od nule. Prvi korak svakog dobrog rešenja je zato <b>k − 1</b>: koliko redosleda treba preskočiti.</p>
        <p>Greška se ne vidi na svakom primeru. Vidi se kad je k tačno na kraju bloka. Za n = 4 blok ima šest redosleda, pa je 12. poslednji u drugom bloku. Ko podeli 12 / 6 = 2, uzme treći blok i pogreši. Ko podeli 11 / 6 = 1, uzme drugi. Početni primer je baš taj.</p>`],
      ["Četiri rešenja", `
        <ol><li>kreni od prvog i k − 1 put pređi na sledeći;</li>
        <li>preskači cele blokove i vadi cifre iz spiska;</li>
        <li>izračunaj koliko manjih cifara stoji desno od svake, pa sastavi redosled od kraja;</li>
        <li>preskači blokove, a spisak cifara drži u jednom broju.</li></ol>`],
    ],
  };

  // ---------- 1. redom ----------
  const walk = {
    id: "redom", tab: "1. Redom", name: "Sledeći redosled", file: "next_order", title: "Pređi na sledeći, k − 1 put", height: H, fromLeft: true,
    time: "O(n!)", space: "O(n)",
    lead: "Počne se od najmanjeg redosleda. Korak iz zadatka 31 od svakog pravi prvi veći, i ponavlja se dok se ne stigne do k-tog.",
    pro: "Koristi već rešen zadatak, i usput prođe i sve manje redoslede", con: "Posao raste sa k, a k ide do n!",
    why: [["Prednost", "Nema računanja sa faktorijelima."], ["Mana", "Pravi svih k − 1 redosleda koje niko ne traži."]],
    frames({ n, k }) {
      const f = [], STEP_HL = ["digits.swap(i, j);", "digits[i + 1..].reverse();"];
      let a = digits(n);
      f.push({ a, at: 1, hl: ["let mut digits: Vec<u8> = (b'1'..=b'9').take(n as usize).collect();"], say: `Prvi redosled je ${code(a.join(""))}: cifre po veličini. ${k === 1 ? "Traži se baš prvi." : `Do ${show(k)}. treba ${show(k - 1)} ${plural(k - 1, "korak", "koraka", "koraka")}.`}` });
      const all = k <= 14;
      for (let t = 2; t <= k; t++) {
        const s = next(a); a = s.order;
        if (all || t <= 8 || t > k - 3) f.push({ a, at: t, i: s.i, hl: STEP_HL, say: `${t === 2 ? `Zdesna se traži prva cifra iza koje stoji veća. Menja se sa najmanjom većom iz repa, a rep se obrne. ` : ""}${show(t)}. je ${code(a.join(""))}. Promenilo se sve od mesta ${s.i} nadalje.` });
        else if (t === 9) f.push({ a, at: t, i: s.i, gap: true, hl: ["for _ in 1..k {"], say: `I tako dalje, korak po korak. Ovde se preskače prikaz ${show(k - 11)} ${plural(k - 11, "redosleda", "redosleda", "redosleda")}, ali program mora da ih napravi sve.` });
      }
      f.push({ a, at: k, ok: true, answer: a.join(""), hl: ["digits.into_iter().map(char::from).collect()"], say: `Stiglo se do ${show(k)}. po redu: ${code(a.join(""))}. Napravljeno je ${orders(k)}, a upotrebljen je samo poslednji.` });
      return f;
    },
    draw: (f, { k }) => [label("at", 20, 40, f.gap ? "…" : `${show(f.at)}. od ${show(k)}`), ...line("d", "digits", 90, f.a.map((d, i) => ["v" + d, d, f.ok ? "found" : f.i == null || i < f.i ? "idle" : i === f.i ? "active" : "compare", String(i)])), bottom(f.a.join(""))],
    article: [
      ["Ideja", `
        <p>Zadatak <a href="../leetcode_0031_next_permutation/index.html">31 (Next Permutation)</a> od jednog redosleda pravi prvi veći. Ako se krene od najmanjeg i to uradi k − 1 put, stigne se do k-tog. Objašnjenje samog koraka je tamo, na sceni sa obrtanjem repa.</p>`],
      ["Zašto je tačno", `
        <p>Svaki korak daje <b>najmanji veći</b> redosled, pa nijedan ne može da se preskoči. Posle t koraka iza nas je tačno t redosleda, i na redu je onaj sa brojem t + 1.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n!)</b> u najgorem slučaju, kad je k = n!. Jedan korak je u proseku jeftin: najčešće se menjaju samo poslednje dve ili tri cifre. Ali koraka za n = 9 može da bude 362.879.</p>
        <p><b>Memorija, O(n).</b></p>`],
      ["Kada je ovo dobro", `
        <p>Kad trebaju <b>svi</b> redosledi od prvog do k-tog. Tada se posao ne baca. Tako radi jedno rešenje u <a href="../leetcode_0046_permutations/index.html#sledeci">zadatku 46</a>. Za samo jedan redosled je uzaludan skoro sav.</p>`],
      ["Detalji u Rustu", `<p>${concept("rposition", "rposition")} traži zdesna, a <code>b'1'..=b'9'</code> su bajtovi cifara, pa ih na kraju ${concept("char-from", "char::from")} pretvara u znakove bez računanja.</p>`],
    ],
  };

  // ---------- 2. blokovi ----------
  const skipping = {
    id: "blokovi", tab: "2. Blokovi", name: "Preskakanje blokova", file: "skip_blocks", title: "Preskoči sve sa pogrešnim početkom", height: H, fromLeft: true,
    time: "O(n²)", space: "O(n)",
    lead: "Redosledi sa istom prvom cifrom stoje zajedno, i svaki takav blok ima (n − 1)! redosleda. Deljenje kaže koji je blok pravi, a ostatak mesto u njemu. Isto se ponovi za sledeću cifru.",
    pro: "Nijedan redosled se ne pravi uzalud, a kod je kratak i prati objašnjenje", con: "Vađenje iz spiska pomera sve preostale cifre",
    why: [["Prednost", "Najlakše se izvede na papiru. Ako pišeš napamet, uzmi ovo."], ["Zamka", "Deli se k − 1, a ne k."]],
    frames({ n, k }) {
      const f = [], rest = digits(n);
      let skip = k - 1, block = fact(n), order = "";
      const snap = (o) => f.push({ rest: [...rest], skip, block, order, ...o });
      snap({ hl: ["let mut skip = k as usize - 1;"], say: `Traži se ${show(k)}. redosled, pa ih ispred njega ima ${show(skip)}. Toliko treba preskočiti.` });
      for (let c = n; c >= 1; c--) {
        block /= c;
        const i = Math.floor(skip / block), big = c > 1;
        snap({ hot: i, text: `${show(skip)} / ${show(block)} = ${i}, ostatak ${show(skip % block)}`, hl: ["block /= count;", "order.push(rest.remove(skip / block));"], say: big ? `${order ? `Iza ${code(order)} može da dođe` : "Na prvo mesto može"} ${c} ${plural(c, "cifra", "cifre", "cifara")}, a svaka otvara blok od ${show(block)} ${plural(block, "redosleda", "redosleda", "redosleda")}. ${i ? `${blocks(i)} ${plural(i, "staje", "staju", "staje")} u ${show(skip)}, pa ${plural(i, "se preskače", "se preskaču", "se preskače")}.` : `U ${show(skip)} ne staje nijedan ceo blok, pa je pravi prvi.`} Cifra na mestu ${i} je ${rest[i]}.` : `Ostala je samo cifra ${rest[0]}, i ona ide na kraj.` });
        order += rest.splice(i, 1)[0];
        skip %= block;
        if (big) snap({ hl: ["skip %= block;"], say: `${order.at(-1)} ide u rezultat i nestaje iz spiska. Unutar izabranog bloka treba preskočiti još ${show(skip)}.` });
      }
      snap({ ok: true, answer: order, hl: ["let mut order = String::with_capacity(n);"], say: `Redosled je ${code(order)}. ${n > 1 ? `Bilo je dovoljno ${n} ${plural(n, "deljenje", "deljenja", "deljenja")}, a redosleda ispred njega ima ${show(k - 1)}.` : ""}` });
      return f;
    },
    draw: (f, { n }) => [label("s", 20, 34, `skip = ${show(f.skip)}`), label("b", 240, 34, `block = ${show(f.block)}`), ...line("r", "rest", 62, f.rest.map((d, i) => ["v" + d, d, f.hot == null ? "idle" : i === f.hot ? "active" : i < f.hot ? "seen" : "idle", String(i)])), ...line("o", "order", 168, digits(n).map((_, i) => [i < f.order.length ? "v" + f.order[i] : "g" + i, f.order[i] ?? "", i < f.order.length ? (f.ok || (f.hot == null && i === f.order.length - 1) ? "found" : "seen") : "ghost"])), bottom(f.text)],
    article: [
      ["Ideja", `
        <p>Da tražiš reč na slovo M u rečniku, ne bi čitao sve od A. Preskočio bi cele delove. Ovde je to još lakše, jer se tačno zna koliko je koji deo dugačak.</p>
        <pre>n = 4, blokovi po prvoj cifri, po 3! = 6 redosleda

1…  mesta  1 do 6
2…  mesta  7 do 12
3…  mesta 13 do 18
4…  mesta 19 do 24</pre>
        <p>Kad je prva cifra poznata, ostaje isti zadatak sa tri preostale cifre i manjim brojem za preskakanje.</p>`],
      ["Zašto je tačno", `
        <p>Redosledi su poređani po prvoj cifri, pa su oni sa istom prvom cifrom jedan do drugog. Iza prve cifre ostatak može da stoji na (n − 1)! načina, koja god cifra bila prva. Zato su blokovi jednaki, i broj preskočenih se dobija običnim deljenjem.</p>
        <p>Unutar bloka su redosledi opet poređani po veličini, sada po drugoj cifri. Isti zaključak važi do kraja.</p>`],
      ["Veza sa faktorijelnim zapisom", `
        <p>Količnici koji redom izlaze iz deljenja su cifre broja k − 1 u ${concept("faktorijelni-brojni-sistem", "faktorijelnom brojnom sistemu")}. Za k = 12 i n = 4 to su 1, 2, 1, 0, jer je 11 = 1 · 3! + 2 · 2! + 1 · 1! + 0 · 0!. Sledeće rešenje kreće baš od toga.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Cifara ima n, a ${concept("vec-remove", "remove")} posle svake pomera ostatak spiska. Za n = 9 je to najviše 36 pomeranja, prema 362.879 koraka prethodnog rešenja.</p>
        <p><b>Memorija, O(n)</b> za spisak preostalih cifara.</p>`],
      ["Zamke", `
        <ul><li><b>k umesto k − 1.</b> Greši samo na kraju bloka, pa lako prođe nekoliko proba. Za k = n! bi <code>remove</code> tražio mesto kog nema, i program bi stao.</li>
        <li><b>swap_remove umesto remove.</b> Brži je, ali dovodi poslednju cifru na upražnjeno mesto. Spisak mora da ostane sortiran, inače sledeći količnik pokazuje na pogrešnu cifru.</li></ul>`],
    ],
  };

  // ---------- 3. zdesna ----------
  const right = {
    id: "zdesna", tab: "3. Od kraja", name: "Od kraja", file: "from_the_right", title: "Koliko manjih stoji desno?", height: H, fromLeft: true,
    time: "O(n²)", space: "O(1)",
    lead: "Broj k − 1 se zapiše u faktorijelnom sistemu: deli se sa 1, pa sa 2, pa sa 3. Svaka cifra zapisa kaže koliko manjih brojeva stoji desno od tog mesta, i redosled se sastavlja zdesna nalevo.",
    pro: "Nema ni spiska preostalih ni faktorijela", con: "Teže se objasni: upisani brojevi se usput menjaju",
    why: [["Prednost", "Jedini radni niz postaje rezultat."], ["Ključ", "Ubacivanje novog broja pomera za jedan sve koji nisu manji od njega."]],
    frames({ n, k }) {
      const f = [], order = Array(n).fill(null), code_ = Array(n).fill(null);
      let skip = k - 1;
      const snap = (o) => f.push({ order: [...order], digits: [...code_], skip, ...o });
      snap({ hl: ["let mut skip = k as usize - 1;"], say: `Ispred traženog je ${show(skip)} ${plural(skip, "redosled", "redosleda", "redosleda")}. Taj broj sadrži ceo odgovor, samo ga treba raspakovati, krećući od poslednjeg mesta.` });
      for (let base = 1; base <= n; base++) {
        const at = n - base, v = skip % base, was = skip;
        skip = Math.floor(skip / base); code_[at] = v;
        snap({ at, text: `${show(was)} = ${show(skip)} · ${base} + ${v}`, hl: ["let smaller = (skip % base) as u8;", "skip /= base;"], say: `${base === 1 ? "Deljenje sa 1 uvek daje ostatak 0: desno od poslednjeg mesta nema nikoga, pa ni manjih." : `Ostatak pri deljenju sa ${base} je ${v}. Na mestu ${at} dakle stoji broj od kog ${v === 0 ? "nijedan desno nije manji" : `${plural(v, "je", "su", "je")} desno ${v} ${plural(v, "manji", "manja", "manjih")}`}.`}` });
        const bumped = [];
        for (let j = at + 1; j < n; j++) if (order[j] >= v) { order[j]++; bumped.push(j); }
        order[at] = v;
        if (base > 1) snap({ at, bumped, hl: ["*later += u8::from(*later >= smaller);", "order[at] = smaller;"], say: `Broj ${v} dolazi na mesto ${at}. ${bumped.length ? `${bumped.length === 1 ? "Broj" : "Brojevi"} desno koji ${bumped.length === 1 ? "nije manji" : "nisu manji"} od njega ${bumped.length === 1 ? "raste" : "rastu"} za jedan, da ne bi bilo istih.${base < 4 ? " Njihov međusobni poredak ostaje isti." : ""}` : "Svi desno su manji, pa se ne menja ništa."} Desni deo je sada redosled brojeva od 0 do ${base - 1}.` });
      }
      const ans = order.map((d) => d + 1).join("");
      snap({ ok: true, answer: ans, hl: ["order.iter().map(|d| char::from(b'1' + d)).collect()"], say: `Brojevi su od 0 do ${n - 1}, a cifre kreću od 1, pa se svakom doda jedan: ${code(ans)}.` });
      return f;
    },
    draw: (f, { n }) => [label("s", 20, 34, `skip = ${show(f.skip)}`), label("w", 20, 115, "mesto vredi"), ...line("c", "manjih desno", 58, digits(n).map((_, i) => ["c" + i, f.digits[i] ?? "", f.digits[i] == null ? "ghost" : i === f.at && !f.bumped ? "active" : "seen", show(fact(n - 1 - i))])), ...line("o", "order", 168, digits(n).map((_, i) => ["o" + i, f.order[i] == null ? "" : f.ok ? f.order[i] + 1 : f.order[i], f.order[i] == null ? "ghost" : f.ok || (f.bumped && i === f.at) ? "found" : f.bumped?.includes(i) ? "compare" : "seen", String(i)])), bottom(f.text)],
    article: [
      ["Dva opisa istog redosleda", `
        <p>Redosled može da se opiše i bez samih cifara: za svako mesto napiši koliko <b>manjih</b> stoji desno od njega.</p>
        <pre>redosled        2  4  3  1
manjih desno    1  2  1  0      1 · 3! + 2 · 2! + 1 · 1! + 0 = 11</pre>
        <p>Zbir je 11, a 2431 je dvanaesti po redu. To je ${concept("faktorijelni-brojni-sistem", "faktorijelni zapis")} broja k − 1, i svaki broj od 0 do n! − 1 ima tačno jedan.</p>`],
      ["Kako se dobiju cifre zapisa", `
        <p>Isto kao cifre običnog broja, samo što se ne deli stalno sa 10, nego sa 1, pa 2, pa 3. Prvi ostatak pripada poslednjem mestu. Faktorijeli se nigde ne računaju.</p>`],
      ["Kako se od njih dobije redosled", `
        <p>Pretpostavi da je desni deo već redosled brojeva 0, 1, 2. Ispred njega treba staviti broj od kog su tačno dva manja. To je broj 2. Ali dvojka već postoji, pa ona i svi veći porastu za jedan: 0, 1, 3. Poredak među njima se time ne menja, pa ni ranije upisani brojevi manjih ne postaju netačni.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Posle svakog novog broja se prođu svi desno od njega. Za n = 9 to je 36 poređenja, i sva su nad susednim bajtovima.</p>
        <p><b>Memorija, O(1)</b> pored rezultata.</p>`],
      ["Detalji u Rustu", `
        <p><code>u8::from(uslov)</code> je 1 ili 0. Sabira se uvek, pa nema ${concept("pretraga-bez-grananja", "grananja")} čiji bi ishod procesor morao da pogađa. Znaci nastaju tek na kraju, ${concept("char-from", "char::from")}.</p>`],
      ["Zamka", `
        <p>Poređenje je <code>&gt;=</code>, a ne <code>&gt;</code>. Broj jednak novom takođe mora da se pomeri, inače bi u redosledu bila dva ista.</p>`],
    ],
  };

  // ---------- 4. u jednom broju ----------
  const packed = {
    id: "jedan_broj", tab: "4. Cifre u jednom broju", name: "Cifre u jednom broju", file: "packed_digits", title: "Spisak cifara je jedan heksadecimalan broj", height: H, fromLeft: true, best: true, technique: ["Quickselect"],
    time: "O(n)", space: "O(1)",
    lead: "Blokovi se preskaču isto kao ranije. Razlika je u spisku: preostale cifre stoje u jednom broju, svaka u svoja četiri bita. Vađenje cifre iz sredine je nekoliko radnji, ma koliko ih ostalo.",
    pro: "Vađenje cifre ne zavisi od dužine spiska, i ne zauzima memoriju", con: "Radi dok spisak staje u jedan broj: ovde do 15 cifara",
    why: [["Zašto je izabrano", "Najbolja složenost, i najbrže u svakom redu merenja."], ["Ključ", "Pomeranje za četiri bita pomera ceo spisak odjednom."]],
    frames({ n, k }) {
      const f = [], rest = digits(9);
      let skip = k - 1, block = fact(n), order = "", left = n;
      const snap = (o) => f.push({ rest: [...rest], skip, block, order, left, ...o });
      snap({ hl: ["let mut rest = 0x9_8765_4321_u64;"], say: `U heksadecimalnom zapisu je svaka cifra tačno četiri bita. Najmanja je desno, na mestu 0. ${n < 9 ? `Cifre veće od ${n} su takođe tu, ali se do njih nikad ne stiže.` : ""}` });
      for (let c = n; c >= 1; c--) {
        block /= c;
        const i = Math.floor(skip / block), was = skip;
        skip %= block;
        snap({ hot: i, text: `${show(was)} / ${show(block)} = ${i},  shift = 4 · ${i} = ${4 * i}`, hl: ["let shift = 4 * (skip / block);", "let digit = (rest >> shift & 0xF) as u8;"], say: `${c === n ? "Deljenje kao u drugom rešenju: koliko celih blokova staje u broj preskočenih. " : ""}Količnik je ${i}, pa je cifra na mestu ${i}, odnosno ${4 * i}. bitu. Tamo je ${rest[i]}.${c === n ? " Pomeranje udesno dovede ta četiri bita na kraj, a maska <code>0xF</code> odbaci ostale." : ""}` });
        order += rest[i]; rest.splice(i, 1); left--;
        snap({ moved: i, hl: ["let below = (1 << shift) - 1;", "rest = (rest >> 4 & !below) | (rest & below);"], say: `${c === n ? `Broj se sastavlja iz dva dela. Cifre iznad izvađene se spuste za jedno mesto, sve odjednom, a ${i ? `${i} ${plural(i, "niža ostaje", "niže ostaju", "nižih ostaje")} gde ${plural(i, "jeste", "jesu", "jeste")}` : "ispod nje nema nijedne"}.` : `Cifra ${order.at(-1)} je izvađena, i spisak je opet bez rupe.`}` });
      }
      snap({ ok: true, answer: order, hl: ["let mut order = String::with_capacity(n as usize);"], say: `Redosled je ${code(order)}. Svaka cifra je koštala jedno deljenje i nekoliko radnji nad bitovima.` });
      return f;
    },
    draw(f, { n }) {
      const X = (i) => 180 + (8 - i) * 60, cells = Array.from({ length: 9 }, (_, i) => f.rest[i] == null ? mark.cell("z" + i, X(i), 62, 52, 40, "0", { state: "ghost", sub: String(i) }) : mark.cell("v" + f.rest[i], X(i), 62, 52, 40, f.rest[i], { sub: String(i), state: i === f.hot ? "active" : f.moved != null && i >= f.moved && i < f.left ? "compare" : i >= f.left ? "dim" : "idle" }));
      return [label("s", 20, 34, `skip = ${show(f.skip)}`), label("b", 240, 34, `block = ${show(f.block)}`), label("rl", 20, 88, "rest, heksadec."), label("pl", 20, 119, "mesto"), ...cells, label("ol", 20, 194, "order"), ...digits(n).map((_, i) => mark.cell("o" + i, 180 + i * 60, 168, 52, 40, f.order[i] ?? "", { state: i >= f.order.length ? "ghost" : f.ok || (f.moved != null && i === f.order.length - 1) ? "found" : "seen" })), bottom(f.text)];
    },
    article: [
      ["Ideja", `
        <p>U drugom rešenju je jedini skup korak bio ${code("remove")}: iza izvađene cifre se sve pomera. Ali spisak ima najviše devet cifara, a za cifru su dovoljna četiri bita. Ceo spisak staje u 36 bitova, dakle u jedan <code>u64</code>, i onda je pomeranje svih cifara jedna radnja.</p>
        <pre>rest = 0x98765_4_321        vadi se cifra na mestu 3

iznad, spušteno:   0x98765___
ispod, isto:             0x321
zajedno:           0x98765321</pre>`],
      ["Zašto je tačno", `
        <p>Koja cifra treba, određuje isto pravilo o blokovima kao u <a href="#blokovi">drugom rešenju</a>. Ostaje da spisak posle vađenja bude isti kao posle <code>remove</code>:</p>
        <ul><li><code>below</code> ima jedinice na svim bitovima ispod izvađene cifre, pa <code>rest &amp; below</code> čuva niže cifre bez promene;</li>
        <li><code>rest &gt;&gt; 4 &amp; !below</code> uzima sve spušteno za jedno mesto, i briše ono što je palo ispod granice.</li></ul>
        <p>Izvađena cifra pri spuštanju padne tačno ispod granice, pa nestane sama.</p>`],
      ["Cifre iznad n", `
        <p>Broj <code>rest</code> uvek kreće sa svih devet cifara. Za n = 4 su cifre od 5 do 9 iznad potrebnih. Količnik je uvek manji od broja preostalih cifara, pa se do njih ne stiže.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Po jedno deljenje sa ostatkom i nekoliko radnji nad bitovima za svaku cifru. To važi dok spisak staje u jedan broj. Za proizvoljno veliko n bi spisak tražio više brojeva, i ova prednost bi nestala.</p>
        <p><b>Memorija, O(1)</b> pored rezultata.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>0x9_8765_4321_u64</code> je broj sa tipom u samom zapisu. Crte su samo radi čitanja. U 32 bita ne staje.</li>
        <li>Znak <code>&gt;&gt;</code> ima prednost nad <code>&amp;</code>, pa je <code>rest &gt;&gt; 4 &amp; !below</code> isto što i <code>(rest &gt;&gt; 4) &amp; !below</code>. Više na stranici ${concept("pomeranje-bitova", "Pomeranje bitova")}.</li>
        <li>Tip broja <code>1</code> u <code>(1 &lt;&lt; shift) - 1</code> prevodilac izvodi iz poređenja sa <code>rest</code>, pa je i on <code>u64</code>. Da je ostao <code>i32</code>, pomeranje za 32 bita bi bilo greška.</li></ul>`],
    ],
  };

  LC.start({
    number: 60, title: "Permutation Sequence", difficulty: "Teško", url: "https://leetcode.com/problems/permutation-sequence/",
    meta: {
      date: "2026-12-13", card: "samo vežba: k-ti redosled po redu se retko traži", summary: "Nađi k-ti po redu od svih n! redosleda cifara od 1 do n, bez pravljenja ostalih.",
      topics: ["Factorial", "Factorial number system", "Lexicographic order", "Math", "Bit manipulation", "Permutations"],
      techniques: ["Brute force", "Quickselect"],
      structures: ["String", "Vec"],
      rust: ["char::from", "Bit shifts", "rposition", "sum and product", "swap and reverse", "Vec::remove", "with_capacity"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 3 }, { id: "k", label: "k", size: 7 }],
      presets: [
        { label: "Kraj bloka", values: { n: "4", k: "12" } },
        { label: "LeetCode 1", values: { n: "3", k: "3" } },
        { label: "LeetCode 2", values: { n: "4", k: "9" } },
        { label: "LeetCode 3: prvi", values: { n: "3", k: "1" } },
        { label: "Devet cifara", values: { n: "9", k: "200000" } },
        { label: "Poslednji", values: { n: "5", k: "120" } },
        { label: "Jedna cifra", values: { n: "1", k: "1" } },
      ],
      parse(v) {
        const int = (t, name) => { if (!/^\d+$/.test(t)) throw new Error(`${name}: „${t}“ nije ceo broj od 1 naviše.`); return +t; };
        const n = int(v.n.trim(), "n"), k = int(v.k.trim().replace(/\./g, ""), "k");
        if (n < 1 || n > 9) throw new Error("n: mora da bude od 1 do 9.");
        if (k < 1 || k > fact(n)) throw new Error(`k: za n = ${n} mora da bude od 1 do ${show(fact(n))}.`);
        return { n, k };
      },
      random(rnd) { const n = 1 + Math.floor(rnd() * 7); return { n, k: 1 + Math.floor(rnd() * fact(n)) }; },
      valid({ n, k }, v) {
        // Broj manjih redosleda, izbrojan iz samog odgovora, mora da bude k - 1.
        const d = [...v].map(Number);
        return [...d].sort().join("") === digits(n).join("") && d.reduce((s, x, i) => s + d.slice(i + 1).filter((y) => y < x).length * fact(n - 1 - i), 0) === k - 1;
      },
    },
    scenes: [task, walk, skipping, right, packed],
    compare: {
      nLabel: "broj cifara",
      race: [3, 5, 7, 9],
      layouts: [["random", "k nasumično"], ["last", "poslednji, k = n!"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje je u posebnom procesu i prolazi kroz 256 vrednosti k. U prvom rasporedu su one nasumične, pa procesor ne može da nauči grananja napamet. Pravljenje rezultata se meri, a njegovo oslobađanje ne. Zadatak dozvoljava n do 9.",
      verdictTitle: "Izabrano: cifre u jednom broju",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const r = at("random", 9), l = at("last", 9), all = [...bench.random, ...bench.last], OTHER = { next_order: "sledeći redosled", skip_blocks: "blokovi", from_the_right: "od kraja" };
        const span = (f) => { const q = all.map((z) => z[f] / z.packed_digits), s = (v) => num(Math.round(v * 10) / 10); return `od ${s(Math.min(...q))} do ${s(Math.max(...q))}`; };
        const lost = all.flatMap((z) => { const b = Object.keys(OTHER).reduce((p, k) => (z[k] < z[p] ? k : p)); return z[b] < z.packed_digits * 0.97 ? [`za n = ${z.n}: ${OTHER[b]} ${round(z[b])} ns, izabrano ${round(z.packed_digits)} ns`] : []; });
        return `<p>Jedino je O(n): po jedno deljenje i nekoliko radnji nad bitovima za svaku cifru. Za n = 9 traje ${round(r.packed_digits)} ns, i to uključuje zauzimanje memorije za rezultat.</p>
        <ul><li><b>Zašto ne redom:</b> za n = 9 i nasumično k traje ${num(Math.round(r.next_order / 1e4) / 100)} ms, a za poslednji redosled ${num(Math.round(l.next_order / 1e4) / 100)} ms, dakle ${num(Math.round(l.next_order / l.packed_digits / 100) * 100)} puta duže. Za n do 4 je razlika mala, jer redosleda još nema mnogo.</li>
        <li><b>Zašto ne blokovi sa spiskom:</b> isti račun, a ${span("skip_blocks")} puta sporije. Plaća se posebna memorija za spisak i pomeranje pri svakom vađenju. Po čitljivosti je ipak najbolje, i na razgovoru za posao bi bilo prvi izbor.</li>
        <li><b>Zašto ne od kraja:</b> ${span("from_the_right")} puta sporije. Ne treba mu ni spisak ni faktorijel, ali za svaku cifru prolazi sve desno od nje.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde. Ograničenje mu je veličina: za više od 15 cifara bi spisak morao da bude duži od jednog broja."}</li></ul>`;
      },
      article: [
        ["Tri puta isti račun", `
          <p>Poslednja tri rešenja rade isto: broj k − 1 pretvaraju u ${concept("faktorijelni-brojni-sistem", "faktorijelni zapis")}, pa od zapisa prave redosled. Razlikuju se po smeru i po tome gde drže preostale cifre.</p>
          <table><thead><tr><th>rešenje</th><th>deli sa</th><th>preostale cifre</th></tr></thead><tbody>
          <tr><td>blokovi</td><td>(n − 1)!, (n − 2)!, ...</td><td>spisak u memoriji</td></tr>
          <tr><td>od kraja</td><td>1, 2, 3, ...</td><td>nigde: popravljaju se već upisane</td></tr>
          <tr><td>jedan broj</td><td>(n − 1)!, (n − 2)!, ...</td><td>po četiri bita u <code>u64</code></td></tr></tbody></table>`],
        ["Zašto su razlike male, a ipak stalne", `
          <p>Za devet cifara su O(n) i O(n²) blizu: 9 prema 36 sitnih koraka. Veći deo vremena odlazi na deljenje, koje je isto za sva tri, i na zauzimanje memorije za rezultat. Blokovi zauzimaju memoriju dvaput, i to se vidi već za jednu cifru.</p>`],
        ["Obrnuto pitanje", `
          <p>Koji je po redu dati redosled? Za svaku cifru prebroj manje desno od nje, pomnoži sa faktorijelom broja mesta desno, saberi i dodaj jedan. Na stranici to radi i provera odgovora: iz rezultata izračuna mesto i uporedi ga sa k.</p>
          <p>Oba smera zajedno znače da redosled može da se zapiše kao običan broj. Tako se pamte stanja slagalica, na primer Rubikove kocke.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Ovaj zadatak, napamet:</b> blokovi i <code>remove</code>. Razlika je stotinak nanosekundi.</li>
          <li><b>Mnogo poziva, do 15 cifara:</b> jedan broj.</li>
          <li><b>Više hiljada elemenata:</b> drvo koje broji preostale (Fenvikovo), O(n log n). Tada i faktorijeli više ne staju ni u jedan ugrađen tip, pa k stiže već u faktorijelnom zapisu.</li>
          <li><b>Trebaju svi redosledi:</b> <a href="../leetcode_0046_permutations/index.html">Permutations (46)</a>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Napravi sve, sortiraj, uzmi k-ti.</b> Isto kao prvo rešenje, samo uz n! redosleda u memoriji.</li>
          <li><b>Vraćanje unazad sa brojačem.</b> Rekurzija pravi redoslede po veličini i staje kod k-tog. Isti broj redosleda kao prvo rešenje, uz pozive. Ako se dodaju preskakanja celih grana, postaje rešenje sa blokovima.</li>
          <li><b>Bitmaska neupotrebljenih cifara.</b> Jedan bit po cifri umesto četiri. Tada se i-ta neupotrebljena traži brisanjem najniže jedinice i puta, pa je to opet O(n²).</li>
          <li><b>Okretanje dela niza</b> sa <code>rotate_right</code> umesto <code>remove</code>. Štedi drugi niz, ali pomera isto toliko cifara.</li></ul>`],
      ],
    },
  });
})();
