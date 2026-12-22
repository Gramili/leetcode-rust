// Number of Digit One: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const LIMIT = 10 ** 9;

  // ---------- račun ----------
  const digits = (n) => [...String(n)].map(Number);
  const onesIn = (v) => digits(v).filter((d) => d === 1).length;
  /** Mesto p = 10^k u broju n: ono levo od cifre, sama cifra, i ono desno. */
  const split = (n, p) => ({ high: Math.floor(n / (p * 10)), digit: Math.floor(n / p) % 10, low: n % p });
  const lastPart = (n, p) => { const { digit, low } = split(n, p); return digit === 0 ? 0 : digit === 1 ? low + 1 : p; };
  const atPlace = (n, p) => split(n, p).high * p + lastPart(n, p);
  const places = (n) => range(String(n).length).map((k) => 10 ** k);
  const total = (n) => places(n).reduce((s, p) => s + atPlace(n, p), 0);
  /** Genitiv: „na mestu desetica“. */
  const NAME = ["jedinica", "desetica", "stotina", "hiljada", "desetina hiljada", "stotina hiljada", "miliona", "desetina miliona", "stotina miliona", "milijardi"];
  const named = (p) => NAME[Math.round(Math.log10(p))];

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Najveća slova, do `top`, sa kojima tekst staje u širinu w. */
  const fit = (t, w, top) => Math.min(top, Math.floor(((w - 6) / (String(t).length * 0.6)) * 2) / 2);

  // ---------- 0. zadatak ----------
  const X0 = 40, WIDE = 680;
  /** Delovi ose 0..n u kojima je na mestu p jedinica. */
  const stretches = (n, p) => range(split(n, p).high + 1).map((c) => [c * 10 * p + p, Math.min(n, c * 10 * p + 2 * p - 1)]).filter(([a, b]) => a <= b);
  /** Mesta koja imaju dovoljno malo delova da se vide; ostala su presitna. */
  const visible = (n) => places(n).filter((p) => split(n, p).high < 30).slice(-3);
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svako mesto broji za sebe", height: 330,
    lead: "Zapiši redom sve cele brojeve od 0 do n. Koliko si puta napisao cifru 1?",
    frames({ n }) {
      const f = [], show = visible(n), hidden = places(n).length - show.length, all = total(n);
      f.push({ rows: 0, say: `Osa ima ${n ? `sve brojeve od 0 do ${fmt(n)}` : "samo broj 0"}. Broje se <b>cifre</b>, a ne brojevi: 11 vredi dva, a 111 tri.` });
      show.forEach((p, i) => {
        const s = stretches(n, p), last = s.at(-1), c = atPlace(n, p);
        f.push({ rows: i + 1, say: !s.length ? `Na mestu ${named(p)} jedinice nema ni u jednom broju.` : p === 1 ? `Obojeni su brojevi koji imaju jedinicu na mestu jedinica${s.length > 1 ? `: 1, 11${s.length > 2 ? ", 21" : ""} i tako dalje, svaki deseti` : ": samo broj 1"}. ${fmt(c)} ${plural(c, "takav", "takva", "takvih")}.`
          : `Mesto ${named(p)}: jedinica tu stoji ${fmt(p)} brojeva zaredom, pa je nema do kraja kruga od ${fmt(10 * p)}. ${s.length > 1 ? `Delova je ${s.length}. ` : ""}${last[1] - last[0] + 1 < p ? `Poslednji je odsečen kod ${fmt(n)}, pa umesto ${fmt(p)} ima samo ${fmt(last[1] - last[0] + 1)}.` : s.length > 1 ? "Nijedan nije odsečen." : "Taj deo nije odsečen."} Ukupno ${fmt(c)}.` });
      });
      const same = n >= 111 ? 111 : n >= 11 ? 11 : null;
      if (same && show.length > 1) f.push({ rows: show.length, same, say: `Broj ${same} je obojen u ${same === 111 && show.length > 2 ? "tri reda" : "više redova"}, po jednom za svaku svoju jedinicu. Zato nijedna cifra nije ni preskočena ni brojana dvaput kad se redovi saberu. ${hidden ? "Redovi koji nisu nacrtani rade isto." : ""}` });
      f.push({ rows: show.length, done: true, answer: all, say: places(n).length === 1 ? `Odgovor je <b>${all}</b>.` : `Zbir po mestima je ${hidden ? "" : `${show.map((p) => fmt(atPlace(n, p))).join(" + ")} = `}<b>${fmt(all)}</b>. Pitanje o svim brojevima se raspalo na ${places(n).length} ${plural(places(n).length, "pitanje", "pitanja", "pitanja")}, po jedno za svako mesto.` });
      return f;
    },
    draw(f, { n }) {
      const k = WIDE / (n + 1), show = visible(n), m = [label("z", X0, 24, "0"), label("n", X0 + WIDE, 24, fmt(n), { anchor: "end" }), mark.cell("axis", X0, 32, WIDE, 10, "", { state: "idle" })];
      show.slice(0, f.rows).forEach((p, r) => {
        const y = 78 + r * 62, on = r === f.rows - 1 && !f.same && !f.done;
        m.push(label("l" + p, X0, y - 6, `mesto ${named(p)}`), label("c" + p, X0 + WIDE, y - 6, fmt(atPlace(n, p)), { anchor: "end" }), mark.cell("base" + p, X0, y, WIDE, 28, "", { state: "idle" }));
        for (const [a, b] of stretches(n, p)) m.push(mark.cell(`s${p}_${a}`, X0 + a * k, y, (b - a + 1) * k, 28, "", { state: f.done ? "found" : f.same ? (f.same >= a && f.same <= b ? "active" : "dim") : on ? "active" : "seen" }));
      });
      const hidden = places(n).slice(0, places(n).length - show.length);
      if (hidden.length && f.rows === show.length) m.push(label("h", X0, 272, `niža mesta su presitna za sliku, a daju još ${fmt(hidden.reduce((s, p) => s + atPlace(n, p), 0))}`));
      if (f.same) m.push(center("t", 312, `${f.same} = ${digits(f.same).length} jedinice, ${digits(f.same).length} mesta`));
      if (f.done) m.push(center("t", 312, `odgovor: ${fmt(total(n))}`, 20));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Dat je broj n. Treba reći koliko se puta cifra 1 javlja u zapisu svih brojeva od 0 do n. Za n = 13 to su 1, 10, 11, 12 i 13, a u broju 11 su dve, pa je odgovor 6.</p>`],
      ["Ključno zapažanje", `
        <p>Umesto „koliko jedinica ima ovaj broj“, za svaki broj redom, pita se „koliko puta je jedinica <b>na ovom mestu</b>“, za svako mesto redom. Brojeva može da bude milijarda, a mesta je najviše deset.</p>
        <p>Na jednom mestu je odgovor lak, jer se cifra vrti u krug kao na brojaču kilometara. Na mestu desetica je jedinica od 10 do 19, od 110 do 119, od 210 do 219: po deset zaredom u svakih sto.</p>`],
      ["Šta zadatak garantuje", `
        <p>n je od 0 do 10<sup>9</sup>. Odgovor za najveći n je 900.000.001. Granica nije slučajna: za najveći <code>i32</code>, 2.147.483.647, odgovor bi bio 2.971.027.783, i ne bi stao u povratni tip.</p>`],
      ["Zamke", `
        <ul><li><b>Cifre, a ne brojevi.</b> Broj 11 se računa dvaput.</li>
        <li><b>Odsečen krug.</b> Poslednji krug na svakom mestu obično nije ceo. Da li je jedinica u njemu prošla, stala na pola ili nije ni počela, zavisi od cifre broja n na tom mestu.</li>
        <li><b>n = 0.</b> Nema nijedne jedinice, i odgovor je 0.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const COLS = 20, SHOWN = 140;
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Rastavi svaki broj na cifre", height: 310,
    time: "O(n log n)", space: "O(1)",
    lead: "Prođi kroz sve brojeve i za svaki skidaj poslednju cifru dok ne ostane ništa. Svaka jedinica usput poveća brojač.",
    pro: "Vidi se odmah da je tačna, pa služi kao uzor za proveru", con: "Za n od milijardu pregleda skoro devet milijardi cifara",
    why: [["Prednost", "Radi za bilo koje pitanje o ciframa, samo se menja uslov."], ["Mana", "Posao raste sa brojem brojeva, a odgovor zavisi samo od njihovih cifara."]],
    frames({ n }) {
      const f = [], top = Math.min(n, SHOWN - 1), seen = (v) => range(v + 1).reduce((s, x) => s + onesIn(x), 0);
      f.push({ upto: 0, from: 0, sum: 0, hl: ["let mut total = 0;"], say: "Nula nema jedinicu, pa brojanje kreće od broja 1. Boja polja kaže koliko jedinica broj ima." });
      let was = 0;
      const stops = [1, 9, 10, 11, 19, 39, 59, 79, 99, 100, 109, 110, 111, 119, SHOWN - 1].filter((v) => v < top).concat(top).filter(Boolean);
      for (const v of stops) {
        const add = seen(v) - seen(was), from = was + 1;
        f.push({ upto: v, from, sum: seen(v), hl: add ? ["if rest % 10 == 1 {", "total += 1;"] : ["rest /= 10;"], say: v === 11 && from === 11 ? "Zamka: 11 ima dve jedinice, pa petlja nad ciframa dvaput poveća brojač. Ko broji brojeve umesto cifara, ovde izgubi jednu."
          : v === 111 && from === 111 ? "Broj 111 ima tri jedinice odjednom." : from === v ? `Broj ${v}: ${add ? `${add} ${plural(add, "jedinica", "jedinice", "jedinica")}` : "bez jedinice"}. Ukupno ${seen(v)}.`
            : add ? `Brojevi od ${from} do ${v} daju još ${add}.${from === 12 ? " Tu je jedinica na mestu desetica, po jedna u svakom." : from === 101 ? " Svaki ima jedinicu na mestu stotina, a 101 još jednu." : from === 20 && v === 39 ? " Po jedna u svakoj desetici: 21 i 31." : ""} Ukupno ${seen(v)}.` : `Brojevi od ${from} do ${v} nemaju nijednu jedinicu, a svaki je morao da se pregleda.` });
        was = v;
      }
      const all = total(n);
      if (n > top) f.push({ upto: top, from: top + 1, sum: all, rest: true, hl: ["for number in 1..=n {"], say: `Na sliku staju brojevi do ${top}. Preostalih ${fmt(n - top)} se obrađuje isto, jedan po jedan.` });
      f.push({ upto: top, from: 0, sum: all, done: true, answer: all, hl: ["pub fn count_digit_one"], say: n ? `Odgovor je <b>${fmt(all)}</b>. Pregledanih cifara je ${fmt(digitsUpTo(n))}, a većina nije jedinica.` : "Opseg od 1 do 0 je prazan, petlja se ne izvrši nijednom, i odgovor je <b>0</b>." });
      return f;
    },
    draw(f, { n }) {
      const top = Math.min(n, SHOWN - 1), m = [label("a", 24, 24, f.done ? "svi brojevi" : f.upto ? `obrađeno do ${f.rest ? fmt(n) : f.upto}` : "brojevi od 0 do n"), label("k", W - 24, 24, "1 jedinica: svetlo, 2 ili 3: istaknuto", { anchor: "end" })];
      for (let v = 0; v <= top; v++) {
        const c = onesIn(v), past = v <= f.upto;
        m.push(mark.cell("v" + v, 24 + (v % COLS) * 36, 38 + Math.floor(v / COLS) * 30, 33, 26, v, { size: 13, state: !past ? "idle" : f.from && v >= f.from && c ? "active" : c > 1 ? "found" : c ? "seen" : "dim" }));
      }
      if (n > top) m.push(label("more", 24, 264, f.rest || f.done ? `… i još ${fmt(n - top)}, obrađeno` : `… i još ${fmt(n - top)}`));
      m.push(center("t", 294, f.done ? `odgovor: ${fmt(f.sum)}` : `total = ${fmt(f.sum)}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Uradi baš ono što piše u zadatku. Za svaki broj se cifre skidaju zdesna: <code>rest % 10</code> je poslednja, a <code>rest / 10</code> je broj bez nje. Vidi ${concept("cifra-po-cifra", "Cifra po cifra")}.</p>`],
      ["Zašto je tačno", `
        <p>Spoljna petlja dođe do svakog broja tačno jednom, a unutrašnja do svake njegove cifre tačno jednom. Nula se preskače, jer njena jedina cifra nije jedinica.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: n brojeva, a svaki ima oko log₁₀ n cifara. Za n = 10<sup>9</sup> je to skoro 9 milijardi cifara. <b>Memorija, O(1).</b></p>`],
      ["Šta se radi uzalud", `
        <p>Brojevi od 20 do 99 imaju samo osam jedinica, i sve su na mestu jedinica. Za sledeću stotinu se to isto otkriva iz početka, iako se poslednje dve cifre ponavljaju istim redom. Druga dva rešenja baš to ponavljanje broje odjednom.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>1..=n</code> je opseg koji uključuje n. Za n = 0 je prazan, pa nula ne traži poseban uslov.</li>
        <li>Deljenje sa 10 nije pravo deljenje: delilac je stalan, pa ga prevodilac zameni množenjem i pomeranjem.</li></ul>`],
    ],
  };
  /** Koliko cifara imaju svi brojevi od 1 do n. */
  function digitsUpTo(n) { return places(n).reduce((s, p) => s + (n - p + 1), 0); }

  // ---------- 2. po vodećoj cifri ----------
  const lead = {
    id: "vodeca", tab: "2. Po vodećoj cifri", name: "Po vodećoj cifri", file: "by_lead", technique: ["Digit by digit"], title: "Puni blokovi, pa ostatak kao manji zadatak", height: 350,
    time: "O(log n)", space: "O(1)",
    lead: "Brojevi do n se podele u blokove prema prvoj cifri. U punom bloku nema šta da se broji, jer se odgovor zna. Ostatak iza poslednjeg punog bloka je isti ovaj zadatak, sa jednom cifrom manje.",
    pro: "Lako se prilagodi drugim pitanjima o ciframa, gde mesta nisu nezavisna", con: "Po cifri traži logaritam, stepen i pravo deljenje, pa je sporije od računa po mestu",
    why: [["Prednost", "Deli brojeve, a ne mesta, pa može da prati i šta je bilo u prethodnim ciframa."], ["Mana", "U merenju iza računa po mestu na svim veličinama."]],
    frames({ n }) {
      const f = [];
      let rest = n, sum = 0, round = 0;
      f.push({ rest, sum, plain: true, hl: ["let mut rest = n;"], say: `Broje se jedinice u svim brojevima od 0 do ${fmt(n)}.` });
      while (rest > 0) {
        const k = String(rest).length - 1, block = 10 ** k, a = Math.floor(rest / block), tail = rest % block, low = (a * block * k) / 10, top = a === 1 ? tail + 1 : block;
        const snap = (o) => f.push({ rest, ...o }); round++;
        const word = `${a} ${plural(a, "pun blok", "puna bloka", "punih blokova")}`;
        if (round === 1) snap({ sum, view: 1, hl: ["let (lead, tail) = (rest / block, rest % block);"], say: k ? `Vodeća cifra je ${a}. Pre broja ${fmt(a * block)} ${plural(a, "stoji", "stoje", "stoji")} ${word} od po ${fmt(block)} brojeva, ${tail ? `a od ${fmt(a * block)} do ${fmt(rest)} ostaje nepotpun` : `a iza njih ostaje samo broj ${fmt(rest)}`}.` : `Broj ima samo jednu cifru, pa je svaki blok jedan broj. Punih je ${a}, a poslednji je sam broj ${rest}.` });
        sum += low;
        if (k && round < 3) snap({ sum, view: 2, hl: ["total += lead * (block / 10 * lower as i32);"], say: `${round > 1 ? `Sada isto za brojeve od 0 do ${fmt(rest)}: vodeća cifra je ${a}. ` : ""}U punom bloku se ispod vodeće ${plural(k, "vrti", "vrte", "vrti")} ${k} ${plural(k, "cifra", "cifre", "cifara")} kroz sve mogućnosti, a svaka je jedinica u desetini slučajeva. To je ${k} · ${fmt(block / 10)} po bloku, ukupno ${fmt(low)}.` });
        sum += top;
        const lead = a === 1 && !tail ? `Vodeća cifra je baš 1, a u poslednjem bloku je samo broj ${fmt(rest)}. On je ima, i dodaje se 0 + 1 = 1.` : a === 1 ? `Vodeća cifra je baš 1, pa je imaju samo brojevi od ${fmt(block)} do ${fmt(rest)}. Njih je ${fmt(tail)} + 1 = ${fmt(top)}, jer se i početni računa.` : `Vodeća jedinica: ceo blok od ${fmt(block)} do ${fmt(2 * block - 1)} je ima, dakle još ${fmt(block)}.`;
        snap({ sum, view: 3, hl: ["total += if lead == 1 { tail + 1 } else { block };"], say: k === 0 ? `${round > 1 ? `Ostali su brojevi od 0 do ${rest}. ` : ""}Među njima jedinicu ima samo broj 1. Dodaje se 1.` : round < 3 ? lead : `Brojevi od 0 do ${fmt(rest)}: niže cifre u punim blokovima daju ${fmt(low)}, a vodeća ${fmt(top)}.` });
        rest = tail;
        if (round === 1) f.push({ rest: tail, sum, plain: true, hl: ["rest = tail;"], say: tail ? `Nepotpun blok još nije gotov: njegove niže cifre idu od 0 do ${fmt(tail)}. To je isti zadatak, samo za manji broj. Vodeća cifra je svoje odradila i otpada.` : "Iza vodeće su same nule, pa u nepotpunom bloku više nema šta da se broji." });
      }
      f.push({ rest: 0, sum, done: true, answer: sum, hl: ["pub fn count_digit_one"], say: `Ostatak je 0 i petlja ${round ? "staje" : "se i ne izvrši"}. Odgovor je <b>${fmt(sum)}</b>${round ? `, posle ${round} ${plural(round, "kruga", "kruga", "krugova")}` : ""}${n ? ". Nule unutar broja ne traže svoj krug, jer ih ostatak sam preskoči" : ""}.` });
      return f;
    },
    draw(f, { n }) {
      const d = digits(n), m = [], len = f.rest ? String(f.rest).length : 0;
      m.push(label("a", 40, 24, "n, a istaknut je ostatak"), ...d.map((v, i) => mark.cell("d" + (d.length - i), 40 + i * 42, 36, 38, 42, v, { size: 20, state: f.done ? "dim" : d.length - i > len ? "dim" : f.view && d.length - i === len ? "active" : "idle" })));
      if (!f.done) m.push(label("r", W - 40, 64, `rest = ${fmt(f.rest)}`, { anchor: "end", size: 16 }));
      if (f.view) {
        const k = len - 1, block = 10 ** k, a = Math.floor(f.rest / block), w = Math.min(120, 680 / (a + 1)), pat = (j) => j + "x".repeat(k), size = fit(pat(0), w - 4, 15);
        m.push(label("b", 40, 120, k ? `blokovi od po ${fmt(block)}, po vodećoj cifri (x je bilo koja cifra)` : "blokovi od po jednog broja"));
        for (let j = 0; j <= a; j++) m.push(mark.cell(`b${k}_${j}`, 40 + j * w, 134, w - 4, 44, pat(j), { size, state: f.view === 2 ? (j < a ? "active" : "ghost") : f.view === 3 ? (j === 1 ? "active" : j < a ? "seen" : "ghost") : j < a ? "idle" : "ghost" }));
        m.push(label("e", 40, 202, k ? `poslednji, ${pat(a)}, ide samo do ${fmt(f.rest)}` : `poslednji je sam broj ${f.rest}`));
        const low = (a * block * k) / 10, top = a === 1 ? (f.rest % block) + 1 : block;
        if (f.view > 1) m.push(center("l", 240, `niže cifre: ${a} · ${k} · ${k ? fmt(block / 10) : 0} = ${fmt(low)}`, 17));
        if (f.view > 2) m.push(center("t", 270, `vodeća jedinica: ${a === 1 ? `${fmt(f.rest % block)} + 1 = ` : ""}${fmt(top)}`, 17));
      }
      m.push(center("s", 326, f.done ? `odgovor: ${fmt(f.sum)}` : `total = ${fmt(f.sum)}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Za n = 3.142 brojevi se dele na 0–999, 1000–1999, 2000–2999 i nepotpun blok 3000–3142. U prva tri su niže tri cifre slobodne, pa svaka kombinacija dođe tačno jednom. U nepotpunom niže cifre idu od 0 do 142, i to je ceo zadatak iz početka, sa manjim brojem.</p>`],
      ["Koliko jedinica ima pun blok", `
        <p>Blok od 10<sup>k</sup> brojeva ima k slobodnih cifara. Na svakom od tih mesta se deset cifara javlja jednako često, pa je jedinica na njemu u 10<sup>k−1</sup> brojeva. Ukupno k · 10<sup>k−1</sup>. Za k = 2: među brojevima od 00 do 99 je dvadeset jedinica.</p>`],
      ["Vodeća cifra", `
        <p>Ako je vodeća cifra broja n veća od 1, ceo blok koji počinje jedinicom je unutar opsega, i daje 10<sup>k</sup>. Ako je baš 1, taj blok je nepotpun, i u njemu je <code>tail + 1</code> brojeva. Plus jedan je zbog broja sa samim nulama iza jedinice.</p>`],
      ["Zašto je tačno", `
        <p>Svaki broj od 0 do n je ili u punom bloku, ili u nepotpunom. Za pun su prebrojane sve cifre. Za nepotpun je prebrojana vodeća, a niže ostaju za sledeći krug. Ostatak uvek ima manje cifara nego pre, pa petlja staje.</p>`],
      ["Kada je ovaj oblik bolji", `
        <p>Pitanje „koliko brojeva <b>sadrži bar jednu</b> jedinicu“ ne može da se sabere po mestima, jer bi 11 bio brojan dvaput. Ovde može: kad vodeća cifra postane 1, svi brojevi ispod nje ulaze, ma kakve im bile ostale cifre. Opšti oblik ove zamisli se zove dinamičko programiranje po ciframa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: najviše jedan krug po cifri, dakle do deset. <b>Memorija, O(1)</b>, jer je petlja dovoljna umesto rekurzije.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>block / 10 * lower</code>, tim redom. Za n = 10<sup>9</sup> je <code>lower</code> 9, pa bi <code>block * lower</code> bilo 9 · 10<sup>9</sup> i ne bi stalo u <code>i32</code>. Kad je blok 1, celobrojno deljenje da nulu, što je i tačno.</li>
        <li><code>ilog10</code> je broj cifara manje jedan, i za nulu prekida program. Uslov petlje to isključuje. Vidi ${concept("leading-zeros-i-ilog2", "leading_zeros i ilog2")}.</li></ul>`],
    ],
  };

  // ---------- 3. po mestu ----------
  const place = {
    id: "mesto", tab: "3. Po mestu", name: "Po mestu", file: "by_place", best: true, technique: ["Digit by digit"], title: "Puni krugovi, pa onaj koji je stao", height: 390,
    time: "O(log n)", space: "O(1)",
    lead: "Na svakom mestu se cifra vrti u krug od 0 do 9. Broj punih krugova je ono što stoji levo od cifre, a da li je jedinica prošla u poslednjem, kaže sama cifra.",
    pro: "Jedan prolaz kroz cifre, bez pravog deljenja; najbrže u merenju", con: "Tri slučaja za poslednji krug se lako pomešaju, najčešće <code>low</code> umesto <code>low + 1</code>",
    why: [["Zašto je izabrano", "Ista složenost kao po vodećoj cifri, a u merenju brže na svim veličinama."], ["Na šta paziti", "Radi zato što se jedinice broje. Pitanje „koliko brojeva ima jedinicu“ traži drugi način."]],
    frames({ n }) {
      const f = [];
      let sum = 0;
      f.push({ sum, hl: ["let mut high = i64::from(n);"], say: n ? "Cifre će jedna po jedna doći na red, zdesna nalevo. Za svaku se pita koliko je puta na njenom mestu bila jedinica dok je brojač išao od 0 do n." : "Broj nema nijednu cifru različitu od nule, pa nema ni šta da se obradi." });
      places(n).filter((p) => p <= n).forEach((p, i) => {
        const { high, digit, low } = split(n, p), full = high * p, part = lastPart(n, p), first = i < 2;
        if (first) f.push({ p, sum, step: 1, hl: ["let digit = high % 10;"], say: `Na redu je mesto ${named(p)}, i tu je cifra ${digit}. Levo od nje je ${fmt(high)}, desno ${fmt(low)}${i ? "" : ", jer ničega nema"}.` });
        sum += full;
        f.push({ p, sum, step: 2, hl: ["total += high * place;"], say: first ? (high ? `Ono levo je broj punih krugova: cifra na ovom mestu je ${fmt(high)} ${plural(high, "put", "puta", "puta")} prošla od 0 do 9. U svakom krugu je jedinica stajala ${p === 1 ? "jedan broj" : `${fmt(p)} brojeva zaredom`}, pa se dodaje ${fmt(high)} · ${fmt(p)} = ${fmt(full)}.` : "Levo nema ničega, pa nijedan krug nije završen i ne dodaje se ništa. Ostaje samo poslednji.") : `Mesto ${named(p)}: ${high ? `${fmt(high)} ${plural(high, "pun krug", "puna kruga", "punih krugova")}, dakle +${fmt(full)}` : "nijedan pun krug"}.` });
        sum += part;
        f.push({ p, sum, step: 3, hl: [digit === 0 ? "0 => 0," : digit === 1 ? "1 => low + 1," : "_ => place,"], say: digit === 0 ? "Poslednji krug je stao na nuli. Do jedinice nije ni stigao, pa ne daje ništa." : digit === 1 && !low ? `Poslednji krug je stao <b>na samom početku jedinice</b>. ${p > 1 ? "Ima je samo broj sa nulama iza nje" : "Desno nema cifara, pa je ima samo sam broj n"}: 0 + 1 = 1. Ko ovde doda samo <code>low</code>, izgubi ga.` : digit === 1 ? `Poslednji krug je stao <b>na samoj jedinici</b>. Imaju je samo brojevi sa završetkom od 0 do ${fmt(low)}, a njih je ${fmt(low)} + 1 = ${fmt(part)}. Plus jedan je zbog završetka od samih nula.` : `Poslednji krug je stao na cifri ${digit}. Jedinica je u njemu već prošla cela, pa se dodaje ${p > 1 ? `punih ${fmt(p)}` : "1"}.` });
      });
      f.push({ sum, done: true, answer: sum, hl: ["total as i32"], say: `${n ? "Levo više nema cifara. " : ""}Odgovor je <b>${fmt(sum)}</b>${n ? `, posle ${places(n).length} ${plural(places(n).length, "kruga", "kruga", "krugova")} petlje, a brojeva je bilo ${fmt(n + 1)}` : ""}.` });
      return f;
    },
    draw(f, { n }) {
      const d = digits(n), w = 42, x = (W - d.length * w) / 2, at = f.p ? d.length - 1 - Math.round(Math.log10(f.p)) : -1;
      const m = [...d.map((v, i) => mark.cell("d" + i, x + i * w, 14, w - 4, 42, v, { size: 20, state: f.done ? "found" : at < 0 ? "idle" : i === at ? "active" : i < at ? "seen" : "dim" }))];
      if (f.p) {
        const { high, digit, low } = split(n, f.p), p = f.p;
        m.push(label("h", 40, 82, `high = ${fmt(high)}`, { size: 16 }), label("g", W / 2, 82, `digit = ${digit}`, { size: 16, anchor: "middle" }), label("o", W - 40, 82, `low = ${fmt(low)}`, { size: 16, anchor: "end" }));
        if (f.step > 1) {
          const boxes = high > 10 ? 10 : high, bw = Math.min(110, 680 / Math.max(1, boxes)), t = `+${fmt(p)}`;
          m.push(label("fl", 40, 116, high ? `punih krugova: ${fmt(high)}, svaki ima ${fmt(p)} puta jedinicu` : "punih krugova nema"));
          for (let i = 0; i < boxes; i++) { const gap = high > 10 && i === 8; m.push(mark.cell(`f${p}_${i}`, 40 + i * bw, 126, bw - 4, 36, gap ? "…" : t, { size: fit(t, bw - 4, 15), state: gap ? "ghost" : f.step === 2 ? "active" : "seen" })); }
        }
        if (f.step > 2) {
          m.push(label("ll", 40, 196, `poslednji krug: cifra na mestu ${named(p)}, a traka kaže dokle je stigao`));
          for (let v = 0; v < 10; v++) {
            const cx = 40 + v * 68, part = v < digit ? 1 : v === digit ? (low + 1) / p : 0;
            m.push(mark.cell("c" + v, cx, 206, 64, 36, v, { size: 17, state: v === 1 ? (digit === 0 ? "compare" : "active") : v <= digit ? "seen" : "dim" }), mark.cell("u" + v, cx, 246, 64, 10, "", { state: "ghost" }));
            if (part) m.push(mark.cell("k" + v, cx, 246, 64 * part, 10, "", { state: v === 1 ? "active" : "seen" }));
          }
          m.push(center("q", 290, digit === 0 ? "cifra 0: jedinica nije dostignuta, +0" : digit === 1 ? `cifra 1: ${fmt(low)} + 1 = ${fmt(low + 1)}` : `cifra ${digit}: jedinica je prošla, +${fmt(p)}`, 17));
        }
      }
      m.push(center("s", f.p ? 350 : 130, f.done ? `odgovor: ${fmt(f.sum)}` : `total = ${fmt(f.sum)}`, 20));
      if (f.done) m.push(...places(n).filter((p) => p <= n).map((p, i, all) => { const cw = 680 / Math.max(3, all.length), x0 = (W - cw * all.length) / 2 + (all.length - 1 - i) * cw, t = fmt(atPlace(n, p)); return mark.cell("z" + p, x0, 170, cw - 4, 40, t, { size: fit(t, cw - 4, 16), state: "seen", sub: `10^${i}` }); }), ...(n ? [label("zl", W / 2, 246, "jedinica na svakom mestu", { anchor: "middle" })] : []));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Zamisli mehanički brojač kilometara. Točkić jedinica se okrene na svaki broj, točkić desetica na svakih deset, točkić stotina na svakih sto. Svaki pokazuje jedinicu desetinu svog kruga. Pitanje je koliko je dugo koji točkić pokazivao jedinicu dok je brojač došao do n.</p>`],
      ["Pun krug", `
        <p>Na mestu koje vredi p = 10<sup>k</sup> krug traje 10p brojeva, i u njemu je jedinica p puta. Broj završenih krugova je n / 10p, a to je baš ono što ostane kad se cifra i sve desno od nje odbaci: <code>high</code>.</p>`],
      ["Poslednji krug, tri slučaja", `
        <table><thead><tr><th>cifra broja n</th><th>dokle se stiglo</th><th>dodaje se</th><th>primer, mesto desetica</th></tr></thead><tbody>
        <tr><td>0</td><td>jedinica još nije došla na red</td><td>0</td><td>105: od 110 nema ničega</td></tr>
        <tr><td>1</td><td>stalo se usred nje</td><td>low + 1</td><td>113: 110, 111, 112, 113</td></tr>
        <tr><td>2 ili više</td><td>prošla je cela</td><td>p</td><td>120: od 110 do 119</td></tr></tbody></table>`],
      ["Zašto je tačno", `
        <p>Svaka napisana jedinica je na tačno jednom mestu tačno jednog broja. Zbir po mestima zato svaku broji jednom. Za jedno mesto je broj od 0 do n ili u punom krugu ili u poslednjem, pa ni tu nema ponavljanja. Vodeće nule ne smetaju, jer se ne broje nule. Za cifru 0 bi isti račun morao posebno da ih izuzme.</p>`],
      ["Zamka: prelivanje vrednosti mesta", `
        <p>Za n = 10<sup>9</sup> petlja ima deset krugova, i na kraju poslednjeg <code>place</code> postane 10<sup>10</sup>. To ne staje u <code>i32</code>, iako odgovor staje. Razvojna verzija bi tu prekinula rad. Zato je račun u <code>i64</code>; vidi ${concept("i64-from", "i64::from")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: jedan krug petlje po cifri, najviše deset. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Uobičajen zapis računa <code>n / (place * 10)</code>, <code>n / place % 10</code> i <code>n % place</code>. To su deljenja promenljivim brojem. Ovde cifra prelazi iz <code>high</code> u <code>low</code>, pa se deli samo sa 10, a to prevodilac zameni množenjem.</li>
        <li>${concept("match", "match")} nad cifrom vraća vrednost koja se odmah sabira. Grana <code>_</code> pokriva cifre od 2 do 9.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 233, title: "Number of Digit One", difficulty: "Teško", url: "https://leetcode.com/problems/number-of-digit-one/",
    meta: {
      date: "2026-12-20",
      card: "samo vežba: koliko je puta napisana jedna cifra je zagonetka; pitanje sa takvim odgovorom se u programima ne sreće",
      summary: "Koliko se puta cifra 1 javlja u zapisu svih brojeva od 0 do n.",
      topics: ["Math"],
      techniques: ["Digit by digit", "Brute force"],
      structures: ["Array"],
      rust: ["i64::from", "leading_zeros and ilog2", "match"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 14 }],
      presets: [
        { label: "Sva tri slučaja: 120", values: { n: "120" } },
        { label: "LeetCode 1", values: { n: "13" } },
        { label: "LeetCode 2: nula", values: { n: "0" } },
        { label: "Zamka: nula u sredini", values: { n: "105" } },
        { label: "Same jedinice", values: { n: "1111" } },
        { label: "Svaki krug pun: 999", values: { n: "999" } },
        { label: "Najveće n", values: { n: "1000000000" } },
      ],
      parse(v) {
        const t = v.n.replace(/[\s_.]/g, "");
        if (!/^\d{1,10}$/.test(t) || Number(t) > LIMIT) throw new Error("n: ceo broj od 0 do 1000000000.");
        return { n: Number(t) };
      },
      random(rnd) {
        const len = 1 + Math.floor(rnd() * 9), few = rnd() < 0.5;
        return { n: Number(Array.from({ length: len }, () => Math.floor(rnd() * (few ? 3 : 10))).join("")) };
      },
      /** Nezavisno od scena: do 20.000 se broje znakovi, a dalje se razlaže po prvoj cifri teksta. */
      valid({ n }, ans) {
        if (n <= 20000) { let c = 0; for (let v = 1; v <= n; v++) c += String(v).split("1").length - 1; return ans === c; }
        let c = 0, before = 0;
        const s = String(n);
        for (let i = 0; i < s.length; i++) { const left = s.length - 1 - i; for (let d = 0; d < Number(s[i]); d++) c += (before + (d === 1)) * 10 ** left + (left ? left * 10 ** (left - 1) : 0); before += s[i] === "1"; }
        return ans === c + before;
      },
    },
    scenes: [task, brute, lead, place],
    compare: {
      nLabel: "najveći broj u krugu",
      race: [100, 10000, 1000000, 10000000],
      layouts: [["random", "nasumičan broj"], ["small", "cifre samo 0, 1 i 2"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi broj iste dužine kao n i čeka odgovor prethodnog. U drugom rasporedu su sva tri slučaja podjednako česta, pa procesor teško pogađa granu. Gruba sila preko deset miliona nije merena.",
      verdictTitle: "Izabrano: po mestu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v * 10) / 10)} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const r = at("random", 1e9), s = at("small", 1e9), b = at("random", 1e7);
        const names = { brute_force: "gruba sila", by_lead: "po vodećoj cifri" }, kinds = { random: "nasumičan broj", small: "cifre 0, 1 i 2" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((k) => q[k] != null && q[k] < q.by_place * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(q.n)}: ${t(q[k])} prema ${t(q.by_place)}`)));
        return `<p>Najbolja složenost i najmanje posla po cifri: ${t(r.by_place)} za broj od devet cifara.</p>
        <ul><li><b>Zašto ne gruba sila:</b> za n do deset miliona joj treba ${t(b.brute_force)}, a izabranom ${t(b.by_place)}. Za milijardu bi, po istom rastu, trebalo desetak sekundi.</li>
        <li><b>Zašto ne po vodećoj cifri:</b> ista složenost, a ${x(r.by_lead, r.by_place)} puta sporije na nasumičnom broju i ${x(s.by_lead, s.by_place)} puta kad su cifre male. Svaki krug traži dužinu broja, stepen desetice i deljenje promenljivim brojem.</li>
        <li><b>Od čega zavisi izabrano:</b> od predvidivosti cifara. Kad su sve 0, 1 ili 2, isti broj cifara traje ${t(s.by_place)} umesto ${t(r.by_place)}, jer procesor češće promaši granu.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. U tako malom krugu gruba sila prođe kroz jedan ili dva broja.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Dva načina da se podeli isti posao", `
          <p>Zamisli tabelu: redovi su brojevi od 0 do n, a kolone mesta. Treba prebrojati jedinice u celoj tabeli.</p>
          <table><thead><tr><th>rešenje</th><th>kako ide kroz tabelu</th><th>koraka za n = 10<sup>9</sup></th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>red po red, polje po polje</td><td>skoro 9 milijardi cifara</td></tr>
          <tr><td>po vodećoj cifri</td><td>ceo blok redova odjednom</td><td>1 krug</td></tr>
          <tr><td>po mestu</td><td>cela kolona odjednom</td><td>10 krugova</td></tr></tbody></table>
          <p>Za 10<sup>9</sup> druga podela ima manje krugova, jer preskače nule. Na uobičajenom broju ih je otprilike isto, a krug joj je skuplji.</p>`],
        ["Kako se odgovor promeni za drugu cifru", `
          <ul><li><b>Cifra od 2 do 9:</b> isti račun, samo se poređenje sa 1 zameni poređenjem sa tom cifrom: ispod nje 0, na njoj low + 1, iznad nje p.</li>
          <li><b>Cifra 0:</b> traži posebnu pažnju, jer se vodeće nule ne pišu. Na svakom mestu treba oduzeti krug u kom levo nema ničega.</li>
          <li><b>Zbir svih cifara:</b> u punom krugu je 45 puta p, a u poslednjem zbir manjih cifara puta p, i još cifra puta low + 1.</li></ul>`],
        ["Kad pitanje nije „koliko cifara“", `
          <p>Za „koliko <b>brojeva</b> ima jedinicu“, „nijedna cifra se ne ponavlja“ ili „zbir cifara je deljiv sa 7“ mesta nisu nezavisna. Tada ostaje podela po vodećoj cifri, uz pamćenje onoga što je o prethodnim ciframa važno: ${concept("dinamicko-programiranje", "dinamičko programiranje")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Formula bez grananja.</b> Za m = n / p je doprinos (m + 8) / 10 · p, plus low + 1 ako je cifra baš 1. Sabiranje osmice pretvori „cifra je bar 2“ u još jedan pun krug. Isti račun, u kraćem obliku, ali se teže vidi zašto radi.</li>
          <li><b>Rekurzivan oblik drugog rešenja.</b> Ostatak je isti zadatak, pa može i poziv samog sebe. Petlja radi isto, bez steka.</li>
          <li><b>Tabela za sve brojeve.</b> Broj jedinica u i je broj jedinica u i / 10, plus jedan ako se i završava jedinicom. Brže je od grube sile, ali i dalje prolazi svih n brojeva i pamti ih, a za milijardu su to gigabajti.</li>
          <li><b>Tekst.</b> Pisanje svakog broja i brojanje znakova. Isto što i gruba sila, sporije; služi kao uzor u testovima.</li></ul>`],
      ],
    },
  });
})();
