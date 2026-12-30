// Count Numbers with Unique Digits: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const num = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const times = (n, one, few, many) => `${num(n)} ${plural(n, one, few, many)}`;
  const join = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} i ${l.at(-1)}`);
  const digits = (x) => [...String(x)].map(Number);
  const distinct = (l) => new Set(l).size === l.length;
  const TOP = 12;

  // ---------- račun ----------
  /** Izbora za svako mesto, i koliko brojeva ima tačno k cifara. */
  const choices = (k) => range(k).map((i) => (i === 0 ? 9 : 10 - i));
  const exact = (k) => choices(k).reduce((p, c) => p * Math.max(0, c), 1);
  const upTo = (n) => 1 + range(n).reduce((s, i) => s + exact(i + 1), 0);
  /** GOOD[x]: koliko dobrih brojeva ima od 0 do x, prebrojano jedan po jedan. */
  const GOOD = (() => { let c = 0; return range(100000).map((x) => (c += distinct(digits(x)) ? 1 : 0)); })();

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, size = 18, o = {}) => mark.text(key, x, y, t, { cls: "strong", size, ...o });
  const counter = (key, x, y, title, v, state = "idle") => [label(key + "l", x, y - 8, title), mark.cell(key, x, y, 200, 38, v, { size: 17, state })];
  /** Deset cifara; `look(d)` je stanje. */
  const tenDigits = (y, title, look) => [label("tl", 40, y - 9, title), ...range(10).map((d) => mark.cell("t" + d, 40 + d * 48, y, 44, 36, d, { size: 17, state: look(d) }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko brojeva nema nijednu cifru dvaput", height: 350, fromLeft: true,
    lead: "Dat je n. Treba prebrojati cele brojeve od 0 do 10ⁿ − 1 u čijem se zapisu nijedna cifra ne ponavlja.",
    frames({ n }) {
      return [
        { grid: true, lines: ["n = 2: brojevi od 0 do 99", "ima ih 100"], say: `Slika je za n = 2: svi brojevi manji od 10², dakle od 0 do 99. Granica <b>ne ulazi</b>, pa je najduži dozvoljen zapis baš dvocifren.` },
        { grid: true, bad: true, lines: ["cifra se ponavlja kod 9 brojeva", "100 − 9 = 91"], say: "Otpadaju 11, 22, 33 i tako do 99. Ostaje <b>91</b>. Ispod sto je lako prebrojati loše. Za duže brojeve se cifre ponavljaju na mnogo načina, pa je lakše brojati dobre." },
        { grid: true, small: true, lines: ["nule ispred se ne pišu", "7 je „7“, a ne „07“"], say: "Jednocifreni su svi dobri, i 0 među njima. Zapis nema nule na početku: 7 nije 07. Da su one deo zapisa, 5 bi za n = 3 bilo 005, sa dve nule, i otpalo bi." },
        { pair: true, say: "Jednake cifre ne moraju da budu jedna do druge. Broj 121 otpada zbog dve jedinice na krajevima, iako su susedne cifre različite. Broj 120 je dobar." },
        { answer: upTo(n), say: `Odgovori po n. Za n = ${n} je <b>${num(upTo(n))}</b>. ${n === 0 ? "Jedini broj manji od 10⁰ = 1 je nula, i ona je dobra. Zato odgovor nije 0." : n > 10 ? "Od n = 10 broj više ne raste: različitih cifara ima samo deset, pa duži broj mora neku da ponovi." : `Zadatak dozvoljava n od 0 do 8; ostalo je tu da se vidi šta bude dalje.`}` },
      ];
    },
    draw(f, { n }) {
      if (f.grid) return [...range(100).map((x) => mark.cell("x" + x, 20 + (x % 10) * 37, 20 + Math.floor(x / 10) * 31, 34, 28, x, { size: 13, state: f.bad ? (distinct(digits(x)) ? "seen" : "compare") : f.small && x < 10 ? "found" : "idle" })), ...f.lines.map((t, i) => strong("s" + i, 412, 70 + i * 34, t, i ? 17 : 16, { cls: i ? "strong" : "label" }))];
      if (f.pair) return [[121, 90], [120, 200]].flatMap(([x, y]) => { const d = digits(x), good = distinct(d); return [...d.map((v, i) => mark.cell(`p${x}_${i}`, 200 + i * 62, y, 56, 60, v, { size: 26, state: good ? "found" : d.indexOf(v) !== d.lastIndexOf(v) ? "compare" : "idle" })), strong("q" + x, 410, y + 36, good ? "sve različite" : "1 se ponavlja", 17)]; });
      return [label("h1", 200, 24, "n", { anchor: "end" }), label("h2", 220, 24, "brojeva manjih od 10ⁿ, bez ponovljene cifre"), ...range(TOP + 1).flatMap((k) => [mark.text("n" + k, 200, 49 + k * 24, k, { anchor: "end", size: 15 }), mark.cell("a" + k, 220, 33 + k * 24, 150, 21, num(upTo(k)), { size: 14, state: k === n ? "found" : k > 8 ? "ghost" : "idle" })]), label("o", 400, 49 + 9 * 24, "van granica zadatka")];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za dato n gledaju se svi celi brojevi x za koje je 0 ≤ x &lt; 10ⁿ, dakle svi koji imaju najviše n cifara. Vraća se koliko ih je sa svim ciframa različitim. Za n = 2 je to 91, a za n = 0 je 1.</p>`],
      ["n = 0", `
        <p>10⁰ je 1, a jedini nenegativan broj manji od 1 je nula. Njen zapis ima jednu cifru, i ništa se ne ponavlja. Odgovor je zato <b>1</b>. Ko počne zbir od nule, dobije pogrešno i ovde i za svako drugo n, jer nula mora da se uračuna tačno jednom.</p>`],
      ["Ograničenja", `
        <ul><li>n je od 0 do 8.</li>
        <li>Najveći odgovor je 2.345.851, pa <code>i32</code> ima dovoljno mesta.</li>
        <li>Od sto miliona brojeva za n = 8 dobro je samo 2,3 %. Zato je razlika između „pogledaj sve“ i „napravi samo dobre“ velika.</li></ul>`],
      ["Šta bi bilo za n preko 10", `
        <p>Cifara ima deset. Broj od jedanaest cifara mora neku da ponovi, i to bez obzira na to kako je izabran. To je ${concept("golubiji-princip", "golubiji princip")}. Zato je odgovor za svako n od 10 naviše isti: 8.877.691. Stranica prima n do ${TOP}, da se to vidi.</p>`],
      ["Tri rešenja", `
        <ol><li>Pogledaj svaki broj ispod 10ⁿ.</li>
        <li>Gradi samo brojeve bez ponavljanja, cifru po cifru.</li>
        <li>Ne gradi nijedan: za svaku dužinu pomnoži broj izbora po mestima.</li></ol>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const SHOW = [[0], [9], [10], [11, 1], [12], [98], [99], [100], [102, 1], [121, 1], [987], [999], [1000], [1023], [9876], [9999], [10234], [98765]];
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Rastavi svaki broj na cifre", height: 330, fromLeft: true,
    time: "O(10ⁿ)", space: "O(1)",
    lead: "Za svaki broj ispod 10ⁿ se skidaju cifre zdesna. Čim se naiđe na neku koja je već viđena, broj otpada.",
    pro: "Radi za bilo koje svojstvo cifara i bilo koju gornju granicu", con: "Za n = 8 prolazi sto miliona brojeva, a dobro ih je 2,3 %",
    why: [["Prednost", "Zgodno za proveru ostalih rešenja na malom n."], ["Mana", "Svako sledeće n traje oko deset puta duže."]],
    frames({ n }) {
      const f = [], limit = 10 ** n;
      let before = -1;
      for (const [x, slow] of SHOW.filter(([x]) => x < limit)) {
        const d = digits(x), good = distinct(d), gap = x - before - 1 > 0 ? `(Preskočeno brojeva: ${num(x - before - 1)}.) ` : "", base = { x, d, done: x, found: x ? GOOD[x - 1] : 0 };
        if (slow) {
          const seen = [];
          for (let i = d.length - 1; i >= 0; i--) {
            const again = seen.includes(d[i]);
            f.push({ ...base, at: i, seen: [...seen], again, hl: again ? ["if seen & bit != 0 {"] : ["seen |= bit;"], say: `${i === d.length - 1 ? gap : ""}${again ? `Cifra ${d[i]} je već u skupu, pa ${x} otpada. ${i ? "Ostale cifre se ni ne gledaju." : ""}` : `${x}: cifra ${d[i]} je nova, i dodaje se u skup.${i === d.length - 1 && x === 11 ? " Cifre se skidaju zdesna, ostatkom pri deljenju sa 10." : ""}`}` });
            if (again) break;
            seen.push(d[i]);
          }
          if (good) f.push({ ...base, done: x + 1, found: GOOD[x], seen: d, good, hl: ["return true;"], say: `Cifara više nema, i sve su bile različite. ${x} je dobar.` });
        } else f.push({ ...base, done: x + 1, found: GOOD[x], seen: d, good, bad: !good, hl: good ? ["return true;"] : ["return false;"], say: gap + (x === 0 ? "Prvi je 0. Provera kraja je na dnu petlje, pa i nula prođe kroz nju jednom, sa jednom cifrom." : good ? `${x} je dobar.` : `${x} ponavlja cifru ${d.find((v, i) => d.indexOf(v) !== i)}.`) });
        before = x;
      }
      f.push({ end: true, done: limit, found: upTo(n), answer: upTo(n), hl: ["(0..limit).filter(|&x| all_different(x)).count() as i32"], say: `${limit === 1 ? "Pregledan" : "Pregledano"} je ${times(limit, "broj", "broja", "brojeva")}, a dobrih je <b>${num(upTo(n))}</b>.${n > 8 ? ` Zadatak staje kod n = 8. ${n > 9 ? "Od n = 10 granica ne bi stala ni u u32, a brojeva bi bilo bar deset milijardi." : "Milijarda brojeva bi trajala mnogo sekundi."}` : ""}` });
      return f;
    },
    draw(f) {
      const d = f.d ?? [], out = [label("xl", 40, 30, f.end ? "svi brojevi su pregledani" : `broj x`)];
      if (!f.end) out.push(...d.map((v, i) => mark.cell("d" + (d.length - 1 - i), 40 + i * 56, 42, 50, 54, v, { size: 26, state: f.good ? "found" : f.bad ? "compare" : i === f.at ? (f.again ? "compare" : "active") : f.at != null && i > f.at ? "seen" : "idle" })));
      if (!f.end) out.push(strong("v", 420, 76, f.good ? "sve različite" : f.bad || f.again ? "ponavlja se" : "proverava se", 17));
      const last = f.at == null ? null : d[f.at];
      return [...out, ...tenDigits(150, "seen: cifre koje su viđene u ovom broju", (v) => (f.end ? "ghost" : f.again && v === last ? "compare" : v === last && f.at != null ? "active" : f.seen.includes(v) ? "seen" : "ghost")), ...counter("c1", 40, 240, "pregledano brojeva", num(f.done)), ...counter("c2", 270, 240, "bez ponavljanja", num(f.found), f.end ? "found" : "idle")];
    },
    article: [
      ["Ideja", `
        <p>Uslov „nijedna cifra dvaput“ se proveri za svaki broj posebno. Viđene cifre su ${concept("bitmaska", "bitmaska")} od deset bitova: bit d je 1 ako je cifra d već bila.</p>`],
      ["Zašto je tačno", `
        <p>Ostatak pri deljenju sa 10 je poslednja cifra, a deljenje sa 10 je skida. Tako se prođe kroz sve cifre zapisa, i ni kroz jednu vodeću nulu, jer se staje čim broj postane 0.</p>`],
      ["Zamka: nula", `
        <p>Petlja oblika „dok je x veće od 0“ za nulu ne uradi ništa. Ovde bi to slučajno dalo tačan odgovor, jer prazan zapis nema ponavljanja. Kod drugih svojstava, na primer „sadrži cifru 0“, bilo bi pogrešno. Zato provera kraja stoji posle obrađene cifre.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(10ⁿ)</b> brojeva. Za svaki se gleda najviše 11 cifara, jer se jedanaesta sigurno ponavlja, pa je to stalan množilac. Za n = 8 je to sto miliona brojeva. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("pow", "pow")} računa 10ⁿ. U <code>u32</code> staje do 10⁹, dakle više nego što zadatak traži.</li>
        <li><code>loop</code> sa <code>return</code> u sredini i na kraju zamenjuje petlju „uradi, pa proveri“, koju Rust nema.</li></ul>`],
    ],
  };

  // ---------- 2. vraćanje unazad ----------
  const back = {
    id: "vracanje", tab: "2. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", technique: ["Backtracking", "Bitmask"], title: "Pravi samo dobre brojeve", height: 330, fromLeft: true,
    time: "O(K)", space: "O(n)",
    lead: "Broj se gradi sleva, a dopisuje se samo cifra koja još nije upotrebljena. Loši brojevi zato nikad i ne nastanu. K je odgovor, dakle broj napravljenih.",
    pro: "Ume i da ispiše brojeve, a posla ima tačno koliko i dobrih", con: "Broji jedan po jedan ono što može da se pomnoži",
    why: [["Prednost", "Lako se doda uslov, na primer da susedne cifre ne smeju da se razlikuju za 1."], ["Mana", "Svaka prva cifra daje isto toliko brojeva, a ovde se to računa devet puta."]],
    frames({ n }) {
      const f = [], HEAD = 14, K = upTo(n), each = (K - 1) / 9, path = [];
      let found = 1, skipped = 0;
      const tell = (o) => f.push({ path: [...path], found, ...o });
      tell({ hl: ["let mut total = 1; // nula, jedini broj koji počinje nulom"], say: `Nula se broji odmah. Ona je jedini broj čiji zapis počinje nulom, pa svi ostali kreću cifrom od 1 do 9.` });
      if (n > 0) {
        const go = () => {
          for (const d of range(10)) {
            if (f.length >= HEAD || path.length === n) return;
            if (path.includes(d)) { if (skipped++ < 2) tell({ no: d, hl: ["if used & bit == 0 {"], say: `Na broj ${path.join("")} cifra ${d} ne može da se dopiše, jer je već u njemu. ${skipped === 1 ? `Time otpada ${path.join("")}${d} i sve što bi njime počinjalo.` : ""}` }); continue; }
            path.push(d); found++;
            tell({ hl: ["total += count(used | bit, left - 1);"], say: `${path.join("")}: ${path.length === n ? (f.length < 6 ? `dostignuta je dužina ${n}, pa se broji i ne nastavlja.` : "broji se.") : `broji se, a zatim se nastavlja. Može još najviše ${times(n - path.length, "cifra", "cifre", "cifara")}.`}` });
            go(); path.pop();
          }
        };
        path.push(1); found++;
        tell({ hl: ["for first in 1..10 {"], say: `Prva cifra je 1. I sam broj 1 je dobar, pa se broji.${n > 1 ? " Zatim mu se dopisuju cifre." : ""}` });
        go();
        path.length = 0; found = 1 + each;
        tell({ firsts: 1, hl: ["total += count(1 << first, n - 1);"], say: `${n > 1 ? "(Preskočen je ostatak iste pretrage.) " : ""}Sa prvom cifrom 1 ima ${times(each, "broj", "broja", "brojeva")}.` });
        found = K;
        tell({ firsts: 9, hl: ["for first in 1..10 {"], say: `Sa prvom cifrom 2 ih je isto toliko, i tako do 9. Nije važno <b>koja</b> je cifra potrošena, nego koliko ih je. To je celo sledeće rešenje.` });
      }
      tell({ end: true, answer: K, hl: ["pub fn count_numbers_with_unique_digits"], say: `${n ? `1 + 9 · ${num(each)} = ` : "Za n = 0 drugih brojeva nema: "}<b>${num(K)}</b>. ${n ? "Poziva je za jedan manje, jer se nula ne traži." : ""}` });
      return f;
    },
    draw(f, { n }) {
      const K = upTo(n), each = (K - 1) / 9, slots = Math.min(n, 10);
      const out = [];
      if (f.firsts || f.end) {
        out.push(label("fl", 40, 30, n ? "koliko brojeva počinje kojom cifrom" : "nema nijedne prve cifre"));
        if (n) out.push(...range(9).map((i) => mark.cell("f" + i, 40 + i * 76, 42, 72, 54, i < (f.firsts ?? 9) ? num(each) : "", { size: 13, sub: i + 1, state: i < (f.firsts ?? 9) ? (f.end ? "found" : "seen") : "ghost" })));
      } else out.push(label("fl", 40, 30, "broj koji se gradi"), ...range(slots).map((i) => mark.cell("s" + i, 40 + i * 56, 42, 50, 54, f.path[i] ?? "", { size: 26, state: i === f.path.length - 1 ? "active" : i < f.path.length ? "seen" : "ghost" })));
      return [...out, ...tenDigits(162, "used: upotrebljene cifre", (d) => (d === f.no ? "compare" : f.path.includes(d) ? "seen" : "idle")), ...counter("c", 40, 250, "nađeno brojeva", num(f.found), f.end ? "found" : "idle")];
    },
    article: [
      ["Ideja", `
        <p>${concept("vracanje-unazad", "Vraćanje unazad")} gradi broj sleva nadesno i u svakom koraku nudi samo slobodne cifre. Svaki poziv funkcije <code>count</code> odgovara jednom dobrom broju: vraća njega i sve koji se dobiju dopisivanjem.</p>`],
      ["Zašto se ništa ne propušta", `
        <p>Ako broj nema ponovljenih cifara, nema ih ni njegov početak. Zato se do svakog dobrog broja stiže preko dobrih, dodajući jednu po jednu cifru. Kad se neki početak odbaci, svi njegovi nastavci sadrže isto ponavljanje.</p>`],
      ["Zašto je nula posebna", `
        <p>Da i prva cifra sme da bude 0, brojevi 05 i 5 bi se brojali dvaput, a 0 bi trošila mesto u skupu iako se u zapisu ne vidi. Zato prva petlja kreće od 1, a sama nula se dodaje posebno. Na ostalim mestima je 0 cifra kao svaka druga.</p>`],
      ["Složenost", `
        <p>Sa K se označava odgovor. <b>Vreme, O(K)</b>: poziva ima K − 1, a svaki pogleda deset cifara. Za n = 8 je to 2.345.850 poziva umesto sto miliona provera. <b>Memorija, O(n)</b>, za rekurziju, a nikad dublje od deset poziva.</p>`],
      ["Šta bude za n preko 10", `
        <p>Kad je svih deset cifara upotrebljeno, petlja nema šta da ponudi, i grana se sama završi. Nije potreban nikakav poseban uslov: odgovor je isti kao za n = 10.</p>`],
    ],
  };

  // ---------- 3. po dužini ----------
  const byLength = {
    id: "po_duzini", tab: "3. Po dužini", name: "Brojanje po dužini", file: "by_length", best: true, technique: ["Counting"], title: "Pomnoži broj izbora za svako mesto", height: 380, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Brojevi se dele po dužini. Prva cifra ima 9 izbora, druga opet 9, jer sada sme i nula, a svaka sledeća po jedan manje. Izbori se množe, a dužine sabiraju.",
    pro: "Jedno množenje i jedno sabiranje po dužini", con: "Radi samo zato što je granica okrugla, 10ⁿ",
    why: [["Zašto je izabrano", "Najbolja složenost, najbrže u merenju, i najmanje koda."], ["Ključ", "Broj slobodnih cifara ne zavisi od toga koje su upotrebljene."]],
    frames({ n }) {
      const f = [], END = Math.min(n, 10), ADD = "total += count;", NEXT = "count *= 10 - length;";
      let total = 1;
      const tell = (o) => f.push({ total, ...o });
      tell({ k: 0, hl: ["let mut total = 1; // nula"], say: "Zbir kreće od 1, a ne od 0, jer je sama nula odmah uračunata. Svi ostali se broje po dužini, i kod njih je prva cifra od 1 do 9." });
      for (let k = 1; k <= END; k++) {
        const c = choices(k), count = exact(k);
        if (k <= 3) {
          f.push({ total, k, count, open: true, hl: k === 1 ? ["let mut count = 9; // jednocifreni, od 1 do 9"] : [NEXT], say: k === 1 ? "Jednocifrenih, bez nule, ima 9." : k === 2 ? "Druga cifra: od deset otpada samo ona koja je već na prvom mestu. Nula je sada dozvoljena, pa izbora ima opet <b>9</b>. Svaki od 9 početaka se tako nastavlja na 9 načina: 81." : `Treća cifra: dve su potrošene, ostaje 8. Koje dve, svejedno je. ${c.join(" · ")} = ${num(count)}.` });
          total += count;
          tell({ k, count, hl: [ADD], say: `Dodaje se u zbir: ${num(total - count)} + ${num(count)} = ${num(total)}.${k === 2 ? " To je odgovor za n = 2." : ""}` });
        } else {
          total += count;
          tell({ k, count, hl: [NEXT, ADD], say: `Dužina ${k}: za poslednje mesto ${plural(c.at(-1), "je ostala", "su ostale", "je ostalo")} ${times(c.at(-1), "cifra", "cifre", "cifara")}, pa je ${num(exact(k - 1))} · ${c.at(-1)} = ${num(count)}.${k === 10 ? " Isto koliko i za dužinu 9, jer deseta cifra nema izbora." : k === 9 ? " Zadatak bi ovde već stao, kod n = 8." : ""} Zbir je ${num(total)}.` });
        }
      }
      if (n > 10) tell({ k: 11, count: 0, hl: ["for length in 1..=n.min(10) {"], say: `Za jedanaestu cifru je ostalo <b>nula</b> izbora, a puta nula je nula. Od dužine 11 se ništa ne dodaje, pa petlja ne ide preko 10, iako je n = ${n}.` });
      tell({ k: END, end: true, answer: total, hl: ["pub fn count_numbers_with_unique_digits"], say: `Odgovor je <b>${num(total)}</b>. ${END ? `Za to ${plural(END, "je bila dovoljna", "su bile dovoljne", "je bilo dovoljno")} ${times(END, "dužina", "dužine", "dužina")}, bez ijednog napravljenog broja.` : "Za n = 0 se petlja nijednom ne izvrši."}` });
      return f;
    },
    draw(f) {
      const k = Math.min(f.k, 10), over = f.k > 10, SAMPLE = [1, 0, 2, 3, 4, 5, 6, 7, 8, 9], X = (i) => 40 + i * 62, c = choices(10);
      const out = [label("cl", 40, 28, over ? "izbora po mestu; za jedanaesto ne ostaje nijedan" : k ? `izbora po mestu, dužina ${k}` : "izbora po mestu"),
        ...range(10).map((i) => mark.cell("c" + i, X(i), 40, 56, 48, i < k ? c[i] : "", { size: 22, state: f.end ? (i < k ? "seen" : "ghost") : i === k - 1 && !over ? "active" : i < k ? "seen" : "ghost" })),
        label("sl", 40, 118, k ? "jedan takav broj" : "broj 0 je već uračunat"),
        ...range(10).map((i) => mark.cell("s" + i, X(i), 128, 56, 34, i < k ? SAMPLE[i] : "", { size: 16, state: i < k ? "idle" : "ghost" })),
        label("dl", 40, 194, k >= 10 ? "slobodnih cifara za sledeće mesto nema" : "cifre slobodne za sledeće mesto"),
        ...range(10).map((d) => mark.cell("d" + d, X(d), 204, 56, 34, d, { size: 16, state: SAMPLE.slice(0, k).includes(d) ? "ghost" : k === 0 && d === 0 ? "ghost" : "found" })),
        ...counter("n", 40, 282, "count: brojeva te dužine", f.count == null ? (f.end && k ? num(exact(k)) : "") : num(f.count), f.open || over ? "active" : "idle"),
        ...counter("t", 270, 282, "total: zbir do sada", num(f.total), f.end ? "found" : f.open || over ? "idle" : "active")];
      if (k && !over) out.push(strong("p", 40, 354, `${choices(k).join(" · ")} = ${num(exact(k))}`, 16));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Broj od tačno k cifara se bira mesto po mesto. Ako za prvo mesto ima a izbora, a za drugo <b>uvek</b> b, ma šta da je na prvom, onda ih zajedno ima a · b. Ovde taj uslov važi: posle i upotrebljenih cifara slobodno je tačno 10 − i, koje god da su.</p>
        <table><thead><tr><th>dužina</th><th>izbori</th><th>brojeva</th><th>odgovor za to n</th></tr></thead><tbody>
        ${range(8).map((i) => `<tr><td>${i + 1}</td><td>${choices(i + 1).join(" · ")}</td><td>${num(exact(i + 1))}</td><td>${num(upTo(i + 1))}</td></tr>`).join("")}</tbody></table>`],
      ["Zašto dva puta devet", `
        <p>Prvo mesto ne sme da bude nula, pa je izbora 10 − 1 = 9. Drugo sme, ali ne sme da ponovi prvu cifru, pa je opet 10 − 1 = 9. Razlozi su različiti, a broj je isti. Tek od trećeg mesta izbora ima manje.</p>
        <p>Redosled popunjavanja je važan. Kad bi se krenulo od poslednje cifre, broj izbora za prvu bi zavisio od toga da li je nula već potrošena, pa množenje više ne bi važilo.</p>`],
      ["Zašto se dužine sabiraju", `
        <p>Svaki broj ima tačno jednu dužinu, pa se nijedan ne broji dvaput. Brojevi manji od 10ⁿ su baš oni sa najviše n cifara. Uz njih ide i nula, koja je početna vrednost zbira.</p>`],
      ["n = 0 i n preko 10", `
        <ul><li><b>n = 0:</b> opseg <code>1..=0</code> je prazan, petlja se ne izvrši, i ostaje 1.</li>
        <li><b>n preko 10:</b> činilac za jedanaesto mesto je 10 − 10 = 0. Proizvod postaje 0 i takav ostaje, pa bi zbir bio tačan i bez granice. <code>min(10)</code> samo štedi prazne krugove, i čini vidljivim da duži brojevi ne doprinose. Sa tipom bez znaka granica bi bila neophodna: <code>10 - 11</code> ne staje u <code>u32</code>.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, a zbog granice nikad više od deset krugova. <b>Memorija, O(1).</b> Najveća vrednost u računu je 8.877.691, pa <code>i32</code> ne može da se prelije.</p>`],
      ["Kad ovaj račun ne pomaže", `
        <p>Granica 10ⁿ pušta sve cifre na sva mesta. Da je granica 5.482, broj koji počinje sa 5 ne bi smeo da nastavi bilo čime, pa izbora ne bi bilo uvek isto. Tada se ide duž granice, i za svako mesto se ovim istim proizvodom broje oni koji su na njemu prvi put manji. To je ${concept("cifarski-dp", "Digit DP")}; kod se vidi u poređenju.</p>`],
    ],
  };

  LC.start({
    strict: true,
    number: 357, title: "Count Numbers with Unique Digits", difficulty: "Srednje", url: "https://leetcode.com/problems/count-numbers-with-unique-digits/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: brojevi bez ponovljene cifre su zagonetka; koliko ima šifara bez ponavljanja je jedan proizvod, bez algoritma",
      summary: "Koliko brojeva manjih od 10ⁿ nema nijednu cifru dvaput.",
      topics: ["Math", "Permutations", "Recursion"],
      techniques: ["Backtracking", "Bitmask", "Brute force", "Counting"],
      structures: ["Bitmask"],
      rust: ["Bit shifts", "pow"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }],
      presets: [
        { label: "Tri cifre", values: { n: "3" } },
        { label: "LeetCode 1: n = 2", values: { n: "2" } },
        { label: "LeetCode 2: n = 0", values: { n: "0" } },
        { label: "Najveće n u zadatku", values: { n: "8" } },
        { label: "Van granica: n = 12", values: { n: "12" } },
      ],
      parse(v) {
        if (!/^\s*\d+\s*$/.test(v.n) || +v.n > TOP) throw new Error(`n: potreban je ceo broj od 0 do ${TOP}. Zadatak dozvoljava do 8.`);
        return { n: +v.n };
      },
      random: (rnd) => ({ n: Math.floor(rnd() * (TOP + 1)) }),
      /** Nezavisno od scena: do n = 5 prebrojano, dalje brojevi iz testova u src/lib.rs. */
      valid: ({ n }, ans) => ans === (n <= 5 ? GOOD[10 ** n - 1] : [168571, 712891, 2345851, 5611771, 8877691, 8877691, 8877691][n - 6]),
    },
    scenes: [task, brute, back, byLength],
    compare: {
      nLabel: "najviše cifara",
      race: [2, 4, 6, 8],
      layouts: [["all", "brojevi do 10ⁿ"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Gruba sila za n = 8 ima samo tri merenja, jer jedno traje duže od sekunde. n = 0 nije na grafikonu, jer osa ne može da prikaže nulu; sva tri rešenja tada traju nekoliko nanosekundi.",
      verdictTitle: "Izabrano: brojanje po dužini",
      verdict(bench, num) {
        const at = (n) => bench.all.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : v < 1000 ? Math.round(v) : Number(v.toPrecision(2))); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : v < 1e9 ? `${num(Math.round(v / 1e5) / 10)} ms` : `${num(Math.round(v / 1e8) / 10)} s`);
        const b = at(8), names = { brute_force: "gruba sila", backtracking: "vraćanje unazad" };
        const lost = bench.all.flatMap((r) => Object.keys(names).filter((k) => r[k] < r.by_length * 0.97).map((k) => `n = ${r.n}: ${names[k]}, ${t(r[k])} prema ${t(r.by_length)}`));
        return `<p>Osam množenja i osam sabiranja za najveći ulaz, dakle ${t(b.by_length)}. Uz to je i najkraće.</p>
        <ul><li><b>Zašto ne vraćanje unazad:</b> za n = 8 pravi svaki od 2,3 miliona brojeva i traje ${t(b.backtracking)}. To je oko ${x(b.backtracking, b.by_length)} puta duže.</li>
        <li><b>Zašto ne gruba sila:</b> za n = 8 traje ${t(b.brute_force)}, ${x(b.brute_force, b.backtracking)} puta duže i od vraćanja unazad, jer troši vreme na brojeve koji otpadaju.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Tri načina da se isto prebroji", `
          <table><thead><tr><th>rešenje</th><th>šta obilazi</th><th>koliko za n = 8</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>sve brojeve</td><td>100.000.000</td></tr>
          <tr><td>vraćanje unazad</td><td>samo dobre</td><td>2.345.850</td></tr>
          <tr><td>po dužini</td><td>dužine</td><td>8</td></tr></tbody></table>
          <p>Svaki korak naniže koristi jedno zapažanje više. Drugo rešenje zna da se loš početak ne popravlja. Treće zna i da svi dobri počeci iste dužine imaju <b>isti broj</b> nastavaka.</p>`],
        ["Kad granica nije okrugla", `
          <p>Opštije pitanje je koliko brojeva od 0 do bilo kog N nema ponovljenu cifru. Kraći od N se broje kao ovde. Za one iste dužine se ide duž cifara N: na svakom mestu se prebroje manje slobodne cifre, a ostatak se popuni proizvodom.</p>
          <pre>N = 325
kraći:                      91
prva cifra 1 ili 2:         2 · 9 · 8 = 144
počinje sa 3, druga 0 ili 1:    2 · 8 = 16
počinje sa 32, treća 0, 1 ili 4:        3
sam 325:                                1
ukupno                                255</pre>
          <p>Srodni zadaci sa granicama su <a href="../leetcode_0233_number_of_digit_one/index.html">Number of Digit One</a> i <a href="../leetcode_0248_strobogrammatic_number_3/index.html#cifra_po_cifra">Strobogrammatic Number III</a>.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Digit DP kao posebna scena.</b> Stanje bi bilo mesto i skup upotrebljenih cifara. Bez granice od skupa ostaje samo njegova veličina, a ona se vidi iz mesta. Tabela se svede na jedan broj po mestu, dakle na izabrano rešenje.</li>
          <li><b>Rekurentni oblik</b> f(k) = f(k − 1) · (11 − k). To je ista petlja, zapisana kao funkcija.</li>
          <li><b>Brojanje loših pa oduzimanje.</b> Za n = 2 je lako, a dalje cifra može da se ponovi na mnogo načina koji se preklapaju.</li>
          <li><b>Tabela od devet odgovora.</b> Ulaza ima samo devet, pa bi prošla, ali ništa ne objašnjava, a dobitak je nekoliko nanosekundi.</li></ul>`],
      ],
    },
  });
})();
